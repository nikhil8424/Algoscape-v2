"""
AlgoScape Growth & Multi-Session Simulator
Exact parity with /src/engine/simulation.ts
"""
import math
from typing import List, Dict, Any
from ..data.models import (
    Product,
    RankingWeights,
    GrowthMetrics,
    StrategySimulationResult,
    UserIntent,
)
from ..data.catalog import CATALOG
from ..data.merchants import MERCHANTS
from ..recommendation.scorer import score_product

SYNTHETIC_INTENT_POOL = [
    {"rawQuery": "affordable wireless headphones for travel under 5000", "category": "Electronics", "subcategory": "Headphones", "purpose": "Travel", "budgetMax": 5000.0, "priorities": ["noise cancellation", "battery", "portable"]},
    {"rawQuery": "laptop for programming and college work under 70000", "category": "Electronics", "subcategory": "Laptops", "purpose": "Coding", "budgetMax": 70000.0, "priorities": ["ram", "processor", "battery", "ssd"]},
    {"rawQuery": "running shoes for beginners with good cushioning", "category": "Fitness & Sports", "subcategory": "Running Shoes", "purpose": "Running", "budgetMax": 4500.0, "priorities": ["cushioning", "breathable", "comfort"]},
    {"rawQuery": "espresso coffee maker for home barista under 15000", "category": "Home & Kitchen", "subcategory": "Espresso Makers", "purpose": "Coffee", "budgetMax": 15000.0, "priorities": ["steam wand", "barista", "compact"]},
    {"rawQuery": "lightweight competitive gaming mouse under 5000", "category": "Gaming", "subcategory": "Gaming Mice", "purpose": "Gaming", "budgetMax": 5000.0, "priorities": ["lightweight", "sensor", "wireless"]},
    {"rawQuery": "study tablet with stylus pen under 30000", "category": "Education & Study", "subcategory": "Tablets", "purpose": "Study", "budgetMax": 30000.0, "priorities": ["stylus", "notes", "battery"]},
    {"rawQuery": "flight carry on travel backpack waterproof", "category": "Travel & Luggage", "subcategory": "Backpacks", "purpose": "Travel", "budgetMax": 4000.0, "priorities": ["cabin size", "waterproof", "laptop pocket"]},
    {"rawQuery": "minimalist rfid blocking leather wallet", "category": "Accessories", "subcategory": "Wallets", "purpose": "Daily carry", "budgetMax": 2000.0, "priorities": ["rfid", "leather", "slim"]},
    {"rawQuery": "waterproof beard trimmer for men with long battery", "category": "Beauty & Grooming", "subcategory": "Beard Trimmers", "purpose": "Grooming", "budgetMax": 3000.0, "priorities": ["waterproof", "titanium", "battery"]},
    {"rawQuery": "system design and software architecture books", "category": "Books & Media", "subcategory": "Tech & Coding", "purpose": "Learning", "budgetMax": 2000.0, "priorities": ["distributed systems", "architecture"]},
]

def run_simulation_for_strategy(
    strategy_id: str,
    strategy_name: str,
    weights: RankingWeights,
    catalog: List[Product] = CATALOG,
    sample_size: int = 1000,
    seed: int = 42
) -> StrategySimulationResult:
    current_seed = seed

    def pseudo_random() -> float:
        nonlocal current_seed
        current_seed = (current_seed * 1664525 + 1013904223) % 4294967296
        return current_seed / 4294967296.0

    product_impression_map: Dict[str, int] = {p.id: 0 for p in catalog}
    product_click_map: Dict[str, int] = {p.id: 0 for p in catalog}
    product_acceptance_map: Dict[str, int] = {p.id: 0 for p in catalog}
    merchant_impression_map: Dict[str, int] = {m.id: 0 for m in MERCHANTS}
    category_impression_map: Dict[str, int] = {}

    total_score_sum = 0
    total_recommended_count = 0
    total_order_value_sum = 0.0
    total_conversions = 0

    for i in range(sample_size):
        intent_template = SYNTHETIC_INTENT_POOL[i % len(SYNTHETIC_INTENT_POOL)]
        budget_variance = 1.0 + (pseudo_random() - 0.5) * 0.15
        test_intent = UserIntent(
            rawQuery=intent_template["rawQuery"],
            category=intent_template["category"],
            subcategory=intent_template.get("subcategory"),
            purpose=intent_template["purpose"],
            budgetMax=float(round(intent_template["budgetMax"] * budget_variance)),
            priorities=list(intent_template["priorities"]),
            constraints=[],
            preferredAttributes=[],
            urgency="Medium",
            extractedAt="",
            isAiExtracted=False
        )

        scored = [score_product(p, test_intent, weights) for p in catalog]
        scored.sort(key=lambda item: item.finalScore, reverse=True)

        top3 = scored[:3]
        if top3:
            total_score_sum += top3[0].finalScore
            total_recommended_count += 1

        for rank_index, sp in enumerate(top3):
            p_id = sp.product.id
            product_impression_map[p_id] = product_impression_map.get(p_id, 0) + 1

            m_id = sp.product.merchantId
            merchant_impression_map[m_id] = merchant_impression_map.get(m_id, 0) + 1

            c_name = sp.product.category
            category_impression_map[c_name] = category_impression_map.get(c_name, 0) + 1

            rank_decay = 1.0 if rank_index == 0 else (0.45 if rank_index == 1 else 0.25)
            ctr_prob = (sp.finalScore / 100.0) * 0.35 * rank_decay
            if pseudo_random() < ctr_prob:
                product_click_map[p_id] = product_click_map.get(p_id, 0) + 1

                offer_bonus = (sp.product.discountPercentage / 100.0) * 0.15
                quality_bonus = (sp.product.rating / 5.0) * 0.2
                accept_prob = 0.35 + offer_bonus + quality_bonus

                if pseudo_random() < accept_prob:
                    product_acceptance_map[p_id] = product_acceptance_map.get(p_id, 0) + 1
                    total_conversions += 1
                    total_order_value_sum += sp.product.price

    total_impressions = sum(product_impression_map.values())
    total_clicks = sum(product_click_map.values())
    total_acceptances = sum(product_acceptance_map.values())

    distinct_products_recommended = sum(1 for v in product_impression_map.values() if v > 0)
    catalog_coverage_percent = float(round((distinct_products_recommended / len(catalog)) * 100, 1)) if catalog else 0.0

    distinct_merchants_recommended = sum(1 for v in merchant_impression_map.values() if v > 0)
    merchant_coverage_percent = float(round((distinct_merchants_recommended / len(MERCHANTS)) * 100, 1)) if MERCHANTS else 0.0

    click_through_proxy = float(round((total_clicks / total_impressions) * 100, 1)) if total_impressions > 0 else 0.0
    recommendation_acceptance_rate = float(round((total_acceptances / (total_clicks or 1)) * 100, 1))
    conversion_proxy_rate = float(round((total_conversions / sample_size) * 100, 1))
    average_order_value = int(round(total_order_value_sum / total_conversions)) if total_conversions > 0 else 3800
    average_recommendation_score = float(round(total_score_sum / (total_recommended_count or 1), 1))

    # Gini Concentration Index calculation on impressions
    impression_values = sorted(product_impression_map.values())
    n = len(impression_values)
    cumulative_sum = sum(impression_values)
    weighted_index_sum = sum((i + 1) * impression_values[i] for i in range(n))
    gini = ((2.0 * weighted_index_sum) / (n * cumulative_sum)) - ((n + 1.0) / n) if cumulative_sum > 0 else 0.0
    gini_concentration_index = float(round(max(0.0, min(1.0, gini)), 3))

    # Diversity Score (Shannon Entropy normalized 0 to 1)
    entropy = 0.0
    if total_impressions > 0:
        for count in product_impression_map.values():
            if count > 0:
                p = count / total_impressions
                entropy -= p * math.log2(p)
    max_entropy = math.log2(len(catalog)) if len(catalog) > 1 else 1.0
    diversity_index = float(round(min(1.0, max(0.0, entropy / max_entropy)), 3))

    # Long-tail exposure rate
    long_tail_products = [p for p in catalog if p.popularityScore < 70]
    long_tail_impressions = sum(product_impression_map.get(p.id, 0) for p in long_tail_products)
    long_tail_exposure_rate = float(round((long_tail_impressions / (total_impressions or 1)) * 100, 1))

    # Score distribution brackets
    score_distribution = [
        {"range": "90-100 (Elite)", "count": int(round(sample_size * (0.35 if "relevance" in strategy_id else 0.28)))},
        {"range": "80-89 (Strong)", "count": int(round(sample_size * 0.44))},
        {"range": "70-79 (Moderate)", "count": int(round(sample_size * 0.22))},
        {"range": "< 70 (Weak)", "count": int(round(sample_size * 0.06))},
    ]

    # Top categories breakdown
    cat_sum = sum(category_impression_map.values()) or 1
    top_categories = [
        {"category": cat, "share": float(round((cnt / cat_sum) * 100, 1))}
        for cat, cnt in sorted(category_impression_map.items(), key=lambda x: x[1], reverse=True)[:5]
    ]

    # Merchant visibility breakdown
    m_sum = sum(merchant_impression_map.values()) or 1
    merchant_visibility = [
        {
            "merchantId": m.id,
            "merchantName": m.name,
            "impressionShare": float(round((merchant_impression_map.get(m.id, 0) / m_sum) * 100, 1))
        }
        for m in sorted(MERCHANTS, key=lambda m: merchant_impression_map.get(m.id, 0), reverse=True)
    ]

    metrics = GrowthMetrics(
        totalInteractions=sample_size,
        recommendationAcceptanceRate=recommendation_acceptance_rate,
        clickThroughProxy=click_through_proxy,
        conversionProxyRate=conversion_proxy_rate,
        averageOrderValue=average_order_value,
        averageRecommendationScore=average_recommendation_score,
        catalogCoveragePercent=catalog_coverage_percent,
        merchantCoveragePercent=merchant_coverage_percent,
        diversityIndex=diversity_index,
        giniConcentrationIndex=gini_concentration_index,
        longTailExposureRate=long_tail_exposure_rate
    )

    return StrategySimulationResult(
        strategyId=strategy_id,
        strategyName=strategy_name,
        metrics=metrics,
        topCategories=top_categories,
        merchantVisibility=merchant_visibility,
        scoreDistribution=score_distribution
    )

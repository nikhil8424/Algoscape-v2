"""
AlgoScape Python Commerce Engine - Growth Analytics & Simulation Engine
"""
import math
from typing import List, Dict, Any
from .models import Product, RankingWeights, GrowthMetrics
from .intent import extract_intent
from .scoring import rank_products

SYNTHETIC_QUERIES = [
    "Affordable noise cancelling headphones for travel under 5000",
    "High performance coding laptop with 16GB RAM under 75000",
    "Cushioned road running shoes for daily training under 6000",
    "Compact espresso coffee maker for home under 14000",
    "Ergonomic mechanical keyboard with tactile switches under 6000",
    "Fast lightweight gaming mouse for FPS esports under 4500",
    "Study tablet with active pen support for college notes under 28000",
    "Waterproof travel duffel bag with laptop compartment under 4000",
    "Precision beard trimmer with titanium blades under 2500",
    "Minimalist RFID cardholder wallet with quick eject under 2000",
]

class LCG:
    """Deterministic Linear Congruential Generator for reproducible pseudo-random streams."""
    def __init__(self, seed: int = 42):
        self.state = seed

    def next_float(self) -> float:
        self.state = (self.state * 1664525 + 1013904223) % 4294967296
        return self.state / 4294967296.0

def calculate_gini(values: List[int]) -> float:
    """Computes exact Gini concentration index across distribution array."""
    if not values or all(v == 0 for v in values):
        return 0.0
    sorted_v = sorted(values)
    n = len(sorted_v)
    total_sum = sum(sorted_v)
    if total_sum == 0:
        return 0.0
    
    cumulative_sum = sum((i + 1) * val for i, val in enumerate(sorted_v))
    gini = (2.0 * cumulative_sum) / (n * total_sum) - (n + 1.0) / n
    return max(0.0, min(1.0, round(gini, 3)))

def calculate_shannon_diversity(exposure_counts: Dict[str, int], total_impressions: int, catalog_size: int) -> float:
    """Computes normalized Shannon diversity entropy."""
    if total_impressions == 0 or catalog_size <= 1:
        return 0.0
    entropy = 0.0
    for count in exposure_counts.values():
        if count > 0:
            p = count / float(total_impressions)
            entropy -= p * math.log2(p)
    max_entropy = math.log2(catalog_size)
    return round(entropy / max_entropy, 2) if max_entropy > 0 else 0.0

def run_simulation(
    strategy_name: str,
    weights: RankingWeights,
    catalog: List[Product],
    iterations: int = 500,
    seed: int = 42
) -> GrowthMetrics:
    """Simulates multi-session shopping interactions and computes growth KPIs."""
    rng = LCG(seed)
    
    product_impressions = {p.id: 0 for p in catalog}
    product_clicks = {p.id: 0 for p in catalog}
    product_conversions = {p.id: 0 for p in catalog}
    merchant_impressions = {}

    total_clicks = 0
    total_conversions = 0
    total_revenue = 0.0
    score_sum = 0.0

    for i in range(iterations):
        q_idx = int(rng.next_float() * len(SYNTHETIC_QUERIES))
        query = SYNTHETIC_QUERIES[q_idx]
        intent = extract_intent(query)

        # Re-score catalog
        ranked = rank_products(catalog, intent, weights)
        top5 = ranked[:5]

        for rank_idx, item in enumerate(top5):
            p = item.product
            product_impressions[p.id] += 1
            merchant_impressions[p.merchantId] = merchant_impressions.get(p.merchantId, 0) + 1
            score_sum += item.finalScore

            # Click probability based on rank position & final score
            base_ctr = 0.35 / (1.0 + rank_idx * 0.6)
            score_boost = (item.finalScore / 100.0) * 0.15
            offer_boost = (p.discountPercentage / 100.0) * 0.10
            ctr_prob = min(0.85, base_ctr + score_boost + offer_boost)

            if rng.next_float() < ctr_prob:
                product_clicks[p.id] += 1
                total_clicks += 1

                # Conversion probability on clicked item
                base_cvr = 0.22
                rating_boost = (p.rating - 3.5) * 0.12
                price_fit_boost = 0.08 if p.price <= intent.budgetMax else -0.15
                cvr_prob = max(0.05, min(0.70, base_cvr + rating_boost + price_fit_boost))

                if rng.next_float() < cvr_prob:
                    product_conversions[p.id] += 1
                    total_conversions += 1
                    total_revenue += p.price

    total_impressions = iterations * 5
    avg_score = round(score_sum / total_impressions, 1) if total_impressions > 0 else 0.0
    ctr = round((total_clicks / total_impressions) * 100, 1) if total_impressions > 0 else 0.0
    acceptance = round((total_conversions / max(1, total_clicks)) * 100, 1)
    cvr = round((total_conversions / iterations) * 100, 1)
    aov = round(total_revenue / max(1, total_conversions))

    # Catalog & Merchant Coverage
    active_prods = sum(1 for cnt in product_impressions.values() if cnt > 0)
    catalog_cov = round((active_prods / len(catalog)) * 100, 1)
    
    unique_merchants = len(set(p.merchantId for p in catalog))
    active_merchants = len([m for m, cnt in merchant_impressions.items() if cnt > 0])
    merchant_cov = round((active_merchants / max(1, unique_merchants)) * 100, 1)

    # Gini & Shannon
    gini = calculate_gini(list(product_impressions.values()))
    diversity = calculate_shannon_diversity(product_impressions, total_impressions, len(catalog))

    # Long tail calculation
    sorted_impr = sorted(product_impressions.values(), reverse=True)
    top_20_count = max(1, int(len(catalog) * 0.20))
    top_20_impr = sum(sorted_impr[:top_20_count])
    long_tail_rate = round(((total_impressions - top_20_impr) / max(1, total_impressions)) * 100, 1)

    return GrowthMetrics(
        totalInteractions=iterations,
        recommendationAcceptanceRate=acceptance,
        clickThroughProxy=ctr,
        conversionProxyRate=cvr,
        averageOrderValue=aov,
        averageRecommendationScore=avg_score,
        catalogCoveragePercent=catalog_cov,
        merchantCoveragePercent=merchant_cov,
        diversityIndex=diversity,
        giniConcentrationIndex=gini,
        longTailExposureRate=long_tail_rate
    )

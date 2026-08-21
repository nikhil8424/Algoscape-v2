"""
AlgoScape Scoring Engine
Exact parity with /src/engine/scoring.ts
"""
import math
import re
from typing import Dict, List, Tuple, Any
from ..data.models import (
    Product,
    UserIntent,
    RankingWeights,
    ScoredProduct,
    FeatureContribution,
    ComparisonReport,
    AttributeDelta
)

def calculate_raw_signals(product: Product, intent: UserIntent) -> Dict[str, float]:
    query_lower = (intent.rawQuery or "").lower()
    cat_lower = (intent.category or "").lower()
    subcat_lower = (intent.subcategory or "").lower()
    prod_name_lower = product.name.lower()
    prod_cat_lower = product.category.lower()
    prod_subcat_lower = product.subcategory.lower()
    prod_desc_lower = product.description.lower()
    prod_tags = [t.lower() for t in product.tags]

    # 1. Intent Match (0-100)
    intent_score = 50.0
    # Category match
    if prod_cat_lower in cat_lower or cat_lower in prod_cat_lower:
        intent_score += 25.0
    if subcat_lower and (prod_subcat_lower in subcat_lower or subcat_lower in prod_subcat_lower):
        intent_score += 15.0

    # Keywords in query matched to product title / tags
    keywords = [
        w for w in re.split(r"\s+", query_lower)
        if len(w) > 2 and w not in ["for", "the", "and", "with", "under", "need", "find", "looking", "best", "good"]
    ]
    matched_keywords = 0
    for kw in keywords:
        if kw in prod_name_lower or any(kw in t for t in prod_tags) or kw in prod_desc_lower:
            matched_keywords += 1

    if len(keywords) > 0:
        keyword_ratio = matched_keywords / len(keywords)
        intent_score += keyword_ratio * 20.0

    # Priority feature alignment
    if intent.priorities and len(intent.priorities) > 0:
        priority_matches = 0
        for priority in intent.priorities:
            p_lower = priority.lower()
            if any(p_lower in f.lower() for f in product.features) or any(p_lower in t for t in prod_tags) or p_lower in prod_desc_lower:
                priority_matches += 1
        intent_score += (priority_matches / len(intent.priorities)) * 15.0

    intent_score = min(99.0, max(20.0, float(round(intent_score))))

    # 2. Semantic Similarity (0-100)
    semantic_score = 55.0
    feature_hits = 0
    target_terms = list(intent.preferredAttributes or []) + list(intent.priorities or [])
    if intent.purpose:
        target_terms.append(intent.purpose)

    for term in target_terms:
        if not term:
            continue
        t_lower = term.lower()
        if any(t_lower in f.lower() for f in product.features) or t_lower in prod_desc_lower or any(t_lower in t for t in prod_tags):
            feature_hits += 1

    if len(target_terms) > 0:
        semantic_score += min(35.0, (feature_hits / len(target_terms)) * 40.0)

    # Purpose match bonus
    if intent.purpose and (intent.purpose.lower() in prod_desc_lower or (product.useCases and any(intent.purpose.lower() in u.lower() for u in product.useCases))):
        semantic_score += 10.0

    semantic_score = min(98.0, max(25.0, float(round(semantic_score))))

    # 3. Offer Value (0-100)
    offer_score = min(99.0, max(30.0, float(round(product.offerScore * 0.7 + product.discountPercentage * 1.0))))

    # 4. Price Fit (0-100)
    price_fit_score = 70.0
    if intent.budgetMax and intent.budgetMax > 0:
        if product.price <= intent.budgetMax:
            ratio = product.price / intent.budgetMax
            if 0.6 <= ratio <= 0.98:
                price_fit_score = 95.0 - abs(0.85 - ratio) * 20.0
            elif ratio < 0.6:
                price_fit_score = 80.0 + ratio * 15.0
            else:
                price_fit_score = 90.0
        else:
            over_ratio = (product.price - intent.budgetMax) / intent.budgetMax
            price_fit_score = max(15.0, 75.0 - over_ratio * 150.0)

    price_fit_score = min(99.0, max(15.0, float(round(price_fit_score))))

    # 5. Quality Signal (0-100)
    quality_score = min(99.0, max(30.0, float(round(product.qualityScore * 0.6 + (product.rating / 5.0) * 40.0))))

    # 6. Popularity (0-100)
    popularity_score = float(product.popularityScore)

    # 7. Recency (0-100)
    recency_score = float(product.recencyScore)

    # 8. Merchant Reliability (0-100)
    merchant_reliability_score = float(product.merchantReliabilityScore)

    return {
        "intentMatch": intent_score,
        "semanticSimilarity": semantic_score,
        "offerValue": offer_score,
        "priceFit": price_fit_score,
        "qualitySignal": quality_score,
        "popularity": popularity_score,
        "recency": recency_score,
        "merchantReliability": merchant_reliability_score,
    }

def generate_plain_explanation(product: Product, intent: UserIntent, contributions: List[FeatureContribution], final_score: int) -> str:
    sorted_contribs = sorted(contributions, key=lambda c: c.weightedPoints, reverse=True)[:3]
    top_labels = ", ".join(c.label.lower() for c in sorted_contribs)

    if intent.budgetMax and product.price <= intent.budgetMax:
        price_msg = f"comfortably under your ₹{int(intent.budgetMax):,} budget at ₹{int(product.price):,}"
    else:
        price_msg = f"priced at ₹{int(product.price):,}"

    discount_msg = f" with an active {int(product.discountPercentage)}% merchant offer" if product.discountPercentage > 15 else ""

    feat_str = " & ".join(product.features[:2])
    return f"This product achieved a recommendation score of {final_score}/100 because it is {price_msg}{discount_msg}, and scored highest in {top_labels}. It directly features key requested attributes ({feat_str}) with verified {product.rating}★ merchant reliability."

def score_product(product: Product, intent: UserIntent, weights: RankingWeights) -> ScoredProduct:
    raw_signals = calculate_raw_signals(product, intent)

    total_weight = (
        (weights.intentMatch or 0) +
        (weights.semanticSimilarity or 0) +
        (weights.offerValue or 0) +
        (weights.priceFit or 0) +
        (weights.qualitySignal or 0) +
        (weights.popularity or 0) +
        (weights.recency or 0) +
        (weights.merchantReliability or 0)
    )

    safe_total_weight = total_weight if total_weight > 0 else 100.0

    contributions: List[FeatureContribution] = [
        FeatureContribution(
            featureKey="intentMatch",
            label="Intent Match",
            weightPercent=int(round(((weights.intentMatch or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["intentMatch"],
            weightedPoints=((weights.intentMatch or 0) / safe_total_weight) * raw_signals["intentMatch"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["intentMatch"] >= 80 else ("negative" if raw_signals["intentMatch"] <= 50 else "neutral"),
            explanationNote="Strong alignment with search goal & category" if raw_signals["intentMatch"] >= 80 else "Partial category or keyword overlap",
        ),
        FeatureContribution(
            featureKey="semanticSimilarity",
            label="Semantic Similarity",
            weightPercent=int(round(((weights.semanticSimilarity or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["semanticSimilarity"],
            weightedPoints=((weights.semanticSimilarity or 0) / safe_total_weight) * raw_signals["semanticSimilarity"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["semanticSimilarity"] >= 80 else ("negative" if raw_signals["semanticSimilarity"] <= 50 else "neutral"),
            explanationNote="Key requested features and use cases identified" if raw_signals["semanticSimilarity"] >= 80 else "Moderate attribute similarity",
        ),
        FeatureContribution(
            featureKey="offerValue",
            label="Offer & Deal Value",
            weightPercent=int(round(((weights.offerValue or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["offerValue"],
            weightedPoints=((weights.offerValue or 0) / safe_total_weight) * raw_signals["offerValue"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["offerValue"] >= 80 else ("negative" if raw_signals["offerValue"] <= 50 else "neutral"),
            explanationNote=f"{int(product.discountPercentage)}% active merchant discount applied",
        ),
        FeatureContribution(
            featureKey="priceFit",
            label="Price & Budget Fit",
            weightPercent=int(round(((weights.priceFit or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["priceFit"],
            weightedPoints=((weights.priceFit or 0) / safe_total_weight) * raw_signals["priceFit"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["priceFit"] >= 85 else ("negative" if raw_signals["priceFit"] <= 50 else "neutral"),
            explanationNote=f"₹{int(product.price):,} vs budget ₹{int(intent.budgetMax):,}" if intent.budgetMax else "Fits normal price band",
        ),
        FeatureContribution(
            featureKey="qualitySignal",
            label="Quality & Rating",
            weightPercent=int(round(((weights.qualitySignal or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["qualitySignal"],
            weightedPoints=((weights.qualitySignal or 0) / safe_total_weight) * raw_signals["qualitySignal"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["qualitySignal"] >= 85 else ("negative" if raw_signals["qualitySignal"] <= 60 else "neutral"),
            explanationNote=f"Verified {product.rating}★ rating from {product.reviewCount} customer reviews",
        ),
        FeatureContribution(
            featureKey="popularity",
            label="Popularity & Demand",
            weightPercent=int(round(((weights.popularity or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["popularity"],
            weightedPoints=((weights.popularity or 0) / safe_total_weight) * raw_signals["popularity"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["popularity"] >= 85 else ("negative" if raw_signals["popularity"] <= 60 else "neutral"),
            explanationNote=f"Historical conversion velocity ({int(product.popularityScore)}/100)",
        ),
        FeatureContribution(
            featureKey="recency",
            label="Catalog Freshness",
            weightPercent=int(round(((weights.recency or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["recency"],
            weightedPoints=((weights.recency or 0) / safe_total_weight) * raw_signals["recency"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["recency"] >= 80 else "neutral",
            explanationNote=f"Updated catalog edition ({int(product.recencyScore)}/100)",
        ),
        FeatureContribution(
            featureKey="merchantReliability",
            label="Merchant Reliability",
            weightPercent=int(round(((weights.merchantReliability or 0) / safe_total_weight) * 100)),
            rawSignalScore=raw_signals["merchantReliability"],
            weightedPoints=((weights.merchantReliability or 0) / safe_total_weight) * raw_signals["merchantReliability"],
            contributionShare=0.0,
            sentiment="positive" if raw_signals["merchantReliability"] >= 90 else "neutral",
            explanationNote=f"{product.merchantName} ({int(product.merchantReliabilityScore)}/100 trust score)",
        ),
    ]

    total_weighted_points = sum(c.weightedPoints for c in contributions)
    final_score = min(100, max(10, int(round(total_weighted_points))))

    for c in contributions:
        c.contributionShare = float(round((c.weightedPoints / total_weighted_points) * 100, 1)) if total_weighted_points > 0 else 0.0

    sorted_by_points = sorted(contributions, key=lambda c: c.weightedPoints, reverse=True)
    top_positive = sorted_by_points[0].label if sorted_by_points else "Intent Match"

    sorted_by_raw_asc = sorted(contributions, key=lambda c: c.rawSignalScore)
    top_negative = sorted_by_raw_asc[0].label if (sorted_by_raw_asc and sorted_by_raw_asc[0].rawSignalScore < 70) else "None (Strong across all dimensions)"

    plain_explanation = generate_plain_explanation(product, intent, contributions, final_score)

    return ScoredProduct(
        product=product,
        finalScore=final_score,
        matchPercentage=min(99, max(25, int(round(final_score * 0.98)))),
        rank=1,
        featureContributions=contributions,
        topPositiveFactor=top_positive,
        topNegativeFactor=top_negative,
        plainExplanation=plain_explanation,
        isTopRecommendation=False,
    )

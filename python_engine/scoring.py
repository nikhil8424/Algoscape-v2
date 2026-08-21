"""
AlgoScape Python Commerce Engine - Exact Multi-Signal Scoring & Explainability
"""
import math
from typing import List, Dict, Tuple
from .models import Product, UserIntent, RankingWeights, ScoredProduct, FeatureContribution

def calculate_raw_signals(p: Product, intent: UserIntent) -> Dict[str, float]:
    """Calculates all 8 raw signals in [0, 100]."""
    
    # 1. Intent Match
    intent_score = 40.0
    if p.category.lower() == intent.category.lower():
        intent_score += 25.0
    if p.subcategory.lower() == intent.subcategory.lower():
        intent_score += 15.0
    
    q_tokens = [t for t in intent.rawQuery.lower().split() if len(t) > 2]
    p_text = f"{p.name} {p.brand} {p.description} {' '.join(p.features)} {' '.join(p.tags)}".lower()
    token_hits = sum(1 for t in q_tokens if t in p_text)
    token_ratio = (token_hits / len(q_tokens)) if q_tokens else 0.5
    intent_score += token_ratio * 20.0

    priority_hits = sum(1 for pr in intent.priorities if any(w in p_text for w in pr.lower().split() if len(w) > 3))
    intent_score += min(15.0, priority_hits * 6.0)
    intent_score = max(20.0, min(99.0, intent_score))

    # 2. Semantic Similarity
    semantic_score = 45.0
    tag_hits = sum(1 for tag in p.tags if tag.lower() in intent.rawQuery.lower() or tag.lower() in intent.purpose.lower())
    semantic_score += min(35.0, tag_hits * 10.0)

    if intent.purpose != 'General Shopping':
        purpose_words = [w for w in intent.purpose.lower().split() if len(w) > 3]
        if any(w in p_text for w in purpose_words):
            semantic_score += 15.0
    semantic_score = max(25.0, min(98.0, semantic_score))

    # 3. Offer & Deal Value
    offer_score = round(p.offerScore * 0.7 + p.discountPercentage * 1.0)
    offer_score = max(30.0, min(99.0, float(offer_score)))

    # 4. Price & Budget Fit
    b_max = max(100.0, intent.budgetMax)
    price = p.price
    if price <= b_max:
        price_ratio = price / b_max
        price_fit = 95.0 - abs(0.85 - price_ratio) * 20.0
    else:
        over_ratio = (price - b_max) / b_max
        price_fit = 75.0 - over_ratio * 150.0
    price_fit = max(15.0, min(99.0, price_fit))

    # 5. Quality Signal
    rating_norm = (p.rating / 5.0) * 40.0
    quality_score = round(p.qualityScore * 0.6 + rating_norm)
    quality_score = max(30.0, min(99.0, float(quality_score)))

    # 6. Popularity Demand
    popularity_score = float(p.popularityScore)

    # 7. Catalog Recency
    recency_score = float(p.recencyScore)

    # 8. Merchant Reliability
    merchant_reliability = float(p.merchantReliabilityScore)

    return {
        "intentMatch": intent_score,
        "semanticSimilarity": semantic_score,
        "offerValue": offer_score,
        "priceFit": price_fit,
        "qualitySignal": quality_score,
        "popularity": popularity_score,
        "recency": recency_score,
        "merchantReliability": merchant_reliability,
    }

def score_product(product: Product, intent: UserIntent, weights: RankingWeights) -> ScoredProduct:
    """Scores an individual product and calculates exact waterfall feature contributions."""
    raw = calculate_raw_signals(product, intent)
    w_dict = weights.to_dict()
    w_sum = sum(w_dict.values()) or 1.0

    contributions: List[FeatureContribution] = []
    labels = {
        "intentMatch": "Intent & Constraint Match",
        "semanticSimilarity": "Semantic & Feature Fit",
        "offerValue": "Deal & Discount Value",
        "priceFit": "Price & Budget Fit",
        "qualitySignal": "Quality & Sentiment Rating",
        "popularity": "Popularity & Demand Velocity",
        "recency": "Catalog Freshness & Recency",
        "merchantReliability": "Merchant Trust & Delivery SLA",
    }

    weighted_total = 0.0
    for key, raw_val in raw.items():
        w = w_dict.get(key, 0.0)
        norm_w = w / w_sum
        pts = norm_w * raw_val
        weighted_total += pts

        impact = "Moderate Driver"
        if pts >= 18.0 or raw_val >= 90.0:
            impact = "Positive Driver"
        elif pts <= 5.0 or raw_val <= 60.0:
            impact = "Minor / Constraining"

        contributions.append(FeatureContribution(
            dimension=key,
            label=labels.get(key, key),
            weight=w,
            rawScore=round(raw_val, 1),
            weightedPoints=round(pts, 1),
            impact=impact
        ))

    final_score = int(round(weighted_total))
    
    # Sort contributions by weighted points descending
    sorted_contribs = sorted(contributions, key=lambda c: c.weightedPoints, reverse=True)
    primary_driver = sorted_contribs[0].label if sorted_contribs else "Intent Match"
    
    # Find constraining factor
    lowest_contrib = min(contributions, key=lambda c: c.rawScore)
    constraining_factor = f"Lower {lowest_contrib.label} ({lowest_contrib.rawScore}/100)"

    return ScoredProduct(
        product=product,
        finalScore=final_score,
        rank=1,
        featureContributions=contributions,
        plainExplanation=product.plainExplanation,
        primaryDriver=primary_driver,
        constrainingFactor=constraining_factor
    )

def rank_products(catalog: List[Product], intent: UserIntent, weights: RankingWeights) -> List[ScoredProduct]:
    """Ranks an entire catalog with deterministic tie-breaking."""
    scored = [score_product(p, intent, weights) for p in catalog]
    
    # Tie breaking: 1. Final score desc, 2. Rating desc, 3. Price asc
    scored.sort(key=lambda s: (-s.finalScore, -s.product.rating, s.product.price))
    
    for idx, item in enumerate(scored):
        item.rank = idx + 1
        
    return scored

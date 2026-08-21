"""
AlgoScape Ranking Engine
Exact parity with /src/engine/scoring.ts rankProducts and compareProducts
"""
from typing import List
from ..data.models import Product, UserIntent, RankingWeights, ScoredProduct, ComparisonReport, AttributeDelta
from .scorer import score_product

def rank_products(products: List[Product], intent: UserIntent, weights: RankingWeights) -> List[ScoredProduct]:
    scored = [score_product(p, intent, weights) for p in products]

    # Sort descending by finalScore, then tie breaker: quality rating then lower price
    def sort_key(item: ScoredProduct):
        return (-item.finalScore, -item.product.rating, item.product.price)

    scored.sort(key=sort_key)

    for index, item in enumerate(scored):
        item.rank = index + 1
        item.isTopRecommendation = (index == 0)

    return scored

def compare_products(product_a: ScoredProduct, product_b: ScoredProduct) -> ComparisonReport:
    score_diff = product_a.finalScore - product_b.finalScore
    winner_id = product_a.product.id if score_diff >= 0 else product_b.product.id

    attribute_deltas: List[AttributeDelta] = []
    for feat_a in product_a.featureContributions:
        feat_b = next((f for f in product_b.featureContributions if f.featureKey == feat_a.featureKey), None)
        score_b = feat_b.rawSignalScore if feat_b else 0.0
        delta = feat_a.rawSignalScore - score_b
        winner = "A" if delta > 2 else ("B" if delta < -2 else "TIE")
        attribute_deltas.append(AttributeDelta(
            label=feat_a.label,
            scoreA=feat_a.rawSignalScore,
            scoreB=score_b,
            delta=delta,
            winner=winner
        ))

    winner_product = product_a if score_diff >= 0 else product_b
    runner_up_product = product_b if score_diff >= 0 else product_a

    decisive_factors = [d for d in attribute_deltas if abs(d.delta) >= 8]
    top_advantage_for_a = max(attribute_deltas, key=lambda d: d.delta, default=None)
    top_advantage_for_b = min(attribute_deltas, key=lambda d: d.delta, default=None)

    if score_diff > 0:
        b_label = top_advantage_for_b.label.lower() if (top_advantage_for_b and top_advantage_for_b.delta < 0) else "performance"
        a_label = top_advantage_for_a.label.lower() if top_advantage_for_a else "overall balance"
        a_pts = int(top_advantage_for_a.delta) if top_advantage_for_a else 0
        why_not_b = (
            f"{product_b.product.name} scored {product_b.finalScore}/100 (ranked #{product_b.rank}), trailing "
            f"{product_a.product.name} by {score_diff} points. While {product_b.product.name} exhibited competitive "
            f"{b_label}, {product_a.product.name} secured the #1 rank due to superior {a_label} "
            f"(+{a_pts} pts) and stronger alignment with your stated constraints."
        )
    else:
        why_not_b = f"{product_a.product.name} and {product_b.product.name} are closely tied, separated by only {abs(score_diff)} points based on current ranking weights."

    if decisive_factors:
        desc_factors_str = ", ".join(f"{d.label} (Δ {'+' if d.delta > 0 else ''}{int(d.delta)})" for d in decisive_factors)
    else:
        desc_factors_str = "Balanced multidimensional profile"

    verdict_summary = f"{winner_product.product.name} leads overall by +{abs(score_diff)} score points. Strongest discriminator: {desc_factors_str}."

    return ComparisonReport(
        productA=product_a,
        productB=product_b,
        scoreDifference=score_diff,
        winnerId=winner_id,
        attributeDeltas=attribute_deltas,
        verdictSummary=verdict_summary,
        whyNotBExplanation=why_not_b
    )

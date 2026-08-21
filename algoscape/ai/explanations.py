"""
AlgoScape Natural Language Explanation Generator
Creates plain-language mathematical attribution summaries and pairwise comparisons.
"""
from typing import List, Optional
from ..data.models import ScoredProduct, UserIntent, FeatureContribution, ComparisonReport

def explain_recommendation(product: ScoredProduct, intent: UserIntent) -> str:
    top_contributors = sorted(product.featureContributions, key=lambda c: c.weightedPoints, reverse=True)[:3]
    top_labels = ", ".join(c.label.lower() for c in top_contributors)

    if intent.budgetMax and product.product.price <= intent.budgetMax:
        price_msg = f"comfortably within your ₹{int(intent.budgetMax):,} budget at ₹{int(product.product.price):,}"
    else:
        price_msg = f"priced at ₹{int(product.product.price):,}"

    discount_msg = f" featuring an active {int(product.product.discountPercentage)}% merchant discount" if product.product.discountPercentage > 15 else ""

    return (
        f"{product.product.name} ranks #{product.rank} with a composite score of {product.finalScore}/100. "
        f"It is {price_msg}{discount_msg}, leading strongly in {top_labels}. "
        f"Merchant fulfillment is rated {product.product.rating}★ via {product.product.merchantName}."
    )

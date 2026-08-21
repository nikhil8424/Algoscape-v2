"""
AlgoScape Product Retrieval & Filtering Engine
Provides candidate filtering and search retrieval across catalog items.
"""
from typing import List, Optional
from ..data.models import Product, UserIntent

def retrieve_candidates(
    catalog: List[Product],
    intent: Optional[UserIntent] = None,
    category_filter: Optional[str] = None,
    merchant_filter: Optional[str] = None,
    max_budget: Optional[float] = None,
    min_rating: float = 0.0,
    search_text: str = ""
) -> List[Product]:
    results = catalog

    if category_filter and category_filter != "All Categories":
        results = [p for p in results if p.category.lower() == category_filter.lower()]

    if merchant_filter and merchant_filter != "All Merchants":
        results = [p for p in results if p.merchantName.lower() == merchant_filter.lower()]

    if max_budget and max_budget > 0:
        results = [p for p in results if p.price <= max_budget]

    if min_rating > 0.0:
        results = [p for p in results if p.rating >= min_rating]

    if search_text:
        st = search_text.lower()
        results = [
            p for p in results
            if st in p.name.lower() or st in p.description.lower() or any(st in t.lower() for t in p.tags)
        ]

    return results

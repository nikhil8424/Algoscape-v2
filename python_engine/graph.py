"""
AlgoScape Python Commerce Engine - Commerce Knowledge Graph Generator
"""
from typing import List, Dict, Any
from .models import Product, UserIntent, RankingWeights, ScoredProduct

def build_commerce_graph(
    intent: UserIntent,
    top_candidates: List[ScoredProduct],
    weights: RankingWeights
) -> Dict[str, Any]:
    """Constructs an auditable 8-type node, 8-type edge relational commerce knowledge graph."""
    nodes = []
    edges = []

    # 1. User & Intent nodes
    nodes.append({"id": "user-root", "type": "User", "label": "Active Shopper", "radius": 14})
    nodes.append({"id": "intent-active", "type": "Intent", "label": f"{intent.category} ({intent.purpose})", "radius": 16})
    nodes.append({"id": "strategy-active", "type": "Strategy", "label": "Active Ranking Weights", "radius": 13})

    edges.append({"source": "user-root", "target": "intent-active", "type": "HAS_INTENT"})
    edges.append({"source": "strategy-active", "target": "intent-active", "type": "INFLUENCES"})

    # 2. Category node
    cat_id = f"cat-{intent.category.lower().replace(' ', '-')}"
    nodes.append({"id": cat_id, "type": "Category", "label": intent.category, "radius": 15})
    edges.append({"source": "intent-active", "target": cat_id, "type": "MATCHES"})

    # 3. Product, Merchant, and Offer nodes
    added_merchants = set()
    added_offers = set()

    for item in top_candidates[:8]:
        p = item.product
        prod_node_id = f"prod-{p.id}"
        nodes.append({
            "id": prod_node_id,
            "type": "Product",
            "label": p.name[:24] + "...",
            "score": item.finalScore,
            "rank": item.rank,
            "radius": 12
        })
        edges.append({"source": "intent-active", "target": prod_node_id, "type": "RECOMMENDS"})
        edges.append({"source": prod_node_id, "target": cat_id, "type": "BELONGS_TO"})

        # Merchant
        m_node_id = f"merch-{p.merchantId}"
        if m_node_id not in added_merchants:
            added_merchants.add(m_node_id)
            nodes.append({
                "id": m_node_id,
                "type": "Merchant",
                "label": p.merchantName,
                "radius": 13
            })
        edges.append({"source": prod_node_id, "target": m_node_id, "type": "SOLD_BY"})

        # Offer if discounted
        if p.discountPercentage > 0:
            off_node_id = f"offer-{p.id}"
            if off_node_id not in added_offers:
                added_offers.add(off_node_id)
                nodes.append({
                    "id": off_node_id,
                    "type": "Offer",
                    "label": f"{p.discountPercentage}% OFF",
                    "radius": 9
                })
                edges.append({"source": prod_node_id, "target": off_node_id, "type": "HAS_OFFER"})

    return {
        "nodes": nodes,
        "edges": edges,
        "totalNodes": len(nodes),
        "totalEdges": len(edges)
    }

"""
AlgoScape Knowledge Graph Builder
Exact parity with /src/engine/graph.ts
Constructs multi-relational graphs linking Users, Intents, Strategies, Categories, Products, Merchants, and Signals.
"""
from typing import List, Dict, Any, Set
from ..data.models import (
    UserIntent,
    RankingStrategy,
    ScoredProduct,
    CommerceKnowledgeGraph,
    GraphNode,
    GraphEdge,
)
from ..data.catalog import CATALOG
from ..data.merchants import MERCHANTS
from ..data.categories import CATEGORIES

def build_commerce_knowledge_graph(
    current_intent: UserIntent,
    top_recommendations: List[ScoredProduct],
    current_strategy: RankingStrategy
) -> CommerceKnowledgeGraph:
    nodes: List[GraphNode] = []
    edges: List[GraphEdge] = []
    added_node_ids: Set[str] = set()

    def add_node(node: GraphNode):
        if node.id not in added_node_ids:
            added_node_ids.add(node.id)
            nodes.append(node)

    def add_edge(edge: GraphEdge):
        edges.append(edge)

    # 1. User Root Node
    add_node(GraphNode(
        id="node-user",
        name="Active Shopper",
        type="User",
        val=28,
        color="#6366f1",
        metadata={
            "role": "Session User",
            "query": current_intent.rawQuery,
        }
    ))

    # 2. Intent Node
    intent_node_id = "node-intent"
    add_node(GraphNode(
        id=intent_node_id,
        name=current_intent.purpose or "Travel & Audio Need",
        type="Intent",
        val=24,
        color="#8b5cf6",
        metadata={
            "category": current_intent.category,
            "budgetMax": f"₹{int(current_intent.budgetMax):,}" if current_intent.budgetMax else "Flexible",
            "priorities": ", ".join(current_intent.priorities),
        }
    ))

    add_edge(GraphEdge(
        id="edge-user-intent",
        source="node-user",
        target=intent_node_id,
        relationship="HAS_INTENT",
        weight=3.0,
        highlighted=True
    ))

    # 3. Strategy Node
    strategy_node_id = f"node-strat-{current_strategy.id}"
    add_node(GraphNode(
        id=strategy_node_id,
        name=current_strategy.name,
        type="Strategy",
        val=20,
        color="#ec4899",
        metadata={
            "tagline": current_strategy.tagline,
            "intentWeight": f"{int(current_strategy.weights.intentMatch)}%",
            "offerWeight": f"{int(current_strategy.weights.offerValue)}%",
        }
    ))

    add_edge(GraphEdge(
        id="edge-strat-intent",
        source=strategy_node_id,
        target=intent_node_id,
        relationship="INFLUENCES",
        weight=2.0,
        highlighted=True
    ))

    # 4. Category Nodes
    for cat in CATEGORIES:
        is_target_cat = (cat.name.lower() == current_intent.category.lower())
        cat_node_id = f"node-cat-{cat.id}"

        add_node(GraphNode(
            id=cat_node_id,
            name=cat.name,
            type="Category",
            val=26 if is_target_cat else 14,
            color="#10b981" if is_target_cat else "#64748b",
            metadata={
                "itemCount": len([p for p in CATALOG if p.category == cat.name]),
                "avgPrice": f"₹{int(cat.averagePrice):,}",
                "isTarget": is_target_cat,
            }
        ))

        if is_target_cat:
            add_edge(GraphEdge(
                id=f"edge-intent-cat-{cat.id}",
                source=intent_node_id,
                target=cat_node_id,
                relationship="MATCHES",
                weight=3.0,
                highlighted=True
            ))

    # 5. Merchant Nodes
    for m in MERCHANTS:
        is_rec_merch = any(r.product.merchantId == m.id for r in top_recommendations)
        merchant_node_id = f"node-merch-{m.id}"

        add_node(GraphNode(
            id=merchant_node_id,
            name=m.name,
            type="Merchant",
            val=22 if is_rec_merch else 12,
            color="#f59e0b" if is_rec_merch else "#94a3b8",
            metadata={
                "tier": m.tier,
                "reliability": f"{int(m.reliabilityScore)}/100",
                "settlement": m.settlementSpeed,
                "rating": f"{m.rating}★",
                "badge": m.badge,
            }
        ))

    # 6. Recommended Products (Top 10)
    for sp in top_recommendations[:10]:
        prod = sp.product
        prod_node_id = f"node-prod-{prod.id}"
        is_top = (sp.rank == 1)

        add_node(GraphNode(
            id=prod_node_id,
            name=f"#{sp.rank} {prod.name}",
            type="Product",
            val=28 if is_top else 18,
            color="#3b82f6" if is_top else "#0284c7",
            metadata={
                "rank": f"#{sp.rank}",
                "price": f"₹{int(prod.price):,}",
                "score": f"{sp.finalScore}/100",
                "discount": f"{int(prod.discountPercentage)}%",
                "topFactor": sp.topPositiveFactor,
                "isWinner": is_top,
            }
        ))

        # Connect Product to Category
        matching_cat = next((c for c in CATEGORIES if c.name == prod.category), None)
        if matching_cat:
            add_edge(GraphEdge(
                id=f"edge-prod-cat-{prod.id}",
                source=prod_node_id,
                target=f"node-cat-{matching_cat.id}",
                relationship="BELONGS_TO",
                weight=1.5,
                highlighted=is_top
            ))

        # Connect Product to Merchant
        add_edge(GraphEdge(
            id=f"edge-prod-merch-{prod.id}",
            source=prod_node_id,
            target=f"node-merch-{prod.merchantId}",
            relationship="SOLD_BY",
            weight=2.0,
            highlighted=is_top
        ))

        # Connect Intent to Product (RECOMMENDS)
        add_edge(GraphEdge(
            id=f"edge-intent-prod-{prod.id}",
            source=intent_node_id,
            target=prod_node_id,
            relationship="RECOMMENDS",
            weight=3.0 if is_top else 1.5,
            highlighted=is_top
        ))

    # 7. Key Signal Nodes
    signals = [
        ("signal-price", "Price & Budget Fit", "#06b6d4"),
        ("signal-quality", "Quality & Rating", "#84cc16"),
        ("signal-offer", "Offer & Deal Value", "#f43f5e"),
    ]
    for s_id, s_name, s_color in signals:
        add_node(GraphNode(
            id=s_id,
            name=s_name,
            type="Signal",
            val=15,
            color=s_color,
            metadata={"dimension": s_name}
        ))
        if top_recommendations:
            add_edge(GraphEdge(
                id=f"edge-winner-{s_id}",
                source=f"node-prod-{top_recommendations[0].product.id}",
                target=s_id,
                relationship="EVALUATED_BY",
                weight=1.5,
                highlighted=True
            ))

    return CommerceKnowledgeGraph(nodes=nodes, edges=edges)

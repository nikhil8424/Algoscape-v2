import { CommerceKnowledgeGraph, GraphNode, GraphEdge, ScoredProduct, UserIntent, RankingStrategy } from '../types';
import { CATALOG } from '../data/catalog';
import { MERCHANTS } from '../data/merchants';
import { CATEGORIES } from '../data/categories';

export function buildCommerceKnowledgeGraph(
  currentIntent: UserIntent,
  topRecommendations: ScoredProduct[],
  currentStrategy: RankingStrategy
): CommerceKnowledgeGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const addedNodeIds = new Set<string>();

  function addNode(node: GraphNode) {
    if (!addedNodeIds.has(node.id)) {
      addedNodeIds.add(node.id);
      nodes.push(node);
    }
  }

  function addEdge(edge: GraphEdge) {
    edges.push(edge);
  }

  // 1. User Root Node
  addNode({
    id: 'node-user',
    name: 'Active Shopper',
    type: 'User',
    val: 28,
    color: '#6366f1', // Indigo
    metadata: {
      role: 'Session User',
      query: currentIntent.rawQuery,
    },
  });

  // 2. Intent Node
  const intentNodeId = 'node-intent';
  addNode({
    id: intentNodeId,
    name: currentIntent.purpose || 'Travel & Audio Need',
    type: 'Intent',
    val: 24,
    color: '#8b5cf6', // Violet
    metadata: {
      category: currentIntent.category,
      budgetMax: `₹${currentIntent.budgetMax?.toLocaleString('en-IN') || 'Flexible'}`,
      priorities: currentIntent.priorities.join(', '),
    },
  });

  addEdge({
    id: 'edge-user-intent',
    source: 'node-user',
    target: intentNodeId,
    relationship: 'HAS_INTENT',
    weight: 3,
    highlighted: true,
  });

  // 3. Strategy Node
  const strategyNodeId = `node-strat-${currentStrategy.id}`;
  addNode({
    id: strategyNodeId,
    name: currentStrategy.name,
    type: 'Strategy',
    val: 20,
    color: '#ec4899', // Pink
    metadata: {
      tagline: currentStrategy.tagline,
      intentWeight: `${currentStrategy.weights.intentMatch}%`,
      offerWeight: `${currentStrategy.weights.offerValue}%`,
    },
  });

  addEdge({
    id: 'edge-strat-intent',
    source: strategyNodeId,
    target: intentNodeId,
    relationship: 'INFLUENCES',
    weight: 2,
    highlighted: true,
  });

  // 4. Category Nodes (Active category + top neighbors)
  CATEGORIES.forEach(cat => {
    const isTargetCategory = cat.name.toLowerCase() === currentIntent.category.toLowerCase();
    const catNodeId = `node-cat-${cat.id}`;

    addNode({
      id: catNodeId,
      name: cat.name,
      type: 'Category',
      val: isTargetCategory ? 26 : 14,
      color: isTargetCategory ? '#10b981' : '#64748b', // Emerald for target, slate for rest
      metadata: {
        itemCount: CATALOG.filter(p => p.category === cat.name).length,
        avgPrice: `₹${cat.averagePrice.toLocaleString('en-IN')}`,
        isTarget: isTargetCategory,
      },
    });

    if (isTargetCategory) {
      addEdge({
        id: `edge-intent-cat-${cat.id}`,
        source: intentNodeId,
        target: catNodeId,
        relationship: 'MATCHES',
        weight: 3,
        highlighted: true,
      });
    }
  });

  // 5. Merchant Nodes
  MERCHANTS.forEach(m => {
    const isRecommendedMerchant = topRecommendations.some(r => r.product.merchantId === m.id);
    const merchantNodeId = `node-merch-${m.id}`;

    addNode({
      id: merchantNodeId,
      name: m.name,
      type: 'Merchant',
      val: isRecommendedMerchant ? 22 : 12,
      color: isRecommendedMerchant ? '#f59e0b' : '#94a3b8', // Amber / slate
      metadata: {
        tier: m.tier,
        reliability: `${m.reliabilityScore}/100`,
        settlement: m.settlementSpeed,
        rating: `${m.rating}★`,
        badge: m.badge,
      },
    });
  });

  // 6. Recommended Products & Top Candidates
  const productsToGraph = topRecommendations.slice(0, 10);

  productsToGraph.forEach((sp, idx) => {
    const p = sp.product;
    const prodNodeId = `node-prod-${p.id}`;
    const isTopWinner = idx === 0;

    addNode({
      id: prodNodeId,
      name: p.name,
      type: 'Product',
      category: p.category,
      val: isTopWinner ? 30 : Math.max(16, 26 - idx * 2),
      color: isTopWinner ? '#06b6d4' : '#3b82f6', // Cyan for #1, Blue for rest
      metadata: {
        rank: `#${sp.rank}`,
        score: `${sp.finalScore}/100`,
        price: `₹${p.price.toLocaleString('en-IN')}`,
        discount: `${p.discountPercentage}% OFF`,
        merchant: p.merchantName,
        rating: `${p.rating}★`,
        isWinner: isTopWinner,
      },
    });

    // Intent -> Recommends -> Product
    addEdge({
      id: `edge-rec-${p.id}`,
      source: intentNodeId,
      target: prodNodeId,
      relationship: 'RECOMMENDS',
      weight: isTopWinner ? 4 : 2,
      highlighted: isTopWinner,
    });

    // Product -> BelongsTo -> Category
    const catObj = CATEGORIES.find(c => c.name === p.category);
    if (catObj) {
      addEdge({
        id: `edge-prod-cat-${p.id}`,
        source: prodNodeId,
        target: `node-cat-${catObj.id}`,
        relationship: 'BELONGS_TO',
        weight: 2,
        highlighted: isTopWinner,
      });
    }

    // Product -> SoldBy -> Merchant
    addEdge({
      id: `edge-prod-merch-${p.id}`,
      source: prodNodeId,
      target: `node-merch-${p.merchantId}`,
      relationship: 'SOLD_BY',
      weight: 2,
      highlighted: isTopWinner,
    });

    // 7. Offer Node for High Discount items
    if (p.discountPercentage >= 20) {
      const offerNodeId = `node-offer-${p.id}`;
      addNode({
        id: offerNodeId,
        name: `${p.discountPercentage}% Merchant Discount`,
        type: 'Offer',
        val: 14,
        color: '#f97316', // Orange
        metadata: {
          savings: `Save ₹${(p.originalPrice - p.price).toLocaleString('en-IN')}`,
          originalPrice: `₹${p.originalPrice.toLocaleString('en-IN')}`,
        },
      });

      addEdge({
        id: `edge-prod-offer-${p.id}`,
        source: prodNodeId,
        target: offerNodeId,
        relationship: 'HAS_OFFER',
        weight: 2,
        highlighted: isTopWinner,
      });
    }

    // 8. Key Feature Nodes for Top Product
    if (isTopWinner && p.features) {
      p.features.slice(0, 3).forEach((feat, fIdx) => {
        const featNodeId = `node-feat-${p.id}-${fIdx}`;
        addNode({
          id: featNodeId,
          name: feat,
          type: 'Feature',
          val: 12,
          color: '#14b8a6', // Teal
          metadata: {
            parentProduct: p.name,
          },
        });

        addEdge({
          id: `edge-prod-feat-${p.id}-${fIdx}`,
          source: prodNodeId,
          target: featNodeId,
          relationship: 'MATCHES',
          weight: 1,
          highlighted: true,
        });
      });
    }
  });

  // 9. Similar-To Edges between top candidate products
  for (let i = 0; i < productsToGraph.length - 1; i++) {
    const p1 = productsToGraph[i].product;
    const p2 = productsToGraph[i + 1].product;
    if (p1.category === p2.category) {
      addEdge({
        id: `edge-sim-${p1.id}-${p2.id}`,
        source: `node-prod-${p1.id}`,
        target: `node-prod-${p2.id}`,
        relationship: 'SIMILAR_TO',
        weight: 1,
        highlighted: false,
      });
    }
  }

  return { nodes, edges };
}

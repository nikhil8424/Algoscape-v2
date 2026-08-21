import { Product, UserIntent, RankingWeights, ScoredProduct, FeatureContribution, ComparisonReport } from '../types';

export function calculateRawSignals(product: Product, intent: UserIntent): {
  intentMatch: number;
  semanticSimilarity: number;
  offerValue: number;
  priceFit: number;
  qualitySignal: number;
  popularity: number;
  recency: number;
  merchantReliability: number;
} {
  const queryLower = (intent.rawQuery || '').toLowerCase();
  const catLower = (intent.category || '').toLowerCase();
  const subcatLower = (intent.subcategory || '').toLowerCase();
  const prodNameLower = product.name.toLowerCase();
  const prodCatLower = product.category.toLowerCase();
  const prodSubcatLower = product.subcategory.toLowerCase();
  const prodDescLower = product.description.toLowerCase();
  const prodTags = product.tags.map(t => t.toLowerCase());

  // 1. Intent Match (0-100)
  let intentScore = 50;
  // Category match
  if (prodCatLower.includes(catLower) || catLower.includes(prodCatLower)) {
    intentScore += 25;
  }
  if (subcatLower && (prodSubcatLower.includes(subcatLower) || subcatLower.includes(prodSubcatLower))) {
    intentScore += 15;
  }
  // Keywords in query matched to product title / tags
  const keywords = queryLower.split(/\s+/).filter(w => w.length > 2 && !['for', 'the', 'and', 'with', 'under', 'need', 'find', 'looking', 'best', 'good'].includes(w));
  let matchedKeywords = 0;
  for (const kw of keywords) {
    if (prodNameLower.includes(kw) || prodTags.some(t => t.includes(kw)) || prodDescLower.includes(kw)) {
      matchedKeywords++;
    }
  }
  if (keywords.length > 0) {
    const keywordRatio = matchedKeywords / keywords.length;
    intentScore += keywordRatio * 20;
  }
  // Priority feature alignment
  if (intent.priorities && intent.priorities.length > 0) {
    let priorityMatches = 0;
    for (const priority of intent.priorities) {
      const pLower = priority.toLowerCase();
      if (product.features.some(f => f.toLowerCase().includes(pLower)) || prodTags.some(t => t.includes(pLower)) || prodDescLower.includes(pLower)) {
        priorityMatches++;
      }
    }
    intentScore += (priorityMatches / intent.priorities.length) * 15;
  }
  intentScore = Math.min(99, Math.max(20, Math.round(intentScore)));

  // 2. Semantic Similarity (0-100)
  let semanticScore = 55;
  let featureHits = 0;
  const targetTerms = [...(intent.preferredAttributes || []), ...(intent.priorities || []), intent.purpose];
  for (const term of targetTerms) {
    if (!term) continue;
    const tLower = term.toLowerCase();
    if (product.features.some(f => f.toLowerCase().includes(tLower)) || prodDescLower.includes(tLower) || prodTags.some(t => t.includes(tLower))) {
      featureHits++;
    }
  }
  if (targetTerms.length > 0) {
    semanticScore += Math.min(35, (featureHits / targetTerms.length) * 40);
  }
  // Purpose match bonus
  if (intent.purpose && (prodDescLower.includes(intent.purpose.toLowerCase()) || product.useCases?.some(u => u.toLowerCase().includes(intent.purpose.toLowerCase())))) {
    semanticScore += 10;
  }
  semanticScore = Math.min(98, Math.max(25, Math.round(semanticScore)));

  // 3. Offer Value (0-100)
  const offerScore = Math.min(99, Math.max(30, Math.round(product.offerScore * 0.7 + product.discountPercentage * 1.0)));

  // 4. Price Fit (0-100)
  let priceFitScore = 70;
  if (intent.budgetMax && intent.budgetMax > 0) {
    if (product.price <= intent.budgetMax) {
      // Under budget: reward getting close to sweet-spot (60%-95% of budget)
      const ratio = product.price / intent.budgetMax;
      if (ratio >= 0.6 && ratio <= 0.98) {
        priceFitScore = 95 - Math.abs(0.85 - ratio) * 20;
      } else if (ratio < 0.6) {
        priceFitScore = 80 + ratio * 15; // Still very good, just cheaper
      } else {
        priceFitScore = 90;
      }
    } else {
      // Over budget: penalize proportionally
      const overRatio = (product.price - intent.budgetMax) / intent.budgetMax;
      priceFitScore = Math.max(15, 75 - overRatio * 150);
    }
  }
  priceFitScore = Math.min(99, Math.max(15, Math.round(priceFitScore)));

  // 5. Quality Signal (0-100)
  const qualityScore = Math.min(99, Math.max(30, Math.round(product.qualityScore * 0.6 + (product.rating / 5) * 40)));

  // 6. Popularity (0-100)
  const popularityScore = product.popularityScore;

  // 7. Recency (0-100)
  const recencyScore = product.recencyScore;

  // 8. Merchant Reliability (0-100)
  const merchantReliabilityScore = product.merchantReliabilityScore;

  return {
    intentMatch: intentScore,
    semanticSimilarity: semanticScore,
    offerValue: offerScore,
    priceFit: priceFitScore,
    qualitySignal: qualityScore,
    popularity: popularityScore,
    recency: recencyScore,
    merchantReliability: merchantReliabilityScore,
  };
}

export function scoreProduct(product: Product, intent: UserIntent, weights: RankingWeights): ScoredProduct {
  const rawSignals = calculateRawSignals(product, intent);

  const totalWeight =
    (weights.intentMatch || 0) +
    (weights.semanticSimilarity || 0) +
    (weights.offerValue || 0) +
    (weights.priceFit || 0) +
    (weights.qualitySignal || 0) +
    (weights.popularity || 0) +
    (weights.recency || 0) +
    (weights.merchantReliability || 0);

  const safeTotalWeight = totalWeight > 0 ? totalWeight : 100;

  const contributions: FeatureContribution[] = [
    {
      featureKey: 'intentMatch',
      label: 'Intent Match',
      weightPercent: Math.round(((weights.intentMatch || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.intentMatch,
      weightedPoints: ((weights.intentMatch || 0) / safeTotalWeight) * rawSignals.intentMatch,
      contributionShare: 0,
      sentiment: rawSignals.intentMatch >= 80 ? 'positive' : rawSignals.intentMatch <= 50 ? 'negative' : 'neutral',
      explanationNote: rawSignals.intentMatch >= 80 ? 'Strong alignment with search goal & category' : 'Partial category or keyword overlap',
    },
    {
      featureKey: 'semanticSimilarity',
      label: 'Semantic Similarity',
      weightPercent: Math.round(((weights.semanticSimilarity || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.semanticSimilarity,
      weightedPoints: ((weights.semanticSimilarity || 0) / safeTotalWeight) * rawSignals.semanticSimilarity,
      contributionShare: 0,
      sentiment: rawSignals.semanticSimilarity >= 80 ? 'positive' : rawSignals.semanticSimilarity <= 50 ? 'negative' : 'neutral',
      explanationNote: rawSignals.semanticSimilarity >= 80 ? 'Key requested features and use cases identified' : 'Moderate attribute similarity',
    },
    {
      featureKey: 'offerValue',
      label: 'Offer & Deal Value',
      weightPercent: Math.round(((weights.offerValue || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.offerValue,
      weightedPoints: ((weights.offerValue || 0) / safeTotalWeight) * rawSignals.offerValue,
      contributionShare: 0,
      sentiment: rawSignals.offerValue >= 80 ? 'positive' : rawSignals.offerValue <= 50 ? 'negative' : 'neutral',
      explanationNote: `${product.discountPercentage}% active merchant discount applied`,
    },
    {
      featureKey: 'priceFit',
      label: 'Price & Budget Fit',
      weightPercent: Math.round(((weights.priceFit || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.priceFit,
      weightedPoints: ((weights.priceFit || 0) / safeTotalWeight) * rawSignals.priceFit,
      contributionShare: 0,
      sentiment: rawSignals.priceFit >= 85 ? 'positive' : rawSignals.priceFit <= 50 ? 'negative' : 'neutral',
      explanationNote: intent.budgetMax ? `₹${product.price.toLocaleString('en-IN')} vs budget ₹${intent.budgetMax.toLocaleString('en-IN')}` : 'Fits normal price band',
    },
    {
      featureKey: 'qualitySignal',
      label: 'Quality & Rating',
      weightPercent: Math.round(((weights.qualitySignal || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.qualitySignal,
      weightedPoints: ((weights.qualitySignal || 0) / safeTotalWeight) * rawSignals.qualitySignal,
      contributionShare: 0,
      sentiment: rawSignals.qualitySignal >= 85 ? 'positive' : rawSignals.qualitySignal <= 60 ? 'negative' : 'neutral',
      explanationNote: `Verified ${product.rating}★ rating from ${product.reviewCount} customer reviews`,
    },
    {
      featureKey: 'popularity',
      label: 'Popularity & Demand',
      weightPercent: Math.round(((weights.popularity || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.popularity,
      weightedPoints: ((weights.popularity || 0) / safeTotalWeight) * rawSignals.popularity,
      contributionShare: 0,
      sentiment: rawSignals.popularity >= 85 ? 'positive' : rawSignals.popularity <= 60 ? 'negative' : 'neutral',
      explanationNote: `Historical conversion velocity (${product.popularityScore}/100)`,
    },
    {
      featureKey: 'recency',
      label: 'Catalog Freshness',
      weightPercent: Math.round(((weights.recency || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.recency,
      weightedPoints: ((weights.recency || 0) / safeTotalWeight) * rawSignals.recency,
      contributionShare: 0,
      sentiment: rawSignals.recency >= 80 ? 'positive' : 'neutral',
      explanationNote: `Updated catalog edition (${product.recencyScore}/100)`,
    },
    {
      featureKey: 'merchantReliability',
      label: 'Merchant Reliability',
      weightPercent: Math.round(((weights.merchantReliability || 0) / safeTotalWeight) * 100),
      rawSignalScore: rawSignals.merchantReliability,
      weightedPoints: ((weights.merchantReliability || 0) / safeTotalWeight) * rawSignals.merchantReliability,
      contributionShare: 0,
      sentiment: rawSignals.merchantReliability >= 90 ? 'positive' : 'neutral',
      explanationNote: `${product.merchantName} (${product.merchantReliabilityScore}/100 trust score)`,
    },
  ];

  const totalWeightedPoints = contributions.reduce((sum, c) => sum + c.weightedPoints, 0);
  const finalScore = Math.min(100, Math.max(10, Math.round(totalWeightedPoints)));

  // Calculate contribution share (%)
  for (const c of contributions) {
    c.contributionShare = totalWeightedPoints > 0 ? Number(((c.weightedPoints / totalWeightedPoints) * 100).toFixed(1)) : 0;
  }

  // Sort contributions to find top drivers
  const sortedByPoints = [...contributions].sort((a, b) => b.weightedPoints - a.weightedPoints);
  const topPositive = sortedByPoints[0]?.label || 'Intent Match';

  const sortedByRawAsc = [...contributions].sort((a, b) => a.rawSignalScore - b.rawSignalScore);
  const topNegative = sortedByRawAsc[0]?.rawSignalScore < 70 ? sortedByRawAsc[0].label : 'None (Strong across all dimensions)';

  // Build deterministic plain-language explanation
  const plainExplanation = generatePlainExplanation(product, intent, contributions, finalScore);

  return {
    product,
    finalScore,
    matchPercentage: Math.min(99, Math.max(25, Math.round(finalScore * 0.98))),
    rank: 1, // Will be set by ranker
    featureContributions: contributions,
    topPositiveFactor: topPositive,
    topNegativeFactor: topNegative,
    plainExplanation,
    isTopRecommendation: false,
  };
}

export function rankProducts(products: Product[], intent: UserIntent, weights: RankingWeights): ScoredProduct[] {
  const scored = products.map(p => scoreProduct(p, intent, weights));

  // Sort descending by finalScore
  scored.sort((a, b) => {
    if (b.finalScore !== a.finalScore) {
      return b.finalScore - a.finalScore;
    }
    // Tie breaker: quality rating then lower price
    if (b.product.rating !== a.product.rating) {
      return b.product.rating - a.product.rating;
    }
    return a.product.price - b.product.price;
  });

  // Assign ranks
  scored.forEach((item, index) => {
    item.rank = index + 1;
    item.isTopRecommendation = index === 0;
  });

  return scored;
}

export function compareProducts(productA: ScoredProduct, productB: ScoredProduct): ComparisonReport {
  const scoreDiff = productA.finalScore - productB.finalScore;
  const winnerId = scoreDiff >= 0 ? productA.product.id : productB.product.id;

  const attributeDeltas = productA.featureContributions.map(featA => {
    const featB = productB.featureContributions.find(f => f.featureKey === featA.featureKey);
    const scoreB = featB ? featB.rawSignalScore : 0;
    const delta = featA.rawSignalScore - scoreB;
    return {
      label: featA.label,
      scoreA: featA.rawSignalScore,
      scoreB,
      delta,
      winner: delta > 2 ? ('A' as const) : delta < -2 ? ('B' as const) : ('TIE' as const),
    };
  });

  const winnerProduct = scoreDiff >= 0 ? productA : productB;
  const runnerUpProduct = scoreDiff >= 0 ? productB : productA;

  const decisiveFactors = attributeDeltas.filter(d => Math.abs(d.delta) >= 8);
  const topAdvantageForA = attributeDeltas.sort((a, b) => b.delta - a.delta)[0];
  const topAdvantageForB = attributeDeltas.sort((a, b) => a.delta - b.delta)[0];

  let whyNotBExplanation = '';
  if (scoreDiff > 0) {
    whyNotBExplanation = `${productB.product.name} scored ${productB.finalScore}/100 (ranked #${productB.rank}), trailing ${productA.product.name} by ${scoreDiff} points. While ${productB.product.name} exhibited competitive ${topAdvantageForB && topAdvantageForB.delta < 0 ? topAdvantageForB.label.toLowerCase() : 'performance'}, ${productA.product.name} secured the #1 rank due to superior ${topAdvantageForA ? topAdvantageForA.label.toLowerCase() : 'overall balance'} (+${topAdvantageForA?.delta || 0} pts) and stronger alignment with your stated constraints.`;
  } else {
    whyNotBExplanation = `${productA.product.name} and ${productB.product.name} are closely tied, separated by only ${Math.abs(scoreDiff)} points based on current ranking weights.`;
  }

  const verdictSummary = `${winnerProduct.product.name} leads overall by +${Math.abs(scoreDiff)} score points. Strongest discriminator: ${decisiveFactors.length > 0 ? decisiveFactors.map(d => `${d.label} (Δ ${d.delta > 0 ? '+' : ''}${d.delta})`).join(', ') : 'Balanced multidimensional profile'}.`;

  return {
    productA,
    productB,
    scoreDifference: scoreDiff,
    winnerId,
    attributeDeltas,
    verdictSummary,
    whyNotBExplanation,
  };
}

function generatePlainExplanation(product: Product, intent: UserIntent, contributions: FeatureContribution[], finalScore: number): string {
  const topContributors = [...contributions].sort((a, b) => b.weightedPoints - a.weightedPoints).slice(0, 3);
  const topLabels = topContributors.map(c => c.label.toLowerCase()).join(', ');

  const priceMsg = intent.budgetMax && product.price <= intent.budgetMax
    ? `comfortably under your ₹${intent.budgetMax.toLocaleString('en-IN')} budget at ₹${product.price.toLocaleString('en-IN')}`
    : `priced at ₹${product.price.toLocaleString('en-IN')}`;

  const discountMsg = product.discountPercentage > 15
    ? ` with an active ${product.discountPercentage}% merchant offer`
    : '';

  return `This product achieved a recommendation score of ${finalScore}/100 because it is ${priceMsg}${discountMsg}, and scored highest in ${topLabels}. It directly features key requested attributes (${product.features.slice(0, 2).join(' & ')}) with verified ${product.rating}★ merchant reliability.`;
}

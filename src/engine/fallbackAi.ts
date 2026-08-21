import { UserIntent, ScoredProduct, GrowthMetrics, RankingStrategy } from '../types';
import { CATEGORIES } from '../data/categories';

export function extractIntentDeterministic(query: string): UserIntent {
  const queryLower = query.toLowerCase();

  // 1. Budget extraction
  let budgetMax = 5000;
  const budgetMatchK = queryLower.match(/(?:under|below|less than|within|budget of)?\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*k\b/i);
  const budgetMatchNum = queryLower.match(/(?:under|below|less than|within|budget of)?\s*(?:rs\.?|inr|₹)?\s*(\d{1,3}(?:,\d{3})+|\d{3,6})\b/i);

  if (budgetMatchK && budgetMatchK[1]) {
    budgetMax = parseFloat(budgetMatchK[1]) * 1000;
  } else if (budgetMatchNum && budgetMatchNum[1]) {
    budgetMax = parseInt(budgetMatchNum[1].replace(/,/g, ''), 10);
  } else if (queryLower.includes('laptop') || queryLower.includes('programming')) {
    budgetMax = 70000;
  } else if (queryLower.includes('monitor') || queryLower.includes('study tablet')) {
    budgetMax = 30000;
  } else if (queryLower.includes('espresso') || queryLower.includes('coffee')) {
    budgetMax = 15000;
  } else if (queryLower.includes('shoes') || queryLower.includes('running')) {
    budgetMax = 5000;
  } else if (queryLower.includes('headphone') || queryLower.includes('audio') || queryLower.includes('earphone')) {
    budgetMax = 5000;
  }

  // 2. Category & Subcategory detection
  let detectedCategory = 'Electronics';
  let detectedSubcategory = 'Headphones';

  if (queryLower.includes('laptop') || queryLower.includes('coding') || queryLower.includes('programming') || queryLower.includes('macbook') || queryLower.includes('computer')) {
    detectedCategory = 'Electronics';
    detectedSubcategory = 'Laptops';
  } else if (queryLower.includes('headphone') || queryLower.includes('earbud') || queryLower.includes('audio') || queryLower.includes('anc') || queryLower.includes('earphone')) {
    detectedCategory = 'Electronics';
    detectedSubcategory = 'Headphones';
  } else if (queryLower.includes('shoe') || queryLower.includes('running') || queryLower.includes('sneaker') || queryLower.includes('marathon') || queryLower.includes('gym') || queryLower.includes('fitness')) {
    detectedCategory = 'Fitness & Sports';
    detectedSubcategory = 'Running Shoes';
  } else if (queryLower.includes('coffee') || queryLower.includes('espresso') || queryLower.includes('latte') || queryLower.includes('kettle') || queryLower.includes('purifier') || queryLower.includes('kitchen') || queryLower.includes('lamp')) {
    detectedCategory = 'Home & Kitchen';
    detectedSubcategory = queryLower.includes('coffee') || queryLower.includes('espresso') ? 'Espresso Makers' : 'Air Purifiers';
  } else if (queryLower.includes('gaming') || queryLower.includes('mouse') || queryLower.includes('keyboard') || queryLower.includes('switch') || queryLower.includes('esports')) {
    detectedCategory = 'Gaming';
    detectedSubcategory = queryLower.includes('keyboard') ? 'Mechanical Keyboards' : 'Gaming Mice';
  } else if (queryLower.includes('tablet') || queryLower.includes('stylus') || queryLower.includes('study') || queryLower.includes('e-reader') || queryLower.includes('kindle') || queryLower.includes('book')) {
    detectedCategory = 'Education & Study';
    detectedSubcategory = 'Tablets';
  } else if (queryLower.includes('backpack') || queryLower.includes('luggage') || queryLower.includes('travel') || queryLower.includes('cabin') || queryLower.includes('duffel')) {
    detectedCategory = 'Travel & Luggage';
    detectedSubcategory = 'Backpacks';
  } else if (queryLower.includes('wallet') || queryLower.includes('magsafe') || queryLower.includes('card') || queryLower.includes('dock') || queryLower.includes('cable')) {
    detectedCategory = 'Accessories';
    detectedSubcategory = 'Wallets';
  } else if (queryLower.includes('trimmer') || queryLower.includes('beard') || queryLower.includes('grooming') || queryLower.includes('skincare') || queryLower.includes('serum')) {
    detectedCategory = 'Beauty & Grooming';
    detectedSubcategory = 'Beard Trimmers';
  }

  // 3. Purpose extraction
  let purpose = 'General Shopping';
  if (queryLower.includes('travel') || queryLower.includes('flight') || queryLower.includes('commute')) {
    purpose = 'Travel';
  } else if (queryLower.includes('programming') || queryLower.includes('coding') || queryLower.includes('developer') || queryLower.includes('software')) {
    purpose = 'Software Development & College';
  } else if (queryLower.includes('running') || queryLower.includes('marathon') || queryLower.includes('beginner')) {
    purpose = 'Daily Road Running';
  } else if (queryLower.includes('coffee') || queryLower.includes('barista') || queryLower.includes('espresso')) {
    purpose = 'Artisanal Home Coffee Brewing';
  } else if (queryLower.includes('study') || queryLower.includes('notes') || queryLower.includes('reading')) {
    purpose = 'Academic Study & Digital Note Taking';
  } else if (queryLower.includes('gaming') || queryLower.includes('fps') || queryLower.includes('esports')) {
    purpose = 'Competitive Gaming';
  }

  // 4. Priorities & Attributes
  const priorities: string[] = [];
  if (queryLower.includes('noise') || queryLower.includes('anc')) priorities.push('Noise cancellation');
  if (queryLower.includes('battery') || queryLower.includes('long')) priorities.push('Endurance battery life');
  if (queryLower.includes('portable') || queryLower.includes('foldable') || queryLower.includes('lightweight') || queryLower.includes('compact')) priorities.push('Portability & compact form');
  if (queryLower.includes('cushion') || queryLower.includes('comfort') || queryLower.includes('foam')) priorities.push('High cushioning & joint protection');
  if (queryLower.includes('fast') || queryLower.includes('quick') || queryLower.includes('speed')) priorities.push('Rapid performance / charging');
  if (queryLower.includes('affordable') || queryLower.includes('budget') || queryLower.includes('value')) priorities.push('High value-for-money');
  if (queryLower.includes('waterproof') || queryLower.includes('sweat')) priorities.push('Water resistance');

  if (priorities.length === 0) {
    priorities.push('High build quality', 'Value for money', 'Reliable merchant fulfillment');
  }

  return {
    rawQuery: query,
    category: detectedCategory,
    subcategory: detectedSubcategory,
    purpose,
    budgetMax,
    priorities,
    constraints: [
      `Price must be within ₹${budgetMax.toLocaleString('en-IN')}`,
      'Must have verified 4.0+ rating',
      'In-stock inventory with active merchant warranty'
    ],
    preferredAttributes: ['Durable build', 'High energy efficiency', 'Verified positive sentiment'],
    urgency: 'Medium',
    extractedAt: new Date().toISOString(),
    isAiExtracted: false,
  };
}

export function generateGrowthInsightSummary(
  strategy: RankingStrategy,
  metrics: GrowthMetrics,
  topWinner: ScoredProduct | null
): string {
  const isGrowthHeavy = (strategy.weights.offerValue || 0) + (strategy.weights.popularity || 0) > 40;
  const isRelevanceHeavy = (strategy.weights.intentMatch || 0) + (strategy.weights.semanticSimilarity || 0) > 55;
  const isFairnessHeavy = (strategy.weights.recency || 0) + (strategy.weights.merchantReliability || 0) + (strategy.weights.priceFit || 0) > 30;

  if (isGrowthHeavy) {
    return `Under the **${strategy.name}** strategy, simulated recommendation acceptance reaches **${metrics.recommendationAcceptanceRate}%** with a click-through proxy of **${metrics.clickThroughProxy}%**. However, recommendation exposure is concentrated (Gini index **${metrics.giniConcentrationIndex}**), reducing catalog discovery for long-tail items to **${metrics.longTailExposureRate}%**.`;
  } else if (isRelevanceHeavy) {
    return `The **${strategy.name}** strategy achieves a high average match score of **${metrics.averageRecommendationScore}/100** by prioritizing exact user intent, while maintaining balanced merchant coverage at **${metrics.merchantCoveragePercent}%**.`;
  } else if (isFairnessHeavy) {
    return `The **${strategy.name}** strategy broadens catalog exposure to **${metrics.catalogCoveragePercent}%** of products and elevates emerging merchant visibility share, offering an equitable trade-off between discovery and simulated conversion (**${metrics.conversionProxyRate}%**).`;
  }

  return `The active strategy (**${strategy.name}**) achieves an optimal balance between simulated buyer acceptance (**${metrics.recommendationAcceptanceRate}%**), diversity (**${metrics.diversityIndex}**), and catalog reach (**${metrics.catalogCoveragePercent}%**).`;
}

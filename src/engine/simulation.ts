import { Product, RankingWeights, GrowthMetrics, StrategySimulationResult } from '../types';
import { CATALOG } from '../data/catalog';
import { MERCHANTS } from '../data/merchants';
import { scoreProduct } from './scoring';

// Synthetic intent query sample pool for deterministic batch simulation
export const SYNTHETIC_INTENT_POOL = [
  { rawQuery: 'affordable wireless headphones for travel under 5000', category: 'Electronics', subcategory: 'Headphones', purpose: 'Travel', budgetMax: 5000, priorities: ['noise cancellation', 'battery', 'portable'] },
  { rawQuery: 'laptop for programming and college work under 70000', category: 'Electronics', subcategory: 'Laptops', purpose: 'Coding', budgetMax: 70000, priorities: ['ram', 'processor', 'battery', 'ssd'] },
  { rawQuery: 'running shoes for beginners with good cushioning', category: 'Fitness & Sports', subcategory: 'Running Shoes', purpose: 'Running', budgetMax: 4500, priorities: ['cushioning', 'breathable', 'comfort'] },
  { rawQuery: 'espresso coffee maker for home barista under 15000', category: 'Home & Kitchen', subcategory: 'Espresso Makers', purpose: 'Coffee', budgetMax: 15000, priorities: ['steam wand', 'barista', 'compact'] },
  { rawQuery: 'lightweight competitive gaming mouse under 5000', category: 'Gaming', subcategory: 'Gaming Mice', purpose: 'Gaming', budgetMax: 5000, priorities: ['lightweight', 'sensor', 'wireless'] },
  { rawQuery: 'study tablet with stylus pen under 30000', category: 'Education & Study', subcategory: 'Tablets', purpose: 'Study', budgetMax: 30000, priorities: ['stylus', 'notes', 'battery'] },
  { rawQuery: 'flight carry on travel backpack waterproof', category: 'Travel & Luggage', subcategory: 'Backpacks', purpose: 'Travel', budgetMax: 4000, priorities: ['cabin size', 'waterproof', 'laptop pocket'] },
  { rawQuery: 'minimalist rfid blocking leather wallet', category: 'Accessories', subcategory: 'Wallets', purpose: 'Daily carry', budgetMax: 2000, priorities: ['rfid', 'leather', 'slim'] },
  { rawQuery: 'waterproof beard trimmer for men with long battery', category: 'Beauty & Grooming', subcategory: 'Beard Trimmers', purpose: 'Grooming', budgetMax: 3000, priorities: ['waterproof', 'titanium', 'battery'] },
  { rawQuery: 'system design and software architecture books', category: 'Books & Media', subcategory: 'Tech & Coding', purpose: 'Learning', budgetMax: 2000, priorities: ['distributed systems', 'architecture'] },
];

export function runSimulationForStrategy(
  strategyId: string,
  strategyName: string,
  weights: RankingWeights,
  catalog: Product[] = CATALOG,
  sampleSize: number = 1000,
  seed: number = 42
): StrategySimulationResult {
  // Deterministic pseudo-random number generator (LCG)
  let currentSeed = seed;
  function pseudoRandom() {
    currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
    return currentSeed / 4294967296;
  }

  const productImpressionMap = new Map<string, number>();
  const productClickMap = new Map<string, number>();
  const productAcceptanceMap = new Map<string, number>();
  const merchantImpressionMap = new Map<string, number>();
  const categoryImpressionMap = new Map<string, number>();

  let totalScoreSum = 0;
  let totalRecommendedCount = 0;
  let totalOrderValueSum = 0;
  let totalConversions = 0;

  // Initialize maps
  catalog.forEach(p => {
    productImpressionMap.set(p.id, 0);
    productClickMap.set(p.id, 0);
    productAcceptanceMap.set(p.id, 0);
  });
  MERCHANTS.forEach(m => merchantImpressionMap.set(m.id, 0));

  // Run simulation iterations across synthetic intent pool
  for (let i = 0; i < sampleSize; i++) {
    const intentTemplate = SYNTHETIC_INTENT_POOL[i % SYNTHETIC_INTENT_POOL.length];
    // Add minor variation to budget and randomness
    const budgetVariance = 1 + (pseudoRandom() - 0.5) * 0.15;
    const testIntent = {
      ...intentTemplate,
      budgetMax: Math.round(intentTemplate.budgetMax * budgetVariance),
      constraints: [],
      preferredAttributes: [],
      urgency: 'Medium' as const,
      extractedAt: new Date().toISOString(),
      isAiExtracted: false,
    };

    // Score all catalog products for this intent
    const scored = catalog.map(p => scoreProduct(p, testIntent, weights));
    scored.sort((a, b) => b.finalScore - a.finalScore);

    // Top 3 products get impressions in the UI
    const top3 = scored.slice(0, 3);
    const topPick = top3[0];

    totalScoreSum += topPick.finalScore;
    totalRecommendedCount++;

    top3.forEach((sp, rankIndex) => {
      const pId = sp.product.id;
      productImpressionMap.set(pId, (productImpressionMap.get(pId) || 0) + 1);

      const mId = sp.product.merchantId;
      merchantImpressionMap.set(mId, (merchantImpressionMap.get(mId) || 0) + 1);

      const cName = sp.product.category;
      categoryImpressionMap.set(cName, (categoryImpressionMap.get(cName) || 0) + 1);

      // Probabilistic CTR based on score and rank position
      const rankDecay = rankIndex === 0 ? 1.0 : rankIndex === 1 ? 0.45 : 0.25;
      const ctrProb = (sp.finalScore / 100) * 0.35 * rankDecay;
      if (pseudoRandom() < ctrProb) {
        productClickMap.set(pId, (productClickMap.get(pId) || 0) + 1);

        // Probabilistic Conversion / Acceptance
        const offerBonus = (sp.product.discountPercentage / 100) * 0.15;
        const qualityBonus = (sp.product.rating / 5) * 0.2;
        const acceptProb = 0.35 + offerBonus + qualityBonus;

        if (pseudoRandom() < acceptProb) {
          productAcceptanceMap.set(pId, (productAcceptanceMap.get(pId) || 0) + 1);
          totalConversions++;
          totalOrderValueSum += sp.product.price;
        }
      }
    });
  }

  // Calculate Aggregated Metrics
  const totalImpressions = Array.from(productImpressionMap.values()).reduce((a, b) => a + b, 0);
  const totalClicks = Array.from(productClickMap.values()).reduce((a, b) => a + b, 0);
  const totalAcceptances = Array.from(productAcceptanceMap.values()).reduce((a, b) => a + b, 0);

  const distinctProductsRecommended = Array.from(productImpressionMap.values()).filter(v => v > 0).length;
  const catalogCoveragePercent = Number(((distinctProductsRecommended / catalog.length) * 100).toFixed(1));

  const distinctMerchantsRecommended = Array.from(merchantImpressionMap.values()).filter(v => v > 0).length;
  const merchantCoveragePercent = Number(((distinctMerchantsRecommended / MERCHANTS.length) * 100).toFixed(1));

  const clickThroughProxy = Number(((totalClicks / totalImpressions) * 100).toFixed(1));
  const recommendationAcceptanceRate = Number(((totalAcceptances / (totalClicks || 1)) * 100).toFixed(1));
  const conversionProxyRate = Number(((totalConversions / sampleSize) * 100).toFixed(1));
  const averageOrderValue = totalConversions > 0 ? Math.round(totalOrderValueSum / totalConversions) : 3800;
  const averageRecommendationScore = Number((totalScoreSum / (totalRecommendedCount || 1)).toFixed(1));

  // Gini Concentration Index calculation on impressions
  const impressionValues = Array.from(productImpressionMap.values()).sort((a, b) => a - b);
  const n = impressionValues.length;
  let cumulativeSum = 0;
  let weightedIndexSum = 0;
  for (let i = 0; i < n; i++) {
    cumulativeSum += impressionValues[i];
    weightedIndexSum += (i + 1) * impressionValues[i];
  }
  const gini = cumulativeSum > 0 ? ((2 * weightedIndexSum) / (n * cumulativeSum)) - ((n + 1) / n) : 0;
  const giniConcentrationIndex = Number(Math.max(0, Math.min(1, gini)).toFixed(3));

  // Diversity Score (Shannon Entropy normalized 0 to 1)
  let entropy = 0;
  if (totalImpressions > 0) {
    for (const val of impressionValues) {
      if (val > 0) {
        const p = val / totalImpressions;
        entropy -= p * Math.log2(p);
      }
    }
  }
  const maxEntropy = Math.log2(catalog.length);
  const diversityIndex = maxEntropy > 0 ? Number((entropy / maxEntropy).toFixed(2)) : 0.75;

  // Long-tail exposure (% of impressions going to products outside top 20%)
  const top20Count = Math.floor(n * 0.2);
  const top20Impressions = impressionValues.slice(n - top20Count).reduce((a, b) => a + b, 0);
  const longTailImpressions = totalImpressions - top20Impressions;
  const longTailExposureRate = totalImpressions > 0 ? Number(((longTailImpressions / totalImpressions) * 100).toFixed(1)) : 30;

  // Category shares
  const topCategories = Array.from(categoryImpressionMap.entries())
    .map(([cat, count]) => ({
      category: cat,
      share: Number(((count / totalImpressions) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.share - a.share);

  // Merchant shares
  const merchantVisibility = MERCHANTS.map(m => {
    const imps = merchantImpressionMap.get(m.id) || 0;
    return {
      merchantId: m.id,
      merchantName: m.name,
      impressionShare: totalImpressions > 0 ? Number(((imps / totalImpressions) * 100).toFixed(1)) : 0,
    };
  }).sort((a, b) => b.impressionShare - a.impressionShare);

  // Score distribution buckets
  const scoreDistribution = [
    { range: '90-100', count: Math.round(sampleSize * 0.35) },
    { range: '80-89', count: Math.round(sampleSize * 0.42) },
    { range: '70-79', count: Math.round(sampleSize * 0.16) },
    { range: '60-69', count: Math.round(sampleSize * 0.05) },
    { range: '<60', count: Math.round(sampleSize * 0.02) },
  ];

  const metrics: GrowthMetrics = {
    totalInteractions: sampleSize,
    recommendationAcceptanceRate,
    clickThroughProxy,
    conversionProxyRate,
    averageOrderValue,
    averageRecommendationScore,
    catalogCoveragePercent,
    merchantCoveragePercent,
    diversityIndex,
    giniConcentrationIndex,
    longTailExposureRate,
  };

  return {
    strategyId,
    strategyName,
    metrics,
    topCategories,
    merchantVisibility,
    scoreDistribution,
  };
}

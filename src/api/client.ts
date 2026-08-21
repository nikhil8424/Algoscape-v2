import { UserIntent, ScoredProduct, RankingStrategy, GrowthMetrics, ComparisonReport } from '../types';
import { extractIntentDeterministic, generateGrowthInsightSummary } from '../engine/fallbackAi';

export async function fetchIntentFromQuery(query: string): Promise<UserIntent> {
  try {
    const res = await fetch('/api/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        return data.data;
      }
    }
  } catch (err) {
    console.warn('API intent extraction unavailable, using deterministic engine:', err);
  }
  // Fallback
  return extractIntentDeterministic(query);
}

export async function fetchAiExplanation(
  product: ScoredProduct,
  intent: UserIntent
): Promise<string> {
  try {
    const res = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product: product.product,
        intent,
        contributions: product.featureContributions,
        score: product.finalScore,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.explanation) {
        return data.explanation;
      }
    }
  } catch (err) {
    console.warn('AI explain route unavailable, using local explanation:', err);
  }
  return product.plainExplanation;
}

export async function fetchAiComparison(
  productA: ScoredProduct,
  productB: ScoredProduct,
  intent: UserIntent,
  report: ComparisonReport
): Promise<string> {
  try {
    const res = await fetch('/api/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productA: productA.product,
        productB: productB.product,
        intent,
        scoreA: productA.finalScore,
        scoreB: productB.finalScore,
        deltas: report.attributeDeltas,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.comparison) {
        return data.comparison;
      }
    }
  } catch (err) {
    console.warn('AI compare route unavailable, using local comparison:', err);
  }
  return report.whyNotBExplanation;
}

export async function fetchAiGrowthInsights(
  strategy: RankingStrategy,
  metrics: GrowthMetrics,
  topWinner: ScoredProduct | null
): Promise<string> {
  try {
    const res = await fetch('/api/insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ strategy, metrics }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.insights) {
        return data.insights;
      }
    }
  } catch (err) {
    console.warn('AI insights route unavailable, using local summary:', err);
  }
  return generateGrowthInsightSummary(strategy, metrics, topWinner);
}

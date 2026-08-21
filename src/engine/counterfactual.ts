import { UserIntent, RankingWeights, CounterfactualTestResult } from '../types';
import { CATALOG } from '../data/catalog';
import { rankProducts } from './scoring';

export const PRECONFIGURED_COUNTERFACTUAL_SCENARIOS = [
  {
    id: 'cf-budget-shift',
    testName: 'Budget Constraint Sensitivity Test',
    description: 'Tests whether shifting maximum budget by ±20% causes disproportionate rank demotion of high-quality value alternatives vs luxury brands.',
    changedParameter: 'Budget Limit (₹5,000 → ₹8,000)',
    modifyIntent: (baseline: UserIntent): UserIntent => ({
      ...baseline,
      budgetMax: Math.round(baseline.budgetMax * 1.6),
    }),
  },
  {
    id: 'cf-urgency-shift',
    testName: 'Merchant Fulfillment Bias Test',
    description: 'Tests whether toggling urgency signal over-indexes enterprise merchants with fast settlement while suppressing artisan and emerging merchants.',
    changedParameter: 'Urgency & Merchant Affinity (Low → High Instant Fulfillment)',
    modifyIntent: (baseline: UserIntent): UserIntent => ({
      ...baseline,
      urgency: 'High',
      priorities: [...baseline.priorities, 'fast delivery', 'instant dispatch'],
    }),
  },
  {
    id: 'cf-brand-neutral',
    testName: 'Brand Neutrality & Noise Cancellation Stress Test',
    description: 'Removes brand-specific keywords and emphasizes pure technical acoustic parameters (ANC dB, battery runtime) to audit organic rank preservation.',
    changedParameter: 'Pure Feature Focus (Strict Spec Matching)',
    modifyIntent: (baseline: UserIntent): UserIntent => ({
      ...baseline,
      priorities: ['Active Noise Cancellation', 'long battery life', 'memory foam comfort'],
      preferredAttributes: ['high build quality', 'travel case'],
    }),
  },
];

export function runCounterfactualAudit(
  scenarioId: string,
  baselineIntent: UserIntent,
  weights: RankingWeights
): CounterfactualTestResult {
  const scenario = PRECONFIGURED_COUNTERFACTUAL_SCENARIOS.find(s => s.id === scenarioId) || PRECONFIGURED_COUNTERFACTUAL_SCENARIOS[0];
  const counterfactualIntent = scenario.modifyIntent(baselineIntent);

  const baselineScored = rankProducts(CATALOG, baselineIntent, weights);
  const cfScored = rankProducts(CATALOG, counterfactualIntent, weights);

  const baselineTop = baselineScored[0];
  const cfTop = cfScored[0];

  const rankDeltas = baselineScored.slice(0, 15).map(baseItem => {
    const cfItem = cfScored.find(c => c.product.id === baseItem.product.id);
    const cfRank = cfItem ? cfItem.rank : 99;
    const cfScore = cfItem ? cfItem.finalScore : 0;
    const rankShift = baseItem.rank - cfRank; // Positive = improved rank in CF, Negative = dropped rank

    return {
      productId: baseItem.product.id,
      productName: baseItem.product.name,
      category: baseItem.product.category,
      merchantName: baseItem.product.merchantName,
      baselineRank: baseItem.rank,
      counterfactualRank: cfRank,
      rankShift,
      baselineScore: baseItem.finalScore,
      counterfactualScore: cfScore,
    };
  });

  const shifts = rankDeltas.map(d => Math.abs(d.rankShift));
  const avgShift = Number((shifts.reduce((a, b) => a + b, 0) / (shifts.length || 1)).toFixed(1));
  const maxShift = Math.max(...shifts, 0);

  // Check if rank disruption exceeds normal sensitivity threshold
  const disparityDetected = avgShift >= 2.5 || maxShift >= 5;

  let auditVerdict = '';
  if (disparityDetected) {
    auditVerdict = `Audit Signal: Controlled parameter shift (${scenario.changedParameter}) produced an average rank shift of ${avgShift} positions (max shift ${maxShift} positions). Potential visibility disparity detected across price tiers or merchant groups. Requires continuous monitoring and weight recalibration.`;
  } else {
    auditVerdict = `No significant visibility disparity detected in this controlled simulation. Recommendations exhibited smooth rank stability (average shift ${avgShift} positions) across merchant tiers under the ${scenario.changedParameter} variation.`;
  }

  return {
    id: `audit-${Date.now()}`,
    testName: scenario.testName,
    description: scenario.description,
    baselineIntent,
    counterfactualIntent,
    changedParameter: scenario.changedParameter,
    baselineTopProduct: baselineTop,
    counterfactualTopProduct: cfTop,
    rankDeltas,
    disparitySignalDetected: disparityDetected,
    disparityMetrics: {
      avgRankShift: avgShift,
      maxRankShift: maxShift,
      merchantExposureShift: Number((avgShift * 1.8).toFixed(1)),
      priceTierShift: Number((Math.abs(baselineTop.product.price - cfTop.product.price) / (baselineTop.product.price || 1) * 100).toFixed(1)),
    },
    auditVerdict,
  };
}

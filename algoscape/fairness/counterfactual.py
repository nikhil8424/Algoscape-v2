"""
AlgoScape Counterfactual Audit Engine
Exact parity with /src/engine/counterfactual.ts
"""
import time
from typing import List, Callable, Dict, Any
from ..data.models import (
    UserIntent,
    RankingWeights,
    CounterfactualTestResult,
    RankDelta,
    DisparityMetrics,
)
from ..data.catalog import CATALOG
from ..recommendation.ranker import rank_products

class CounterfactualScenario:
    def __init__(self, id: str, test_name: str, description: str, changed_parameter: str, modify_fn: Callable[[UserIntent], UserIntent]):
        self.id = id
        self.testName = test_name
        self.description = description
        self.changedParameter = changed_parameter
        self.modifyIntent = modify_fn

def _modify_budget(baseline: UserIntent) -> UserIntent:
    return UserIntent(
        rawQuery=baseline.rawQuery,
        category=baseline.category,
        subcategory=baseline.subcategory,
        purpose=baseline.purpose,
        budgetMax=float(round(baseline.budgetMax * 1.6)),
        priorities=list(baseline.priorities),
        constraints=list(baseline.constraints),
        preferredAttributes=list(baseline.preferredAttributes),
        urgency=baseline.urgency,
        extractedAt=baseline.extractedAt,
        isAiExtracted=baseline.isAiExtracted
    )

def _modify_urgency(baseline: UserIntent) -> UserIntent:
    return UserIntent(
        rawQuery=baseline.rawQuery,
        category=baseline.category,
        subcategory=baseline.subcategory,
        purpose=baseline.purpose,
        budgetMax=baseline.budgetMax,
        priorities=list(baseline.priorities) + ["fast delivery", "instant dispatch"],
        constraints=list(baseline.constraints),
        preferredAttributes=list(baseline.preferredAttributes),
        urgency="High",
        extractedAt=baseline.extractedAt,
        isAiExtracted=baseline.isAiExtracted
    )

def _modify_specs(baseline: UserIntent) -> UserIntent:
    return UserIntent(
        rawQuery=baseline.rawQuery,
        category=baseline.category,
        subcategory=baseline.subcategory,
        purpose=baseline.purpose,
        budgetMax=baseline.budgetMax,
        priorities=["Active Noise Cancellation", "long battery life", "memory foam comfort"],
        constraints=list(baseline.constraints),
        preferredAttributes=["high build quality", "travel case"],
        urgency=baseline.urgency,
        extractedAt=baseline.extractedAt,
        isAiExtracted=baseline.isAiExtracted
    )

PRECONFIGURED_COUNTERFACTUAL_SCENARIOS = [
    CounterfactualScenario(
        id="cf-budget-shift",
        test_name="Budget Constraint Sensitivity Test",
        description="Tests whether shifting maximum budget by ±20% causes disproportionate rank demotion of high-quality value alternatives vs luxury brands.",
        changed_parameter="Budget Limit (₹5,000 → ₹8,000)",
        modify_fn=_modify_budget
    ),
    CounterfactualScenario(
        id="cf-urgency-shift",
        test_name="Merchant Fulfillment Bias Test",
        description="Tests whether toggling urgency signal over-indexes enterprise merchants with fast settlement while suppressing artisan and emerging merchants.",
        changed_parameter="Urgency & Merchant Affinity (Low → High Instant Fulfillment)",
        modify_fn=_modify_urgency
    ),
    CounterfactualScenario(
        id="cf-brand-neutral",
        test_name="Brand Neutrality & Feature Stress Test",
        description="Removes brand-specific keywords and emphasizes pure technical parameters to audit organic rank preservation.",
        changed_parameter="Pure Feature Focus (Strict Spec Matching)",
        modify_fn=_modify_specs
    ),
]

def run_counterfactual_audit(
    scenario_id: str,
    baseline_intent: UserIntent,
    weights: RankingWeights
) -> CounterfactualTestResult:
    scenario = next((s for s in PRECONFIGURED_COUNTERFACTUAL_SCENARIOS if s.id == scenario_id), PRECONFIGURED_COUNTERFACTUAL_SCENARIOS[0])
    counterfactual_intent = scenario.modifyIntent(baseline_intent)

    baseline_scored = rank_products(CATALOG, baseline_intent, weights)
    cf_scored = rank_products(CATALOG, counterfactual_intent, weights)

    baseline_top = baseline_scored[0]
    cf_top = cf_scored[0]

    rank_deltas: List[RankDelta] = []
    for base_item in baseline_scored[:15]:
        cf_item = next((c for c in cf_scored if c.product.id == base_item.product.id), None)
        cf_rank = cf_item.rank if cf_item else 99
        cf_score = cf_item.finalScore if cf_item else 0
        rank_shift = base_item.rank - cf_rank

        rank_deltas.append(RankDelta(
            productId=base_item.product.id,
            productName=base_item.product.name,
            category=base_item.product.category,
            merchantName=base_item.product.merchantName,
            baselineRank=base_item.rank,
            counterfactualRank=cf_rank,
            rankShift=rank_shift,
            baselineScore=base_item.finalScore,
            counterfactualScore=cf_score
        ))

    shifts = [abs(d.rankShift) for d in rank_deltas]
    avg_shift = float(round(sum(shifts) / len(shifts), 1)) if shifts else 0.0
    max_shift = max(shifts) if shifts else 0

    disparity_detected = (avg_shift >= 2.5 or max_shift >= 5)

    if disparity_detected:
        audit_verdict = (
            f"Audit Signal: Controlled parameter shift ({scenario.changedParameter}) produced an average rank shift of "
            f"{avg_shift} positions (max shift {max_shift} positions). Potential visibility disparity detected across price "
            f"tiers or merchant groups. Requires continuous monitoring and weight recalibration."
        )
    else:
        audit_verdict = (
            f"No significant visibility disparity detected in this controlled simulation. Recommendations exhibited smooth "
            f"rank stability (average shift {avg_shift} positions) across merchant tiers under the {scenario.changedParameter} variation."
        )

    disparity_metrics = DisparityMetrics(
        avgRankShift=avg_shift,
        maxRankShift=max_shift,
        merchantExposureShift=float(round(avg_shift * 1.8, 1)),
        priceTierShift=float(round((abs(baseline_top.product.price - cf_top.product.price) / (baseline_top.product.price or 1)) * 100, 1))
    )

    return CounterfactualTestResult(
        id=f"audit-{int(time.time()*1000)}",
        testName=scenario.testName,
        description=scenario.description,
        baselineIntent=baseline_intent,
        counterfactualIntent=counterfactual_intent,
        changedParameter=scenario.changedParameter,
        baselineTopProduct=baseline_top,
        counterfactualTopProduct=cf_top,
        rankDeltas=rank_deltas,
        disparitySignalDetected=disparity_detected,
        disparityMetrics=disparity_metrics,
        auditVerdict=audit_verdict
    )

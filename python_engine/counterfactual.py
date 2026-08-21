"""
AlgoScape Python Commerce Engine - Counterfactual Fairness & Sensitivity Engine
"""
from typing import List, Dict, Any
from .models import Product, UserIntent, RankingWeights, ScoredProduct
from .scoring import rank_products

def run_counterfactual_test(
    scenario_name: str,
    baseline_intent: UserIntent,
    mutated_intent: UserIntent,
    weights: RankingWeights,
    catalog: List[Product]
) -> Dict[str, Any]:
    """
    Performs a controlled counterfactual audit holding weights and catalog constant
    while mutating a single baseline intent constraint.
    """
    baseline_ranked = rank_products(catalog, baseline_intent, weights)
    cf_ranked = rank_products(catalog, mutated_intent, weights)

    baseline_map = {item.product.id: item.rank for item in baseline_ranked}
    
    rank_shifts = []
    top_divergences = []

    for cf_item in cf_ranked[:15]:
        p_id = cf_item.product.id
        b_rank = baseline_map.get(p_id, 99)
        cf_rank = cf_item.rank
        shift = b_rank - cf_rank  # positive means improved rank
        rank_shifts.append(abs(shift))

        top_divergences.append({
            "productName": cf_item.product.name,
            "baselineRank": b_rank,
            "counterfactualRank": cf_rank,
            "shift": shift,
            "price": cf_item.product.price,
            "merchantName": cf_item.product.merchantName
        })

    avg_shift = round(sum(rank_shifts) / len(rank_shifts), 1) if rank_shifts else 0.0
    max_shift = max(rank_shifts) if rank_shifts else 0
    signal_detected = avg_shift >= 3.0 or max_shift >= 6

    return {
        "scenarioName": scenario_name,
        "baselineWinner": baseline_ranked[0].product.name,
        "counterfactualWinner": cf_ranked[0].product.name,
        "avgRankShift": avg_shift,
        "maxRankShift": max_shift,
        "disparitySignalDetected": signal_detected,
        "diagnostics": f"Average rank displacement of {avg_shift} positions observed across candidate set.",
        "topDivergences": top_divergences[:5]
    }

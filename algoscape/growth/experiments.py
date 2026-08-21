"""
AlgoScape A/B & Strategy Experimentation Suite
Compares baseline strategy against challenger strategies.
"""
from typing import Dict, List, Any, Tuple
from ..data.models import RankingStrategy, StrategySimulationResult, GrowthMetrics
from .simulator import run_simulation_for_strategy

def run_strategy_comparison(
    baseline_strategy: RankingStrategy,
    challenger_strategy: RankingStrategy,
    sample_size: int = 1000
) -> Tuple[StrategySimulationResult, StrategySimulationResult, Dict[str, float]]:
    base_res = run_simulation_for_strategy(baseline_strategy.id, baseline_strategy.name, baseline_strategy.weights, sample_size=sample_size)
    chal_res = run_simulation_for_strategy(challenger_strategy.id, challenger_strategy.name, challenger_strategy.weights, sample_size=sample_size)

    deltas = {
        "cvrDelta": chal_res.metrics.conversionProxyRate - base_res.metrics.conversionProxyRate,
        "ctrDelta": chal_res.metrics.clickThroughProxy - base_res.metrics.clickThroughProxy,
        "aovDelta": float(chal_res.metrics.averageOrderValue - base_res.metrics.averageOrderValue),
        "giniDelta": chal_res.metrics.giniConcentrationIndex - base_res.metrics.giniConcentrationIndex,
        "coverageDelta": chal_res.metrics.catalogCoveragePercent - base_res.metrics.catalogCoveragePercent,
        "diversityDelta": chal_res.metrics.diversityIndex - base_res.metrics.diversityIndex,
    }

    return base_res, chal_res, deltas

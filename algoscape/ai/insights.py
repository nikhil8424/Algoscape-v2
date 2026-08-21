"""
AlgoScape Growth & Simulation Insights Generator
"""
from typing import Dict, Any
from ..data.models import RankingStrategy, GrowthMetrics

def generate_strategy_insights(strategy: RankingStrategy, metrics: GrowthMetrics, top_winner_name: str = "") -> str:
    cvr = metrics.conversionProxyRate
    gini = metrics.giniConcentrationIndex
    cov = metrics.catalogCoveragePercent
    aov = metrics.averageOrderValue

    return (
        f"Executive Strategy Assessment for '{strategy.name}':\n\n"
        f"• Conversion Performance: Generated a {cvr}% simulated conversion proxy rate with average order value of ₹{aov:,}.\n"
        f"• Marketplace Distribution: Gini concentration index measured at {gini:.3f} across {cov}% catalog coverage.\n"
        f"• Strategic Tradeoff: {strategy.description}\n"
        f"• Recommendation: To improve long-tail merchant equity, consider boosting the 'Fair Exposure & Long-Tail' weight profile by +5%."
    )

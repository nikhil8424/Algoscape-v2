"""
AlgoScape Ranking Strategies
Exact parity with /src/engine/strategies.ts
"""
from typing import List
from ..data.models import RankingStrategy, RankingWeights

RANKING_STRATEGIES: List[RankingStrategy] = [
    RankingStrategy(
        id="strategy-balanced",
        name="Balanced Discovery (Default)",
        tagline="Equalized utility, fair exposure & solid conversion",
        description="Harmonizes intent alignment with verified quality, merchant trust, and moderate offer incentives without excessively penalizing long-tail inventory.",
        weights=RankingWeights(
            intentMatch=28.0,
            semanticSimilarity=20.0,
            offerValue=15.0,
            priceFit=15.0,
            qualitySignal=10.0,
            popularity=5.0,
            recency=4.0,
            merchantReliability=3.0,
        ),
    ),
    RankingStrategy(
        id="strategy-relevance",
        name="Relevance First (Precision Search)",
        tagline="Prioritizes exact query intent & feature overlap",
        description="Heavily weights semantic and attribute similarity to user intent. Ignores popularity and discounts in favor of exact technical and feature fit.",
        weights=RankingWeights(
            intentMatch=40.0,
            semanticSimilarity=30.0,
            offerValue=5.0,
            priceFit=12.0,
            qualitySignal=8.0,
            popularity=2.0,
            recency=2.0,
            merchantReliability=1.0,
        ),
    ),
    RankingStrategy(
        id="strategy-growth",
        name="Growth & Revenue Max",
        tagline="Optimizes GMV, discount velocity & instant CTR",
        description="Aggressively boosts high-discount offers, popular bestsellers, and fast-settling enterprise merchants to maximize near-term simulated checkout volume.",
        weights=RankingWeights(
            intentMatch=20.0,
            semanticSimilarity=12.0,
            offerValue=30.0,
            priceFit=10.0,
            qualitySignal=8.0,
            popularity=15.0,
            recency=2.0,
            merchantReliability=3.0,
        ),
    ),
    RankingStrategy(
        id="strategy-fairness",
        name="Fair Exposure & Long-Tail",
        tagline="Democratizes merchant visibility & catalog diversity",
        description="Dampens historical popularity biases to give emerging merchants and fresh catalog arrivals an equitable discovery opportunity.",
        weights=RankingWeights(
            intentMatch=30.0,
            semanticSimilarity=22.0,
            offerValue=10.0,
            priceFit=18.0,
            qualitySignal=12.0,
            popularity=1.0,
            recency=5.0,
            merchantReliability=2.0,
        ),
    ),
    RankingStrategy(
        id="strategy-quality",
        name="Premium & Verified Quality",
        tagline="Maximizes customer satisfaction & low return rates",
        description="Elevates top-rated brands, highest tier merchant reliability, and proven reviews to minimize post-purchase friction.",
        weights=RankingWeights(
            intentMatch=24.0,
            semanticSimilarity=16.0,
            offerValue=8.0,
            priceFit=12.0,
            qualitySignal=25.0,
            popularity=5.0,
            recency=2.0,
            merchantReliability=8.0,
        ),
    ),
]

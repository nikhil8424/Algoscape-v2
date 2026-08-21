"""
AlgoScape Data Models (Python 3.10 Dataclasses)
Exact parity with TypeScript interfaces in /src/types.ts
"""
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any, Literal

@dataclass
class Product:
    id: str
    name: str
    category: str
    subcategory: str
    merchantId: str
    merchantName: str
    price: float
    originalPrice: float
    discountPercentage: float
    rating: float
    reviewCount: int
    brand: str
    features: List[str]
    description: str
    imageUrl: str
    inStock: bool
    # Deterministic raw signals (0-100 scale)
    popularityScore: float       # Historical clicks & demand
    recencyScore: float          # Newness/freshness
    qualityScore: float          # Return rate, verified reviews & build rating
    offerScore: float            # Discount depth & value incentive
    merchantReliabilityScore: float # Fulfillment speed & dispute rate
    tags: List[str]
    targetAudience: Optional[List[str]] = None
    useCases: Optional[List[str]] = None

@dataclass
class Merchant:
    id: str
    name: str
    tier: str  # 'Enterprise' | 'Growth' | 'Emerging' | 'Artisan'
    category: str
    productCount: int
    reliabilityScore: float # 0-100
    settlementSpeed: str
    rating: float
    logo: str
    foundedYear: int
    location: str
    badge: str
    simulatedImpressions: Optional[int] = None
    simulatedAcceptances: Optional[int] = None
    simulatedCtr: Optional[float] = None

@dataclass
class CategoryInfo:
    id: str
    name: str
    icon: str
    subcategories: List[str]
    description: str
    averagePrice: float

@dataclass
class UserIntent:
    rawQuery: str
    category: str
    purpose: str
    budgetMax: float
    priorities: List[str]
    constraints: List[str]
    preferredAttributes: List[str]
    urgency: str = "Medium"  # 'Low' | 'Medium' | 'High'
    subcategory: Optional[str] = None
    targetAudience: Optional[str] = None
    extractedAt: str = ""
    isAiExtracted: bool = True

@dataclass
class RankingWeights:
    intentMatch: float        # w1: Semantic & keyword alignment with goal
    semanticSimilarity: float # w2: Feature & attribute similarity
    offerValue: float         # w3: Discount & merchant promotions
    priceFit: float           # w4: Closeness to user budget sweet-spot
    qualitySignal: float      # w5: Verified ratings & quality score
    popularity: float         # w6: Historical demand & acceptance
    recency: float            # w7: New arrival & catalog freshness
    merchantReliability: float# w8: Fulfillment speed & reputation

@dataclass
class RankingStrategy:
    id: str
    name: str
    tagline: str
    description: str
    weights: RankingWeights
    isCustom: bool = False

@dataclass
class FeatureContribution:
    featureKey: str
    label: str
    weightPercent: int
    rawSignalScore: float   # 0-100
    weightedPoints: float   # e.g. 28.5 out of 100
    contributionShare: float # % of total score
    sentiment: str          # 'positive' | 'neutral' | 'negative'
    explanationNote: str

@dataclass
class ScoredProduct:
    product: Product
    finalScore: int          # 0-100
    matchPercentage: int     # 0-100
    rank: int
    featureContributions: List[FeatureContribution]
    topPositiveFactor: str
    topNegativeFactor: str
    plainExplanation: str
    isTopRecommendation: bool = False

@dataclass
class AttributeDelta:
    label: str
    scoreA: float
    scoreB: float
    delta: float
    winner: str  # 'A' | 'B' | 'TIE'

@dataclass
class ComparisonReport:
    productA: ScoredProduct
    productB: ScoredProduct
    scoreDifference: int
    winnerId: str
    attributeDeltas: List[AttributeDelta]
    verdictSummary: str
    whyNotBExplanation: str

@dataclass
class GrowthMetrics:
    totalInteractions: int
    recommendationAcceptanceRate: float # e.g. 68.4%
    clickThroughProxy: float            # e.g. 24.2%
    conversionProxyRate: float          # e.g. 11.5%
    averageOrderValue: int              # e.g. ₹3,450
    averageRecommendationScore: float   # e.g. 88.2
    catalogCoveragePercent: float       # e.g. 74.5%
    merchantCoveragePercent: float      # e.g. 91.0%
    diversityIndex: float               # 0-1.0 (e.g. 0.82)
    giniConcentrationIndex: float       # 0-1.0 (lower is more distributed)
    longTailExposureRate: float         # e.g. 38.0%

@dataclass
class StrategySimulationResult:
    strategyId: str
    strategyName: str
    metrics: GrowthMetrics
    topCategories: List[Dict[str, Any]]
    merchantVisibility: List[Dict[str, Any]]
    scoreDistribution: List[Dict[str, Any]]

@dataclass
class RankDelta:
    productId: str
    productName: str
    category: str
    merchantName: str
    baselineRank: int
    counterfactualRank: int
    rankShift: int
    baselineScore: int
    counterfactualScore: int

@dataclass
class DisparityMetrics:
    avgRankShift: float
    maxRankShift: int
    merchantExposureShift: float
    priceTierShift: float

@dataclass
class CounterfactualTestResult:
    id: str
    testName: str
    description: str
    baselineIntent: UserIntent
    counterfactualIntent: UserIntent
    changedParameter: str
    baselineTopProduct: ScoredProduct
    counterfactualTopProduct: ScoredProduct
    rankDeltas: List[RankDelta]
    disparitySignalDetected: bool
    disparityMetrics: DisparityMetrics
    auditVerdict: str

@dataclass
class GraphNode:
    id: str
    name: str
    type: str # 'User' | 'Intent' | 'Product' | 'Merchant' | 'Category' | 'Attribute' | 'Strategy' | 'Signal'
    val: int
    color: str
    metadata: Optional[Dict[str, Any]] = None

@dataclass
class GraphEdge:
    id: str
    source: str
    target: str
    relationship: str
    weight: float = 1.0
    highlighted: bool = False

@dataclass
class CommerceKnowledgeGraph:
    nodes: List[GraphNode]
    edges: List[GraphEdge]

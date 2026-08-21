"""
AlgoScape Python Commerce Engine - Core Data Types and Models
"""
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

@dataclass
class Product:
    id: str
    name: str
    category: str
    subcategory: str
    price: float
    originalPrice: float
    rating: float
    reviewsCount: int
    merchantId: str
    merchantName: str
    brand: str
    description: str
    features: List[str]
    tags: List[str]
    inStock: bool
    deliveryDays: int
    qualityScore: float
    popularityScore: float
    recencyScore: float
    merchantReliabilityScore: float
    offerScore: float
    discountPercentage: int
    isEcoFriendly: bool
    freeDelivery: bool
    plainExplanation: str

@dataclass
class Merchant:
    id: str
    name: str
    tier: str  # 'Enterprise' | 'Mid-Market' | 'D2C Challenger' | 'Artisan & Heritage' | 'Emerging'
    trustScore: float
    fulfillmentSlaPercent: float
    returnRatePercent: float
    averageDispatchHours: int
    categorySpecialty: str
    totalCatalogItems: int
    commissionRatePercent: float
    verifiedSince: str
    badge: str

@dataclass
class UserIntent:
    rawQuery: str
    category: str
    subcategory: str
    purpose: str
    budgetMax: float
    priorities: List[str]
    constraints: List[str]
    preferredAttributes: List[str]
    urgency: str
    extractedAt: str
    isAiExtracted: bool = False

@dataclass
class RankingWeights:
    intentMatch: float = 28.0
    semanticSimilarity: float = 20.0
    offerValue: float = 15.0
    priceFit: float = 15.0
    qualitySignal: float = 10.0
    popularity: float = 5.0
    recency: float = 4.0
    merchantReliability: float = 3.0

    def to_dict(self) -> Dict[str, float]:
        return {
            "intentMatch": self.intentMatch,
            "semanticSimilarity": self.semanticSimilarity,
            "offerValue": self.offerValue,
            "priceFit": self.priceFit,
            "qualitySignal": self.qualitySignal,
            "popularity": self.popularity,
            "recency": self.recency,
            "merchantReliability": self.merchantReliability,
        }

@dataclass
class FeatureContribution:
    dimension: str
    label: str
    weight: float
    rawScore: float
    weightedPoints: float
    impact: str  # 'Positive Driver' | 'Moderate Driver' | 'Minor / Constraining'

@dataclass
class ScoredProduct:
    product: Product
    finalScore: int
    rank: int
    featureContributions: List[FeatureContribution]
    plainExplanation: str
    primaryDriver: str
    constrainingFactor: str

@dataclass
class GrowthMetrics:
    totalInteractions: int
    recommendationAcceptanceRate: float
    clickThroughProxy: float
    conversionProxyRate: float
    averageOrderValue: float
    averageRecommendationScore: float
    catalogCoveragePercent: float
    merchantCoveragePercent: float
    diversityIndex: float
    giniConcentrationIndex: float
    longTailExposureRate: float

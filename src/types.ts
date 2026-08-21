export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  merchantId: string;
  merchantName: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  rating: number;
  reviewCount: number;
  brand: string;
  features: string[];
  description: string;
  imageUrl: string;
  inStock: boolean;
  // Deterministic raw signals (0-100 scale)
  popularityScore: number;       // Historical clicks & demand
  recencyScore: number;          // Newness/freshness
  qualityScore: number;          // Return rate, verified reviews & build rating
  offerScore: number;            // Discount depth & value incentive
  merchantReliabilityScore: number; // Fulfillment speed & dispute rate
  tags: string[];
  targetAudience?: string[];
  useCases?: string[];
}

export interface Merchant {
  id: string;
  name: string;
  tier: 'Enterprise' | 'Growth' | 'Emerging' | 'Artisan';
  category: string;
  productCount: number;
  reliabilityScore: number; // 0-100
  settlementSpeed: string;
  rating: number;
  logo: string;
  foundedYear: number;
  location: string;
  badge: string;
  simulatedImpressions?: number;
  simulatedAcceptances?: number;
  simulatedCtr?: number;
}

export interface CategoryInfo {
  id: string;
  name: string;
  icon: string;
  subcategories: string[];
  description: string;
  averagePrice: number;
}

export interface UserIntent {
  rawQuery: string;
  category: string;
  subcategory?: string;
  purpose: string;
  budgetMax: number;
  budgetMin?: number;
  priorities: string[];
  constraints: string[];
  preferredAttributes: string[];
  urgency: 'Low' | 'Medium' | 'High';
  targetAudience?: string;
  extractedAt: string;
  isAiExtracted: boolean;
}

export interface RankingWeights {
  intentMatch: number;        // w1: Semantic & keyword alignment with goal
  semanticSimilarity: number; // w2: Feature & attribute similarity
  offerValue: number;         // w3: Discount & merchant promotions
  priceFit: number;           // w4: Closeness to user budget sweet-spot
  qualitySignal: number;      // w5: Verified ratings & quality score
  popularity: number;         // w6: Historical demand & acceptance
  recency: number;            // w7: New arrival & catalog freshness
  merchantReliability: number;// w8: Fulfillment speed & reputation
}

export interface RankingStrategy {
  id: string;
  name: string;
  tagline: string;
  description: string;
  weights: RankingWeights;
  isCustom?: boolean;
}

export interface FeatureContribution {
  featureKey: keyof RankingWeights;
  label: string;
  weightPercent: number;
  rawSignalScore: number;   // 0-100
  weightedPoints: number;   // e.g. 28.5 out of 100
  contributionShare: number; // % of total score
  sentiment: 'positive' | 'neutral' | 'negative';
  explanationNote: string;
}

export interface ScoredProduct {
  product: Product;
  finalScore: number;       // 0-100
  matchPercentage: number;  // 0-100
  rank: number;
  featureContributions: FeatureContribution[];
  topPositiveFactor: string;
  topNegativeFactor: string;
  plainExplanation: string;
  isTopRecommendation: boolean;
}

export interface ComparisonReport {
  productA: ScoredProduct;
  productB: ScoredProduct;
  scoreDifference: number;
  winnerId: string;
  attributeDeltas: {
    label: string;
    scoreA: number;
    scoreB: number;
    delta: number;
    winner: 'A' | 'B' | 'TIE';
  }[];
  verdictSummary: string;
  whyNotBExplanation: string;
}

export interface GrowthMetrics {
  totalInteractions: number;
  recommendationAcceptanceRate: number; // e.g. 68.4%
  clickThroughProxy: number;            // e.g. 24.2%
  conversionProxyRate: number;          // e.g. 11.5%
  averageOrderValue: number;            // e.g. ₹3,450
  averageRecommendationScore: number;   // e.g. 88.2
  catalogCoveragePercent: number;       // e.g. 74.5%
  merchantCoveragePercent: number;      // e.g. 91.0%
  diversityIndex: number;               // 0-1.0 (e.g. 0.82)
  giniConcentrationIndex: number;       // 0-1.0 (lower is more distributed)
  longTailExposureRate: number;         // e.g. 38.0%
}

export interface StrategySimulationResult {
  strategyId: string;
  strategyName: string;
  metrics: GrowthMetrics;
  topCategories: { category: string; share: number }[];
  merchantVisibility: { merchantId: string; merchantName: string; impressionShare: number }[];
  scoreDistribution: { range: string; count: number }[];
}

export interface CounterfactualTestResult {
  id: string;
  testName: string;
  description: string;
  baselineIntent: UserIntent;
  counterfactualIntent: UserIntent;
  changedParameter: string;
  baselineTopProduct: ScoredProduct;
  counterfactualTopProduct: ScoredProduct;
  rankDeltas: {
    productId: string;
    productName: string;
    category: string;
    merchantName: string;
    baselineRank: number;
    counterfactualRank: number;
    rankShift: number; // e.g. -3 or +2
    baselineScore: number;
    counterfactualScore: number;
  }[];
  disparitySignalDetected: boolean;
  disparityMetrics: {
    avgRankShift: number;
    maxRankShift: number;
    merchantExposureShift: number;
    priceTierShift: number;
  };
  auditVerdict: string;
}

export interface GraphNode {
  id: string;
  name: string;
  type: 'User' | 'Intent' | 'Product' | 'Merchant' | 'Category' | 'Offer' | 'Feature' | 'Strategy';
  category?: string;
  val: number;
  color?: string;
  x?: number;
  y?: number;
  z?: number;
  vx?: number;
  vy?: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationship: 'HAS_INTENT' | 'MATCHES' | 'SOLD_BY' | 'BELONGS_TO' | 'HAS_OFFER' | 'RECOMMENDS' | 'SIMILAR_TO' | 'INFLUENCES';
  weight: number;
  highlighted?: boolean;
}

export interface CommerceKnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type ViewTab =
  | 'overview'
  | 'shopping-agent'
  | 'recommendations'
  | 'why-recommended'
  | 'growth-analytics'
  | 'ranking-lab'
  | 'fairness-trust'
  | 'commerce-graph'
  | 'merchant-intelligence'
  | 'catalog-coverage'
  | 'system-settings';

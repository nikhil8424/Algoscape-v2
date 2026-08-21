import React, { useState, useEffect } from 'react';
import { ViewTab, UserIntent, RankingStrategy, RankingWeights, ScoredProduct, StrategySimulationResult } from './types';
import { CATALOG } from './data/catalog';
import { RANKING_STRATEGIES } from './engine/strategies';
import { rankProducts } from './engine/scoring';
import { runSimulationForStrategy } from './engine/simulation';
import { extractIntentDeterministic } from './engine/fallbackAi';
import { fetchIntentFromQuery, fetchAiGrowthInsights } from './api/client';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AiInsightBanner } from './components/AiInsightBanner';
import { WhyRecommendedModal } from './components/WhyRecommendedModal';
import { CompareModal } from './components/CompareModal';
import { MockCheckoutModal } from './components/MockCheckoutModal';

import { OverviewView } from './views/OverviewView';
import { ShoppingAgentView } from './views/ShoppingAgentView';
import { RecommendationsView } from './views/RecommendationsView';
import { WhyRecommendedView } from './views/WhyRecommendedView';
import { GrowthAnalyticsView } from './views/GrowthAnalyticsView';
import { RankingLabView } from './views/RankingLabView';
import { FairnessTrustView } from './views/FairnessTrustView';
import { CommerceGraphView } from './views/CommerceGraphView';
import { MerchantIntelligenceView } from './views/MerchantIntelligenceView';
import { CatalogCoverageView } from './views/CatalogCoverageView';
import { SystemSettingsView } from './views/SystemSettingsView';

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<ViewTab>('overview');

  // Active Strategy & Weights
  const [activeStrategy, setActiveStrategy] = useState<RankingStrategy>(RANKING_STRATEGIES[0]);
  const [currentWeights, setCurrentWeights] = useState<RankingWeights>(RANKING_STRATEGIES[0].weights);

  // Active Intent
  const defaultQuery = 'Find affordable wireless headphones for travel under ₹5,000';
  const [currentIntent, setCurrentIntent] = useState<UserIntent>(() => 
    extractIntentDeterministic(defaultQuery)
  );

  // Modals state
  const [whyModalProduct, setWhyModalProduct] = useState<ScoredProduct | null>(null);
  const [comparePair, setComparePair] = useState<{ pA: ScoredProduct | null; pB: ScoredProduct | null }>({ pA: null, pB: null });
  const [checkoutProduct, setCheckoutProduct] = useState<ScoredProduct | null>(null);

  // AI & Simulation status
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [insightText, setInsightText] = useState<string>('');

  // Re-rank products whenever intent or weights change
  const scoredCandidates = rankProducts(CATALOG, currentIntent, currentWeights);
  const topWinner = scoredCandidates[0] || null;

  // Run simulation metrics for active strategy
  const [simulationResult, setSimulationResult] = useState<StrategySimulationResult>(() => 
    runSimulationForStrategy(activeStrategy.id, activeStrategy.name, currentWeights)
  );

  // Update simulation when weights/strategy changes
  useEffect(() => {
    const res = runSimulationForStrategy(activeStrategy.id, activeStrategy.name, currentWeights);
    setSimulationResult(res);

    // Fetch AI growth insights
    fetchAiGrowthInsights(activeStrategy, res.metrics, topWinner).then(text => {
      setInsightText(text);
    });
  }, [currentWeights, activeStrategy.id]);

  // Handle new natural language search query from AI agent
  const handleSearchQuery = async (query: string) => {
    setIsAiLoading(true);
    try {
      const newIntent = await fetchIntentFromQuery(query);
      setCurrentIntent(newIntent);
    } catch (err) {
      console.warn('Error fetching intent:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Update weights from Ranking Lab
  const handleUpdateWeights = (newWeights: RankingWeights) => {
    setCurrentWeights(newWeights);
  };

  // Select a preset strategy
  const handleSelectStrategy = (strat: RankingStrategy) => {
    setActiveStrategy(strat);
    setCurrentWeights(strat.weights);
  };

  // Reset simulation state
  const handleResetSimulation = () => {
    const defaultStrat = RANKING_STRATEGIES[0];
    setActiveStrategy(defaultStrat);
    setCurrentWeights(defaultStrat.weights);
    setCurrentIntent(extractIntentDeterministic(defaultQuery));
  };

  // Trigger Guided Demo Story
  const handleTriggerDemo = () => {
    setCurrentTab('shopping-agent');
    handleSearchQuery('Find affordable wireless headphones for travel under ₹5,000');
    setTimeout(() => {
      if (topWinner) {
        setWhyModalProduct(topWinner);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        activeStrategy={activeStrategy}
        currentIntent={currentIntent}
        onTriggerDemo={handleTriggerDemo}
        onResetSimulation={handleResetSimulation}
        isAiLoading={isAiLoading}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        {/* Navigation Sidebar */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          candidateCount={scoredCandidates.length}
        />

        {/* Content View Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-x-hidden min-w-0">
          {/* Smart AI Growth Banner on active pages */}
          {currentTab !== 'overview' && (
            <AiInsightBanner
              insightText={insightText}
              activeStrategy={activeStrategy}
              topWinner={topWinner}
              onExploreStrategy={() => setCurrentTab('ranking-lab')}
              isLoading={isAiLoading}
            />
          )}

          {/* Render Active View */}
          {currentTab === 'overview' && (
            <OverviewView
              currentIntent={currentIntent}
              topRecommendation={topWinner}
              activeStrategy={activeStrategy}
              metrics={simulationResult.metrics}
              setCurrentTab={setCurrentTab}
              onOpenWhyRecommended={(p) => setWhyModalProduct(p)}
              onTriggerDemo={handleTriggerDemo}
            />
          )}

          {currentTab === 'shopping-agent' && (
            <ShoppingAgentView
              currentIntent={currentIntent}
              onSearchQuery={handleSearchQuery}
              topCandidates={scoredCandidates}
              setCurrentTab={setCurrentTab}
              onOpenWhyRecommended={(p) => setWhyModalProduct(p)}
              isAiLoading={isAiLoading}
            />
          )}

          {currentTab === 'recommendations' && (
            <RecommendationsView
              candidates={scoredCandidates}
              intent={currentIntent}
              activeStrategy={activeStrategy}
              onOpenWhyRecommended={(p) => setWhyModalProduct(p)}
              onOpenCompare={(pA, pB) => setComparePair({ pA, pB })}
              onOpenCheckout={(p) => setCheckoutProduct(p)}
            />
          )}

          {currentTab === 'why-recommended' && (
            <WhyRecommendedView
              topProduct={topWinner}
              candidates={scoredCandidates}
              intent={currentIntent}
              strategy={activeStrategy}
              onOpenWhyModal={(p) => setWhyModalProduct(p)}
            />
          )}

          {currentTab === 'growth-analytics' && (
            <GrowthAnalyticsView
              currentMetrics={simulationResult.metrics}
              activeStrategy={activeStrategy}
              simulationResult={simulationResult}
              onSelectStrategy={handleSelectStrategy}
            />
          )}

          {currentTab === 'ranking-lab' && (
            <RankingLabView
              weights={currentWeights}
              onUpdateWeights={handleUpdateWeights}
              activeStrategy={activeStrategy}
              onSelectStrategy={handleSelectStrategy}
              currentIntent={currentIntent}
              onOpenWhyRecommended={(p) => setWhyModalProduct(p)}
            />
          )}

          {currentTab === 'fairness-trust' && (
            <FairnessTrustView
              currentIntent={currentIntent}
              weights={currentWeights}
            />
          )}

          {currentTab === 'commerce-graph' && (
            <CommerceGraphView
              intent={currentIntent}
              recommendations={scoredCandidates}
              strategy={activeStrategy}
            />
          )}

          {currentTab === 'merchant-intelligence' && (
            <MerchantIntelligenceView
              simulationResult={simulationResult}
            />
          )}

          {currentTab === 'catalog-coverage' && (
            <CatalogCoverageView
              intent={currentIntent}
              strategy={activeStrategy}
              onOpenWhyRecommended={(p) => setWhyModalProduct(p)}
            />
          )}

          {currentTab === 'system-settings' && (
            <SystemSettingsView
              onResetSimulation={handleResetSimulation}
              onTriggerDemo={handleTriggerDemo}
            />
          )}
        </main>
      </div>

      {/* Modals & Overlays */}
      {whyModalProduct && (
        <WhyRecommendedModal
          product={whyModalProduct}
          candidates={scoredCandidates}
          intent={currentIntent}
          strategy={activeStrategy}
          onClose={() => setWhyModalProduct(null)}
          onSelectProductForTrace={(p) => {
            setWhyModalProduct(p);
            setCurrentTab('why-recommended');
          }}
        />
      )}

      {comparePair.pA && comparePair.pB && (
        <CompareModal
          productA={comparePair.pA}
          productB={comparePair.pB}
          intent={currentIntent}
          onClose={() => setComparePair({ pA: null, pB: null })}
          onSelectWhyRecommended={(p) => {
            setComparePair({ pA: null, pB: null });
            setWhyModalProduct(p);
          }}
        />
      )}

      {checkoutProduct && (
        <MockCheckoutModal
          product={checkoutProduct}
          onClose={() => setCheckoutProduct(null)}
        />
      )}
    </div>
  );
}

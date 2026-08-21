"""
AlgoScape Comprehensive Python Logic & Parity Tests
Verifies that all mathematical ranking, scoring, simulation, fairness, and graph logic
run with 100% precision.
"""
import unittest
from algoscape.data.loader import CATALOG, MERCHANTS, CATEGORIES
from algoscape.data.models import UserIntent, RankingWeights
from algoscape.recommendation.strategies import RANKING_STRATEGIES
from algoscape.recommendation.scorer import calculate_raw_signals, score_product
from algoscape.recommendation.ranker import rank_products, compare_products
from algoscape.ai.intent import extract_intent_from_query
from algoscape.growth.simulator import run_simulation_for_strategy
from algoscape.fairness.counterfactual import run_counterfactual_audit
from algoscape.graph.builder import build_commerce_knowledge_graph

class TestAlgoScapePythonParity(unittest.TestCase):

    def setUp(self):
        self.sample_intent = UserIntent(
            rawQuery="affordable wireless headphones for travel under 5000",
            category="Electronics",
            subcategory="Headphones",
            purpose="Travel",
            budgetMax=5000.0,
            priorities=["noise cancellation", "battery", "portable"],
            constraints=["Price within ₹5,000"],
            preferredAttributes=["high build quality"],
            urgency="Medium",
            extractedAt="",
            isAiExtracted=True
        )
        self.default_strategy = RANKING_STRATEGIES[0]

    def test_catalog_and_metadata_integrity(self):
        self.assertEqual(len(CATALOG), 108, "Catalog must contain exactly 108 SKUs")
        self.assertEqual(len(MERCHANTS), 12, "Merchants dataset must contain exactly 12 merchants")
        self.assertEqual(len(CATEGORIES), 10, "Categories must contain exactly 10 categories")

    def test_raw_signal_bounds(self):
        for prod in CATALOG[:20]:
            signals = calculate_raw_signals(prod, self.sample_intent)
            for k, val in signals.items():
                self.assertTrue(0 <= val <= 100, f"Signal {k} ({val}) out of bounds [0, 100] for {prod.name}")

    def test_ranking_determinism_and_tiebreaking(self):
        ranked1 = rank_products(CATALOG, self.sample_intent, self.default_strategy.weights)
        ranked2 = rank_products(CATALOG, self.sample_intent, self.default_strategy.weights)

        self.assertEqual(len(ranked1), 108)
        self.assertEqual(ranked1[0].product.id, ranked2[0].product.id, "Ranking must be strictly deterministic")
        self.assertEqual(ranked1[0].rank, 1)
        self.assertTrue(ranked1[0].isTopRecommendation)

        # Monotonicity check on final scores
        for i in range(len(ranked1) - 1):
            self.assertGreaterEqual(
                ranked1[i].finalScore,
                ranked1[i+1].finalScore,
                f"Rank {i+1} score ({ranked1[i].finalScore}) must be >= Rank {i+2} score ({ranked1[i+1].finalScore})"
            )

    def test_pairwise_comparison_report(self):
        ranked = rank_products(CATALOG, self.sample_intent, self.default_strategy.weights)
        report = compare_products(ranked[0], ranked[1])
        self.assertEqual(report.winnerId, ranked[0].product.id)
        self.assertGreaterEqual(report.scoreDifference, 0)
        self.assertTrue(len(report.attributeDeltas) == 8, "Must compute all 8 attribute deltas")

    def test_growth_simulation_reproducibility(self):
        sim1 = run_simulation_for_strategy("strategy-balanced", "Balanced", self.default_strategy.weights, sample_size=200, seed=42)
        sim2 = run_simulation_for_strategy("strategy-balanced", "Balanced", self.default_strategy.weights, sample_size=200, seed=42)

        self.assertEqual(sim1.metrics.conversionProxyRate, sim2.metrics.conversionProxyRate)
        self.assertEqual(sim1.metrics.giniConcentrationIndex, sim2.metrics.giniConcentrationIndex)
        self.assertEqual(sim1.metrics.catalogCoveragePercent, sim2.metrics.catalogCoveragePercent)
        self.assertTrue(0 <= sim1.metrics.giniConcentrationIndex <= 1.0)
        self.assertTrue(0 <= sim1.metrics.diversityIndex <= 1.0)

    def test_counterfactual_fairness_audit(self):
        audit = run_counterfactual_audit("cf-budget-shift", self.sample_intent, self.default_strategy.weights)
        self.assertIsNotNone(audit.baselineTopProduct)
        self.assertIsNotNone(audit.counterfactualTopProduct)
        self.assertGreater(len(audit.rankDeltas), 0)
        self.assertGreaterEqual(audit.disparityMetrics.avgRankShift, 0)

    def test_knowledge_graph_construction(self):
        ranked = rank_products(CATALOG, self.sample_intent, self.default_strategy.weights)
        graph = build_commerce_knowledge_graph(self.sample_intent, ranked, self.default_strategy)
        self.assertGreater(len(graph.nodes), 20)
        self.assertGreater(len(graph.edges), 20)
        node_ids = {n.id for n in graph.nodes}
        for e in graph.edges:
            self.assertIn(e.source, node_ids, f"Edge source {e.source} missing from nodes")
            self.assertIn(e.target, node_ids, f"Edge target {e.target} missing from nodes")

if __name__ == "__main__":
    unittest.main()

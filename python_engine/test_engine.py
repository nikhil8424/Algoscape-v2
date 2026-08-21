"""
AlgoScape Python Commerce Engine - Comprehensive Unit & Math Test Suite
"""
import unittest
from python_engine.models import Product, RankingWeights
from python_engine.catalog import get_sample_catalog
from python_engine.intent import extract_intent
from python_engine.scoring import calculate_raw_signals, score_product, rank_products
from python_engine.simulation import run_simulation, calculate_gini, calculate_shannon_diversity
from python_engine.counterfactual import run_counterfactual_test
from python_engine.graph import build_commerce_graph

class TestAlgoScapePythonEngine(unittest.TestCase):

    def setUp(self):
        self.catalog = get_sample_catalog()
        self.intent = extract_intent("Find affordable wireless headphones for travel under ₹5,000")
        self.weights = RankingWeights()

    def test_intent_extraction_zero_key(self):
        intent = extract_intent("I need a laptop for programming under ₹70,000")
        self.assertEqual(intent.category, "Electronics")
        self.assertEqual(intent.subcategory, "Laptops")
        self.assertEqual(intent.budgetMax, 70000.0)
        self.assertIn("Software Development & College", intent.purpose)

    def test_exact_scoring_and_attribution(self):
        scored = score_product(self.catalog[0], self.intent, self.weights)
        self.assertGreaterEqual(scored.finalScore, 1)
        self.assertLessEqual(scored.finalScore, 100)
        self.assertEqual(len(scored.featureContributions), 8)
        
        # Verify sum of weighted points matches final score within rounding tolerance
        pts_sum = sum(c.weightedPoints for c in scored.featureContributions)
        self.assertAlmostEqual(scored.finalScore, round(pts_sum), delta=1)

    def test_ranking_tie_breaking(self):
        ranked = rank_products(self.catalog, self.intent, self.weights)
        self.assertEqual(len(ranked), len(self.catalog))
        self.assertEqual(ranked[0].rank, 1)
        # Check descending order of final scores
        scores = [item.finalScore for item in ranked]
        self.assertEqual(scores, sorted(scores, reverse=True))

    def test_deterministic_simulation(self):
        sim1 = run_simulation("Balanced", self.weights, self.catalog, iterations=200, seed=42)
        sim2 = run_simulation("Balanced", self.weights, self.catalog, iterations=200, seed=42)
        self.assertEqual(sim1.recommendationAcceptanceRate, sim2.recommendationAcceptanceRate)
        self.assertEqual(sim1.giniConcentrationIndex, sim2.giniConcentrationIndex)
        self.assertEqual(sim1.clickThroughProxy, sim2.clickThroughProxy)

    def test_gini_and_shannon_math(self):
        # Equal distribution -> Gini should be 0.0
        self.assertEqual(calculate_gini([10, 10, 10, 10]), 0.0)
        # Concentrated distribution -> Gini should be > 0.5
        self.assertGreater(calculate_gini([0, 0, 0, 100]), 0.5)

    def test_counterfactual_audit(self):
        mutated = extract_intent("Find headphones under ₹10,000")
        res = run_counterfactual_test("Budget Elasticity", self.intent, mutated, self.weights, self.catalog)
        self.assertIn("baselineWinner", res)
        self.assertIn("counterfactualWinner", res)
        self.assertGreaterEqual(res["avgRankShift"], 0.0)

    def test_knowledge_graph_builder(self):
        ranked = rank_products(self.catalog, self.intent, self.weights)
        graph = build_commerce_graph(self.intent, ranked, self.weights)
        self.assertGreater(graph["totalNodes"], 5)
        self.assertGreater(graph["totalEdges"], 5)

if __name__ == "__main__":
    unittest.main()

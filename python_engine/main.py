"""
AlgoScape Python Commerce Engine - Main Executable Entry Point
"""
import sys
import json
from .catalog import get_sample_catalog
from .intent import extract_intent
from .models import RankingWeights
from .scoring import rank_products
from .simulation import run_simulation
from .counterfactual import run_counterfactual_test
from .graph import build_commerce_graph

def run_cli_demo(query: str = "Find affordable wireless headphones for travel under ₹5,000"):
    print("=" * 70)
    print("ALGOSCAPE — PYTHON COMMERCE & EXPLAINABLE AI ENGINE")
    print("Zero-API-Key Architecture • Fully Auditable Multi-Signal Scoring")
    print("=" * 70)

    # 1. Intent Extraction
    print(f"\n[1] PROCESSING QUERY: \"{query}\"")
    intent = extract_intent(query)
    print(f"    Category:     {intent.category} > {intent.subcategory}")
    print(f"    Purpose:      {intent.purpose}")
    print(f"    Max Budget:   ₹{intent.budgetMax:,.0f}")
    print(f"    Priorities:   {', '.join(intent.priorities)}")

    # 2. Candidate Scoring & Ranking
    catalog = get_sample_catalog()
    weights = RankingWeights(
        intentMatch=28.0,
        semanticSimilarity=20.0,
        offerValue=15.0,
        priceFit=15.0,
        qualitySignal=10.0,
        popularity=5.0,
        recency=4.0,
        merchantReliability=3.0
    )

    ranked = rank_products(catalog, intent, weights)
    print("\n[2] TOP 3 MULTI-SIGNAL RECOMMENDATIONS:")
    for item in ranked[:3]:
        p = item.product
        print(f"    #{item.rank} {p.name}")
        print(f"       Price: ₹{p.price:,.0f} | Score: {item.finalScore}/100 | Primary Driver: {item.primaryDriver}")
        top_contrib = item.featureContributions[0]
        print(f"       Top Factor: {top_contrib.label} (+{top_contrib.weightedPoints} pts)")

    # 3. Growth Simulation
    print("\n[3] RUNNING DETERMINISTIC 500-SESSION GROWTH SIMULATION:")
    sim = run_simulation("Balanced Discovery", weights, catalog, iterations=500, seed=42)
    print(f"    Acceptance Rate:       {sim.recommendationAcceptanceRate}%")
    print(f"    Click-Through Proxy:   {sim.clickThroughProxy}%")
    print(f"    Conversion Proxy Rate: {sim.conversionProxyRate}%")
    print(f"    Average Order Value:   ₹{sim.averageOrderValue:,.0f}")
    print(f"    Gini Concentration:    {sim.giniConcentrationIndex}")
    print(f"    Catalog Exposure:      {sim.catalogCoveragePercent}%")

    # 4. Counterfactual Fairness Test
    print("\n[4] RUNNING COUNTERFACTUAL AUDIT (Budget ₹5,000 -> ₹8,000):")
    mutated_intent = extract_intent("Find wireless headphones for travel under ₹8,000")
    cf_res = run_counterfactual_test("Budget Elasticity Test", intent, mutated_intent, weights, catalog)
    print(f"    Baseline Winner:       {cf_res['baselineWinner']}")
    print(f"    Counterfactual Winner: {cf_res['counterfactualWinner']}")
    print(f"    Avg Rank Shift:        {cf_res['avgRankShift']} positions")
    print(f"    Disparity Signal:      {'DETECTED' if cf_res['disparitySignalDetected'] else 'STABLE'}")

    # 5. Commerce Knowledge Graph
    graph = build_commerce_graph(intent, ranked, weights)
    print("\n[5] KNOWLEDGE GRAPH TOPOLOGY:")
    print(f"    Generated Nodes:       {graph['totalNodes']}")
    print(f"    Generated Edges:       {graph['totalEdges']}")
    print("\n" + "=" * 70)
    print("ALL PYTHON ENGINE MODULES EXECUTED SUCCESSFULLY.")
    print("=" * 70)

if __name__ == "__main__":
    query_arg = sys.argv[1] if len(sys.argv) > 1 else "Find affordable wireless headphones for travel under ₹5,000"
    run_cli_demo(query_arg)

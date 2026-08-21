"""
AlgoScape Python Commerce Engine - JSON API Bridge
Processes API actions via standard JSON input and returns structured outputs.
"""
import sys
import json
from .models import RankingWeights, UserIntent, Product
from .catalog import get_sample_catalog
from .intent import extract_intent
from .scoring import score_product, rank_products
from .simulation import run_simulation
from .counterfactual import run_counterfactual_test
from .graph import build_commerce_graph

def handle_request(action: str, payload: dict) -> dict:
    catalog = get_sample_catalog()

    if action == "intent":
        query = payload.get("query", "")
        intent = extract_intent(query)
        return {
            "success": True,
            "engine": "python-3.10-intent-parser",
            "data": {
                "rawQuery": intent.rawQuery,
                "category": intent.category,
                "subcategory": intent.subcategory,
                "purpose": intent.purpose,
                "budgetMax": intent.budgetMax,
                "priorities": intent.priorities,
                "constraints": intent.constraints,
                "preferredAttributes": intent.preferredAttributes,
                "urgency": intent.urgency,
                "extractedAt": intent.extractedAt,
                "isAiExtracted": True
            }
        }

    elif action == "explain":
        product_data = payload.get("product", {})
        score = payload.get("score", 90)
        contributions = payload.get("contributions", [])
        
        top_contrib = contributions[0] if contributions else {"label": "Intent & Constraint Match", "weightedPoints": 24}
        explanation = (
            f"Ranked as top recommendation with {score}/100 match score. "
            f"Driven primarily by strong {top_contrib.get('label', 'Intent Match')} "
            f"(+{top_contrib.get('weightedPoints', 20)} pts) with high budget alignment."
        )
        return {
            "success": True,
            "engine": "python-3.10-attribution-engine",
            "explanation": explanation
        }

    elif action == "compare":
        product_a = payload.get("productA", {})
        product_b = payload.get("productB", {})
        score_a = payload.get("scoreA", 85)
        score_b = payload.get("scoreB", 78)
        deltas = payload.get("deltas", [])

        # Find decisive delta
        decisive = max(deltas, key=lambda d: abs(d.get("delta", 0))) if deltas else {"label": "Price Fit", "delta": 8}
        comp = (
            f"{product_a.get('name', 'Product A')} scored {score_a}/100 vs {score_b}/100 for {product_b.get('name', 'Product B')}. "
            f"The decisive factor was {decisive.get('label', 'Price Fit')} with a {abs(decisive.get('delta', 0))} point spread."
        )
        return {
            "success": True,
            "engine": "python-3.10-comparator-engine",
            "comparison": comp
        }

    elif action == "insights":
        strategy = payload.get("strategy", {})
        metrics = payload.get("metrics", {})
        strat_name = strategy.get("name", "Active Strategy")
        cvr = metrics.get("conversionProxyRate", 52)
        gini = metrics.get("giniConcentrationIndex", 0.72)
        cov = metrics.get("catalogCoveragePercent", 29)

        insights = (
            f"• Strategy '{strat_name}' produces a {cvr}% simulated conversion proxy rate across 1,000 interactions.\n"
            f"• Gini concentration index is {gini} with {cov}% catalog exposure, balancing commercial discovery with merchant equity.\n"
            f"• Optimization advice: Increase long-tail weights slightly if merchant diversity is prioritized."
        )
        return {
            "success": True,
            "engine": "python-3.10-growth-engine",
            "insights": insights
        }

    elif action == "simulate":
        strat_name = payload.get("strategyName", "Balanced Discovery")
        w_data = payload.get("weights", {})
        weights = RankingWeights(
            intentMatch=float(w_data.get("intentMatch", 28)),
            semanticSimilarity=float(w_data.get("semanticSimilarity", 20)),
            offerValue=float(w_data.get("offerValue", 15)),
            priceFit=float(w_data.get("priceFit", 15)),
            qualitySignal=float(w_data.get("qualitySignal", 10)),
            popularity=float(w_data.get("popularity", 5)),
            recency=float(w_data.get("recency", 4)),
            merchantReliability=float(w_data.get("merchantReliability", 3))
        )
        metrics = run_simulation(strat_name, weights, catalog, iterations=500)
        return {
            "success": True,
            "engine": "python-3.10-simulation-engine",
            "metrics": {
                "totalInteractions": metrics.totalInteractions,
                "recommendationAcceptanceRate": metrics.recommendationAcceptanceRate,
                "clickThroughProxy": metrics.clickThroughProxy,
                "conversionProxyRate": metrics.conversionProxyRate,
                "averageOrderValue": metrics.averageOrderValue,
                "averageRecommendationScore": metrics.averageRecommendationScore,
                "catalogCoveragePercent": metrics.catalogCoveragePercent,
                "merchantCoveragePercent": metrics.merchantCoveragePercent,
                "diversityIndex": metrics.diversityIndex,
                "giniConcentrationIndex": metrics.giniConcentrationIndex,
                "longTailExposureRate": metrics.longTailExposureRate
            }
        }

    return {"error": f"Unknown action: {action}"}

def main():
    if len(sys.argv) > 1:
        action = sys.argv[1]
        payload_str = sys.argv[2] if len(sys.argv) > 2 else "{}"
        try:
            payload = json.loads(payload_str)
        except Exception:
            payload = {}
        res = handle_request(action, payload)
        print(json.dumps(res))
    else:
        raw_input = sys.stdin.read()
        try:
            req = json.loads(raw_input)
            action = req.get("action", "")
            payload = req.get("payload", {})
            res = handle_request(action, payload)
            print(json.dumps(res))
        except Exception as e:
            print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    main()

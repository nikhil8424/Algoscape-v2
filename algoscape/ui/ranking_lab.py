"""
Streamlit UI - Ranking Strategy Simulation Lab
"""
from ..recommendation.strategies import RANKING_STRATEGIES
from ..data.models import RankingStrategy, RankingWeights

def render_ranking_lab_view(st, state):
    st.markdown("### Ranking Strategy Simulation Lab")
    st.markdown("Select a commercial strategy profile or fine-tune individual ranking weights in real-time.")

    strat_names = [s.name for s in RANKING_STRATEGIES]
    current_idx = next((i for i, s in enumerate(RANKING_STRATEGIES) if s.id == state.current_strategy.id), 0)

    chosen_strat_name = st.selectbox("Preset Strategy Profiles:", strat_names, index=current_idx)
    chosen_strat = next(s for s in RANKING_STRATEGIES if s.name == chosen_strat_name)

    if st.button("Apply Preset Strategy"):
        state.current_strategy = chosen_strat
        st.success(f"Applied '{chosen_strat.name}'")

    st.markdown(f"**Strategy Intent:** {chosen_strat.description}")

    st.divider()
    st.markdown("#### Real-Time Weight Calibration Sliders")

    w = state.current_strategy.weights
    c1, c2 = st.columns(2)
    with c1:
        w_intent = st.slider("Intent Match (w1)", 0, 50, int(w.intentMatch))
        w_sem = st.slider("Semantic Similarity (w2)", 0, 50, int(w.semanticSimilarity))
        w_offer = st.slider("Offer Value (w3)", 0, 50, int(w.offerValue))
        w_price = st.slider("Price & Budget Fit (w4)", 0, 50, int(w.priceFit))
    with c2:
        w_qual = st.slider("Quality & Rating (w5)", 0, 50, int(w.qualitySignal))
        w_pop = st.slider("Popularity & Demand (w6)", 0, 50, int(w.popularity))
        w_rec = st.slider("Catalog Freshness (w7)", 0, 50, int(w.recency))
        w_merch = st.slider("Merchant Reliability (w8)", 0, 50, int(w.merchantReliability))

    total_w = w_intent + w_sem + w_offer + w_price + w_qual + w_pop + w_rec + w_merch
    st.info(f"Total Weight Points: **{total_w}** (Normalized automatically during scoring)")

    if st.button("Save Custom Strategy"):
        state.current_strategy = RankingStrategy(
            id="strategy-custom",
            name="Custom Tuned Strategy",
            tagline="User-configured multi-signal weights",
            description="Manually calibrated weights in Ranking Lab",
            weights=RankingWeights(
                intentMatch=float(w_intent),
                semanticSimilarity=float(w_sem),
                offerValue=float(w_offer),
                priceFit=float(w_price),
                qualitySignal=float(w_qual),
                popularity=float(w_pop),
                recency=float(w_rec),
                merchantReliability=float(w_merch)
            ),
            isCustom=True
        )
        st.success("Custom ranking weights saved!")

"""
Streamlit UI - System Overview View
"""
def render_overview_view(st, state):
    st.markdown("### AlgoScape Enterprise AI Commerce & Explainability Engine")
    st.markdown(
        "Welcome to **AlgoScape** — an auditable multi-signal commercial recommendation and marketplace intelligence platform. "
        "Every recommendation is backed by transparent mathematical signal attribution, counterfactual fairness audits, and multi-session growth simulations."
    )

    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric(label="Active Catalog Size", value="108 SKUs", delta="10 Categories")
    with col2:
        st.metric(label="Verified Merchants", value="12 Sellers", delta="100% Audited")
    with col3:
        st.metric(label="Active Ranking Strategy", value=state.current_strategy.name.split(" (")[0])
    with col4:
        st.metric(label="Intent Engine", value="Python 3.10", delta="Zero External API Required")

    st.divider()

    st.markdown("#### Core Architecture & Platform Modules")
    m1, m2, m3 = st.columns(3)
    with m1:
        st.info("**Shopping Agent & Intent Parser**\n\nTransforms complex natural language queries into structured mathematical constraints and category priors.")
    with m2:
        st.info("**Ranking Lab & Multi-Signal Scoring**\n\nLive weight simulation across 8 signals: Intent, Semantics, Offers, Price Fit, Quality, Popularity, Recency, and Merchant Reliability.")
    with m3:
        st.info("**Explainability & Visual Attribution**\n\nMathematical waterfall point breakdowns explaining exactly *why* a product won rank #1 and why runner-ups lost.")

    m4, m5, m6 = st.columns(3)
    with m4:
        st.info("**Counterfactual Fairness Engine**\n\nPerforms single-variable sensitivity tests to detect exposure disparity across price bands and merchant tiers.")
    with m5:
        st.info("**Growth & Marketplace Simulator**\n\nRuns 1,000-session deterministic simulations computing Gini concentration, Shannon entropy diversity, CTR, and AOV.")
    with m6:
        st.info("**Commerce Knowledge Graph**\n\nTraverses high-dimensional topological relationships between Users, Intents, Strategies, Products, and Merchants.")

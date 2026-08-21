"""
Streamlit UI - Growth & Marketplace Simulation View
"""
from ..growth.simulator import run_simulation_for_strategy

def render_growth_view(st, state):
    st.markdown("### Growth Analytics & 1,000-Session Marketplace Simulator")
    st.markdown("Run reproducible Monte Carlo growth simulations to project conversion velocity, average order value, Gini inequality, and merchant visibility.")

    sample_size = st.slider("Simulation Interaction Volume:", 200, 2000, 1000, step=100)

    if st.button("Run Multi-Session Simulation", type="primary"):
        with st.spinner("Running deterministic simulation..."):
            sim_res = run_simulation_for_strategy(
                state.current_strategy.id,
                state.current_strategy.name,
                state.current_strategy.weights,
                sample_size=sample_size
            )
            state.latest_simulation = sim_res
            st.success("Simulation complete!")

    if state.latest_simulation:
        metrics = state.latest_simulation.metrics
        st.markdown(f"#### Projected Performance for: *{state.latest_simulation.strategyName}*")

        c1, c2, c3, c4 = st.columns(4)
        with c1:
            st.metric(label="Conversion Proxy Rate", value=f"{metrics.conversionProxyRate}%")
        with c2:
            st.metric(label="Click-Through Proxy", value=f"{metrics.clickThroughProxy}%")
        with c3:
            st.metric(label="Average Order Value", value=f"₹{metrics.averageOrderValue:,}")
        with c4:
            st.metric(label="Recommendation Acceptance", value=f"{metrics.recommendationAcceptanceRate}%")

        c5, c6, c7, c8 = st.columns(4)
        with c5:
            st.metric(label="Catalog Exposure", value=f"{metrics.catalogCoveragePercent}%")
        with c6:
            st.metric(label="Merchant Coverage", value=f"{metrics.merchantCoveragePercent}%")
        with c7:
            st.metric(label="Gini Concentration Index", value=f"{metrics.giniConcentrationIndex:.3f}", delta="Lower is more distributed")
        with c8:
            st.metric(label="Diversity Index (Entropy)", value=f"{metrics.diversityIndex:.3f}")

        st.divider()

        col_left, col_right = st.columns(2)
        with col_left:
            st.markdown("#### Top Category Impression Share")
            cat_data = state.latest_simulation.topCategories
            if cat_data:
                st.table([{"Category": d["category"], "Impression Share": f"{d['share']}%"} for d in cat_data])

        with col_right:
            st.markdown("#### Recommendation Score Distribution")
            score_data = state.latest_simulation.scoreDistribution
            if score_data:
                st.table([{"Score Bracket": d["range"], "Sessions Count": d["count"]} for d in score_data])

        st.markdown("#### Merchant Visibility & Impression Allocation")
        m_vis = state.latest_simulation.merchantVisibility
        if m_vis:
            st.table([{"Merchant Name": d["merchantName"], "Marketplace Exposure Share": f"{d['impressionShare']}%"} for d in m_vis[:8]])

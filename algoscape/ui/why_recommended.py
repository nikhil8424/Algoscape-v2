"""
Streamlit UI - Why Recommended Mathematical Attribution & Pairwise Comparator
"""
from ..recommendation.ranker import rank_products, compare_products
from ..data.catalog import CATALOG

def render_why_recommended_view(st, state):
    st.markdown("### Why Recommended? Multi-Signal Mathematical Attribution")
    st.markdown("Inspect exact weighted points and mathematical signal contributions for any recommendation.")

    ranked = rank_products(CATALOG, state.current_intent, state.current_strategy.weights)

    prod_names = [f"#{sp.rank} {sp.product.name} ({sp.finalScore} pts)" for sp in ranked[:10]]
    default_idx = 0
    if state.selected_product_id:
        match_idx = next((i for i, sp in enumerate(ranked[:10]) if sp.product.id == state.selected_product_id), None)
        if match_idx is not None:
            default_idx = match_idx

    selected_idx = st.selectbox("Select product to audit:", range(len(prod_names)), index=default_idx, format_func=lambda i: prod_names[i])
    selected_sp = ranked[selected_idx]

    st.markdown(f"#### Audit Breakdown: {selected_sp.product.name}")
    c1, c2, c3 = st.columns(3)
    with c1:
        st.metric(label="Overall Score", value=f"{selected_sp.finalScore}/100")
    with c2:
        st.metric(label="Primary Driver", value=selected_sp.topPositiveFactor)
    with c3:
        st.metric(label="Main Constraint", value=selected_sp.topNegativeFactor)

    st.markdown("#### 8-Signal Weighted Waterfall Contributions")
    for feat in selected_sp.featureContributions:
        col_name, col_raw, col_wt, col_pts, col_note = st.columns([2, 1, 1, 1, 3])
        with col_name:
            st.write(f"**{feat.label}**")
        with col_raw:
            st.write(f"Raw: {int(feat.rawSignalScore)}/100")
        with col_wt:
            st.write(f"Weight: {feat.weightPercent}%")
        with col_pts:
            st.write(f"+{feat.weightedPoints:.1f} pts")
        with col_note:
            st.caption(feat.explanationNote)

    st.divider()

    st.markdown("#### Pairwise Comparison Against Competitor")
    comp_names = [f"#{sp.rank} {sp.product.name}" for sp in ranked[:10] if sp.product.id != selected_sp.product.id]
    if comp_names:
        comp_idx = st.selectbox("Compare against runner-up:", range(len(comp_names)), format_func=lambda i: comp_names[i])
        competitor_sp = [sp for sp in ranked if sp.product.id != selected_sp.product.id][comp_idx]

        report = compare_products(selected_sp, competitor_sp)
        st.info(report.verdictSummary)
        st.markdown(f"**Detailed Gap Analysis:** {report.whyNotBExplanation}")

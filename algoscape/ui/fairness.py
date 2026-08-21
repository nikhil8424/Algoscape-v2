"""
Streamlit UI - Fairness, Trust & Counterfactual Audit View
"""
from ..fairness.counterfactual import PRECONFIGURED_COUNTERFACTUAL_SCENARIOS, run_counterfactual_audit

def render_fairness_view(st, state):
    st.markdown("### Fairness, Trust & Counterfactual Audits")
    st.markdown(
        "Audit recommendation stability by perturbing single input dimensions (e.g. budget variance, fulfillment urgency) "
        "and measuring rank displacement across merchant tiers and price bands."
    )

    scenario_names = [s.testName for s in PRECONFIGURED_COUNTERFACTUAL_SCENARIOS]
    chosen_name = st.selectbox("Select Counterfactual Stress Test:", scenario_names)
    chosen_scenario = next(s for s in PRECONFIGURED_COUNTERFACTUAL_SCENARIOS if s.testName == chosen_name)

    st.caption(f"**Test Objective:** {chosen_scenario.description}")
    st.caption(f"**Perturbed Parameter:** `{chosen_scenario.changedParameter}`")

    if st.button("Execute Counterfactual Stress Test", type="primary"):
        with st.spinner("Calculating rank displacement..."):
            audit_res = run_counterfactual_audit(chosen_scenario.id, state.current_intent, state.current_strategy.weights)
            state.latest_audit = audit_res

    if state.latest_audit:
        audit = state.latest_audit
        st.divider()
        if audit.disparitySignalDetected:
            st.warning(audit.auditVerdict)
        else:
            st.success(audit.auditVerdict)

        c1, c2, c3, c4 = st.columns(4)
        with c1:
            st.metric(label="Average Rank Shift", value=f"{audit.disparityMetrics.avgRankShift} positions")
        with c2:
            st.metric(label="Max Rank Shift", value=f"{audit.disparityMetrics.maxRankShift} positions")
        with c3:
            st.metric(label="Baseline Winner", value=audit.baselineTopProduct.product.name.split(" ")[0])
        with c4:
            st.metric(label="Counterfactual Winner", value=audit.counterfactualTopProduct.product.name.split(" ")[0])

        st.markdown("#### Top 10 Product Rank Displacement Table")
        table_rows = []
        for d in audit.rankDeltas[:10]:
            shift_symbol = f"+{d.rankShift}" if d.rankShift > 0 else (f"{d.rankShift}" if d.rankShift < 0 else "0")
            table_rows.append({
                "Product": d.productName,
                "Merchant": d.merchantName,
                "Baseline Rank": f"#{d.baselineRank}",
                "Counterfactual Rank": f"#{d.counterfactualRank}",
                "Rank Shift": shift_symbol,
                "Baseline Score": f"{d.baselineScore} pts",
                "CF Score": f"{d.counterfactualScore} pts"
            })
        st.table(table_rows)

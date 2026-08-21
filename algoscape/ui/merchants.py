"""
Streamlit UI - Merchant Intelligence View
"""
from ..data.merchants import MERCHANTS

def render_merchants_view(st, state):
    st.markdown("### Merchant Intelligence & Settlement Trust")
    st.markdown("Inspect marketplace partner metrics, verified reliability scores, settlement tiers, and fulfillment performance.")

    st.markdown(f"**Verified Merchant Directory ({len(MERCHANTS)} Partners):**")

    for m in MERCHANTS:
        with st.container():
            c1, c2, c3 = st.columns([1, 4, 2])
            with c1:
                st.markdown(f"## {m.logo}")
            with c2:
                st.markdown(f"**{m.name}** `{m.tier}`")
                st.caption(f"{m.location} • Est. {m.foundedYear} • {m.badge}")
                st.markdown(f"Category: **{m.category}** | Active SKUs: **{m.productCount}** | Settlement: **{m.settlementSpeed}**")
            with c3:
                st.metric(label="Reliability Trust Score", value=f"{int(m.reliabilityScore)}/100", delta=f"{m.rating}★ Rating")
            st.divider()

"""
Streamlit UI - Recommendations & Transparent Product Rankings
"""
from ..recommendation.ranker import rank_products
from ..data.catalog import CATALOG

def render_recommendations_view(st, state):
    st.markdown("### Transparent Ranked Recommendations")
    st.markdown(f"Results ranked using strategy: **{state.current_strategy.name}** for query: *\"{state.current_intent.rawQuery}\"*")

    ranked = rank_products(CATALOG, state.current_intent, state.current_strategy.weights)

    st.markdown(f"**Top Ranked Products ({len(ranked)} total in catalog):**")

    for sp in ranked[:6]:
        prod = sp.product
        with st.container():
            col_rank, col_info, col_score = st.columns([1, 4, 2])
            with col_rank:
                if sp.rank == 1:
                    st.markdown(f"### 🏆 #{sp.rank}")
                    st.caption("Top Match")
                else:
                    st.markdown(f"### #{sp.rank}")

            with col_info:
                st.markdown(f"**{prod.name}**  `{prod.brand}`")
                st.markdown(f"**₹{int(prod.price):,}** ~~(₹{int(prod.originalPrice):,})~~ `{int(prod.discountPercentage)}% OFF` | Rating: {prod.rating}★ ({prod.reviewCount:,} reviews)")
                st.caption(f"Merchant: {prod.merchantName} | Category: {prod.category} > {prod.subcategory}")
                st.markdown(f"*{sp.plainExplanation}*")

            with col_score:
                st.metric(label="Match Score", value=f"{sp.finalScore}/100", delta=sp.topPositiveFactor)
                if st.button(f"Analyze Attribution #{sp.rank}", key=f"btn_attr_{prod.id}"):
                    state.selected_product_id = prod.id
                    st.session_state["active_nav"] = "Why Recommended?"

            st.divider()

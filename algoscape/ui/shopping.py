"""
Streamlit UI - Shopping Agent & Natural Language Intent Parser
"""
from ..ai.intent import extract_intent_from_query

def render_shopping_view(st, state):
    st.markdown("### AI Shopping Agent & Natural Language Parser")
    st.markdown("Enter any commercial shopping query. The autonomous Python engine extracts categories, constraints, budgets, and priority attributes.")

    sample_queries = [
        "Find affordable wireless headphones for travel under ₹5,000",
        "I need a high-performance laptop for programming and college under ₹70,000",
        "Recommend comfortable running shoes with good cushioning under ₹4,500",
        "Find an espresso coffee maker for home barista under ₹15,000",
        "Lightweight competitive gaming mouse with optical sensor under ₹5,000"
    ]

    selected_sample = st.selectbox("Or choose a preconfigured sample query:", ["Custom Query"] + sample_queries)
    default_text = selected_sample if selected_sample != "Custom Query" else state.current_intent.rawQuery

    query_input = st.text_input("Shopping Query:", value=default_text)

    col1, col2 = st.columns([1, 4])
    with col1:
        if st.button("Parse Intent & Rank", type="primary", use_container_width=True):
            if query_input:
                new_intent = extract_intent_from_query(query_input)
                state.current_intent = new_intent
                st.success("Intent extracted successfully!")

    st.divider()

    st.markdown("#### Extracted Intent Vector & Constraint Space")
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.metric(label="Target Category", value=state.current_intent.category)
    with c2:
        st.metric(label="Subcategory", value=state.current_intent.subcategory or "General")
    with c3:
        st.metric(label="Budget Ceiling", value=f"₹{int(state.current_intent.budgetMax):,}")
    with c4:
        st.metric(label="Urgency", value=state.current_intent.urgency)

    st.markdown("**Identified Priorities & Decision Factors:**")
    st.write(", ".join(f"`{p}`" for p in state.current_intent.priorities))

    st.markdown("**Active Hard Constraints:**")
    for c in state.current_intent.constraints:
        st.markdown(f"- {c}")

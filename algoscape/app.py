"""
AlgoScape - Autonomous AI Commerce & Explainability Engine
Streamlit Main Application Entry Point
"""
import streamlit as st
import datetime
from .data.models import UserIntent, RankingStrategy, RankingWeights
from .recommendation.strategies import RANKING_STRATEGIES
from .growth.simulator import run_simulation_for_strategy
from .ui.overview import render_overview_view
from .ui.shopping import render_shopping_view
from .ui.recommendations import render_recommendations_view
from .ui.why_recommended import render_why_recommended_view
from .ui.ranking_lab import render_ranking_lab_view
from .ui.growth import render_growth_view
from .ui.fairness import render_fairness_view
from .ui.graph_view import render_graph_view
from .ui.merchants import render_merchants_view
from .ui.catalog import render_catalog_view

class AppState:
    def __init__(self):
        if "current_intent" not in st.session_state:
            st.session_state.current_intent = UserIntent(
                rawQuery="affordable wireless headphones for travel under ₹5,000",
                category="Electronics",
                subcategory="Headphones",
                purpose="Travel & Commute",
                budgetMax=5000.0,
                priorities=["Active Noise Cancellation", "Long Battery Life", "Portable"],
                constraints=["Price within ₹5,000", "Verified 4.0+ rating"],
                preferredAttributes=["High build quality", "Fast charging"],
                urgency="Medium",
                extractedAt=datetime.datetime.now().isoformat(),
                isAiExtracted=True
            )

        if "current_strategy" not in st.session_state:
            st.session_state.current_strategy = RANKING_STRATEGIES[0]

        if "selected_product_id" not in st.session_state:
            st.session_state.selected_product_id = None

        if "latest_simulation" not in st.session_state:
            st.session_state.latest_simulation = run_simulation_for_strategy(
                RANKING_STRATEGIES[0].id,
                RANKING_STRATEGIES[0].name,
                RANKING_STRATEGIES[0].weights,
                sample_size=500
            )

        if "latest_audit" not in st.session_state:
            st.session_state.latest_audit = None

    @property
    def current_intent(self):
        return st.session_state.current_intent

    @current_intent.setter
    def current_intent(self, val):
        st.session_state.current_intent = val

    @property
    def current_strategy(self):
        return st.session_state.current_strategy

    @current_strategy.setter
    def current_strategy(self, val):
        st.session_state.current_strategy = val

    @property
    def selected_product_id(self):
        return st.session_state.selected_product_id

    @selected_product_id.setter
    def selected_product_id(self, val):
        st.session_state.selected_product_id = val

    @property
    def latest_simulation(self):
        return st.session_state.latest_simulation

    @latest_simulation.setter
    def latest_simulation(self, val):
        st.session_state.latest_simulation = val

    @property
    def latest_audit(self):
        return st.session_state.latest_audit

    @latest_audit.setter
    def latest_audit(self, val):
        st.session_state.latest_audit = val

def main():
    st.set_page_config(
        page_title="AlgoScape — AI Commerce & Explainability Engine",
        page_icon="⚡",
        layout="wide",
        initial_sidebar_state="expanded"
    )

    state = AppState()

    st.sidebar.title("⚡ AlgoScape")
    st.sidebar.caption("Transparent Multi-Signal Commerce Engine")

    nav_options = [
        "System Overview",
        "AI Shopping Agent",
        "Ranked Recommendations",
        "Why Recommended?",
        "Ranking Strategy Lab",
        "Growth & Simulator",
        "Fairness & Audits",
        "Commerce Graph",
        "Merchant Intelligence",
        "Catalog Explorer"
    ]

    if "active_nav" not in st.session_state:
        st.session_state.active_nav = "System Overview"

    selected_nav = st.sidebar.radio(
        "Navigation",
        nav_options,
        index=nav_options.index(st.session_state.active_nav) if st.session_state.active_nav in nav_options else 0
    )
    st.session_state.active_nav = selected_nav

    st.sidebar.divider()
    st.sidebar.markdown(f"**Active Strategy:**\n\n`{state.current_strategy.name}`")
    st.sidebar.markdown(f"**Active Query:**\n\n`{state.current_intent.rawQuery}`")
    st.sidebar.caption("Zero-API-Key Autonomous Python Architecture")

    if selected_nav == "System Overview":
        render_overview_view(st, state)
    elif selected_nav == "AI Shopping Agent":
        render_shopping_view(st, state)
    elif selected_nav == "Ranked Recommendations":
        render_recommendations_view(st, state)
    elif selected_nav == "Why Recommended?":
        render_why_recommended_view(st, state)
    elif selected_nav == "Ranking Strategy Lab":
        render_ranking_lab_view(st, state)
    elif selected_nav == "Growth & Simulator":
        render_growth_view(st, state)
    elif selected_nav == "Fairness & Audits":
        render_fairness_view(st, state)
    elif selected_nav == "Commerce Graph":
        render_graph_view(st, state)
    elif selected_nav == "Merchant Intelligence":
        render_merchants_view(st, state)
    elif selected_nav == "Catalog Explorer":
        render_catalog_view(st, state)

if __name__ == "__main__":
    main()

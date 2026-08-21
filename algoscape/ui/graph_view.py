"""
Streamlit UI - Commerce Knowledge Graph View
"""
from ..graph.builder import build_commerce_knowledge_graph
from ..graph.visualization import generate_graph_plotly_figure
from ..recommendation.ranker import rank_products
from ..data.catalog import CATALOG
try:
    import plotly.graph_objects as go
    HAS_PLOTLY = True
except ImportError:
    HAS_PLOTLY = False

def render_graph_view(st, state):
    st.markdown("### Commerce Knowledge Graph Topology")
    st.markdown("Explore relational multi-entity topologies connecting Users, Intents, Strategies, Categories, Products, and Merchants.")

    ranked = rank_products(CATALOG, state.current_intent, state.current_strategy.weights)
    graph = build_commerce_knowledge_graph(state.current_intent, ranked, state.current_strategy)
    fig_data = generate_graph_plotly_figure(graph)

    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.metric(label="Total Graph Nodes", value=len(graph.nodes))
    with c2:
        st.metric(label="Total Directed Edges", value=len(graph.edges))
    with c3:
        st.metric(label="Root Shopper Node", value="Active Shopper")
    with c4:
        st.metric(label="Winner Node", value=f"#{ranked[0].rank} {ranked[0].product.name.split(' ')[0]}")

    st.divider()

    # Render interactive Plotly graph visualization if available
    if HAS_PLOTLY:
        fig = go.Figure()
        
        # Add Edge Traces
        fig.add_trace(go.Scatter3d(
            x=fig_data["edge_x"],
            y=fig_data["edge_y"],
            z=fig_data["edge_z"],
            mode='lines',
            line=dict(color='rgba(150, 150, 150, 0.4)', width=2),
            hoverinfo='none',
            name='Relationships'
        ))

        # Add Node Traces
        fig.add_trace(go.Scatter3d(
            x=fig_data["node_x"],
            y=fig_data["node_y"],
            z=fig_data["node_z"],
            mode='markers+text',
            marker=dict(
                symbol='circle',
                size=fig_data["node_sizes"],
                color=fig_data["node_colors"],
                line=dict(color='white', width=1)
            ),
            text=[text.split('] ')[-1] if len(text.split('] ')) > 1 else text for text in fig_data["node_text"]],
            textposition="top center",
            hovertext=fig_data["node_text"],
            hoverinfo='text',
            name='Entities'
        ))

        fig.update_layout(
            title="Interactive 3D Commerce Knowledge Graph",
            height=600,
            showlegend=False,
            scene=dict(
                xaxis=dict(showbackground=False, showticklabels=False, title=''),
                yaxis=dict(showbackground=False, showticklabels=False, title=''),
                zaxis=dict(showbackground=False, showticklabels=False, title=''),
            ),
            margin=dict(l=0, r=0, b=0, t=40)
        )

        st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("Interactive 3D graph visualization requires `plotly`. Topological summary is detailed below.")

    st.divider()

    st.markdown("#### Topological Node Clusters")
    col_nodes, col_edges = st.columns(2)

    with col_nodes:
        st.markdown("**Graph Nodes by Entity Type:**")
        type_counts = {}
        for n in graph.nodes:
            type_counts[n.type] = type_counts.get(n.type, 0) + 1
        for t, cnt in sorted(type_counts.items(), key=lambda x: x[1], reverse=True):
            st.write(f"- `{t}`: {cnt} nodes")

    with col_edges:
        st.markdown("**Relational Edges by Type:**")
        rel_counts = {}
        for e in graph.edges:
            rel_counts[e.relationship] = rel_counts.get(e.relationship, 0) + 1
        for r, cnt in sorted(rel_counts.items(), key=lambda x: x[1], reverse=True):
            st.write(f"- `{r}`: {cnt} relationships")

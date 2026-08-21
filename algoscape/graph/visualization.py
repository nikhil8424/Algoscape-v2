"""
AlgoScape NetworkX & Plotly 2D/3D Knowledge Graph Visualizer
Renders topological knowledge graph coordinates and interactive Plotly figures.
"""
import math
import random
from typing import Dict, Any, Tuple
from ..data.models import CommerceKnowledgeGraph

def generate_graph_plotly_figure(graph: CommerceKnowledgeGraph, is_3d: bool = True):
    """
    Constructs an interactive Plotly figure representing the commerce graph.
    Works with Plotly when installed, or outputs node/edge summary dict.
    """
    # Deterministic circle-based layout
    node_positions: Dict[str, Tuple[float, float, float]] = {}
    nodes = graph.nodes
    n = len(nodes)

    for i, node in enumerate(nodes):
        angle = (2 * math.pi * i) / (n or 1)
        radius = 5.0 if node.type in ["User", "Intent", "Strategy"] else (10.0 if node.type in ["Category", "Merchant"] else 15.0)
        x = radius * math.cos(angle)
        y = radius * math.sin(angle)
        z = (i % 5) * 3.0 - 6.0
        node_positions[node.id] = (x, y, z)

    # Edge traces
    edge_x = []
    edge_y = []
    edge_z = []
    for edge in graph.edges:
        if edge.source in node_positions and edge.target in node_positions:
            p1 = node_positions[edge.source]
            p2 = node_positions[edge.target]
            edge_x.extend([p1[0], p2[0], None])
            edge_y.extend([p1[1], p2[1], None])
            edge_z.extend([p1[2], p2[2], None])

    # Node traces
    node_x = [node_positions[node.id][0] for node in nodes]
    node_y = [node_positions[node.id][1] for node in nodes]
    node_z = [node_positions[node.id][2] for node in nodes]
    node_text = [f"[{node.type}] {node.name}" for node in nodes]
    node_colors = [node.color for node in nodes]
    node_sizes = [max(10, node.val) for node in nodes]

    return {
        "node_x": node_x,
        "node_y": node_y,
        "node_z": node_z,
        "node_text": node_text,
        "node_colors": node_colors,
        "node_sizes": node_sizes,
        "edge_x": edge_x,
        "edge_y": edge_y,
        "edge_z": edge_z,
        "total_nodes": len(nodes),
        "total_edges": len(graph.edges),
    }

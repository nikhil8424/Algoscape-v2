import React, { useState, useEffect, useRef } from 'react';
import { 
  Network, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Filter, 
  Search, 
  Layers, 
  Info, 
  Sparkles,
  ArrowRight,
  Eye
} from 'lucide-react';
import { CommerceKnowledgeGraph, GraphNode, GraphEdge, UserIntent, ScoredProduct, RankingStrategy } from '../types';
import { buildCommerceKnowledgeGraph } from '../engine/graph';

interface CommerceGraphViewProps {
  intent: UserIntent;
  recommendations: ScoredProduct[];
  strategy: RankingStrategy;
}

export const CommerceGraphView: React.FC<CommerceGraphViewProps> = ({
  intent,
  recommendations,
  strategy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [graphData, setGraphData] = useState<CommerceKnowledgeGraph>(() => 
    buildCommerceKnowledgeGraph(intent, recommendations, strategy)
  );

  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update graph when dependencies change
  useEffect(() => {
    const nextGraph = buildCommerceKnowledgeGraph(intent, recommendations, strategy);
    setGraphData(nextGraph);
    if (!selectedNode && nextGraph.nodes.length > 0) {
      setSelectedNode(nextGraph.nodes.find(n => n.type === 'Product') || nextGraph.nodes[0]);
    }
  }, [intent, recommendations, strategy]);

  // Render 2D / pseudo-3D graph on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const width = canvas.width = containerRef.current?.clientWidth || 800;
    const height = canvas.height = 520;

    // Arrange nodes in concentric orbital layout
    const positionedNodes = graphData.nodes.map((node, i) => {
      let radius = 180;
      let angle = (i / graphData.nodes.length) * Math.PI * 2;

      if (node.type === 'User') {
        radius = 0;
      } else if (node.type === 'Intent' || node.type === 'Strategy') {
        radius = 80;
        angle = node.type === 'Intent' ? -Math.PI / 4 : (3 * Math.PI) / 4;
      } else if (node.type === 'Category') {
        radius = 160;
      } else if (node.type === 'Product') {
        radius = 230;
      } else if (node.type === 'Merchant') {
        radius = 290;
      } else if (node.type === 'Offer' || node.type === 'Feature') {
        radius = 330;
      }

      // Add 3D pseudo-isometric tilt if in 3D mode
      let x = width / 2 + Math.cos(angle) * radius * zoomLevel + panOffset.x;
      let y = height / 2 + Math.sin(angle) * (viewMode === '3D' ? radius * 0.55 : radius) * zoomLevel + panOffset.y;

      return {
        ...node,
        x,
        y,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.2)';
      ctx.lineWidth = 1;
      const gridSize = 40 * zoomLevel;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Edges
      graphData.edges.forEach(edge => {
        const sourceNode = positionedNodes.find(n => n.id === edge.source);
        const targetNode = positionedNodes.find(n => n.id === edge.target);

        if (sourceNode && targetNode) {
          const isHighlighted = edge.highlighted || (selectedNode && (sourceNode.id === selectedNode.id || targetNode.id === selectedNode.id));

          ctx.beginPath();
          ctx.moveTo(sourceNode.x, sourceNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          ctx.strokeStyle = isHighlighted ? 'rgba(99, 102, 241, 0.8)' : 'rgba(71, 85, 105, 0.3)';
          ctx.lineWidth = isHighlighted ? 2.5 : 1;
          ctx.stroke();
        }
      });

      // Draw Nodes
      positionedNodes.forEach(node => {
        // Filter check
        if (filterType !== 'ALL' && node.type !== filterType) return;
        if (searchQuery && !node.name.toLowerCase().includes(searchQuery.toLowerCase())) return;

        const isSelected = selectedNode?.id === node.id;
        const nodeRadius = (node.val / 2.2) * zoomLevel;

        // Outer glow for selected or winner node
        if (isSelected || node.metadata?.isWinner) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, nodeRadius + 6, 0, Math.PI * 2);
          ctx.fillStyle = isSelected ? 'rgba(238, 242, 255, 0.3)' : 'rgba(6, 182, 212, 0.3)';
          ctx.fill();
        }

        // Main node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Node Label
        ctx.font = `${Math.max(9, Math.round(11 * zoomLevel))}px sans-serif`;
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        const displayName = node.name.length > 16 ? node.name.slice(0, 14) + '...' : node.name;
        ctx.fillText(displayName, node.x, node.y + nodeRadius + 12);
      });
    };

    render();
  }, [graphData, selectedNode, filterType, searchQuery, viewMode, zoomLevel, panOffset]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;

    // Find clicked node
    const clicked = graphData.nodes.find((node, i) => {
      let radius = 180;
      let angle = (i / graphData.nodes.length) * Math.PI * 2;
      if (node.type === 'User') radius = 0;
      else if (node.type === 'Intent' || node.type === 'Strategy') radius = 80;
      else if (node.type === 'Category') radius = 160;
      else if (node.type === 'Product') radius = 230;
      else if (node.type === 'Merchant') radius = 290;
      else if (node.type === 'Offer' || node.type === 'Feature') radius = 330;

      const x = width / 2 + Math.cos(angle) * radius * zoomLevel + panOffset.x;
      const y = height / 2 + Math.sin(angle) * (viewMode === '3D' ? radius * 0.55 : radius) * zoomLevel + panOffset.y;

      const dist = Math.sqrt((clickX - x) ** 2 + (clickY - y) ** 2);
      return dist <= (node.val / 2.2) * zoomLevel + 8;
    });

    if (clicked) {
      setSelectedNode(clicked);
    }
  };

  const nodeTypes = ['ALL', 'User', 'Intent', 'Product', 'Merchant', 'Category', 'Offer', 'Strategy', 'Feature'];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider">
            <Network className="w-4 h-4" />
            <span>Multi-Entity Graph Topology</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
            Commerce Knowledge Graph
          </h2>
          <p className="text-xs text-slate-400">
            Interactive relational map interconnecting User Intent, Categories, Products, Verified Merchants, Discount Offers, and Strategy Nodes.
          </p>
        </div>

        {/* 2D / 3D Perspective Toggle & Zoom */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-0.5 flex text-xs">
            <button
              onClick={() => setViewMode('2D')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                viewMode === '2D' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              2D Radial
            </button>
            <button
              onClick={() => setViewMode('3D')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                viewMode === '3D' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              3D Orbit
            </button>
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl">
            <button
              onClick={() => setZoomLevel(prev => Math.min(prev + 0.15, 1.8))}
              className="p-1.5 text-slate-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(prev => Math.max(prev - 0.15, 0.6))}
              className="p-1.5 text-slate-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setZoomLevel(1); setPanOffset({ x: 0, y: 0 }); }}
              className="p-1.5 text-slate-400 hover:text-white border-l border-slate-800"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          <span className="text-slate-500 font-medium mr-1 text-[11px]">Filter:</span>
          {nodeTypes.map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors shrink-0 ${
                filterType === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search node..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Graph Visualizer & Inspector Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Canvas Stage */}
        <div
          ref={containerRef}
          className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative min-h-[520px] flex items-center justify-center cursor-crosshair"
        >
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-full block"
          />

          <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-800/80 rounded-xl px-3 py-1.5 text-[11px] text-slate-400 backdrop-blur-sm">
            Interactive Topology • Click any node to inspect
          </div>
        </div>

        {/* Node Inspector Drawer */}
        <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-400" />
              Node Inspector
            </h3>
            {selectedNode && (
              <span className="text-[10px] px-2 py-0.5 rounded font-semibold text-white" style={{ backgroundColor: selectedNode.color }}>
                {selectedNode.type}
              </span>
            )}
          </div>

          {selectedNode ? (
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Entity Label:</span>
                <h4 className="font-bold text-white text-base mt-0.5">{selectedNode.name}</h4>
              </div>

              {selectedNode.metadata && (
                <div className="space-y-2 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Attributed Metadata
                  </div>
                  {Object.entries(selectedNode.metadata).map(([k, v]) => (
                    <div key={k} className="flex justify-between py-1 border-b border-slate-900 last:border-0">
                      <span className="text-slate-400 capitalize">{k}:</span>
                      <span className="font-medium text-slate-200">{String(v)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Connected Relationships */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Associated Graph Edges
                </div>
                <div className="space-y-1.5">
                  {graphData.edges
                    .filter(e => e.source === selectedNode.id || e.target === selectedNode.id)
                    .slice(0, 4)
                    .map(e => {
                      const otherId = e.source === selectedNode.id ? e.target : e.source;
                      const otherNode = graphData.nodes.find(n => n.id === otherId);
                      return (
                        <div key={e.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 flex items-center justify-between text-[11px]">
                          <span className="font-mono text-indigo-300 font-semibold">{e.relationship}</span>
                          <span className="text-slate-300 truncate max-w-[140px]">{otherNode?.name}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-500">
              Click any node on the graph canvas to inspect its relational attributes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { GraphData, GraphNode, NodeType, RelationshipType } from '../types';
import { Filter, CheckCircle } from 'lucide-react';

interface GraphExplorerProps {
  data: GraphData;
  onNodeClick: (nodeId: string) => void;
  selectedNodeId?: string;
  className?: string;
}

// Color scale mapping
const getNodeColor = (type: NodeType) => {
  switch (type) {
    case NodeType.PERSON: return '#4F46E5'; // Indigo
    case NodeType.ORGANIZATION: return '#0891B2'; // Cyan
    case NodeType.EVENT: return '#D946EF'; // Fuchsia
    case NodeType.LOCATION: return '#EA580C'; // Orange
    case NodeType.SKILL: return '#16A34A'; // Green
    case NodeType.INTERACTION: return '#F59E0B'; // Amber
    default: return '#64748B';
  }
};

const GraphExplorer: React.FC<GraphExplorerProps> = ({ data, onNodeClick, selectedNodeId, className }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter State
  const [activeFilters, setActiveFilters] = useState<Record<NodeType, boolean>>({
    [NodeType.PERSON]: true,
    [NodeType.ORGANIZATION]: true,
    [NodeType.EVENT]: true,
    [NodeType.LOCATION]: true,
    [NodeType.SKILL]: true,
    [NodeType.INTERACTION]: true,
    [NodeType.TOPIC]: true,
  });

  // Handle Resize
  useEffect(() => {
    if (!wrapperRef.current) return;
    
    const updateDimensions = () => {
        if (wrapperRef.current) {
            setDimensions({
                width: wrapperRef.current.clientWidth,
                height: wrapperRef.current.clientHeight
            });
        }
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(() => {
        updateDimensions();
    });
    
    resizeObserver.observe(wrapperRef.current);
    
    return () => resizeObserver.disconnect();
  }, []);

  // Filter Data based on active types
  // Note: We clone data because ForceGraph mutates it
  const filteredData = useMemo(() => {
    const validNodes = data.nodes.filter(n => activeFilters[n.type]);
    const validNodeIds = new Set(validNodes.map(n => n.id));
    
    const validLinks = data.links.filter(l => {
        const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
        const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
        return validNodeIds.has(sourceId) && validNodeIds.has(targetId);
    });

    return { 
        nodes: validNodes.map(n => ({...n})), 
        links: validLinks.map(l => ({...l})) 
    };
  }, [data, activeFilters]);

  // Center on selection
  useEffect(() => {
    if (selectedNodeId && graphRef.current) {
        const node = filteredData.nodes.find(n => n.id === selectedNodeId);
        if (node) {
            // Wait a tick for graph to initialize positions if needed, though usually instant after render
            // Using small timeout to ensure data is loaded
            setTimeout(() => {
                if (graphRef.current) {
                    graphRef.current.centerAt((node as any).x, (node as any).y, 800);
                    graphRef.current.zoom(3, 800);
                }
            }, 50);
        }
    }
  }, [selectedNodeId, filteredData]);

  const toggleFilter = (type: NodeType) => {
    setActiveFilters(prev => ({...prev, [type]: !prev[type]}));
  };

  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const isSelected = node.id === selectedNodeId;
    const isPerson = node.type === NodeType.PERSON;
    
    // Determine visual radius
    const baseRadius = isPerson ? 5 : 3.5;
    const radius = isSelected ? baseRadius * 1.5 : baseRadius;
    
    // Draw Node
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
    ctx.fillStyle = getNodeColor(node.type);
    ctx.fill();

    // Selection Halo
    if (isSelected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
        
        // Glow effect
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 1, 0, 2 * Math.PI, false);
        ctx.stroke();
    } else if (node === hoveredNode) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5 / globalScale;
        ctx.stroke();
    }
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Person Avatar Image
    if (isPerson && node.image) {
        // We attach the image object to the node to cache it
        if (!node.__img) {
            const img = new Image();
            img.src = node.image;
            node.__img = img;
        }
        
        const img = node.__img;
        if (img.complete) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2, true);
            ctx.clip();
            // Draw image covering the circle
            const size = radius * 2;
            ctx.drawImage(img, node.x - radius, node.y - radius, size, size);
            ctx.restore();
        }
    }

    // Label Rendering
    const showLabel = globalScale > 1.8 || isSelected || node === hoveredNode;
    if (showLabel) {
        const fontSize = isSelected ? 4 : 3;
        ctx.font = `${isSelected ? '600' : '500'} ${fontSize}px Inter, sans-serif`;
        const text = node.label;
        const textWidth = ctx.measureText(text).width;
        
        // Text Background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.roundRect(
            node.x - textWidth / 2 - 1, 
            node.y + radius + 1, 
            textWidth + 2, 
            fontSize + 2, 
            1
        );
        ctx.fill();

        // Text
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#1e293b';
        ctx.fillText(text, node.x, node.y + radius + 2);
    }
  }, [selectedNodeId, hoveredNode]);

  return (
    <div ref={wrapperRef} className={`relative w-full h-full bg-slate-50/50 overflow-hidden ${className}`}>
      
      {dimensions.width > 0 && (
          <ForceGraph2D
            ref={graphRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={filteredData}
            nodeLabel="label"
            nodeColor={node => getNodeColor((node as any).type)}
            nodeRelSize={6}
            linkColor={() => '#CBD5E1'}
            linkWidth={link => (link as any).strength * 2}
            linkDirectionalParticles={link => (link as any).strength > 0.8 ? 2 : 0}
            linkDirectionalParticleSpeed={0.005}
            linkDirectionalParticleWidth={2}
            nodeCanvasObject={paintNode}
            onNodeClick={(node) => onNodeClick(node.id)}
            onNodeHover={setHoveredNode}
            enableZoomInteraction={true}
            enableNodeDrag={true}
            cooldownTicks={100}
            d3AlphaDecay={0.02}
            d3VelocityDecay={0.3}
          />
      )}

      {/* Legend / Filter Toggle */}
      <div className="absolute top-4 left-4 flex gap-2 pointer-events-none">
        <div className="bg-white/90 backdrop-blur p-3 rounded-lg shadow-sm border border-slate-200 hidden sm:block pointer-events-auto">
            <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Graph Legend</h3>
            <div className="space-y-1">
                <div className="flex items-center text-xs text-slate-700"><span className="w-3 h-3 rounded-full mr-2 bg-[#4F46E5]"></span>Person</div>
                <div className="flex items-center text-xs text-slate-700"><span className="w-3 h-3 rounded-full mr-2 bg-[#0891B2]"></span>Organization</div>
                <div className="flex items-center text-xs text-slate-700"><span className="w-3 h-3 rounded-full mr-2 bg-[#D946EF]"></span>Event</div>
            </div>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="absolute top-4 right-4">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm border text-sm font-medium transition-colors ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filter Graph</span>
              <span className="sm:hidden">Filter</span>
          </button>
          
          {showFilters && (
              <div className="absolute top-12 right-0 w-48 bg-white rounded-lg shadow-xl border border-slate-200 p-3 animate-in fade-in zoom-in-95 duration-200 z-10">
                 <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 px-1">Node Types</h4>
                 <div className="space-y-1">
                     {Object.values(NodeType).map(type => (
                         <button 
                            key={type}
                            onClick={() => toggleFilter(type)}
                            className="flex items-center justify-between w-full px-2 py-1.5 text-xs rounded hover:bg-slate-50 text-slate-700"
                         >
                             <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(type) }}></span>
                                {type}
                             </div>
                             {activeFilters[type] && <CheckCircle className="w-3 h-3 text-primary" />}
                         </button>
                     ))}
                 </div>
              </div>
          )}
      </div>
    </div>
  );
};

export default GraphExplorer;
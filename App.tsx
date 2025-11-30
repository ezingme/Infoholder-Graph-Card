import React, { useState, useEffect } from 'react';
import { 
    LayoutDashboard, 
    Network, 
    User, 
    Search, 
    Bell, 
    Plus,
    Briefcase,
    Menu,
    X
} from './components/Icons';
import Dashboard from './components/Dashboard';
import GraphExplorer from './components/GraphExplorer';
import SmartScanner from './components/SmartScanner';
import ConnectionProfile from './components/ConnectionProfile';
import { INITIAL_GRAPH_DATA, MOCK_INSIGHTS } from './constants';
import { GraphData, ViewState, NodeType, RelationshipType, GraphNode } from './types';
import { generateSmartInsights, semanticSearch } from './services/geminiService';

const App = () => {
  const [viewState, setViewState] = useState<ViewState>({ view: 'dashboard' });
  const [graphData, setGraphData] = useState<GraphData>(INITIAL_GRAPH_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  
  // Desktop Sidebar State (Expanded vs Collapsed)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  // Mobile Sidebar State (Hidden vs Visible)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Selected Node Logic
  const selectedNode = graphData.nodes.find(n => n.id === viewState.selectedNodeId);
  const relatedNodes = selectedNode 
    ? graphData.links
        .filter(l => {
             const s = typeof l.source === 'object' ? (l.source as any).id : l.source;
             const t = typeof l.target === 'object' ? (l.target as any).id : l.target;
             return s === selectedNode.id || t === selectedNode.id;
        })
        .map(l => {
             const s = typeof l.source === 'object' ? (l.source as GraphNode) : graphData.nodes.find(n => n.id === l.source)!;
             const t = typeof l.target === 'object' ? (l.target as GraphNode) : graphData.nodes.find(n => n.id === l.target)!;
             return s.id === selectedNode.id ? t : s;
        })
    : [];

  // Semantic Search Handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // 1. Check for exact match first
    const exactMatch = graphData.nodes.find(n => n.label.toLowerCase().includes(searchQuery.toLowerCase()));
    if (exactMatch) {
        setViewState({ view: 'graph', selectedNodeId: exactMatch.id });
        return;
    }

    // 2. Use Gemini Semantic Search
    const ids = await semanticSearch(searchQuery, graphData.nodes);
    if (ids.length > 0) {
        setViewState({ view: 'graph', selectedNodeId: ids[0] });
    } else {
        alert("No connections found matching that query.");
    }
  };

  const handleScanComplete = (scannedData: any) => {
    // Add new node to graph based on scan
    const newNodeId = `new-${Date.now()}`;
    const newNode: GraphNode = {
        id: newNodeId,
        label: scannedData.name || 'Unknown Contact',
        type: NodeType.PERSON,
        properties: {
            role: scannedData.title,
            email: scannedData.email,
            company: scannedData.company,
            phone: scannedData.phone,
            date: new Date().toISOString()
        },
        timeline: [
            { id: `t-${Date.now()}`, date: 'Just now', title: 'Card Scanned', type: 'scan', description: 'Added via Smart Scanner' }
        ],
        x: 0,
        y: 0
    };

    // Try to link to company if exists
    const links = [...graphData.links];
    if (scannedData.company) {
        const companyNode = graphData.nodes.find(n => n.label.toLowerCase() === scannedData.company.toLowerCase() && n.type === NodeType.ORGANIZATION);
        if (companyNode) {
            links.push({
                source: newNodeId,
                target: companyNode.id,
                type: RelationshipType.WORKS_AT,
                strength: 1
            });
        }
    }

    // Link to user (You)
    links.push({
        source: 'u1', // You
        target: newNodeId,
        type: RelationshipType.MET_AT,
        strength: 0.5
    });

    setGraphData(prev => ({
        nodes: [...prev.nodes, newNode],
        links: links
    }));

    setShowScanner(false);
    // Open the new profile immediately
    setViewState({ view: 'graph', selectedNodeId: newNodeId });
  };

  const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
    <button 
        onClick={() => {
            onClick();
            setMobileMenuOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            active 
            ? 'bg-primary/10 text-primary font-medium' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}
    >
        <Icon className="w-5 h-5" />
        {(desktopSidebarOpen || mobileMenuOpen) && <span>{label}</span>}
    </button>
  );

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden">
        
        {/* Mobile Menu Backdrop */}
        {mobileMenuOpen && (
            <div 
                className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
            />
        )}

        {/* Sidebar */}
        <aside className={`
            fixed inset-y-0 left-0 z-50 h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out
            ${mobileMenuOpen ? 'translate-x-0 shadow-2xl w-64' : '-translate-x-full w-64'}
            md:relative md:translate-x-0 md:shadow-none
            ${desktopSidebarOpen ? 'md:w-64' : 'md:w-20'}
        `}>
            <div className="h-16 flex items-center px-6 border-b border-slate-100 justify-between">
                <div className="flex items-center">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold mr-3 shrink-0">
                        IG
                    </div>
                    {(desktopSidebarOpen || mobileMenuOpen) && <span className="font-bold text-slate-800 text-lg whitespace-nowrap">InfoGraph</span>}
                </div>
                {/* Mobile Close Button */}
                <button className="md:hidden text-slate-400" onClick={() => setMobileMenuOpen(false)}>
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="p-4 space-y-2 flex-1 overflow-y-auto">
                <SidebarItem 
                    icon={LayoutDashboard} 
                    label="Home Hub" 
                    active={viewState.view === 'dashboard'} 
                    onClick={() => setViewState({ view: 'dashboard', selectedNodeId: undefined })}
                />
                <SidebarItem 
                    icon={Network} 
                    label="Graph Explorer" 
                    active={viewState.view === 'graph' && !selectedNode} 
                    onClick={() => setViewState({ view: 'graph', selectedNodeId: undefined })}
                />
                
                <div className="pt-8">
                     {(desktopSidebarOpen || mobileMenuOpen) && <h4 className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Saved Views</h4>}
                     <div className="px-4 py-2 text-sm text-slate-600 flex justify-between items-center cursor-pointer hover:bg-slate-50 rounded-md">
                        {(desktopSidebarOpen || mobileMenuOpen) && <span>TechCorp Team</span>}
                        <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                     </div>
                     <div className="px-4 py-2 text-sm text-slate-600 flex justify-between items-center cursor-pointer hover:bg-slate-50 rounded-md">
                        {(desktopSidebarOpen || mobileMenuOpen) && <span>CES 2024 Leads</span>}
                        <div className="w-2 h-2 rounded-full bg-fuchsia-500"></div>
                     </div>
                </div>
            </div>

            <div className="p-4 border-t border-slate-100">
                 <button 
                    onClick={() => {
                        setShowScanner(true);
                        setMobileMenuOpen(false);
                    }}
                    className={`w-full bg-slate-900 hover:bg-slate-800 text-white rounded-lg p-3 flex items-center justify-center transition-all shadow-lg shadow-slate-900/20 ${(desktopSidebarOpen || mobileMenuOpen) ? 'gap-2' : ''}`}
                >
                    <Plus className="w-5 h-5" />
                    {(desktopSidebarOpen || mobileMenuOpen) && <span className="font-medium whitespace-nowrap">Add Contact</span>}
                 </button>
            </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
            
            {/* Topbar */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 z-10 shrink-0">
                <div className="flex items-center gap-3 w-full max-w-2xl">
                    <button 
                        className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                        onClick={() => setMobileMenuOpen(true)}
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    
                    <form onSubmit={handleSearch} className="flex-1 flex items-center bg-slate-100 rounded-full px-4 py-2 border border-transparent focus-within:border-primary/50 focus-within:bg-white transition-all">
                        <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400 min-w-[50px]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </form>
                </div>

                <div className="flex items-center gap-2 md:gap-4 pl-2">
                    <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors hidden sm:block">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                    <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs shrink-0">
                        AL
                    </div>
                </div>
            </header>

            {/* View Container */}
            <div className="flex-1 overflow-auto relative bg-slate-50/50">
                {viewState.view === 'dashboard' && (
                    <Dashboard 
                        insights={MOCK_INSIGHTS} 
                        onScanClick={() => setShowScanner(true)}
                        onExploreClick={() => setViewState({ view: 'graph' })}
                    />
                )}
                
                {viewState.view === 'graph' && (
                    <div className="absolute inset-0 flex flex-col md:flex-row">
                         <GraphExplorer 
                            className="flex-1 w-full h-full"
                            data={graphData} 
                            selectedNodeId={viewState.selectedNodeId}
                            onNodeClick={(id) => setViewState({ view: 'graph', selectedNodeId: id })} 
                        />
                        {/* Overlay Controls */}
                        <div className="absolute bottom-6 left-6 flex flex-col gap-2 pointer-events-none">
                             {viewState.selectedNodeId && (
                                <button 
                                    onClick={() => setViewState({ view: 'graph', selectedNodeId: undefined })}
                                    className="bg-white px-4 py-2 rounded-lg shadow-lg border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors pointer-events-auto flex items-center gap-2"
                                >
                                    <Briefcase className="w-4 h-4" /> <span className="hidden sm:inline">Clear Selection</span>
                                </button>
                             )}
                        </div>
                    </div>
                )}
            </div>

            {/* Connection Profile Slide-over */}
            {viewState.selectedNodeId && selectedNode && (
                <ConnectionProfile 
                    node={selectedNode}
                    relatedNodes={relatedNodes}
                    onClose={() => setViewState(prev => ({ ...prev, selectedNodeId: undefined }))}
                />
            )}

        </main>

        {/* Modals */}
        {showScanner && (
            <SmartScanner 
                onScanComplete={handleScanComplete} 
                onCancel={() => setShowScanner(false)} 
            />
        )}
    </div>
  );
};

export default App;
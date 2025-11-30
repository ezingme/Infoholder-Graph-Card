import React, { useEffect, useState } from 'react';
import { GraphNode } from '../types';
import { 
  X, Phone, Mail, Linkedin, MapPin, Briefcase, 
  Clock, Network, Link as LinkIcon,
  MessageSquare
} from 'lucide-react';
import { getRelationshipSummary } from '../services/geminiService';

interface ConnectionProfileProps {
  node: GraphNode;
  relatedNodes: GraphNode[];
  onClose: () => void;
}

const ConnectionProfile: React.FC<ConnectionProfileProps> = ({ node, relatedNodes, onClose }) => {
  const [summary, setSummary] = useState<string>('Analyzing relationship paths...');

  useEffect(() => {
    // Simulate fetching AI summary
    const fetchSummary = async () => {
        setSummary('Analyzing relationship context...');
        const text = await getRelationshipSummary(node, relatedNodes);
        setSummary(text);
    };
    fetchSummary();
  }, [node, relatedNodes]);

  const connections = relatedNodes.filter(n => n.id !== node.id);

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-white shadow-2xl border-l border-slate-200 z-50 overflow-y-auto animate-slideIn">
      
      {/* Header Image Pattern */}
      <div className="h-32 bg-gradient-to-r from-primary to-indigo-800 relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-colors backdrop-blur-sm z-10"
        >
            <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-6 -mt-12 mb-6">
        <div className="flex justify-between items-end">
             {/* Avatar */}
            <div className="relative">
                <img 
                    src={node.image || `https://ui-avatars.com/api/?name=${node.label}&background=random`} 
                    alt={node.label}
                    className="w-24 h-24 rounded-2xl border-4 border-white shadow-md bg-white object-cover"
                />
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            
            {/* Quick Actions */}
            <div className="flex gap-2 mb-2">
                <button className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors" title="Message">
                    <MessageSquare className="w-5 h-5" />
                </button>
                <button className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors" title="Email">
                    <Mail className="w-5 h-5" />
                </button>
                <button className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors" title="Call">
                    <Phone className="w-5 h-5" />
                </button>
            </div>
        </div>
        
        <div className="mt-4">
            <h2 className="text-2xl font-bold text-slate-900 break-words">{node.label}</h2>
            <div className="text-slate-500 font-medium flex flex-wrap items-center gap-2 mt-1">
                <Briefcase className="w-4 h-4 shrink-0" />
                {node.properties?.role || 'Unknown Role'}
                {node.properties?.company && <span className="text-slate-400">•</span>}
                {node.properties?.company}
            </div>
            {node.properties?.location && (
                <div className="text-slate-400 text-sm flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 shrink-0" />
                    {node.properties.location}
                </div>
            )}
        </div>
      </div>

      <div className="px-6 pb-8 space-y-8">
        
        {/* AI Insight / Relationship Context */}
        <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-800 font-semibold mb-2">
                <Network className="w-4 h-4" />
                Relationship Intelligence
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
                {summary}
            </p>
            <div className="mt-3 flex gap-2 flex-wrap">
                 <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                    Strong Connection
                 </span>
                 <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">
                    Decision Maker
                 </span>
            </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 overflow-hidden">
                <div className="text-xs text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email
                </div>
                <div className="text-sm font-medium text-slate-900 truncate" title={node.properties?.email}>{node.properties?.email || 'N/A'}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 overflow-hidden">
                <div className="text-xs text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone
                </div>
                <div className="text-sm font-medium text-slate-900 truncate">{node.properties?.phone || 'N/A'}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 overflow-hidden sm:col-span-2">
                <div className="text-xs text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
                    <Linkedin className="w-3 h-3" /> LinkedIn
                </div>
                <a 
                    href={node.properties?.linkedin ? (node.properties.linkedin.startsWith('http') ? node.properties.linkedin : `https://${node.properties.linkedin}`) : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-sm font-medium truncate block ${node.properties?.linkedin ? 'text-blue-600 hover:underline' : 'text-slate-400 pointer-events-none'}`}
                >
                    {node.properties?.linkedin || 'Add LinkedIn Profile'}
                </a>
            </div>
        </div>

        {/* Timeline */}
        <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                Interaction History
            </h3>
            
            <div className="relative pl-4 border-l-2 border-slate-100 space-y-6">
                {node.timeline && node.timeline.length > 0 ? (
                    node.timeline.map((event) => (
                        <div key={event.id} className="relative">
                            <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white shadow-sm 
                                ${event.type === 'meeting' ? 'bg-orange-500' : event.type === 'scan' ? 'bg-primary' : 'bg-slate-400'}`}>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
                                <span className="text-sm font-bold text-slate-800">{event.title}</span>
                                <span className="text-xs text-slate-400">{event.date}</span>
                            </div>
                            <p className="text-sm text-slate-500 mt-1 bg-slate-50 p-2 rounded border border-slate-100 inline-block w-full">
                                {event.description}
                            </p>
                        </div>
                    ))
                ) : (
                    <div className="text-sm text-slate-400 italic">No recent history logged.</div>
                )}
            </div>
        </div>

        {/* Connections / Graph Peek */}
        <div>
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-slate-400" />
                Connected Entities
            </h3>
            {connections.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                    {connections.slice(0, 8).map(n => (
                        <div 
                            key={n.id} 
                            className="group flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-100 rounded-md hover:bg-white hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer overflow-hidden"
                            title={n.label}
                        >
                            <img 
                                src={n.image || `https://ui-avatars.com/api/?name=${n.label}&background=random`} 
                                alt={n.label}
                                className="w-5 h-5 rounded-full bg-slate-200 shrink-0 object-cover" 
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <div className="text-xs font-medium text-slate-700 group-hover:text-indigo-600 truncate leading-tight">
                                    {n.label}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate leading-tight">
                                    {n.type}
                                </div>
                            </div>
                        </div>
                    ))}
                    {connections.length > 8 && (
                        <div className="flex items-center justify-center p-2 rounded-md bg-slate-50 hover:bg-slate-100 transition-colors text-xs font-medium text-slate-500 cursor-pointer border border-transparent hover:border-slate-200">
                            +{connections.length - 8} others
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-sm text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                    No other connected entities found.
                </div>
            )}
        </div>

        {/* Smart Notes */}
        <div>
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Notes</h3>
             <textarea 
                className="w-full text-sm p-3 bg-yellow-50/50 border border-yellow-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-200 resize-none h-24"
                placeholder="Add a note..."
                defaultValue={node.properties?.notes || ''}
             />
        </div>

      </div>
    </div>
  );
};

export default ConnectionProfile;
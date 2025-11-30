import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowRight, TrendingUp, AlertCircle, Calendar, MapPin, ScanLine, Briefcase } from './Icons';
import { Insight } from '../types';

interface DashboardProps {
    insights: readonly Insight[];
    onScanClick: () => void;
    onExploreClick: () => void;
}

const activityData = [
  { name: 'Mon', connections: 2 },
  { name: 'Tue', connections: 5 },
  { name: 'Wed', connections: 3 },
  { name: 'Thu', connections: 8 },
  { name: 'Fri', connections: 4 },
  { name: 'Sat', connections: 1 },
  { name: 'Sun', connections: 0 },
];

const Dashboard: React.FC<DashboardProps> = ({ insights, onScanClick, onExploreClick }) => {
  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-900">Good Morning, Alex</h1>
            <p className="text-slate-500">Your network grew by 12% this week.</p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={onScanClick}
                className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
            >
                <ScanLine className="w-4 h-4" />
                Scan Card
            </button>
            <button 
                onClick={onExploreClick}
                className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
                Explore Graph
            </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Network Growth Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm md:col-span-2">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    Network Activity
                </h3>
                <span className="text-xs font-medium bg-green-50 text-green-700 px-2 py-1 rounded-full">+24 New</span>
            </div>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData}>
                        <defs>
                            <linearGradient id="colorConn" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94A3B8'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94A3B8'}} />
                        <Tooltip />
                        <Area type="monotone" dataKey="connections" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorConn)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Smart Insights */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-accent" />
                Smart Insights
            </h3>
            <div className="space-y-4 flex-1 overflow-y-auto">
                {insights.map(insight => (
                    <div key={insight.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex justify-between items-start mb-1">
                            <span className={`text-xs font-bold uppercase tracking-wider 
                                ${insight.type === 'opportunity' ? 'text-green-600' : 
                                  insight.type === 'warning' ? 'text-amber-600' : 'text-blue-600'}`}>
                                {insight.type}
                            </span>
                        </div>
                        <h4 className="text-sm font-medium text-slate-900">{insight.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{insight.description}</p>
                    </div>
                ))}
            </div>
            <button className="mt-4 text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View all insights <ArrowRight className="w-3 h-3" />
            </button>
        </div>

        {/* Recent Contexts */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm md:col-span-3">
             <h3 className="font-semibold text-slate-800 mb-4">Recent Contexts</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-200">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                        <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-900">CES 2024</div>
                        <div className="text-xs text-slate-500">Las Vegas • 12 connections made</div>
                    </div>
                </div>
                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-200">
                     <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                        <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-900">TechCorp Office Visit</div>
                        <div className="text-xs text-slate-500">Last Tuesday • Met with Sarah J.</div>
                    </div>
                </div>
                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-200">
                     <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                        <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-900">Project Alpha Kickoff</div>
                        <div className="text-xs text-slate-500">Zoom • 3 new stakeholders</div>
                    </div>
                </div>
             </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
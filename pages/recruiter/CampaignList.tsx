
import React, { useState, useMemo, useEffect } from 'react';
import { User, Campaign, Application, CampaignStatus, ApplicationStatus } from '../../types';
import { db } from '../../services/dbService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Props {
  user: User;
  navigate: (path: string) => void;
}

const CampaignList: React.FC<Props> = ({ user, navigate }) => {
  // Fix: Data fetching must be asynchronous
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [allApps, setAllApps] = useState<Application[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const fetchedCampaigns = await db.getCampaigns(user.id);
      setCampaigns(fetchedCampaigns);
      
      const campaignIds = fetchedCampaigns.map(c => c.id);
      const apps = await db.getAllApplications();
      const filteredApps = apps.filter(a => campaignIds.includes(a.campaignId));
      setAllApps(filteredApps);
    };
    loadData();
  }, [user.id]);
  
  const [filterMode, setFilterMode] = useState<'all' | 'Active' | 'Closed'>('all');
  const [sortKey, setSortKey] = useState<'title' | 'applicants'>('title');

  // Fix: use state variables for metrics
  const totalApps = allApps.length;
  const qualifiedApps = allApps.filter(a => a.talent_status === 'qualified').length;
  const unqualifiedApps = allApps.filter(a => a.talent_status === 'unqualified').length;
  const processedApps = allApps.filter(a => a.talent_status).length;
  const avgMatchScore = allApps.length 
    ? Math.round(allApps.reduce((acc, a) => acc + (a.talent_score || 0), 0) / allApps.length) 
    : 0;

  const filteredCampaigns = useMemo(() => {
    let result = [...campaigns];
    if (filterMode !== 'all') {
      result = result.filter(c => c.status === filterMode as CampaignStatus);
    }
    return result.sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      const aAppsCount = allApps.filter(app => app.campaignId === a.id).length;
      const bAppsCount = allApps.filter(app => app.campaignId === b.id).length;
      return bAppsCount - aAppsCount;
    });
  }, [campaigns, allApps, filterMode, sortKey]);

  const appsByStatus = [
    { name: 'Qualified', value: qualifiedApps, color: '#10b981' },
    { name: 'Unqualified', value: unqualifiedApps, color: '#f43f5e' },
    { name: 'Evaluating', value: Math.max(0, totalApps - processedApps), color: '#6366f1' },
  ];

  const trendData = [
    { name: 'Phase 1', val: 40 }, { name: 'Phase 2', val: 65 }, { name: 'Phase 3', val: 55 },
    { name: 'Phase 4', val: 90 }, { name: 'Phase 5', val: 110 }, { name: 'Current', val: 80 }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-10 fade-in-up">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 font-lexend leading-none">Global Analytics Hub</h1>
          <p className="text-slate-500 font-bold mt-2 uppercase text-[9px] tracking-[0.3em]">RecruitFlow Talent Map Overview</p>
        </div>
        <button onClick={() => navigate('campaigns/new')} className="btn-rf-primary shadow-2xl shadow-indigo-500/20 px-10">
          Launch New Channel
        </button>
      </header>

      {/* Global KPI Artifacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {[
          { label: 'Total Channels', val: campaigns.length, sub: 'Active Artifacts', color: 'text-slate-900' },
          { label: 'Talent Process', val: `${Math.round((processedApps / (totalApps || 1)) * 100)}%`, sub: 'Audit Completion', color: 'text-indigo-600' },
          { label: 'Avg Match Score', val: `${avgMatchScore}%`, sub: 'Deterministic Mean', color: 'text-indigo-600' },
          { label: 'Qualified Pool', val: qualifiedApps, sub: 'Emerald Tier', color: 'text-emerald-600' },
          { label: 'Unqualified Pool', val: unqualifiedApps, sub: 'System Filtered', color: 'text-rose-600' }
        ].map((kpi, idx) => (
          <div key={idx} className="card-rf p-6 border-none bg-white">
            <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">{kpi.label}</p>
            <h2 className={`text-3xl font-black ${kpi.color} mb-1 tracking-tighter`}>{kpi.val}</h2>
            <p className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest opacity-60">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card-rf p-10 h-[450px] bg-[#111827] text-white border-none shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <h3 className="font-extrabold font-lexend mb-10 uppercase text-[9.5px] tracking-[0.3em] opacity-80">Global Application Velocity</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 9.5, fontWeight: 800}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 9.5, fontWeight: 800}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '16px', color: '#fff' }}
                  itemStyle={{ color: '#818cf8', fontWeight: 800, fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="val" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorVelocity)" dot={{r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#111827'}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-rf p-10 h-[450px] flex flex-col items-center bg-white">
          <h3 className="font-bold text-slate-900 font-lexend mb-8 self-start uppercase text-[9.5px] tracking-[0.2em]">Talent Evaluation Load</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={appsByStatus} innerRadius={70} outerRadius={90} paddingAngle={10} dataKey="value" stroke="none">
                  {appsByStatus.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4 mt-8 w-full">
             {appsByStatus.map(s => (
               <div key={s.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: s.color}} />
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.15em]">{s.name}</p>
                  </div>
                  <p className="text-lg font-black text-slate-900 tracking-tighter">{s.value}</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="card-rf overflow-hidden border-none shadow-2xl shadow-slate-200/50">
          <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
            <div className="flex bg-slate-100 p-1 rounded-2xl">
              {(['all', 'Active', 'Closed'] as const).map(m => (
                <button key={m} onClick={() => setFilterMode(m)} className={`px-6 py-2 text-[9px] font-black uppercase rounded-xl transition-all tracking-[0.1em] ${filterMode === m ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400'}`}>
                  {m}
                </button>
              ))}
            </div>
            <select onChange={(e) => setSortKey(e.target.value as any)} className="bg-transparent border-none text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 focus:ring-0 outline-none cursor-pointer">
              <option value="title">Sort: ID Identity</option>
              <option value="applicants">Sort: Load Density</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em] bg-slate-50/50">
                  <th className="px-10 py-6">Channel Identity</th>
                  <th className="px-10 py-6">Inbound Load</th>
                  <th className="px-10 py-6">Qualified Pool</th>
                  <th className="px-10 py-6 text-right">Match Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-inter">
                {filteredCampaigns.map((c) => {
                  const apps = allApps.filter(app => app.campaignId === c.id);
                  const qualified = apps.filter(a => a.talent_status === 'qualified').length;
                  const score = apps.length ? Math.round(apps.reduce((acc, a) => acc + (a.talent_score || 0), 0) / apps.length) : 0;
                  
                  return (
                    <tr key={c.id} onClick={() => navigate(`campaigns/${c.id}`)} className="hover:bg-indigo-50/30 transition-all group cursor-pointer">
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg overflow-hidden" style={{backgroundColor: c.styling.primaryColor}}>
                             {c.logoUrl ? <img src={c.logoUrl} className="w-full h-full object-cover" /> : c.title[0]}
                           </div>
                           <div>
                             <p className="text-[15px] font-black text-slate-900 tracking-tight leading-none mb-1">{c.title}</p>
                             <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest">{c.status} Artifact</p>
                           </div>
                        </div>
                      </td>
                      <td className="px-10 py-8 font-extrabold text-slate-900 text-sm">{apps.length} Applications</td>
                      <td className="px-10 py-8 font-black text-emerald-600 text-sm">{qualified} Qualified</td>
                      <td className="px-10 py-8 text-right">
                         <div className="flex items-center justify-end gap-1">
                            <span className="text-sm font-black text-slate-900">{score}%</span>
                            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                               <div className="h-full bg-indigo-500 rounded-full" style={{width: `${score}%`}} />
                            </div>
                         </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignList;

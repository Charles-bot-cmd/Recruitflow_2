
import React, { useState, useEffect } from 'react';
import { User, Campaign, Application, ApplicationStatus } from '../../types';
import { db } from '../../services/dbService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Props {
  campaignId: string;
  user: any;
  navigate: (path: string) => void;
}

type ViewType = 'table' | 'list' | 'card';

const CampaignDetail: React.FC<Props> = ({ campaignId, user, navigate }) => {
  const [campaign, setCampaign] = useState<Campaign | undefined>(undefined);
  const [apps, setApps] = useState<Application[]>([]);
  const [candidates, setCandidates] = useState<Record<string, User>>({});
  const [activeTab, setActiveTab] = useState<'overview' | 'pipeline'>('overview');
  const [viewType, setViewType] = useState<ViewType>('table');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const foundCampaign = await db.getCampaign(campaignId);
      if (foundCampaign) {
        setCampaign(foundCampaign);
        const fetchedApps = await db.getApplications(campaignId);
        setApps(fetchedApps);

        const candidateIds = Array.from(new Set(fetchedApps.map(a => a.candidateId)));
        const candidateMap: Record<string, User> = {};
        for (const cid of candidateIds) {
          const u = await db.getUser(cid);
          if (u) candidateMap[cid] = u;
        }
        setCandidates(candidateMap);
      }
    };
    fetchData();
  }, [campaignId]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleShare = async () => {
    // Construct reliable URL
    const shareUrl = `${window.location.origin}${window.location.pathname}#apply/${campaignId}`;
    
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
        setToast('Link copied');
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch (err) {
      // Fallback for older browsers or non-secure contexts
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      textArea.style.position = "fixed"; // Avoid scrolling to bottom
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setToast('Link copied');
      } catch (e) {
        setToast('Sharing failed');
        console.error('Share failed', e);
      }
      document.body.removeChild(textArea);
    }
  };

  if (!campaign) {
    return (
        <div className="p-24 text-center space-y-6 fade-in-up">
           <div className="w-24 h-24 bg-slate-100 rounded-[32px] mx-auto flex items-center justify-center text-slate-400 border border-slate-200">
               <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           </div>
           <div>
             <h2 className="text-xl font-bold text-slate-900 font-lexend">Campaign Artifact Missing</h2>
           </div>
           <button onClick={() => navigate('campaigns')} className="btn-rf-primary px-8">Return to Hub</button>
        </div>
    );
  }

  const qualifiedApps = apps.filter(a => a.talent_status === 'qualified').length;
  const unqualifiedApps = apps.filter(a => a.talent_status === 'unqualified').length;
  const processedCount = apps.filter(a => a.talent_status).length;
  const avgMatchScore = apps.length ? Math.round(apps.reduce((acc, a) => acc + (a.talent_score || 0), 0) / apps.length) : 0;

  const chartData = [
    { name: 'Qualified', value: qualifiedApps, color: '#10b981' },
    { name: 'Unqualified', value: unqualifiedApps, color: '#f43f5e' },
    { name: 'Under Audit', value: Math.max(0, apps.length - (qualifiedApps + unqualifiedApps)), color: '#6366f1' }
  ];

  const velocityData = [
    { name: 'T-10', val: 5 }, { name: 'T-8', val: 12 }, { name: 'T-6', val: 18 },
    { name: 'T-4', val: 24 }, { name: 'T-2', val: 30 }, { name: 'Current', val: apps.length }
  ];

  const renderStatus = (app: Application) => {
    const isQ = app.talent_status === 'qualified';
    const isU = app.talent_status === 'unqualified';
    return (
      <span className={`status-badge text-[9px] ${
        isQ ? 'bg-emerald-50 text-emerald-700' : isU ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-500'
      }`}>
        {app.talent_status || 'Evaluating'}
      </span>
    );
  };

  const isValidUrl = (url?: string) => {
    if (!url) return false;
    return url.startsWith('data:') || url.startsWith('http');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 fade-in-up pb-12">
      {toast && (
        <div className="fixed top-8 right-8 bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl z-[100] font-black text-[10px] uppercase tracking-[0.2em] animate-in slide-in-from-right-4 border border-white/20">
          {toast}
        </div>
      )}

      <header className="flex items-center justify-between bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-3xl shadow-2xl flex items-center justify-center text-white font-black text-3xl overflow-hidden" style={{ backgroundColor: campaign.styling.primaryColor }}>
            {isValidUrl(campaign.logoUrl) ? <img src={campaign.logoUrl} className="w-full h-full object-cover" alt="Campaign Logo" /> : campaign.title[0]}
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-none mb-2 font-lexend">{campaign.title}</h1>
            <p className="text-slate-500 font-bold text-[9px] uppercase tracking-[0.4em] font-inter">Deterministic Evaluation Active • {campaign.status}</p>
          </div>
        </div>
        <div className="flex gap-4">
           <button onClick={() => navigate('campaigns')} className="px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">Hub Access</button>
           <button onClick={handleShare} className="btn-rf-primary px-10 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">Share Campaign</button>
        </div>
      </header>

      {/* Campaign Specific KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {[
          { label: 'Total Inbound', val: apps.length, sub: 'Channel Load', color: 'text-slate-900' },
          { label: 'Talent Process', val: `${Math.round((processedCount / (apps.length || 1)) * 100)}%`, sub: 'Audit Completion', color: 'text-indigo-600' },
          { label: 'Avg Match Score', val: `${avgMatchScore}%`, sub: 'Median Accuracy', color: 'text-indigo-600' },
          { label: 'Qualified Pool', val: qualifiedApps, sub: 'Emerald Tier', color: 'text-emerald-600' },
          { label: 'Unqualified Artifacts', val: unqualifiedApps, sub: 'Filtered Out', color: 'text-rose-600' }
        ].map((kpi, idx) => (
          <div key={idx} className="card-rf p-6 border-none bg-white">
            <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">{kpi.label}</p>
            <h2 className={`text-3xl font-black ${kpi.color} mb-1 tracking-tighter`}>{kpi.val}</h2>
            <p className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest opacity-60">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <nav className="flex gap-12 border-b border-slate-100">
        {(['overview', 'pipeline'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-5 px-1 font-black text-[10px] uppercase tracking-[0.4em] transition-all relative font-inter ${
              activeTab === tab ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full" />}
          </button>
        ))}
      </nav>

      <div className="min-h-[600px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              <div className="card-rf p-10 h-[450px] bg-white border-none shadow-xl">
                <h3 className="font-bold text-slate-900 font-lexend mb-10 uppercase text-[9px] tracking-[0.3em] self-start">Channel Velocity (Local)</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={velocityData}>
                      <defs>
                        <linearGradient id="colorLocalVelocity" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={campaign.styling.primaryColor} stopOpacity={0.2}/>
                          <stop offset="95%" stopColor={campaign.styling.primaryColor} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9.5, fontWeight: 800}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 9.5, fontWeight: 800}} />
                      <Tooltip />
                      <Area type="monotone" dataKey="val" stroke={campaign.styling.primaryColor} strokeWidth={4} fillOpacity={1} fill="url(#colorLocalVelocity)" dot={{r: 5, fill: campaign.styling.primaryColor, strokeWidth: 2, stroke: '#fff'}} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-rf p-12 bg-[#111827] text-white border-none shadow-2xl relative overflow-hidden">
                 <div className="absolute bottom-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl translate-x-12 translate-y-12" />
                 <h3 className="font-extrabold font-lexend text-xs uppercase tracking-[0.3em] mb-12 opacity-80">Talent Matrix Density</h3>
                 <div className="grid grid-cols-3 gap-12 text-center relative z-10">
                    <div>
                       <p className="text-5xl font-black text-white tracking-tighter mb-2">{apps.length}</p>
                       <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Total Ingested</p>
                    </div>
                    <div>
                       <p className="text-5xl font-black text-emerald-400 tracking-tighter mb-2">{qualifiedApps}</p>
                       <p className="text-[9px] text-emerald-500/60 font-black uppercase tracking-[0.2em]">Qualified artifacts</p>
                    </div>
                    <div>
                       <p className="text-5xl font-black text-indigo-400 tracking-tighter mb-2">{avgMatchScore}%</p>
                       <p className="text-[9px] text-indigo-500/60 font-black uppercase tracking-[0.2em]">Accuracy Index</p>
                    </div>
                 </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
               <div className="card-rf p-10 bg-white border-none shadow-xl h-full flex flex-col items-center">
                  <h3 className="font-bold text-slate-900 font-lexend mb-12 uppercase text-[9px] tracking-[0.3em] self-start">Local Distribution</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={chartData} innerRadius={80} outerRadius={110} paddingAngle={8} dataKey="value" stroke="none">
                          {chartData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4 mt-12 w-full">
                     {chartData.map(s => (
                        <div key={s.name} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                           <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: s.color}} />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{s.name}</span>
                           </div>
                           <span className="text-lg font-black text-slate-900 tracking-tighter">{s.value}</span>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'pipeline' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
               <div className="flex items-center gap-8">
                  <h3 className="text-[9px] font-black text-slate-900 uppercase tracking-[0.3em] px-4 font-lexend">Talent Pipeline Orchestration</h3>
                  <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                     <button onClick={() => setViewType('table')} className={`px-8 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${viewType === 'table' ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-400'}`}>Table</button>
                     <button onClick={() => setViewType('list')} className={`px-8 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${viewType === 'list' ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-400'}`}>List</button>
                     <button onClick={() => setViewType('card')} className={`px-8 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${viewType === 'card' ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-400'}`}>Cards</button>
                  </div>
               </div>
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-4">{apps.length} Total Applications</p>
            </div>

            {viewType === 'table' && (
              <div className="card-rf overflow-hidden bg-white border-none shadow-2xl">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">
                    <tr>
                      <th className="px-12 py-7">Candidate Profile</th>
                      <th className="px-12 py-7">Evaluation Status</th>
                      <th className="px-12 py-7">Match Accuracy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-inter">
                    {apps.map(app => {
                      const cand = candidates[app.candidateId];
                      return (
                        <tr key={app.id} onClick={() => navigate(`campaigns/${campaign.id}/candidates/${app.id}`)} className="hover:bg-indigo-50/20 transition-all cursor-pointer group">
                          <td className="px-12 py-8 flex items-center gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-indigo-600 shadow-inner group-hover:scale-110 transition-transform overflow-hidden border border-slate-200">
                               {isValidUrl(cand?.avatarUrl) ? <img src={cand.avatarUrl} className="w-full h-full object-cover" alt="Candidate" /> : cand?.name?.[0]}
                            </div>
                            <div>
                               <p className="text-[14px] font-black text-slate-900 leading-none mb-1.5">{cand?.name}</p>
                               <p className="text-[8.5px] text-slate-400 font-black uppercase tracking-widest">{cand?.email}</p>
                            </div>
                          </td>
                          <td className="px-12 py-8">{renderStatus(app)}</td>
                          <td className="px-12 py-8">
                             <div className="flex items-center gap-3">
                                <span className="text-xl font-black text-indigo-600 tracking-tighter">{app.talent_score || 0}%</span>
                                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="h-full bg-indigo-500" style={{ width: `${app.talent_score || 0}%` }} />
                                </div>
                             </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {viewType === 'list' && (
              <div className="space-y-4 font-inter">
                {apps.map(app => {
                  const cand = candidates[app.candidateId];
                  return (
                    <div key={app.id} onClick={() => navigate(`campaigns/${campaign.id}/candidates/${app.id}`)} className="card-rf p-8 bg-white flex items-center justify-between hover:shadow-xl transition-all cursor-pointer border-none shadow-sm group">
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[24px] bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner group-hover:scale-105 transition-transform overflow-hidden">
                           {isValidUrl(cand?.avatarUrl) ? <img src={cand.avatarUrl} className="w-full h-full object-cover" alt="Candidate" /> : cand?.name?.[0]}
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-900 font-lexend mb-0.5 tracking-tight">{cand?.name}</h4>
                          <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">{cand?.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-12">
                         <div className="text-center">
                           <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-2 opacity-60">Status Artifact</p>
                           {renderStatus(app)}
                         </div>
                         <div className="text-right min-w-[100px]">
                           <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1 opacity-60">Accuracy</p>
                           <p className="text-3xl font-black text-indigo-600 leading-none tracking-tighter">{app.talent_score || 0}%</p>
                         </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {viewType === 'card' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 font-inter">
                {apps.map(app => {
                  const cand = candidates[app.candidateId];
                  const isQ = app.talent_status === 'qualified';
                  return (
                    <div key={app.id} onClick={() => navigate(`campaigns/${campaign.id}/candidates/${app.id}`)} className="card-rf p-8 bg-white text-center hover:bg-slate-50/50 transition-all cursor-pointer border-none shadow-md group relative overflow-hidden">
                       <div className={`absolute top-0 left-0 w-full h-1 ${isQ ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                       <div className="w-20 h-20 rounded-[32px] mx-auto bg-slate-100 overflow-hidden mb-6 flex items-center justify-center text-indigo-600 font-black text-2xl shadow-inner border-2 border-white group-hover:scale-110 transition-transform">
                          {isValidUrl(cand?.avatarUrl) ? <img src={cand.avatarUrl} className="w-full h-full object-cover" alt="Candidate" /> : cand?.name?.[0]}
                       </div>
                       <h4 className="font-black text-slate-900 mb-1 truncate font-lexend text-[16px]">{cand?.name}</h4>
                       <p className="text-[8.5px] text-slate-400 font-black uppercase tracking-widest mb-6 truncate">{cand?.headline || "Talent Candidate"}</p>
                       
                       <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
                         <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1 opacity-60">Match Accuracy</p>
                         <p className="text-4xl font-black text-indigo-600 leading-none tracking-tighter">{app.talent_score || 0}%</p>
                       </div>

                       {renderStatus(app)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignDetail;


import React, { useState, useEffect } from 'react';
import { User, Campaign } from '../../types';
import { db } from '../../services/dbService';

interface Props {
  user: User;
  navigate: (path: string) => void;
}

const JobBoard: React.FC<Props> = ({ user, navigate }) => {
  // Fix: Data fetching must be asynchronous
  const [activeCampaigns, setActiveCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCampaigns = async () => {
      setLoading(true);
      const campaigns = await db.getAllActiveCampaigns();
      setActiveCampaigns(campaigns);
      setLoading(false);
    };
    loadCampaigns();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-20 text-center">
         <p className="text-slate-400 font-bold uppercase tracking-widest animate-pulse">Syncing Opportunity Channels...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 fade-in-up pb-24">
      <header className="flex items-center justify-between">
         <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2 font-lexend">Opportunities</h1>
            <p className="text-slate-500 font-medium text-lg">Browse active recruitment channels.</p>
         </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {activeCampaigns.map(c => (
           <div key={c.id} className="card-rf p-8 flex flex-col justify-between hover:shadow-2xl transition-all group cursor-pointer" onClick={() => navigate(`apply/${c.id}`)}>
             <div className="space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner overflow-hidden text-xl font-bold text-indigo-600">
                   {c.logoUrl ? <img src={c.logoUrl} className="w-full h-full object-cover" /> : c.title[0]}
                </div>
                <div>
                   <h3 className="text-xl font-bold text-slate-900 font-lexend leading-tight mb-2">{c.title}</h3>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}</p>
                </div>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed font-medium">{c.description}</p>
             </div>
             
             <div className="pt-8 mt-4 border-t border-slate-50 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">Active Role</span>
                <button className="text-indigo-600 font-bold text-sm group-hover:translate-x-1 transition-transform flex items-center gap-1">
                   Apply Now
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
             </div>
           </div>
         ))}
         
         {activeCampaigns.length === 0 && (
            <div className="col-span-full p-20 text-center border-2 border-dashed border-slate-200 rounded-[40px]">
               <p className="text-slate-400 font-bold uppercase tracking-widest">No active channels found</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default JobBoard;


import React, { useState, useEffect } from 'react';
import { User, Application, ApplicationStatus, Campaign } from '../../types';
import { db } from '../../services/dbService';

interface Props {
  user: User;
  navigate: (path: string) => void;
}

const CandidatePortal: React.FC<Props> = ({ user, navigate }) => {
  const [myApplications, setMyApplications] = useState<(Application & { campaignTitle?: string, companyName?: string })[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    try {
      const apps = await db.getCandidateApplications(user.id);
      
      // Enrich apps with company info
      const enrichedApps = await Promise.all(apps.map(async (app) => {
         const campaign = await db.getCampaign(app.campaignId);
         let companyName = 'Unknown Corp';
         if (campaign) {
            const recruiter = await db.getUser(campaign.recruiterId);
            if (recruiter) companyName = recruiter.companyName || 'RecruitFlow';
         }
         return { ...app, campaignTitle: campaign?.title, companyName };
      }));

      setMyApplications(enrichedApps);
    } catch (e) {
      console.error("Portal fetch failed", e);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchApps();
      setLoading(false);
    };
    init();
  }, [user.id]);

  const selectedApp = myApplications.find(a => a.id === selectedAppId);
  const interviewApps = myApplications.filter(a => a.status === ApplicationStatus.INTERVIEW);

  const handleConfirmInterview = async (app: Application) => {
    try {
      await db.updateApplication(app.id, { interview_status: 'confirmed' });
      alert("Interview Confirmed. The recruiter has been notified.");
      await fetchApps(); // Refresh UI
    } catch (e) {
      alert("System Error: Could not confirm interview.");
    }
  };

  const getStatusStep = (status: ApplicationStatus) => {
    switch (status) {
      case ApplicationStatus.PENDING: return 1;
      case ApplicationStatus.SCREENED: return 2;
      case ApplicationStatus.INTERVIEW: return 3;
      case ApplicationStatus.HIRED:
      case ApplicationStatus.REJECTED: return 4;
      default: return 1;
    }
  };

  const steps = [
    { id: 1, label: 'Ingestion', desc: 'Profile Received' },
    { id: 2, label: 'Analysis', desc: 'AI Assessment' },
    { id: 3, label: 'Engagement', desc: 'Live Interviews' },
    { id: 4, label: 'Decision', desc: 'Final Protocol' }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Accessing Talent Records...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 fade-in-up pb-32 px-4 font-inter">
      {/* Dynamic Header */}
      <header className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-white p-12 rounded-[56px] border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="flex items-center gap-10 relative z-10">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-slate-900 tracking-tight font-lexend">Talent Terminal</h1>
            <p className="text-slate-400 font-medium text-xl">Operational status of your professional transitions.</p>
          </div>
        </div>

        <button onClick={() => navigate('profile')} className="group flex items-center gap-5 bg-slate-50 p-3 pr-8 rounded-[40px] border border-slate-100 hover:bg-white transition-all shadow-sm hover:shadow-xl relative z-10">
           <div className="w-14 h-14 rounded-[28px] overflow-hidden border-4 border-white shadow-2xl transition-transform group-hover:scale-105">
              {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xl">{user.name[0]}</div>}
           </div>
           <div className="text-left">
              <p className="text-sm font-black text-slate-900 uppercase tracking-widest">{user.name}</p>
              <p className="text-[10px] text-indigo-500 font-black uppercase tracking-[0.2em]">Live Identity • ID-2025</p>
           </div>
        </button>
      </header>

      {/* Immediate Attention Protocols */}
      {interviewApps.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-4">
             <div className="w-3 h-10 bg-indigo-600 rounded-full" />
             <h2 className="text-3xl font-black text-slate-900 font-lexend">Critical Path</h2>
          </div>
          <div className="space-y-4">
            {interviewApps.map(app => (
              <div key={app.id} className="group p-10 bg-[#0f172a] rounded-[56px] text-white flex flex-col lg:flex-row items-center justify-between gap-12 shadow-2xl shadow-slate-900/40 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none" />
                <div className="flex items-center gap-10 relative z-10">
                    <div className={`w-24 h-24 backdrop-blur-3xl rounded-[36px] flex items-center justify-center text-5xl shadow-2xl border border-white/20 group-hover:rotate-6 transition-transform ${app.interview_status === 'confirmed' ? 'bg-emerald-600/40 text-emerald-300' : 'bg-indigo-600/40'}`}>
                       {app.interview_status === 'confirmed' ? '✓' : '📅'}
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-4xl font-black font-lexend leading-tight mb-2">Meeting Scheduled</h3>
                      <p className="text-indigo-200/90 text-lg font-bold max-w-2xl leading-relaxed">
                        {app.companyName} has authorized a meeting with you.
                      </p>
                      <div className="bg-white/10 p-4 rounded-2xl border border-white/10 inline-block">
                         <p className="text-[11px] text-indigo-300 font-black uppercase tracking-widest">Protocol Time</p>
                         <p className="text-2xl font-black text-white mt-1">
                           {app.meeting_date ? new Date(app.meeting_date).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : "Pending Synchronization"}
                         </p>
                      </div>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Links to the meeting will be sent via email.</p>
                    </div>
                </div>
                <div className="flex gap-4 relative z-10 w-full lg:w-auto">
                    {app.interview_status === 'confirmed' ? (
                      <button disabled className="flex-1 lg:flex-none px-12 py-6 bg-emerald-500 text-white rounded-[28px] font-black text-[12px] uppercase tracking-widest cursor-default shadow-2xl">
                        Confirmed
                      </button>
                    ) : (
                      <button onClick={() => handleConfirmInterview(app)} className="flex-1 lg:flex-none px-12 py-6 bg-white text-slate-900 rounded-[28px] font-black text-[12px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-2xl active:scale-95 whitespace-nowrap">
                        Approve & Confirm
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Grid View */}
      <section className="space-y-10">
        <div className="flex items-center justify-between px-4">
           <div className="flex items-center gap-4">
              <div className="w-3 h-8 bg-slate-200 rounded-full" />
              <h2 className="text-2xl font-black text-slate-900 font-lexend uppercase tracking-tight">Active Transmissions</h2>
           </div>
           <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{myApplications.length} Nodes Online</span>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {myApplications.map(app => {
            const isHired = app.status === ApplicationStatus.HIRED;
            const isRejected = app.status === ApplicationStatus.REJECTED;
            const isInterview = app.status === ApplicationStatus.INTERVIEW;
            
            return (
              <div 
                key={app.id} 
                onClick={() => setSelectedAppId(app.id)}
                className={`group relative bg-white rounded-[64px] border border-slate-100 overflow-hidden transition-all duration-700 hover:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.12)] hover:-translate-y-3 cursor-pointer shadow-sm`}
              >
                <div className={`absolute top-0 left-0 w-full h-3 transition-colors duration-500 ${isHired ? 'bg-emerald-500' : isRejected ? 'bg-rose-500' : isInterview ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                <div className="p-12 space-y-12">
                  <div className="flex items-start justify-between">
                    <div className="w-20 h-20 rounded-[32px] bg-slate-50 flex items-center justify-center text-indigo-600 font-bold text-4xl border border-slate-100 shadow-inner group-hover:scale-110 transition-transform duration-500">
                      ID
                    </div>
                    <div className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${isHired ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                      {app.status}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black text-slate-900 font-lexend leading-tight mb-2 truncate">Application Record</h3>
                    <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.3em]">{app.companyName}</p>
                  </div>

                  <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[32px] border border-slate-100/50">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Match Score</p>
                      <p className="text-3xl font-black text-indigo-600 tracking-tighter">{app.talent_score || 0}%</p>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-indigo-500 group-hover:rotate-45 transition-transform">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Advanced Visual Modal - Refined for Decision Clarity */}
      {selectedApp && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-slate-900/98 backdrop-blur-2xl animate-in fade-in duration-500">
           <div className="bg-white w-full max-w-6xl rounded-[80px] shadow-[0_100px_150px_-50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[92vh] scale-in border border-white/10">
              
              {/* Premium Header */}
              <div className="p-14 sm:p-16 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-12 bg-white relative shrink-0">
                 <div className="absolute top-0 left-0 w-full h-4 bg-indigo-600" />
                 <div className="flex items-center gap-10">
                    <div className="w-24 h-24 bg-indigo-600 rounded-[40px] flex items-center justify-center text-white font-black text-5xl shadow-2xl shadow-indigo-600/30 ring-8 ring-indigo-50 transition-transform hover:rotate-3">
                       ID
                    </div>
                    <div>
                       <h2 className="text-4xl font-black text-slate-900 font-lexend uppercase tracking-tight">Record Dossier</h2>
                       <p className="text-[12px] text-slate-400 font-black uppercase tracking-[0.5em] mt-2">{selectedApp.companyName} • GLOBAL CAMPAIGN</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedAppId(null)} className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 hover:text-slate-900 shadow-sm transition-all hover:bg-slate-200 active:scale-95">
                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              {/* Enhanced Content Area */}
              <div className="flex-1 overflow-y-auto p-12 sm:p-20 space-y-20 bg-[#f9fafc]">
                 
                 {/* High-Fidelity Journey Stepper */}
                 <section className="bg-white p-14 rounded-[64px] border border-slate-100 shadow-2xl shadow-slate-200/30">
                    <div className="flex flex-col sm:flex-row justify-between gap-12 relative">
                       <div className="absolute top-7 left-14 right-14 h-1.5 bg-slate-100 hidden sm:block rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 transition-all duration-1000 ease-out" style={{ width: `${(getStatusStep(selectedApp.status) / 4) * 100}%` }} />
                       </div>
                       
                       {steps.map((step) => {
                          const currentStep = getStatusStep(selectedApp.status);
                          const isComplete = currentStep > step.id || (step.id === 4 && (selectedApp.status === ApplicationStatus.HIRED || selectedApp.status === ApplicationStatus.REJECTED));
                          const isCurrent = currentStep === step.id;
                          
                          return (
                             <div key={step.id} className="flex sm:flex-col items-center gap-6 relative z-10 flex-1">
                                <div className={`w-14 h-14 rounded-[24px] flex items-center justify-center text-sm font-black transition-all duration-700 border-[6px] border-white shadow-xl ${
                                   isComplete ? 'bg-indigo-600 text-white' : isCurrent ? 'bg-white text-indigo-600 border-indigo-600 animate-pulse' : 'bg-slate-100 text-slate-300'
                                }`}>
                                   {isComplete ? '✓' : step.id}
                                </div>
                                <div className="text-center space-y-1">
                                   <p className={`text-[12px] font-black uppercase tracking-widest ${isCurrent ? 'text-indigo-600' : 'text-slate-900'}`}>{step.label}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{step.desc}</p>
                                </div>
                             </div>
                          );
                       })}
                    </div>
                 </section>

                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Perspective Side: Status & Score */}
                    <div className="lg:col-span-4 space-y-10">
                       <div className={`p-16 rounded-[64px] shadow-2xl flex flex-col items-center justify-center text-center transition-all duration-500 relative overflow-hidden group border-none ${
                          selectedApp.status === ApplicationStatus.HIRED ? 'bg-emerald-600 text-white shadow-emerald-600/20' : 
                          selectedApp.status === ApplicationStatus.REJECTED ? 'bg-rose-600 text-white shadow-rose-600/20' : 
                          'bg-[#0f172a] text-white shadow-slate-900/40'
                       }`}>
                          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                          <p className="text-[12px] font-black uppercase tracking-[0.5em] mb-12 opacity-60">Status Artifact</p>
                          <div className="w-28 h-28 bg-white/20 backdrop-blur-xl rounded-[40px] flex items-center justify-center text-6xl mb-10 shadow-2xl border border-white/20 group-hover:scale-110 transition-transform">
                             {selectedApp.status === ApplicationStatus.HIRED ? '✨' : selectedApp.status === ApplicationStatus.REJECTED ? '🛑' : '⚡'}
                          </div>
                          <h3 className="text-5xl font-black tracking-tighter uppercase font-lexend leading-none mb-6">{selectedApp.status}</h3>
                          <div className="w-full h-px bg-white/10 my-10" />
                          <div className="space-y-1">
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Transmitted On</p>
                             <p className="text-xl font-black">{new Date(selectedApp.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                          </div>
                       </div>

                       <div className="bg-white p-14 rounded-[64px] border border-slate-100 shadow-xl flex flex-col items-center">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10">AI Reliability Score</p>
                          <div className="relative w-44 h-44 flex items-center justify-center">
                             <svg className="w-full h-full -rotate-90">
                                <circle cx="88" cy="88" r="78" fill="none" stroke="#f8fafc" strokeWidth="16" />
                                <circle cx="88" cy="88" r="78" fill="none" stroke="#4f46e5" strokeWidth="16" strokeDasharray={490} strokeDashoffset={490 - (490 * (selectedApp.talent_score || 0)) / 100} strokeLinecap="round" className="transition-all duration-[1.5s] ease-out" />
                             </svg>
                             <div className="absolute flex flex-col items-center">
                                <span className="text-5xl font-black text-slate-900 tracking-tighter">{selectedApp.talent_score || 0}%</span>
                                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Match</span>
                             </div>
                          </div>
                       </div>
                    </div>

                    {/* Content Side: Dossier & Actions */}
                    <div className="lg:col-span-8 space-y-12">
                       {/* Contextual Intelligence Card */}
                       <div className="p-12 bg-indigo-600 rounded-[56px] text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden group border-none">
                          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-700" />
                          <div className="relative z-10 space-y-4">
                             <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                                <h4 className="text-[12px] font-black uppercase tracking-[0.4em]">Protocol Guidance</h4>
                             </div>
                             <p className="text-3xl font-black font-lexend leading-tight">
                                {selectedApp.status === ApplicationStatus.PENDING && "Ingestion phase active. Our evaluation engine is mapping your technical stack."}
                                {selectedApp.status === ApplicationStatus.SCREENED && "Verification complete. Your profile has passed initial deterministic gates."}
                                {selectedApp.status === ApplicationStatus.INTERVIEW && "Assessment phase authorized. You are one step away from the final protocol."}
                                {selectedApp.status === ApplicationStatus.HIRED && "Access granted. Finalizing onboarding sequences for your transition."}
                                {selectedApp.status === ApplicationStatus.REJECTED && "Transmission ended. This specific role iteration was not a 1:1 match."}
                             </p>
                          </div>
                       </div>

                       {/* Interactive Action Node */}
                       {selectedApp.status === ApplicationStatus.INTERVIEW && (
                          <div className="p-1 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 rounded-[48px] shadow-2xl">
                             <div className="p-14 bg-white rounded-[44px] flex flex-col md:flex-row items-center justify-between gap-12">
                                <div className="flex items-center gap-8">
                                   <div className="w-20 h-20 bg-indigo-50 rounded-[32px] flex items-center justify-center text-indigo-600 shadow-inner group relative">
                                      <div className="absolute inset-0 bg-indigo-600 rounded-[32px] animate-ping opacity-10" />
                                      <svg className="w-10 h-10 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                                   </div>
                                   <div className="space-y-1">
                                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Next Operational Task</p>
                                      <p className="text-3xl font-black text-slate-900 tracking-tight">Sync Meeting Calendar</p>
                                   </div>
                                </div>
                                <button onClick={() => handleConfirmInterview(selectedApp)} className={`w-full md:w-auto px-16 py-7 text-white rounded-[32px] font-black text-[13px] uppercase tracking-widest shadow-2xl transition-all active:scale-95 ${selectedApp.interview_status === 'confirmed' ? 'bg-emerald-500 cursor-default' : 'bg-[#0f172a] hover:bg-black'}`}>
                                   {selectedApp.interview_status === 'confirmed' ? 'Attendance Confirmed' : 'Confirm Attendance'}
                                </button>
                             </div>
                          </div>
                       )}

                       {/* AI Evaluation Dossier */}
                       <div className="space-y-8">
                          <div className="flex items-center gap-6">
                             <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.5em] whitespace-nowrap">Technical Dossier Artifact</h4>
                             <div className="h-px flex-1 bg-slate-100" />
                          </div>
                          <div className="bg-white border border-slate-100 rounded-[64px] p-16 shadow-xl relative group">
                             <div className="absolute top-10 right-10 opacity-5 group-hover:opacity-10 transition-opacity">
                                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                             </div>
                             <p className="text-3xl text-slate-900 font-black italic leading-tight mb-10">"{selectedApp.talent_summary || 'Synchronizing Intelligence...'}"</p>
                             <div className="p-10 bg-slate-50/80 rounded-[40px] border border-slate-100 text-base text-slate-600 leading-[1.8] font-medium font-inter">
                                {selectedApp.talent_report || 'Our proprietary screening engine is currently processing your technical profile and resume against real-time role requirements. Final report usually stabilizes within 3-5 seconds post-submission.'}
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Modal Footer Pad */}
              <div className="p-12 bg-[#0f172a] flex flex-col sm:flex-row items-center justify-between gap-10 relative shrink-0">
                 <div className="absolute inset-0 bg-white/5 pointer-events-none" />
                 <div className="flex items-center gap-4 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-400/20 shadow-inner text-xs font-bold italic font-serif">RF</div>
                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">RecruitFlow OS Network • Secure ID: {selectedApp.id.substring(0,12)}</p>
                 </div>
                 <div className="flex gap-10 relative z-10">
                    <div className="flex items-center gap-3">
                       <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                       <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Protocol Verified</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                       <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Audit Ledger Active</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CandidatePortal;

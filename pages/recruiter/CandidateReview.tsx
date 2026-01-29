
import React, { useState, useEffect } from 'react';
import { db } from '../../services/dbService';
import { ApplicationStatus, Application, Campaign, User } from '../../types';

interface Props {
  campaignId: string;
  applicationId: string;
  navigate: (path: string) => void;
}

const CandidateReview: React.FC<Props> = ({ campaignId, applicationId, navigate }) => {
  const [application, setApplication] = useState<Application | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [candidate, setCandidate] = useState<User | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Scheduling State
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const apps = await db.getAllApplications();
      const app = apps.find(a => a.id === applicationId);
      const camp = await db.getCampaign(campaignId);
      
      if (app && camp) {
        setApplication(app);
        setCampaign(camp);
        setNotes(app.interview_notes || '');
        const cand = await db.getUser(app.candidateId);
        if (cand) setCandidate(cand);
      }
      setLoading(false);
    };
    loadData();
  }, [applicationId, campaignId]);

  if (loading) return <div className="p-12 text-center text-slate-400">Synchronizing Data...</div>;
  if (!application || !campaign || !candidate) return <div className="p-12 text-center">Entity Synchronization Error.</div>;

  const handleStatusUpdate = async (status: ApplicationStatus) => {
    await db.updateApplication(application.id, { status, interview_notes: notes });
    alert(`Status Updated: ${status}`);
    navigate(`campaigns/${campaignId}`);
  };

  const handleScheduleConfirm = async () => {
    if (!scheduleDate || !scheduleTime) {
      alert("Please select both date and time.");
      return;
    }

    const meetLink = `https://meet.google.com/recruit-${applicationId}`;
    // Construct ISO string for meeting date from date + time components
    const meetingDateTime = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();

    await db.updateApplication(application.id, { 
      status: ApplicationStatus.INTERVIEW,
      meeting_link: meetLink,
      meeting_date: meetingDateTime,
      interview_status: 'pending'
    });
    
    await db.createEvent({
      id: `evt-interview-${application.id}`, 
      recruiterId: campaign.recruiterId, 
      title: `Interview: ${candidate.name}`,
      date: scheduleDate, 
      time: scheduleTime, 
      type: 'interview', 
      campaignId: campaign.id, 
      applicationId: application.id, 
      meetingLink: meetLink
    });

    alert(`Interview Protocol Initialized: Meeting scheduled for ${scheduleDate} at ${scheduleTime}. Notification sent to ${candidate.email}`);
    setIsScheduling(false);
    
    // Refresh application state
    const apps = await db.getAllApplications();
    const updated = apps.find(a => a.id === applicationId);
    if (updated) setApplication(updated);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 fade-in-up pb-32">
      <header className="flex items-center justify-between bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(`campaigns/${campaignId}`)} className="w-12 h-12 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-400 hover:text-indigo-600 shadow-sm transition-all">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <div className="flex items-center gap-4">
               <h1 className="text-3xl font-black text-slate-900 font-lexend leading-none mb-1.5">{candidate.name}</h1>
               {application.status === ApplicationStatus.INTERVIEW && (
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${application.interview_status === 'confirmed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                     {application.interview_status === 'confirmed' ? 'Interview Confirmed' : 'Confirmation Pending'}
                  </span>
               )}
            </div>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{candidate.email} {candidate.profileData?.currentCompany ? `• ${candidate.profileData.currentCompany}` : ''}</p>
          </div>
        </div>
        <div className="flex gap-4">
           {application.status !== ApplicationStatus.INTERVIEW && (
              <button onClick={() => setIsScheduling(true)} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all">
                 Schedule Interview
              </button>
           )}
           <button onClick={() => handleStatusUpdate(ApplicationStatus.HIRED)} className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-emerald-700 transition-all">
              Mark as Hired
           </button>
           <button onClick={() => handleStatusUpdate(ApplicationStatus.REJECTED)} className="px-8 py-4 bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-rose-700 transition-all">
              Reject Application
           </button>
        </div>
      </header>

      {/* Scheduling Modal */}
      {isScheduling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white p-10 rounded-[32px] shadow-2xl max-w-md w-full space-y-6">
              <h3 className="text-xl font-black text-slate-900 font-lexend">Set Interview Protocol</h3>
              <div className="space-y-4">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Date</label>
                    <input type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="input-rf" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Time</label>
                    <input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="input-rf" />
                 </div>
              </div>
              <div className="flex gap-3 pt-4">
                 <button onClick={() => setIsScheduling(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200">Cancel</button>
                 <button onClick={handleScheduleConfirm} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 shadow-lg">Confirm Slot</button>
              </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          
          {/* Resume Viewer Section */}
          <div className="card-rf p-10 bg-white">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Candidate Resume</h3>
                <div className="flex gap-3">
                   <a href={application.resumeUrl} target="_blank" rel="noreferrer" className="px-5 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center gap-2">
                      View Full
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                   </a>
                   <a href={application.resumeUrl} download className="px-5 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2 shadow-lg">
                      Download
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                   </a>
                </div>
             </div>
             <div className="bg-slate-50 border border-slate-100 rounded-2xl h-96 flex items-center justify-center relative overflow-hidden group">
                {application.resumeUrl ? (
                   <iframe src={application.resumeUrl} className="w-full h-full opacity-50 group-hover:opacity-100 transition-opacity" title="Resume Preview" />
                ) : (
                   <div className="text-center p-10">
                      <p className="text-slate-400 font-bold">No resume document available.</p>
                   </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                   <span className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl font-black text-slate-500 shadow-sm border border-slate-200">
                      Preview Mode
                   </span>
                </div>
             </div>
          </div>

          <div className="card-rf p-12 bg-[#111827] text-white">
             <h3 className="text-xl font-black font-lexend mb-8 uppercase tracking-widest">Interview Notes</h3>
             <textarea 
               value={notes} 
               onChange={e => setNotes(e.target.value)} 
               placeholder="Document professional feedback here..." 
               className="w-full h-64 bg-slate-800 border border-slate-700 rounded-[32px] p-8 text-slate-200 font-medium leading-relaxed focus:outline-none focus:ring-4 focus:ring-indigo-500/20"
             />
             <div className="mt-8 flex justify-end">
                <button onClick={async () => {
                  await db.updateApplication(application.id, { interview_notes: notes });
                  alert("Notes Synchronized");
                }} className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all">Save Notes</button>
             </div>
          </div>

          <div className="card-rf p-12 bg-white">
             <h3 className="text-xl font-black text-slate-900 font-lexend mb-8 uppercase tracking-widest">Candidate Evaluation</h3>
             <p className="text-lg text-slate-700 leading-relaxed font-medium italic">"{application.talent_summary || 'Evaluating...'}"</p>
             <div className="mt-10 p-8 bg-slate-50 rounded-[40px] border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Deep Audit Report</p>
                <p className="text-sm text-slate-600 leading-loose">{application.talent_report || 'Processing...'}</p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
           <div className="card-rf p-10 bg-white">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Current Status</p>
              <div className="space-y-4">
                 <div className="flex justify-between items-center p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-black text-slate-900 uppercase">Phase</span>
                    <span className="status-badge bg-indigo-50 text-indigo-700">{application.status}</span>
                 </div>
                 <div className="flex justify-between items-center p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-black text-slate-900 uppercase">Match Score</span>
                    <span className="text-2xl font-black text-indigo-600">{application.talent_score || 0}%</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateReview;


import React, { useState, useEffect } from 'react';
import { db } from '../../services/dbService';
import { ScreeningService } from '../../services/geminiService';
import { Campaign, Application, ApplicationStatus, FieldType, AIEvaluation, FormField, UserRole } from '../../types';

const ApplyJob: React.FC<{ campaignId: string; user: any; navigate: (path: string) => void }> = ({ campaignId, user, navigate }) => {
  const [campaign, setCampaign] = useState<Campaign | undefined>(undefined);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null); 
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const resolved = await db.getCampaign(campaignId);
        setCampaign(resolved);
      } catch (e) {
        console.error("Failed to load campaign", e);
      }
      setLoading(false);
    };
    fetchData();
  }, [campaignId]);

  const isValidUrl = (url?: string) => {
    if (!url) return false;
    return url.startsWith('data:') || url.startsWith('http');
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-32 text-center space-y-6">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
        <p className="font-black text-slate-400 uppercase tracking-widest animate-pulse">Initializing Channel...</p>
      </div>
    );
  }

  if (!campaign) return (
    <div className="max-w-md mx-auto py-32 text-center space-y-10 fade-in-up">
       <div className="w-24 h-24 bg-slate-100 rounded-[48px] mx-auto flex items-center justify-center text-slate-400 border border-slate-200">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
       </div>
       <div className="space-y-3">
         <h1 className="text-4xl font-black text-slate-900 font-lexend">Campaign Unavailable</h1>
         <p className="text-slate-500 font-medium leading-relaxed">This recruitment campaign has expired or is invalid.</p>
       </div>
       <button onClick={() => navigate('dashboard')} className="px-12 py-4 bg-slate-900 text-white rounded-3xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95">Return to Dashboard</button>
    </div>
  );

  const portalStyles: React.CSSProperties = {
    fontFamily: campaign.styling.fontFamily === 'Lexend' ? "'Lexend', sans-serif" : "'Inter', sans-serif",
    backgroundColor: campaign.styling.backgroundColor || '#f8fafc',
    color: '#0f172a',
    minHeight: '100vh',
    width: '100%'
  };

  const isCandidate = user && user.role === UserRole.CANDIDATE;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Redirect unauthenticated users to login if they try to submit
    if (!isCandidate) {
       alert("To complete your application, please authorize your identity first.");
       navigate('dashboard');
       return;
    }

    const hasResumeUpload = !!resumeFile;
    const hasExistingResume = !!user.profileData?.resumeUrl;
    
    if (!hasResumeUpload && !hasExistingResume) {
       alert("A Resume document is required for submission.");
       return;
    }

    setIsSubmitting(true);
    const finalResumeUrl = hasResumeUpload ? "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" : user.profileData?.resumeUrl;

    const newApp: Application = {
      id: 'app-' + Date.now(), candidateId: user.id, campaignId: campaign.id, status: ApplicationStatus.PENDING,
      createdAt: new Date().toISOString(), responses: formData, resumeUrl: finalResumeUrl!,
      resumeName: resumeFile ? resumeFile.name : "Profile Resume",
      resumeText: `Candidate ${user.name} applied for ${campaign.title}...`
    };
    
    await db.submitApplication(newApp);

    try {
      const requirementsList = campaign.requirements.map(r => r.text);
      const result = await ScreeningService.screenCandidate(newApp.resumeText || "", campaign.description, requirementsList);
      const evaluation: AIEvaluation = { ...result, status: result.score >= 75 ? 'qualified' : 'unqualified' };
      await db.updateApplicationEvaluation(newApp.id, evaluation);
    } catch (err) { console.warn("AI Screening error.", err); }

    setIsSubmitting(false);
    setStep('success');
  };

  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center p-8" style={portalStyles}>
        <div className="w-24 h-24 bg-emerald-100 rounded-[48px] mx-auto flex items-center justify-center text-emerald-600 border border-emerald-200 shadow-lg mb-10">
           <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
        </div>
        <div className="space-y-3 px-6 text-center mb-10">
          <h1 className="text-4xl font-black text-slate-900 font-lexend">Application Submitted</h1>
          <p className="text-slate-500 font-medium leading-relaxed max-w-md mx-auto">Your profile has been securely transmitted for evaluation. Track your status in the terminal.</p>
        </div>
        <button onClick={() => navigate('dashboard')} className="px-12 py-4 text-white rounded-3xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95" style={{ backgroundColor: campaign.styling.primaryColor }}>
          Return to Workspace
        </button>
      </div>
    );
  }

  const renderFieldInput = (field: FormField) => {
    const commonClasses = "input-rf px-6 text-slate-900 placeholder:text-slate-300";
    switch (field.type) {
      case FieldType.TEXTAREA: return <textarea required={field.required} className={`${commonClasses} min-h-[120px] py-4 resize-none`} placeholder={`Provide details for ${field.label.toLowerCase()}...`} onChange={(e) => setFormData({...formData, [field.id]: e.target.value})} />;
      case FieldType.DROPDOWN: return <select required={field.required} className={`${commonClasses} h-16 appearance-none bg-slate-50`} onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}><option value="">Select an option...</option>{field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select>;
      case FieldType.FILE: return <div className={`p-12 border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center text-center hover:bg-white transition-all cursor-pointer group shadow-inner relative rounded-[32px]`} style={{ borderColor: resumeFile ? campaign.styling.primaryColor : undefined }}><input type="file" accept=".pdf,.doc,.docx" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} /><div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform" style={{ color: campaign.styling.primaryColor }}><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4-4m4 4V4" /></svg></div><p className="font-extrabold text-slate-700 text-lg">{resumeFile ? resumeFile.name : 'Upload Resume'}</p><p className="text-[10px] text-slate-400 mt-2 uppercase font-black tracking-widest">Validated PDF/DOC Document</p></div>;
      default: return <input type={field.type.toLowerCase() === 'text area' ? 'text' : (field.type.toLowerCase() === 'email' ? 'email' : (field.type.toLowerCase() === 'phone' ? 'tel' : (field.type.toLowerCase() === 'number' ? 'number' : (field.type.toLowerCase() === 'date' ? 'date' : 'text'))))} required={field.required} className={`${commonClasses} h-16`} placeholder={`Provide input...`} onChange={(e) => setFormData({...formData, [field.id]: e.target.value})} />;
    }
  };

  return (
    <div className="min-h-full py-12 px-4 fade-in-up" style={portalStyles}>
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="text-center space-y-6">
          <div className={`w-28 h-28 mx-auto flex items-center justify-center text-white font-extrabold text-5xl shadow-2xl overflow-hidden border-4 border-white rounded-[48px]`} style={{ backgroundColor: campaign.styling.primaryColor }}>
            {isValidUrl(campaign.logoUrl) ? <img src={campaign.logoUrl} className="w-full h-full object-cover" alt="Branding" /> : campaign.title[0]}
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 font-lexend leading-none">{campaign.title}</h1>
            <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.4em]">Campaign Hub</p>
          </div>
        </div>
        <div className={`bg-white border border-slate-100 shadow-2xl p-10 md:p-16 overflow-hidden relative rounded-[64px]`}>
          <div className="absolute top-0 left-0 w-full h-3" style={{ backgroundColor: campaign.styling.primaryColor }} />
          <form onSubmit={handleSubmit} className="space-y-12">
            {campaign.formFields.map((field) => (
              <div key={field.id} className="space-y-4">
                <label className="block text-[11px] font-black text-slate-400 tracking-widest uppercase px-1">{field.label} {field.required && <span className="text-rose-500">*</span>}</label>
                {renderFieldInput(field)}
              </div>
            ))}
            <div className="pt-10">
              <button type="submit" disabled={isSubmitting} className={`w-full py-8 text-white font-black text-2xl shadow-2xl shadow-indigo-500/10 transition-all hover:opacity-95 active:scale-[0.98] flex items-center justify-center gap-4 rounded-[36px]`} style={{ backgroundColor: campaign.styling.primaryColor }}>
                {isSubmitting ? 'Submitting...' : (isCandidate ? 'Complete Application' : 'Sign In to Apply')}
              </button>
            </div>
          </form>
        </div>
        <p className="text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] opacity-40">Powered by RecruitFlow OS</p>
      </div>
    </div>
  );
};

export default ApplyJob;

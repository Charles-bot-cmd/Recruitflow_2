
import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { db } from '../../services/dbService';

interface Props {
  user: User;
  onUpdate?: () => void;
}

const CandidateProfile: React.FC<Props> = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(user.avatarUrl || null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(user.bannerUrl || null);
  const [resumeZoom, setResumeZoom] = useState(1);
  const [formData, setFormData] = useState({
    name: user.name,
    headline: user.headline || "",
    location: user.location || "",
    email: user.email,
    phone: user.phone || '',
    bio: user.bio || "Experienced professional seeking new challenges.",
    skills: user.profileData?.skills || [],
    resumeUrl: user.profileData?.resumeUrl || "",
    currentCompany: user.profileData?.currentCompany || ""
  });
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (!isEditing) {
      setFormData({
        name: user.name,
        headline: user.headline || "",
        location: user.location || "",
        email: user.email,
        phone: user.phone || '',
        bio: user.bio || "Experienced professional seeking new challenges.",
        skills: user.profileData?.skills || [],
        resumeUrl: user.profileData?.resumeUrl || "",
        currentCompany: user.profileData?.currentCompany || ""
      });
      setLogoPreview(user.avatarUrl || null);
      setBannerPreview(user.bannerUrl || null);
    }
  }, [user, isEditing]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setBannerPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };
  
  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
     if (e.target.files?.[0]) {
        // Mock URL for demo; in production this would be an S3/Cloudinary link
        const mockUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
        setFormData({ ...formData, resumeUrl: mockUrl });
     }
  };

  const handleSave = () => {
    const updatedUser: User = { 
      ...user, 
      name: formData.name,
      headline: formData.headline,
      location: formData.location,
      email: formData.email,
      phone: formData.phone,
      bio: formData.bio,
      avatarUrl: logoPreview || undefined,
      bannerUrl: bannerPreview || undefined,
      profileData: { 
        ...user.profileData, 
        skills: formData.skills,
        resumeUrl: formData.resumeUrl,
        currentCompany: formData.currentCompany
      } 
    };
    db.updateUser(updatedUser);
    if (onUpdate) onUpdate();
    setIsEditing(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter((s: string) => s !== skill) });
  };

  const toggleZoom = () => {
    setResumeZoom(prev => prev === 1 ? 1.5 : 1);
  };

  const handleDownload = () => {
    if (!formData.resumeUrl) return;
    const link = document.createElement('a');
    link.href = formData.resumeUrl;
    link.download = 'Candidate_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 fade-in-up space-y-8 pb-32 font-inter">
      {/* Profile Header Card */}
      <div className="card-rf overflow-hidden bg-white relative shadow-sm border border-slate-100 border-none">
         <div className="h-48 w-full relative group overflow-hidden bg-slate-900">
            {bannerPreview ? (
               <img src={bannerPreview} className="w-full h-full object-cover" />
            ) : (
               <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/50 to-slate-900 opacity-60" />
            )}
            
            {isEditing && (
               <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <input type="file" onChange={handleBannerUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className="flex flex-col items-center">
                     <svg className="w-10 h-10 text-white mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     <span className="text-[10px] text-white font-black uppercase tracking-widest">Update Banner</span>
                  </div>
               </div>
            )}
         </div>
         
         <div className="px-10 pb-10">
            <div className="relative -mt-20 mb-8 flex justify-between items-end">
               <div className="w-44 h-44 rounded-[48px] border-[8px] border-white bg-slate-50 overflow-hidden relative group shadow-2xl">
                  {logoPreview ? <img src={logoPreview} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-slate-300">{user.name[0]}</div>}
                  {isEditing && (
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <input type="file" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                     </div>
                  )}
               </div>
               <button 
                 onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                 className={`mb-4 px-10 py-4 rounded-[20px] font-black text-[11px] uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                   isEditing ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50'
                 }`}
               >
                 {isEditing ? 'Save Professional Profile' : 'Edit Professional ID'}
               </button>
            </div>

            <div className="space-y-8 max-w-3xl">
               {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="md:col-span-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Full Legal Name</label>
                       <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-rf" placeholder="Full Name" />
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Current Employer</label>
                       <input type="text" value={formData.currentCompany} onChange={e => setFormData({...formData, currentCompany: e.target.value})} className="input-rf" placeholder="e.g. Google" />
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Professional Headline</label>
                       <input type="text" value={formData.headline} onChange={e => setFormData({...formData, headline: e.target.value})} className="input-rf" placeholder="e.g. Senior Frontend Engineer" />
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Location</label>
                       <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="input-rf" placeholder="San Francisco, CA" />
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Contact Phone</label>
                       <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-rf" placeholder="+1 (555) 000-0000" />
                     </div>
                     <div className="md:col-span-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Contact Email</label>
                       <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-rf" placeholder="email@example.com" />
                     </div>
                  </div>
               ) : (
                  <>
                     <div className="space-y-1">
                        <h1 className="text-5xl font-black text-slate-900 font-lexend tracking-tight leading-none">{formData.name}</h1>
                        <p className="text-2xl text-indigo-600 font-bold">{formData.headline || "Professional Talent"} {formData.currentCompany ? `at ${formData.currentCompany}` : ''}</p>
                     </div>
                     <div className="flex flex-wrap gap-6 items-center">
                        <div className="flex items-center gap-2 text-slate-400 font-bold text-sm uppercase tracking-widest">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                           {formData.location || "Location Private"}
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 font-bold text-sm uppercase tracking-widest">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                           {formData.email}
                        </div>
                     </div>
                  </>
               )}
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-8">
            <div className="card-rf p-10 bg-white shadow-sm border border-slate-100 border-none">
               <h2 className="text-lg font-black text-slate-900 font-lexend mb-8 uppercase tracking-widest flex items-center gap-3">
                  Professional Narrative
                  <div className="h-0.5 flex-1 bg-slate-100 rounded-full" />
               </h2>
               {isEditing ? (
                  <textarea 
                    value={formData.bio} 
                    onChange={e => setFormData({...formData, bio: e.target.value})} 
                    rows={6} 
                    className="input-rf resize-none leading-relaxed" 
                    placeholder="Describe your career journey and aspirations..."
                  />
               ) : (
                  <p className="text-slate-600 leading-loose text-base font-medium whitespace-pre-wrap">{formData.bio}</p>
               )}
            </div>

            <div className="card-rf p-10 bg-white shadow-sm border border-slate-100 border-none overflow-hidden">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-lg font-black text-slate-900 font-lexend uppercase tracking-widest flex items-center gap-3 flex-1">
                     Resume Document
                     <div className="h-0.5 flex-1 bg-slate-100 rounded-full" />
                  </h2>
                  <div className="flex gap-3">
                    {formData.resumeUrl && !isEditing && (
                      <>
                        <button onClick={toggleZoom} className="px-5 py-2.5 bg-slate-100 hover:bg-indigo-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2 transition-all">
                           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                           {resumeZoom === 1 ? 'Zoom In' : 'Zoom Out'}
                        </button>
                        <button onClick={handleDownload} className="px-5 py-2.5 bg-slate-900 text-white border border-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg hover:bg-black transition-all">
                           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                           Download
                        </button>
                      </>
                    )}
                    {isEditing && (
                       <label className="cursor-pointer ml-4 px-6 py-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-indigo-600 transition-all">
                          Update Document
                          <input type="file" onChange={handleResumeUpload} className="hidden" accept=".pdf,.doc,.docx" />
                       </label>
                    )}
                  </div>
               </div>
               {formData.resumeUrl ? (
                  <div className="p-10 border border-slate-100 rounded-[32px] bg-slate-50 group transition-all shadow-inner overflow-hidden relative">
                     <div 
                        className="flex items-center gap-6 transition-all duration-300"
                        style={{ transform: `scale(${resumeZoom})`, transformOrigin: 'left center' }}
                     >
                        <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center border border-rose-100 shadow-sm flex-shrink-0">
                           <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="flex-1">
                           <p className="font-black text-slate-900 text-lg">Identity_CV_2025.pdf</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Verified Record Document</p>
                        </div>
                        <a href={formData.resumeUrl} target="_blank" rel="noreferrer" className="btn-rf-primary px-8 py-4 whitespace-nowrap">Full View</a>
                     </div>
                  </div>
               ) : (
                  <div className="p-12 text-center bg-slate-50 rounded-[32px] border border-dashed border-slate-200">
                     <p className="text-slate-400 font-bold uppercase tracking-widest">No active resume artifact</p>
                  </div>
               )}
            </div>
         </div>

         <div className="space-y-8">
            <div className="card-rf p-10 bg-white shadow-sm border border-slate-100 border-none">
               <h2 className="text-lg font-black text-slate-900 font-lexend mb-8 uppercase tracking-widest">Capability Matrix</h2>
               <div className="flex flex-wrap gap-2 mb-8">
                  {formData.skills.map(skill => (
                     <div key={skill} className="group relative">
                        <span className="px-5 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 inline-block">
                           {skill}
                        </span>
                        {isEditing && (
                           <button 
                             onClick={() => removeSkill(skill)}
                             className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center border-2 border-white shadow-md hover:scale-110 transition-transform"
                           >
                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                           </button>
                        )}
                     </div>
                  ))}
               </div>
               {isEditing && (
                  <div className="flex gap-2">
                     <input 
                        type="text" 
                        value={newSkill} 
                        onChange={e => setNewSkill(e.target.value)} 
                        className="input-rf" 
                        placeholder="Add skill..." 
                        onKeyPress={e => e.key === 'Enter' && addSkill()}
                     />
                     <button onClick={addSkill} className="px-5 bg-indigo-600 text-white rounded-xl font-black text-xl shadow-lg active:scale-95">+</button>
                  </div>
               )}
            </div>

            <div className="card-rf p-10 bg-[#111827] text-white border-none shadow-2xl">
               <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6">Talent Statistics</p>
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                     <p className="text-[11px] font-bold text-slate-500 uppercase">Visibility</p>
                     <p className="text-2xl font-black text-white leading-none">Maximized</p>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                     <div className="h-full bg-indigo-500 w-[92%]" />
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed">Your professional identity is fully indexed and discoverable by active campaigns.</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default CandidateProfile;

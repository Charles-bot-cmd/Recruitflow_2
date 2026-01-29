
import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { db } from '../../services/dbService';

interface Props {
  user: User;
  onUpdate?: () => void;
}

const RecruiterProfile: React.FC<Props> = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(user.avatarUrl || null);
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    company: user.companyName || '',
    department: user.department || 'Talent Acquisition',
    bio: user.bio || "Helping my organization find and nurture world-class human capital."
  });

  useEffect(() => {
    if (!isEditing) {
      setFormData({
        name: user.name,
        email: user.email,
        company: user.companyName || '',
        department: user.department || 'Talent Acquisition',
        bio: user.bio || "Helping my organization find and nurture world-class human capital."
      });
      setLogoPreview(user.avatarUrl || null);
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

  const handleSave = () => {
    const updatedUser: User = { 
      ...user, 
      name: formData.name, 
      companyName: formData.company,
      department: formData.department,
      bio: formData.bio,
      avatarUrl: logoPreview || undefined
    };
    db.updateUser(updatedUser);
    if (onUpdate) onUpdate();
    setIsEditing(false);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 fade-in-up">
      <div className="card-rf overflow-hidden shadow-sm border border-slate-100">
        <div className="h-44 bg-[#111827] relative">
           <div className="absolute inset-0 bg-gradient-to-r from-[#111827] to-indigo-900 opacity-90" />
           <div className="absolute -bottom-12 left-12 w-28 h-28 rounded-2xl bg-white border-8 border-white shadow-xl flex items-center justify-center text-indigo-600 font-bold text-4xl overflow-hidden group">
             {logoPreview ? <img src={logoPreview} className="w-full h-full object-cover" /> : user.name[0]}
             {isEditing && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                   <input type="file" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                </div>
             )}
           </div>
        </div>
        
        <div className="pt-16 pb-12 px-12 bg-white">
          <div className="flex justify-between items-start mb-12">
            <div className="space-y-6 flex-1 max-w-lg">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-rf" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Company</label>
                      <input type="text" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="input-rf" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Department</label>
                      <input type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="input-rf" />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-4xl font-black tracking-tight text-slate-900 font-lexend">{formData.name}</h1>
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">{formData.department} • {formData.company}</p>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{formData.email}</p>
                </>
              )}
            </div>
            <button 
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className={`px-8 py-3 font-black rounded-xl shadow-lg transition-all text-[10px] uppercase tracking-widest active:scale-95 ${
                isEditing ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white hover:bg-black'
              }`}
            >
              {isEditing ? 'Commit Profile Changes' : 'Modify Recruiter Profile'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-slate-100 pt-12">
             <section className="space-y-6">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Recruiter Objective</h3>
                {isEditing ? (
                  <textarea 
                    value={formData.bio} 
                    onChange={e => setFormData({...formData, bio: e.target.value})} 
                    rows={4} 
                    className="input-rf resize-none leading-relaxed" 
                    placeholder="Briefly describe your focus..."
                  />
                ) : (
                  <p className="text-slate-600 leading-loose text-base font-medium">{formData.bio}</p>
                )}
             </section>
             <section className="space-y-6">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Hiring Impact</h3>
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col justify-between">
                      <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-4">124</p>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Candidates Screened</p>
                   </div>
                   <div className="p-8 bg-indigo-50 rounded-3xl border border-indigo-100 flex flex-col justify-between">
                      <p className="text-4xl font-black text-indigo-600 tracking-tighter leading-none mb-4">18</p>
                      <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest">Successful Hires</p>
                   </div>
                </div>
             </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterProfile;

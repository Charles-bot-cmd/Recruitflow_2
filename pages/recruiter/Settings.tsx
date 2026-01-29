
import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { db } from '../../services/dbService';

interface Props {
  user: User;
  onUpdate: () => void;
}

const Settings: React.FC<Props> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    company: user.companyName || '',
    department: user.department || '',
    bio: user.bio || ''
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setFormData({
      name: user.name,
      email: user.email,
      company: user.companyName || '',
      department: user.department || '',
      bio: user.bio || ''
    });
  }, [user]);

  const handleSave = () => {
    const updatedUser: User = { 
      ...user, 
      name: formData.name, 
      companyName: formData.company,
      department: formData.department,
      bio: formData.bio
    };
    db.updateUser(updatedUser);
    onUpdate(); // Triggers refreshUser in App.tsx
    setToast("Workspace profile synchronized");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 fade-in-up py-10 relative font-inter">
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-none font-lexend">Workspace Control</h1>
        <p className="text-slate-500 font-medium text-lg">Central configuration for your recruiter identity and organization hub.</p>
      </div>

      {toast && (
        <div className="fixed top-12 right-12 bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-black uppercase text-xs tracking-widest z-[100] animate-in slide-in-from-right-4 duration-300">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <h3 className="font-extrabold text-slate-900 uppercase text-xs tracking-widest mb-2">Talent Identity</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">This identity is propagated across all screening protocols and outreach messages.</p>
        </div>
        <div className="md:col-span-8 card-rf p-10 space-y-10 bg-white border-none shadow-sm">
          <div className="flex items-center gap-8">
             <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-extrabold text-3xl border border-indigo-100 shadow-inner overflow-hidden">
               {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" /> : user.name.charAt(0)}
             </div>
             <p className="text-xs text-slate-400 font-bold">Update via Profile page for media controls.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Legal Display Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="input-rf" 
                placeholder="Full Name"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Email</label>
              <input type="email" value={formData.email} disabled className="input-rf bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-bold" />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Brief Directive / Bio</label>
              <textarea 
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
                className="input-rf min-h-[100px]" 
                placeholder="Professional objective..."
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-4">
          <h3 className="font-extrabold text-slate-900 uppercase text-xs tracking-widest mb-2">Organizational Node</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">System-wide branding and compliance parameters for the current hub.</p>
        </div>
        <div className="md:col-span-8 card-rf p-10 bg-white border-none shadow-sm">
          <div className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Organization Title</label>
              <input 
                type="text" 
                value={formData.company}
                onChange={e => setFormData({...formData, company: e.target.value})}
                className="input-rf" 
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Department</label>
              <input 
                type="text" 
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
                className="input-rf" 
                placeholder="e.g. Talent Acquisition"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-10 border-t border-slate-200">
        <button onClick={handleSave} className="btn-rf-primary py-5 px-12 text-lg shadow-xl shadow-indigo-600/20 active:scale-95">Synchronize Configurations</button>
      </div>
    </div>
  );
};

export default Settings;


import React, { useState, useEffect } from 'react';
import { Campaign, CampaignStatus, FieldType, FormField, CampaignStyling, CampaignRequirement } from '../../types';
import { db } from '../../services/dbService';

const CampaignBuilder: React.FC<{ user: any; navigate: (path: string) => void }> = ({ user, navigate }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  
  const [requirements, setRequirements] = useState<CampaignRequirement[]>([]);
  const [newReq, setNewReq] = useState('');
  const [reqWeight, setReqWeight] = useState(3);
  const [physicalForce, setPhysicalForce] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
  const [styling, setStyling] = useState<CampaignStyling>({
    primaryColor: '#4f46e5',
    backgroundColor: '#ffffff',
    theme: 'modern',
    fontFamily: 'Inter'
  });

  // Ensure Resume field is always present and required
  const [fields, setFields] = useState<FormField[]>([
    { id: 'f-name', type: FieldType.TEXT, label: 'Legal Full Name', required: true },
    { id: 'f-email', type: FieldType.EMAIL, label: 'Work Email Address', required: true },
    { id: 'f-resume', type: FieldType.FILE, label: 'Resume Document (PDF/DOC)', required: true } 
  ]);

  const addRequirement = () => {
    if (newReq.trim()) {
      setRequirements([...requirements, { 
        id: 'req-' + Date.now(), 
        text: newReq.trim(), 
        weight: reqWeight,
        physicalThreshold: physicalForce || undefined 
      }]);
      setNewReq('');
      setPhysicalForce('');
      setReqWeight(3);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addField = (type: FieldType) => {
    const newField: FormField = { 
      id: 'f-' + Math.random().toString(36).substr(2, 9), 
      type, 
      label: 'New ' + type + ' Field', 
      required: false,
      options: (type === FieldType.DROPDOWN || type === FieldType.RADIO) ? ['Option 1', 'Option 2'] : undefined
    };
    setFields([...fields, newField]);
  };

  const removeField = (id: string) => {
    // Cannot remove core identity fields or resume
    if (id === 'f-resume' || id === 'f-name' || id === 'f-email') {
      alert("This field is required for system-wide talent tracking.");
      return;
    }
    setFields(fields.filter(f => f.id !== id));
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    // Prevent unchecking 'required' for core fields
    if ((id === 'f-resume' || id === 'f-name' || id === 'f-email') && updates.required === false) {
       return; 
    }
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const updateOption = (fieldId: string, index: number, value: string) => {
    setFields(fields.map(f => {
      if (f.id === fieldId && f.options) {
        const newOptions = [...f.options];
        newOptions[index] = value;
        return { ...f, options: newOptions };
      }
      return f;
    }));
  };

  const addOption = (fieldId: string) => {
    setFields(fields.map(f => {
      if (f.id === fieldId && f.options) {
        return { ...f, options: [...f.options, `Option ${f.options.length + 1}`] };
      }
      return f;
    }));
  };

  const saveCampaign = async () => {
    if (!title.trim()) return alert("Role Designation Title is required.");
    if (!endDate) return alert("Campaign Deactivation Date (End Date) is required.");
    if (requirements.length === 0) return alert("Evaluation Matrix requires at least one criteria node.");

    setIsDeploying(true);

    try {
      const newCampaign: Campaign = {
        id: 'c-' + Date.now(),
        recruiterId: user.id,
        title: title.trim(),
        description: description.trim(),
        requirements,
        startDate,
        endDate,
        status: CampaignStatus.ACTIVE,
        formFields: fields,
        styling,
        logoUrl: logoPreview || undefined,
      };
      
      await db.createCampaign(newCampaign);
      // Add slight delay to simulate deployment
      setTimeout(() => {
        setIsDeploying(false);
        navigate('campaigns');
      }, 500);
    } catch (error) {
      console.error("Failed to deploy campaign:", error);
      alert("System Error: Failed to deploy campaign.");
      setIsDeploying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 pb-20 fade-in-up">
      <div className="lg:col-span-8 space-y-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 font-lexend leading-none">Campaign Architect</h1>
          <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-3">Constructing Deterministic Talent Pipelines</p>
        </div>

        <div className="space-y-8">
            <div className="card-rf p-10 space-y-10 bg-white">
              <div className="flex items-start gap-8">
                <div className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center relative overflow-hidden group shadow-inner">
                    {logoPreview ? (
                      <img src={logoPreview} className="w-full h-full object-cover" alt="Logo Preview" />
                    ) : (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                        <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                    )}
                    <input type="file" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" title="Upload Logo" />
                </div>
                <div className="flex-1 space-y-1 pt-2">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Campaign Identity</label>
                    <p className="text-[15px] font-black text-slate-900">Branding & Logo</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-60">Visual ID for Candidate Portal</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Role Designation <span className="text-rose-500">*</span></label>
                  <input type="text" placeholder="e.g. Senior Logic Architect" className="input-rf" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div className="space-y-3">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">System Accent Color</label>
                  <div className="flex gap-3">
                    <input type="color" className="w-14 h-12 rounded-2xl border border-slate-200 p-1.5 cursor-pointer bg-white shadow-sm" value={styling.primaryColor} onChange={e => setStyling({...styling, primaryColor: e.target.value})} />
                    <input type="text" className="input-rf flex-1 uppercase font-mono text-[11px] font-bold tracking-widest" value={styling.primaryColor} readOnly />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-3">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Activation Date</label>
                    <input type="date" className="input-rf" value={startDate} onChange={e => setStartDate(e.target.value)} />
                 </div>
                 <div className="space-y-3">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Deactivation Date <span className="text-rose-500">*</span></label>
                    <input type="date" className="input-rf" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                 </div>
              </div>
              
              <div className="space-y-3">
                 <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Campaign Description</label>
                 <textarea className="input-rf leading-relaxed" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Define the mission objectives for this role..." />
              </div>
            </div>

            {/* Evaluation Matrix */}
            <div className="card-rf p-10 space-y-8 bg-white">
              <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">Evaluation Matrix (Criteria)</h3>
              <div className="space-y-4">
                  {requirements.map(req => (
                    <div key={req.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-[28px] border border-slate-100 group hover:bg-white hover:border-indigo-100 transition-all">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center font-black text-indigo-600 border border-slate-100 shadow-sm text-sm">
                           {req.weight}
                        </div>
                        <div>
                          <p className="text-[14px] font-black text-slate-900 mb-0.5">{req.text}</p>
                          {req.physicalThreshold && <span className="text-[8px] text-indigo-500 font-black uppercase tracking-[0.1em]">Physical Threshold: {req.physicalThreshold}</span>}
                        </div>
                      </div>
                      <button onClick={() => setRequirements(requirements.filter(r => r.id !== req.id))} className="text-slate-300 hover:text-rose-500 p-2 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  ))}
                  
                  <div className="p-8 bg-indigo-50/30 rounded-[32px] border border-indigo-100/50 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                       <input type="text" placeholder="Criteria Description..." className="input-rf md:col-span-3 h-12" value={newReq} onChange={e => setNewReq(e.target.value)} />
                       <select value={reqWeight} onChange={e => setReqWeight(Number(e.target.value))} className="input-rf font-bold text-[10px] uppercase tracking-widest h-12">
                          {[1,2,3,4,5].map(w => <option key={w} value={w}>Weight: {w}</option>)}
                       </select>
                    </div>
                    <div className="flex gap-4">
                      <input type="text" placeholder="Physical Threshold (Optional)..." className="input-rf flex-1 h-12" value={physicalForce} onChange={e => setPhysicalForce(e.target.value)} />
                      <button onClick={addRequirement} className="px-10 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-500/10 active:scale-95 transition-all">Add Matrix Node</button>
                    </div>
                  </div>
              </div>
            </div>

            {/* Application Fields */}
            <div className="card-rf p-10 space-y-8 bg-white">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">Form Configuration</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.values(FieldType).map(type => (
                    <button key={type} onClick={() => addField(type)} className="px-3 py-1.5 bg-slate-50 text-slate-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-slate-200 hover:bg-white hover:text-indigo-600 hover:border-indigo-100 transition-all">
                      + {type}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-4">
                {fields.map((field) => {
                  const isCore = field.id === 'f-resume' || field.id === 'f-name' || field.id === 'f-email';
                  return (
                    <div key={field.id} className="p-6 bg-white rounded-[28px] border border-slate-100 transition-all hover:border-indigo-200 hover:shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex-1 flex items-center gap-6">
                          <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-[8px] font-black text-indigo-600 uppercase tracking-widest min-w-[100px] text-center">
                             {field.type}
                          </div>
                          <div className="flex-1">
                            <input 
                              type="text" 
                              value={field.label} 
                              className="bg-transparent font-black text-slate-900 text-sm outline-none w-full border-b-2 border-transparent focus:border-indigo-100 transition-all"
                              onChange={(e) => updateField(field.id, { label: e.target.value })}
                              disabled={isCore}
                              placeholder="Field Label..."
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
                           <div className="flex items-center gap-2">
                             <input 
                                type="checkbox" 
                                checked={field.required} 
                                onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                disabled={isCore}
                                className="w-4 h-4 rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500"
                             />
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Required</span>
                           </div>
                           {!isCore && (
                             <button onClick={() => removeField(field.id)} className="text-slate-300 hover:text-rose-500 transition-colors p-2">
                               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                             </button>
                           )}
                        </div>
                      </div>

                      {(field.type === FieldType.DROPDOWN || field.type === FieldType.RADIO) && (
                        <div className="pl-32 space-y-3">
                           <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Options Configuration</p>
                           <div className="flex flex-wrap gap-2">
                              {field.options?.map((opt, idx) => (
                                <input 
                                  key={idx}
                                  className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold outline-none focus:border-indigo-300"
                                  value={opt}
                                  onChange={(e) => updateOption(field.id, idx, e.target.value)}
                                />
                              ))}
                              <button onClick={() => addOption(field.id)} className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black">+</button>
                           </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-6 pt-6">
              <button onClick={() => navigate('campaigns')} className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors">Cancel Campaign</button>
              <button 
                onClick={saveCampaign} 
                disabled={isDeploying}
                className={`flex-1 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-lg shadow-2xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-[0.98] ${isDeploying ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isDeploying ? 'Deploying Channel...' : 'Deploy Campaign'}
              </button>
            </div>
          </div>
      </div>

      <div className="lg:col-span-4 sticky top-10 h-fit">
         <div className="bg-[#111827] rounded-[64px] p-5 shadow-2xl border-[12px] border-[#1f2937] aspect-[9/18.5]">
            <div className="h-full bg-white rounded-[44px] overflow-y-auto p-10 scrollbar-hide space-y-10">
               <div className="text-center space-y-6 pt-4">
                  <div className="w-16 h-16 rounded-[24px] mx-auto shadow-2xl flex items-center justify-center text-white font-black text-3xl overflow-hidden border-2 border-white" style={{ backgroundColor: styling.primaryColor }}>
                    {logoPreview ? <img src={logoPreview} className="w-full h-full object-cover" alt="Logo Preview" /> : (title ? title[0] : 'S')}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 leading-tight font-lexend">{title || "Role Title"}</h2>
                    <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.3em] mt-1">Application Hub</p>
                  </div>
               </div>
               <div className="space-y-6">
                 {fields.slice(0, 5).map(f => (
                   <div key={f.id} className="space-y-2">
                     <div className="flex justify-between items-center">
                        <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest">{f.label}</p>
                        {f.required && <span className="text-rose-500 text-[10px]">*</span>}
                     </div>
                     <div className="w-full h-11 bg-slate-50 border border-slate-100 rounded-2xl" />
                   </div>
                 ))}
                 <div className="w-full h-14 rounded-2xl mt-8 flex items-center justify-center text-white font-black text-[11px] uppercase tracking-widest shadow-xl" style={{ backgroundColor: styling.primaryColor }}>
                   Transmit Application
                 </div>
               </div>
            </div>
         </div>
         <p className="text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-8 opacity-40">Live Feed Preview</p>
      </div>
    </div>
  );
};

export default CampaignBuilder;


import React, { useState, useMemo, useEffect } from 'react';
import { User, Campaign, Application, CalendarEvent, Task } from '../../types';
import { db } from '../../services/dbService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  user: User;
  navigate: (path: string) => void;
}

const RecruiterDashboard: React.FC<Props> = ({ user, navigate }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [allApps, setAllApps] = useState<Application[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [candidates, setCandidates] = useState<Record<string, User>>({});

  useEffect(() => {
    const loadData = async () => {
      const fetchedCampaigns = await db.getCampaigns(user.id);
      setCampaigns(fetchedCampaigns);
      
      const campaignIds = fetchedCampaigns.map(c => c.id);
      const apps = await db.getAllApplications();
      const filteredApps = apps.filter(a => campaignIds.includes(a.campaignId));
      setAllApps(filteredApps);

      const fetchedEvents = await db.getEvents(user.id);
      setEvents(fetchedEvents);

      const fetchedTasks = await db.getTasks(user.id);
      setTasks(fetchedTasks);

      const candidateIds = Array.from(new Set(filteredApps.map(a => a.candidateId)));
      const candidateMap: Record<string, User> = {};
      for (const cid of candidateIds) {
        const u = await db.getUser(cid);
        if (u) candidateMap[cid] = u;
      }
      setCandidates(candidateMap);
    };
    loadData();
  }, [user.id]);

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isYearViewOpen, setIsYearViewOpen] = useState(false);
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskStartTime, setNewTaskStartTime] = useState('09:00');
  const [newTaskEndTime, setNewTaskEndTime] = useState('10:00');

  const chartData = useMemo(() => {
    return campaigns.slice(0, 6).map(c => ({
      name: c.title.length > 12 ? c.title.substring(0, 10) + '...' : c.title,
      applicants: allApps.filter(a => a.campaignId === c.id).length
    }));
  }, [campaigns, allApps]);

  const recentApps = useMemo(() => {
    return [...allApps]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [allApps]);

  const stats = useMemo(() => [
    { label: 'Active Channels', val: campaigns.length, color: 'bg-indigo-600 text-white shadow-indigo-600/30' },
    { label: 'Total Inbound', val: allApps.length, color: 'bg-white text-slate-900 shadow-sm' },
    { label: 'Avg Time to Hire', val: '14 days', color: 'bg-white text-slate-900 shadow-sm' },
    { label: 'Task Load Today', val: tasks.filter(t => t.dueDate === new Date().toISOString().split('T')[0]).length, color: 'bg-white text-slate-900 shadow-sm' }
  ], [campaigns.length, allApps.length, tasks]);

  const getDailyProtocols = (dateStr: string) => {
    const dayEvents = events.filter(e => e.date === dateStr);
    const dayTasks = tasks.filter(t => t.dueDate === dateStr);
    return { dayEvents, dayTasks };
  };

  const currentProtocols = useMemo(() => getDailyProtocols(selectedDate), [selectedDate, events, tasks]);

  const handleAddTask = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await db.createTask({
      id: 'tsk-' + Date.now(),
      recruiterId: user.id,
      title: newTaskTitle,
      dueDate: selectedDate,
      startTime: newTaskStartTime,
      endTime: newTaskEndTime,
      type: 'follow-up',
      completed: false
    });
    const fetchedTasks = await db.getTasks(user.id);
    setTasks(fetchedTasks);
    
    setNewTaskTitle('');
    if (isDayModalOpen) setIsDayModalOpen(false);
    alert(`Task Created: "${newTaskTitle}" scheduled for ${selectedDate} at ${newTaskStartTime}.`);
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    setIsDayModalOpen(true);
  };

  const isValidUrl = (url?: string) => {
    if (!url) return false;
    return url.startsWith('data:') || url.startsWith('http');
  };

  const currentYear = new Date().getFullYear();
  const months = [
    { name: "January", days: 31 }, { name: "February", days: 28 }, { name: "March", days: 31 },
    { name: "April", days: 30 }, { name: "May", days: 31 }, { name: "June", days: 30 },
    { name: "July", days: 31 }, { name: "August", days: 31 }, { name: "September", days: 30 },
    { name: "October", days: 31 }, { name: "November", days: 30 }, { name: "December", days: 31 }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-10 fade-in-up">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 font-lexend leading-none">Intelligence Console</h1>
          <p className="text-slate-500 font-bold text-sm mt-2">Managing recruitment lifecycle for {user.companyName || 'Nexus Tech'}.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setIsYearViewOpen(true)} className="px-6 py-4 bg-white border border-slate-200 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-600 shadow-sm hover:bg-slate-50 transition-all hover:border-indigo-300">
            Expand Calendar Hub
          </button>
          <button onClick={() => navigate('campaigns/new')} className="btn-rf-primary shadow-xl shadow-indigo-600/20">
            New Campaign
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className={`card-rf p-8 flex flex-col justify-between ${stat.color} border-none`}>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-60">{stat.label}</p>
            <h2 className="text-3xl font-black tracking-tighter">{stat.val}</h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="card-rf p-10 h-[480px] bg-white border-none shadow-sm">
             <h3 className="font-black text-slate-900 font-lexend text-[11px] uppercase tracking-[0.3em] mb-8">Channel Inbound Velocity</h3>
             <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} />
                      <YAxis tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} tickCount={5} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                      <Area type="monotone" dataKey="applicants" stroke="#4338ca" fill="#4338ca" fillOpacity={0.05} strokeWidth={4} dot={{r: 4}} />
                   </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>

          <div className="card-rf overflow-hidden bg-white border-none shadow-sm">
             <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-black text-slate-900 font-lexend text-[11px] uppercase tracking-[0.3em]">Global Activity Feed</h3>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <tr>
                         <th className="px-8 py-5">Candidate Identity</th>
                         <th className="px-8 py-5">Status</th>
                         <th className="px-8 py-5 text-right">Match Index</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {recentApps.map(app => {
                        const cand = candidates[app.candidateId];
                        return (
                          <tr key={app.id} onClick={() => navigate(`campaigns/${app.campaignId}/candidates/${app.id}`)} className="hover:bg-slate-50 cursor-pointer transition-colors group">
                            <td className="px-8 py-6 flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black border border-indigo-100 overflow-hidden shadow-inner group-hover:scale-110 transition-transform">
                                  {isValidUrl(cand?.avatarUrl) ? <img src={cand.avatarUrl} className="w-full h-full object-cover" alt="Avatar" /> : cand?.name?.[0]}
                               </div>
                               <div>
                                  <p className="text-sm font-black text-slate-900">{cand?.name}</p>
                                  <p className="text-[10px] text-slate-400 font-bold uppercase">{cand?.profileData?.currentCompany || 'Independent'}</p>
                               </div>
                            </td>
                            <td className="px-8 py-6">
                               <span className={`status-badge ${app.talent_status === 'qualified' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                  {app.status}
                               </span>
                            </td>
                            <td className="px-8 py-6 text-right font-black text-indigo-600">{app.talent_score || 0}%</td>
                          </tr>
                        );
                      })}
                   </tbody>
                </table>
             </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="card-rf p-10 bg-white shadow-xl border-none">
             <h4 className="font-black text-slate-900 text-[11px] uppercase tracking-[0.3em] mb-6">Task Manager</h4>
             <form onSubmit={handleAddTask} className="space-y-4">
                <input type="text" className="input-rf text-sm" placeholder="Define task objective..." value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                   <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Start</label>
                      <input type="time" className="input-rf text-xs py-2" value={newTaskStartTime} onChange={e => setNewTaskStartTime(e.target.value)} />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase text-slate-400 ml-1">End</label>
                      <input type="time" className="input-rf text-xs py-2" value={newTaskEndTime} onChange={e => setNewTaskEndTime(e.target.value)} />
                   </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
                  Commit Directive
                </button>
             </form>
             <div className="mt-8 space-y-4">
                {tasks.filter(t => t.dueDate === selectedDate).slice(0, 5).map(task => (
                  <div key={task.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white group">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-slate-300' : 'bg-indigo-500 animate-pulse'}`} />
                      <div>
                         <p className={`text-xs font-black ${task.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{task.title}</p>
                         <p className="text-[8px] text-slate-400 font-bold uppercase">{task.startTime} - {task.endTime}</p>
                      </div>
                    </div>
                    <button onClick={async () => {
                      await db.deleteTask(task.id);
                      const fetchedTasks = await db.getTasks(user.id);
                      setTasks(fetchedTasks);
                    }} className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity font-bold">×</button>
                  </div>
                ))}
             </div>
          </div>

          <div className="card-rf p-10 bg-white border-none shadow-sm">
             <div className="flex items-center justify-between mb-8">
                <h4 className="font-black text-slate-900 text-[11px] uppercase tracking-[0.3em]">Workspace Map</h4>
                <div className="flex gap-2">
                   {['S','M','T','W','T','F','S'].map((d, i) => (
                     <div key={i} className="text-[9px] font-black text-slate-300 w-8 text-center">{d}</div>
                   ))}
                </div>
             </div>
             <div className="grid grid-cols-7 gap-2">
                {Array.from({length: 31}, (_, i) => {
                   const dateStr = `2025-02-${String(i+1).padStart(2, '0')}`;
                   const active = dateStr === selectedDate;
                   const hasEvent = events.some(e => e.date === dateStr);
                   const hasTask = tasks.some(t => t.dueDate === dateStr);
                   return (
                     <button 
                       key={i} 
                       onClick={() => handleDateClick(dateStr)}
                       className={`w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-black transition-all relative ${
                         active ? 'bg-indigo-600 text-white shadow-lg' : (hasEvent || hasTask) ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                       }`}
                     >
                       {i+1}
                       {(hasEvent || hasTask) && !active && (
                         <div className="absolute bottom-1 w-1 h-1 bg-indigo-400 rounded-full" />
                       )}
                     </button>
                   );
                })}
             </div>
             <div className="mt-10 pt-8 border-t border-slate-100 space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Protocols • {selectedDate}</p>
                {currentProtocols.dayEvents.length === 0 && currentProtocols.dayTasks.length === 0 ? (
                  <p className="text-[9px] font-black text-slate-300 uppercase italic">Clear protocol window.</p>
                ) : (
                  <div className="space-y-2">
                    {currentProtocols.dayEvents.map(e => (
                      <div key={e.id} className="p-3 bg-white border border-slate-100 rounded-xl flex justify-between items-center shadow-sm">
                         <span className="text-[10px] font-black text-slate-900">{e.title}</span>
                         <span className="text-[8px] font-bold text-indigo-500 uppercase">{e.time}</span>
                      </div>
                    ))}
                    {currentProtocols.dayTasks.map(t => (
                      <div key={t.id} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex justify-between items-center">
                         <span className="text-[10px] font-black text-indigo-700">TASK: {t.title}</span>
                         <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      </div>
                    ))}
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>

      {isYearViewOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-slate-100 animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-7xl h-[90vh] rounded-[48px] shadow-2xl overflow-hidden flex flex-col scale-in border border-slate-200">
              <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-white">
                 <h2 className="text-3xl font-black text-slate-900 font-lexend uppercase tracking-tight">System Year Map • {currentYear}</h2>
                 <button onClick={() => setIsYearViewOpen(false)} className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 shadow-sm transition-all">
                   <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 bg-white">
                 {months.map((month, mIdx) => (
                    <div key={month.name} className="space-y-6">
                       <h4 className="text-[12px] font-black text-indigo-600 uppercase tracking-widest border-b-2 border-indigo-100 pb-2">{month.name}</h4>
                       <div className="grid grid-cols-7 gap-1">
                          {Array.from({length: month.days}, (_, dIdx) => {
                             const d = dIdx + 1;
                             const dStr = `2025-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                             const hasActivity = events.some(e => e.date === dStr) || tasks.some(t => t.dueDate === dStr);
                             return (
                               <button 
                                 key={d} 
                                 onClick={() => {
                                   setIsYearViewOpen(false);
                                   handleDateClick(dStr);
                                 }}
                                 className={`w-full aspect-square flex items-center justify-center text-[10px] font-bold rounded-md transition-all ${
                                   hasActivity ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'
                                 }`}
                               >
                                  {d}
                               </button>
                             );
                          })}
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {isDayModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-200 animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden flex flex-col scale-in border border-slate-200">
              <div className="p-8 border-b border-slate-100 bg-white flex items-center justify-between">
                 <div>
                    <h3 className="text-xl font-black text-slate-900 font-lexend">Daily Task Manager</h3>
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                 </div>
                 <button onClick={() => setIsDayModalOpen(false)} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
                   <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto bg-white">
                 <section className="space-y-4">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Calendar Events</h4>
                    {currentProtocols.dayEvents.length > 0 ? currentProtocols.dayEvents.map(e => (
                      <div key={e.id} className="p-5 bg-white border border-slate-100 rounded-3xl flex items-center justify-between shadow-sm">
                         <div className="flex items-center gap-4">
                            <div className="w-2 h-10 bg-indigo-600 rounded-full" />
                            <div>
                               <p className="text-sm font-black text-slate-900">{e.title}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase">{e.type}</p>
                            </div>
                         </div>
                         <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{e.time}</p>
                      </div>
                    )) : (
                      <div className="p-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Events Scheduled</p>
                      </div>
                    )}
                 </section>

                 <section className="space-y-4">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Task Directives</h4>
                    {currentProtocols.dayTasks.length > 0 ? currentProtocols.dayTasks.map(t => (
                      <div key={t.id} className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-3xl flex items-center justify-between group">
                         <div className="flex items-center gap-4">
                            <button 
                              onClick={async () => {
                                await db.toggleTask(t.id);
                                const fetchedTasks = await db.getTasks(user.id);
                                setTasks(fetchedTasks);
                              }}
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${t.completed ? 'bg-indigo-600 border-indigo-600 shadow-md' : 'border-indigo-200 bg-white'}`}
                            >
                               {t.completed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </button>
                            <div>
                               <p className={`text-sm font-black ${t.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{t.title}</p>
                               <p className="text-[9px] text-indigo-400 font-bold uppercase">{t.startTime} - {t.endTime}</p>
                            </div>
                         </div>
                      </div>
                    )) : (
                      <div className="p-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Active Tasks</p>
                      </div>
                    )}
                 </section>
              </div>

              <div className="p-8 border-t border-slate-100 bg-slate-50 space-y-4">
                 <input 
                   type="text" 
                   className="input-rf text-sm h-12" 
                   placeholder="Define new task..." 
                   value={newTaskTitle} 
                   onChange={e => setNewTaskTitle(e.target.value)}
                 />
                 <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                       <span className="text-[8px] font-black text-slate-400 uppercase">Start</span>
                       <input type="time" className="input-rf py-2 text-xs" value={newTaskStartTime} onChange={e => setNewTaskStartTime(e.target.value)} />
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-[8px] font-black text-slate-400 uppercase">End</span>
                       <input type="time" className="input-rf py-2 text-xs" value={newTaskEndTime} onChange={e => setNewTaskEndTime(e.target.value)} />
                    </div>
                 </div>
                 <button onClick={() => handleAddTask()} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95">Add Directive</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;

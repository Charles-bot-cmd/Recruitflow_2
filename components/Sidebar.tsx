
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { db } from '../services/dbService';
import { Logo } from './Logo';

interface SidebarProps {
  user: User | null;
  onLogout: () => void;
  currentPath: string;
  navigate: (path: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, currentPath, navigate }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [candidateApps, setCandidateApps] = useState<any[]>([]);

  useEffect(() => {
    const fetchApps = async () => {
      if (user && user.role === UserRole.CANDIDATE) {
        try {
          const apps = await db.getCandidateApplications(user.id);
          setCandidateApps(apps);
        } catch (e) {
          console.error("Sidebar app fetch failed", e);
        }
      }
    };
    fetchApps();
  }, [user]);

  if (!user) return null;

  const isRecruiter = user.role === UserRole.RECRUITER;
  
  const navItems = isRecruiter ? [
    { label: 'Dashboard', path: 'dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Campaigns', path: 'campaigns', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { label: 'Profile', path: 'profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { label: 'Settings', path: 'settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z' },
  ] : [
    { label: 'Dashboard', path: 'dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Opportunities', path: 'jobs', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { label: 'My Profile', path: 'profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  ];

  const isValidUrl = (url?: string) => {
    if (!url) return false;
    return url.startsWith('data:') || url.startsWith('http');
  };

  return (
    <aside className="w-56 flex flex-col h-full bg-[#0f172a] text-gray-300 relative z-[100] shadow-2xl overflow-hidden font-inter transition-all shrink-0">
      <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600" />
      
      <div className="p-6 pb-2">
        <div className="flex items-center gap-2 mb-8 group cursor-pointer transition-transform hover:scale-[1.02]" onClick={() => navigate('dashboard')}>
          <Logo variant="light" className="scale-75 origin-left" />
        </div>

        <nav className="space-y-0.5">
          <p className="px-4 text-[8px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Operations</p>
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 group relative ${
                currentPath.startsWith(item.path) 
                ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30' 
                : 'hover:bg-slate-800/60 hover:text-white font-medium'
              }`}
            >
              <svg className={`w-4 h-4 transition-all duration-500 group-hover:scale-110 ${currentPath.startsWith(item.path) ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              <span className="text-[12px]">{item.label}</span>
              {currentPath.startsWith(item.path) && (
                 <div className="absolute right-3 w-1 h-1 bg-white rounded-full animate-pulse" />
              )}
            </button>
          ))}

          {!isRecruiter && candidateApps.length > 0 && (
            <div className="pt-8">
               <div className="flex items-center gap-2 px-4 mb-4">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">Live Tracks</p>
                  <div className="h-px flex-1 bg-slate-800" />
               </div>
               <div className="space-y-2 px-1">
                  {candidateApps.slice(0, 3).map(app => (
                    <button 
                      key={app.id} 
                      onClick={() => navigate('dashboard')}
                      className="w-full text-left p-3 rounded-xl bg-slate-800/20 hover:bg-slate-800 transition-all border border-slate-800/40 group relative overflow-hidden"
                    >
                      <p className="text-[10px] font-black text-slate-300 truncate mb-1">Track: {app.id.substring(0,8)}</p>
                      <div className="flex items-center justify-between">
                         <p className={`text-[7.5px] font-black uppercase tracking-[0.1em] ${app.status === 'Hired' ? 'text-emerald-400' : 'text-indigo-400'}`}>{app.status}</p>
                         <span className="text-[8px] font-black text-slate-600">{app.talent_score || 0}%</span>
                      </div>
                    </button>
                  ))}
               </div>
            </div>
          )}
        </nav>
      </div>

      <div className="mt-auto p-4 space-y-4">
        <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/40 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl" />
          <div className="flex items-center gap-3 relative z-10">
             <div className="w-8 h-8 rounded-lg bg-indigo-900/50 flex items-center justify-center text-indigo-400 font-black border border-indigo-500/30 text-[10px]">
               {user.companyName?.[0] || 'R'}
             </div>
             <div className="flex-1 min-w-0">
               <p className="text-[10px] font-black text-white truncate">{user.companyName || 'RecruitFlow'}</p>
               <p className="text-[7px] text-slate-500 font-black uppercase tracking-tighter">Clearance T1</p>
             </div>
          </div>
        </div>

        <div className="relative">
          {showProfileMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#1e293b] border border-slate-700/60 rounded-xl shadow-2xl p-1 z-[110] animate-in fade-in slide-in-from-bottom-2 duration-200">
               <button onClick={() => {onLogout(); setShowProfileMenu(false)}} className="w-full text-left px-3 py-2 text-[9px] font-black text-rose-400 hover:bg-rose-400/10 rounded-lg flex items-center justify-between transition-colors">
                  <span>Sign Out</span>
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
               </button>
            </div>
          )}
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="w-full flex items-center gap-2.5 p-3 rounded-2xl hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700/40 group/profile"
          >
            <div className="w-8 h-8 rounded-xl bg-slate-700 flex items-center justify-center text-slate-300 font-black flex-shrink-0 overflow-hidden shadow-inner text-[10px]">
              {isValidUrl(user.avatarUrl) ? <img src={user.avatarUrl} className="w-full h-full object-cover" alt="User Avatar" /> : user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-[11px] font-black text-white truncate leading-none mb-1">{user.name}</p>
              <p className="text-[7px] text-slate-500 font-black uppercase tracking-widest">Active ID</p>
            </div>
            <svg className={`w-3 h-3 text-slate-600 transition-transform ${showProfileMenu ? 'rotate-180 text-indigo-400' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

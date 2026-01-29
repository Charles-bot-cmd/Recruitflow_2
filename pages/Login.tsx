
import React, { useState } from 'react';
import { Logo } from '../components/Logo';
import { db } from '../services/dbService';
import { UserRole } from '../types';

interface LoginProps {
  onLogin: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CANDIDATE);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    try {
      if (isSignUp) {
        if (email.trim() && name.trim() && password.trim()) {
          await db.signup(email.trim(), name.trim(), role, password.trim());
          onLogin(email.trim());
        } else {
          alert("All fields are required.");
        }
      } else {
        if (email.trim() && password.trim()) {
          const user = await db.login(email.trim(), password.trim());
          if (user) {
            onLogin(email.trim());
          } else {
            alert("Invalid credentials.");
          }
        } else {
          alert("Email and password are required.");
        }
      }
    } catch (error) {
      console.error("Auth flow failed", error);
      alert("Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4 font-inter">
      <div className="max-w-md w-full">
        <div className="text-center mb-10 flex flex-col items-center">
          <Logo variant="light" className="scale-110 mb-8" />
          <p className="text-slate-400 font-medium">The next-generation recruitment operating system.</p>
        </div>

        <div className="bg-white rounded-[32px] p-10 shadow-2xl animate-in fade-in zoom-in duration-500 border border-slate-100">
          <h2 className="text-2xl font-black text-slate-900 font-lexend mb-8 text-center">
            {isSignUp ? 'Construct Identity' : 'RecruitFlow'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignUp && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Legal Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Rivera"
                  className="input-rf"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Professional Email</label>
              <input
                type="email"
                placeholder="name@nexus.com"
                className="input-rf"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="input-rf"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {isSignUp && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Workspace Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.RECRUITER)}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${role === UserRole.RECRUITER ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'}`}
                  >
                    Recruiter
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.CANDIDATE)}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${role === UserRole.CANDIDATE ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'}`}
                  >
                    Candidate
                  </button>
                </div>
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] text-sm uppercase tracking-widest disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isSignUp ? 'Initialize Workspace' : 'Sign In')}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-[11px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
            >
              {isSignUp ? 'Already registered? Sign In' : 'New operator? Construct identity'}
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-50 space-y-4">
            <p className="text-[9px] text-center text-slate-400 uppercase font-black tracking-[0.25em]">One-Click Demo Override</p>
            <div className="flex gap-3">
               <button 
                  type="button"
                  onClick={async () => {
                    const u = await db.login('recruiter@recruitflow.com', 'password');
                    if(u) onLogin('recruiter@recruitflow.com');
                  }}
                  className="flex-1 py-3 px-4 text-[9px] bg-slate-50 hover:bg-indigo-50 text-indigo-700 font-black uppercase tracking-widest rounded-xl transition-all border border-slate-100"
               >
                 Recruiter
               </button>
               <button 
                  type="button"
                  onClick={async () => {
                    const u = await db.login('candidate0@example.com', 'password');
                    if(u) onLogin('candidate0@example.com');
                  }}
                  className="flex-1 py-3 px-4 text-[9px] bg-slate-50 hover:bg-emerald-50 text-emerald-700 font-black uppercase tracking-widest rounded-xl transition-all border border-slate-100"
               >
                 Candidate
               </button>
            </div>
          </div>
        </div>
        <p className="text-center text-slate-500 text-[10px] uppercase font-black tracking-widest mt-8 opacity-40">© 2025 RecruitFlow Engineering OS</p>
      </div>
    </div>
  );
};

export default Login;

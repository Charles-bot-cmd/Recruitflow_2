
import React, { useState, useEffect, useCallback, createContext } from 'react';
import { User, UserRole } from './types';
import { db } from './services/dbService';

// Pages
import Login from './pages/Login';
import RecruiterDashboard from './pages/recruiter/Dashboard';
import RecruiterCampaigns from './pages/recruiter/CampaignList';
import CampaignDetail from './pages/recruiter/CampaignDetail';
import CandidateReview from './pages/recruiter/CandidateReview';
import CampaignBuilder from './pages/recruiter/Builder';
import Settings from './pages/recruiter/Settings';
import RecruiterProfile from './pages/recruiter/Profile';
import CandidatePortal from './pages/candidate/Portal';
import CandidateProfile from './pages/candidate/Profile';
import ApplyJob from './pages/candidate/Apply';
import JobBoard from './pages/candidate/JobBoard';

// Components
import Sidebar from './components/Sidebar';

export const ThemeContext = createContext({ isDarkMode: false });

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isDarkMode] = useState(false);
  
  const getPathFromHash = () => {
    const hash = window.location.hash;
    if (!hash) return 'dashboard';
    return hash.replace(/^#\/?/, '').replace(/^\//, '') || 'dashboard';
  };

  const [currentPath, setCurrentPath] = useState<string>(getPathFromHash);

  const navigate = useCallback((path: string) => {
    const cleanPath = path.replace(/^#\/?/, '').replace(/^\//, '');
    setCurrentPath(cleanPath);
    window.location.hash = cleanPath;
  }, []);

  const refreshUser = useCallback(async () => {
    if (user) {
      const updated = await db.getUser(user.id);
      if (updated) {
        setUser({ ...updated });
      }
    }
  }, [user]);

  useEffect(() => {
    const handleRouteUpdate = () => {
      setCurrentPath(getPathFromHash());
    };
    
    window.addEventListener('popstate', handleRouteUpdate);
    window.addEventListener('hashchange', handleRouteUpdate);
    
    return () => {
      window.removeEventListener('popstate', handleRouteUpdate);
      window.removeEventListener('hashchange', handleRouteUpdate);
    };
  }, []);

  const handleLogin = async (email: string) => {
    try {
      const u = await db.login(email);
      if (u) {
        setUser(u);
        // Only redirect to dashboard if not currently on an apply route
        if (!currentPath.startsWith('apply/')) {
          navigate('dashboard');
        }
      } else {
        alert(`Identity not found.\n\nQuick Access:\nRecruiter: recruiter@recruitflow.com\nCandidate: candidate0@example.com`);
      }
    } catch (e) {
      console.error("Login failed", e);
      alert("System authorization failed. Check database state.");
    }
  };

  const logout = useCallback(() => {
    setUser(null);
    setCurrentPath('dashboard');
    window.location.hash = 'dashboard';
  }, []);

  const segments = currentPath.split('/');
  const route = segments[0];
  const id = segments[1];
  const subRoute = segments[2];
  const subId = segments[3];

  const isExternalPortal = route === 'apply';

  // If no user and not on an external apply route, show login
  if (!user && !isExternalPortal) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    if (isExternalPortal && id) {
      return <ApplyJob campaignId={id} user={user} navigate={navigate} />;
    }

    if (!user) return <Login onLogin={handleLogin} />;

    if (user.role === UserRole.RECRUITER) {
      switch (route) {
        case 'dashboard': return <RecruiterDashboard user={user} navigate={navigate} />;
        case 'profile': return <RecruiterProfile user={user} onUpdate={refreshUser} />;
        case 'campaigns':
          if (id === 'new') return <CampaignBuilder user={user} navigate={navigate} />;
          if (id && subRoute === 'candidates' && subId) {
            return <CandidateReview campaignId={id} applicationId={subId} navigate={navigate} />;
          }
          if (id) {
             return <CampaignDetail campaignId={id} user={user} navigate={navigate} />;
          }
          return <RecruiterCampaigns user={user} navigate={navigate} />;
        case 'settings': return <Settings user={user} onUpdate={refreshUser} />;
        default: return <RecruiterDashboard user={user} navigate={navigate} />;
      }
    }

    if (user.role === UserRole.CANDIDATE) {
      switch (route) {
        case 'dashboard': return <CandidatePortal user={user} navigate={navigate} />;
        case 'profile': return <CandidateProfile user={user} onUpdate={refreshUser} />;
        case 'jobs': return <JobBoard user={user} navigate={navigate} />;
        default: return <CandidatePortal user={user} navigate={navigate} />;
      }
    }

    return <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest">Navigation Point Lost</div>;
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode }}>
      <div className={`flex h-screen overflow-hidden ${user?.role === UserRole.RECRUITER ? 'font-inter' : 'font-lexend'} bg-slate-50`}>
        {user && !isExternalPortal && (
          <Sidebar 
            user={user} 
            onLogout={logout} 
            currentPath={currentPath} 
            navigate={navigate} 
          />
        )}
        <main className={`flex-1 overflow-y-auto relative z-10 scroll-smooth ${isExternalPortal ? 'w-full flex flex-col items-center bg-white' : 'p-8'}`}>
          <div className={isExternalPortal ? 'w-full' : ''}>
            {renderContent()}
          </div>
        </main>
      </div>
    </ThemeContext.Provider>
  );
};

export default App;

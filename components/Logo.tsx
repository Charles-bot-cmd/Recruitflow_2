
import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export const Logo: React.FC<LogoProps> = ({ className = "", variant = 'dark' }) => {
  const isLight = variant === 'light'; // Light text for dark backgrounds
  
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Icon Mark */}
      <div className="relative h-10 w-10 flex-shrink-0">
         <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
            <path d="M30 80V30C30 18 40 10 55 10C70 10 80 20 80 35C80 50 70 55 55 55H30" stroke="#4F46E5" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M55 55L80 85" stroke="#4F46E5" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="88" cy="85" r="7" fill="#4F46E5" />
         </svg>
      </div>

      {/* Divider */}
      <div className={`h-8 w-[1.5px] rounded-full ${isLight ? 'bg-white/20' : 'bg-slate-200'}`}></div>

      {/* Wordmark */}
      <div className="flex flex-col justify-center">
        <span className={`text-[18px] font-black uppercase tracking-wider leading-none font-lexend ${isLight ? 'text-white' : 'text-slate-900'}`}>
          Recruit
        </span>
        <div className="flex items-center -mt-0.5">
           <span className="text-[16px] font-medium text-indigo-500 leading-none italic font-serif">
             Flow
           </span>
           <span className={`text-[9px] font-bold uppercase tracking-widest ml-1.5 align-top ${isLight ? 'text-indigo-200/50' : 'text-slate-400'}`}>OS</span>
        </div>
      </div>
    </div>
  );
};

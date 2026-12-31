import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import PatientHome from './PatientHome';
import PatientChatModal from './PatientChatModal';

const PATIENT_NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'records', label: 'Records', icon: 'folder_shared' },
  { id: 'vitals', label: 'Vitals', icon: 'monitor_heart' },
  { id: 'assistant', label: 'Assistant', icon: 'smart_toy' }
];

export default function PatientLayout({ onLogout }) {
  const { activePatientTab, setActivePatientTab, loggedInUser, setIsPatientChatOpen } = useApp();

  useEffect(() => {
    document.title = 'Patient Portal | MediNexa AI';
  }, []);

  const navigate = (tab) => {
    if (tab === 'assistant') {
      setIsPatientChatOpen(true);
      return;
    }
    setActivePatientTab(tab);
  };

  const initials = (loggedInUser?.name || 'P').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf8f3] via-[#faf6f0] to-[#f4efe6] text-on-surface">
      {/* Patient top bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-orange-100 h-16 px-4 md:px-8 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#ea580c] to-[#f97316] text-white flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-[20px] icon-filled">volunteer_activism</span>
          </div>
          <div>
            <div className="flex items-center gap-1 leading-none">
              <span className="font-display-lg text-lg font-extrabold text-[#005963] tracking-tight">MediNexa</span>
              <span className="font-display-lg text-lg font-bold text-[#ea580c] tracking-tight">AI</span>
            </div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-orange-600/80">
              Patient Care Portal
            </span>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {PATIENT_NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                activePatientTab === item.id
                  ? 'bg-[#005963] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50 hover:text-[#005963]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#ea580c] to-[#f97316] text-white text-[10px] font-bold flex items-center justify-center uppercase">
              {initials}
            </div>
            <span className="text-xs font-semibold text-slate-700 max-w-[120px] truncate">
              {loggedInUser?.name || 'Patient'}
            </span>
          </div>

          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="pb-24 md:pb-0">
        <PatientHome />
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-orange-100 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-4">
          {PATIENT_NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`py-2.5 flex flex-col items-center gap-0.5 transition-colors ${
                activePatientTab === item.id ? 'text-[#ea580c]' : 'text-slate-500'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                {item.icon}
              </span>
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <PatientChatModal />
    </div>
  );
}

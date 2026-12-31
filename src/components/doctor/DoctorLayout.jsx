import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import NotificationDrawer from '../common/NotificationDrawer';
import DoctorDashboard from './DoctorDashboard';
import PatientDetailAI from './PatientDetailAI';
import Prescriptions from './Prescriptions';
import Schedules from '../common/Schedules';
import ClinicalReports from '../common/ClinicalReports';

const DOCTOR_NAV = [
  { id: 'roster', label: 'Overview & Roster', icon: 'space_dashboard' },
  { id: 'patientDetail', label: 'Patient Detail & AI', icon: 'personal_injury' },
  { id: 'prescriptions', label: 'E-Prescriptions', icon: 'medication' },
  { id: 'schedules', label: 'Schedules & Slots', icon: 'event_available' },
  { id: 'reports', label: 'AI Clinical Reports', icon: 'monitoring' }
];

function DoctorSidebarContent({ activeTab, onNavigate }) {
  const { loggedInUser } = useApp();

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#013a41] via-[#005963] to-[#013a41] text-teal-50">
      <div className="px-5 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-amber-400 to-[#e65c00] text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px] icon-filled">stethoscope</span>
          </div>
          <div>
            <div className="text-sm font-extrabold text-white tracking-tight">MediNexa Clinic</div>
            <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Physician Workspace</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {DOCTOR_NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors text-left ${
              activeTab === item.id
                ? 'bg-white/15 text-white shadow-sm'
                : 'text-teal-100/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-400/20 text-amber-300 font-bold text-xs flex items-center justify-center uppercase border border-amber-400/40">
            {loggedInUser?.name?.replace('Dr. ', '').charAt(0) || 'D'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{loggedInUser?.name || 'Attending Physician'}</p>
            <p className="text-[10px] text-teal-200/80 truncate">{loggedInUser?.department || 'Pulmonology'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorLayout({ onLogout }) {
  const { activeDoctorTab, setActiveDoctorTab, loggedInUser, dataError, dataLoading, loadStaffData, patients } = useApp();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const navigate = (tab) => {
    setActiveDoctorTab(tab);
    setIsDrawerOpen(false);
  };

  useEffect(() => {
    document.title = 'Doctor Workspace | MediNexa AI';
  }, []);

  const criticalCount = patients.filter((p) => p.status === 'Critical').length;

  return (
    <div className="min-h-screen bg-[#eef4f4] text-on-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[260px] z-40">
        <DoctorSidebarContent activeTab={activeDoctorTab} onNavigate={navigate} />
      </aside>

      {/* Mobile drawer */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-[#013a41]/70" onClick={() => setIsDrawerOpen(false)} />
          <aside className="relative w-[270px] h-full animate-in fade-in slide-in-from-left duration-200">
            <DoctorSidebarContent activeTab={activeDoctorTab} onNavigate={navigate} />
          </aside>
        </div>
      )}

      <div className="lg:ml-[260px] flex flex-col min-h-screen">
        {/* Doctor top bar */}
        <header className="sticky top-0 z-30 bg-[#005963] text-white h-14 px-4 md:px-6 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md hover:bg-white/10"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <span className="material-symbols-outlined text-amber-300 text-[20px] icon-filled">stethoscope</span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Physician Workspace</p>
              <p className="text-[10px] text-teal-200/90 truncate">
                {loggedInUser?.name || 'Doctor'} • {loggedInUser?.department || 'Pulmonology'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {criticalCount > 0 && (
              <button
                onClick={() => navigate('roster')}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error/25 border border-error/40 text-[10px] font-bold text-red-100 uppercase tracking-wider hover:bg-error/35 transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-300 animate-pulse" />
                {criticalCount} Critical
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 rounded-full hover:bg-white/10"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
              </button>
              <NotificationDrawer isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
            </div>

            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <div className="max-w-[1440px] mx-auto">
            {dataError && (
              <div className="mb-4 p-3 rounded-lg border border-error/30 bg-error/10 text-error text-xs flex items-center justify-between gap-3">
                <span>{dataError}</span>
                <button onClick={loadStaffData} className="px-3 py-1 rounded bg-error text-white font-semibold">
                  Retry
                </button>
              </div>
            )}
            {dataLoading && (
              <div className="mb-4 text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                Loading clinical data…
              </div>
            )}

            {activeDoctorTab === 'roster' && <DoctorDashboard />}
            {activeDoctorTab === 'patientDetail' && <PatientDetailAI />}
            {activeDoctorTab === 'prescriptions' && <Prescriptions />}
            {activeDoctorTab === 'schedules' && <Schedules />}
            {activeDoctorTab === 'reports' && <ClinicalReports />}
          </div>
        </main>
      </div>
    </div>
  );
}

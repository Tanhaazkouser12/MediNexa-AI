import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import NotificationDrawer from '../common/NotificationDrawer';
import MainDashboard from './MainDashboard';
import PatientRecords from './PatientRecords';
import DoctorManagement from './DoctorManagement';
import BedManagement from './BedManagement';
import BillingManagement from './BillingManagement';
import Prescriptions from '../doctor/Prescriptions';
import Schedules from '../common/Schedules';
import ClinicalReports from '../common/ClinicalReports';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Hospital Overview', icon: 'dashboard' },
  { id: 'records', label: 'Patient Management', icon: 'personal_injury' },
  { id: 'doctors', label: 'Doctor Management', icon: 'medical_services' },
  { id: 'beds', label: 'Bed Management', icon: 'bed' },
  { id: 'billing', label: 'Billing & Invoices', icon: 'receipt_long' },
  { id: 'schedules', label: 'Appointments', icon: 'event' },
  { id: 'reports', label: 'Reports', icon: 'analytics' },
  { id: 'prescriptions', label: 'Medications', icon: 'medication' }
];

function AdminSidebarContent({ activeTab, onNavigate }) {
  const { loggedInUser } = useApp();

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300">
      <div className="px-5 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-amber-400 text-slate-900 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px] icon-filled">account_balance</span>
          </div>
          <div>
            <div className="text-sm font-extrabold text-white tracking-tight">MediNexa Admin</div>
            <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">Administration Console</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {ADMIN_NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold transition-colors text-left ${
              activeTab === item.id
                ? 'bg-amber-400/15 text-amber-300 border-l-2 border-amber-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center uppercase">
            {loggedInUser?.name?.charAt(0) || 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{loggedInUser?.name || 'Administrator'}</p>
            <p className="text-[10px] text-slate-400 truncate">{loggedInUser?.title || 'Hospital Administrator'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ onLogout }) {
  const { activeAdminTab, setActiveAdminTab, loggedInUser, dataError, dataLoading, loadStaffData } = useApp();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const navigate = (tab) => {
    setActiveAdminTab(tab);
    setIsDrawerOpen(false);
  };

  useEffect(() => {
    document.title = 'Admin Console | MediNexa AI';
  }, []);

  const unreadCount = 0;

  return (
    <div className="min-h-screen bg-slate-100 text-on-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[260px] z-40">
        <AdminSidebarContent activeTab={activeAdminTab} onNavigate={navigate} />
      </aside>

      {/* Mobile drawer */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setIsDrawerOpen(false)} />
          <aside className="relative w-[270px] h-full animate-in fade-in slide-in-from-left duration-200">
            <AdminSidebarContent activeTab={activeAdminTab} onNavigate={navigate} />
          </aside>
        </div>
      )}

      <div className="lg:ml-[260px] flex flex-col min-h-screen">
        {/* Admin top bar */}
        <header className="sticky top-0 z-30 bg-slate-900 text-white h-14 px-4 md:px-6 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md hover:bg-white/10"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <span className="material-symbols-outlined text-amber-400 text-[20px] icon-filled">shield_lock</span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Administration Console</p>
              <p className="text-[10px] text-slate-400 truncate">
                Central Hospital Campus • {loggedInUser?.department || 'Operations'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Admin Session
            </div>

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
              className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5"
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
                Loading hospital data…
              </div>
            )}

            {activeAdminTab === 'dashboard' && <MainDashboard />}
            {activeAdminTab === 'records' && <PatientRecords />}
            {activeAdminTab === 'doctors' && <DoctorManagement />}
            {activeAdminTab === 'beds' && <BedManagement />}
            {activeAdminTab === 'billing' && <BillingManagement />}
            {activeAdminTab === 'schedules' && <Schedules />}
            {activeAdminTab === 'reports' && <ClinicalReports />}
            {activeAdminTab === 'prescriptions' && <Prescriptions />}
          </div>
        </main>
      </div>
    </div>
  );
}

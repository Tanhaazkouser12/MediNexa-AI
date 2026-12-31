import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import LoginPage from './components/common/LoginPage';

// Common Views
import Schedules from './components/common/Schedules';
import ClinicalReports from './components/common/ClinicalReports';

// Admin Views
import MainDashboard from './components/admin/MainDashboard';
import PatientRecords from './components/admin/PatientRecords';

// Doctor Views
import DoctorDashboard from './components/doctor/DoctorDashboard';
import PatientDetailAI from './components/doctor/PatientDetailAI';
import Prescriptions from './components/doctor/Prescriptions';

// Patient View
import PatientHome from './components/patient/PatientHome';

const ROLE_PATHS = {
  admin: '/admin',
  doctor: '/doctor',
  patient: '/patient'
};

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-background text-on-surface gap-4">
      <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#005963] to-[#003b42] text-white flex items-center justify-center shadow-md animate-pulse">
        <span className="material-symbols-outlined text-[28px] text-amber-300 icon-filled">
          health_and_safety
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className="font-display-lg text-xl font-black text-[#005963]">MediNexa</span>
        <span className="font-display-lg text-xl font-bold text-[#e65c00]">AI</span>
      </div>
      <p className="text-xs text-slate-500 font-medium">Verifying secure session...</p>
    </div>
  );
}

function AdminDashboardShell({ userSession, onLogout }) {
  const { activeAdminTab, dataError, dataLoading, loadStaffData } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header userSession={userSession} onLogout={onLogout} />
      <div className="flex h-[calc(100vh-64px)] overflow-hidden">
        <Sidebar />
        <main className="flex-1 md:ml-[260px] h-full overflow-y-auto p-4 md:p-8 bg-background">
          <div className="max-w-[1440px] mx-auto">
            {dataError && (
              <div className="mb-4 p-3 rounded-xl border border-error/30 bg-error/10 text-error text-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{dataError}</span>
                </div>
                <button
                  onClick={loadStaffData}
                  className="px-3 py-1 rounded-md bg-error text-white font-semibold hover:opacity-90"
                >
                  Retry
                </button>
              </div>
            )}
            {dataLoading && (
              <div className="mb-4 text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                Syncing data with Supabase...
              </div>
            )}
            {activeAdminTab === 'dashboard' && <MainDashboard />}
            {activeAdminTab === 'records' && <PatientRecords />}
            {activeAdminTab === 'prescriptions' && <Prescriptions />}
            {activeAdminTab === 'schedules' && <Schedules />}
            {activeAdminTab === 'reports' && <ClinicalReports />}
          </div>
        </main>
      </div>
    </div>
  );
}

function DoctorDashboardShell({ userSession, onLogout }) {
  const { activeDoctorTab, dataError, dataLoading, loadStaffData } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header userSession={userSession} onLogout={onLogout} />
      <div className="flex h-[calc(100vh-64px)] overflow-hidden">
        <Sidebar />
        <main className="flex-1 md:ml-[260px] h-full overflow-y-auto p-4 md:p-8 bg-background">
          <div className="max-w-[1440px] mx-auto">
            {dataError && (
              <div className="mb-4 p-3 rounded-xl border border-error/30 bg-error/10 text-error text-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{dataError}</span>
                </div>
                <button
                  onClick={loadStaffData}
                  className="px-3 py-1 rounded-md bg-error text-white font-semibold hover:opacity-90"
                >
                  Retry
                </button>
              </div>
            )}
            {dataLoading && (
              <div className="mb-4 text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                Syncing data with Supabase...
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

function PatientDashboardShell({ userSession, onLogout }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header userSession={userSession} onLogout={onLogout} />
      <PatientHome />
    </div>
  );
}

function RoleRouter() {
  const { session, currentRole, loggedInUser, authLoading, signOut } = useApp();

  // Enforce URL path guard so users cannot stay on /login or another role's path
  useEffect(() => {
    if (authLoading) return;

    const targetPath = session && currentRole ? ROLE_PATHS[currentRole] : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }

    const handlePopState = () => {
      const allowedPath = session && currentRole ? ROLE_PATHS[currentRole] : '/login';
      if (window.location.pathname !== allowedPath) {
        window.history.replaceState(null, '', allowedPath);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [session, currentRole, authLoading]);

  const handleLogout = async () => {
    try {
      await signOut();
      window.history.replaceState(null, '', '/login');
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (!session || !currentRole) {
    return <LoginPage />;
  }

  if (currentRole === 'admin') {
    return <AdminDashboardShell userSession={loggedInUser} onLogout={handleLogout} />;
  }

  if (currentRole === 'doctor') {
    return <DoctorDashboardShell userSession={loggedInUser} onLogout={handleLogout} />;
  }

  if (currentRole === 'patient') {
    return <PatientDashboardShell userSession={loggedInUser} onLogout={handleLogout} />;
  }

  return <LoginPage />;
}

export default function App() {
  return (
    <AppProvider>
      <RoleRouter />
    </AppProvider>
  );
}

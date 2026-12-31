import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './components/common/LoginPage';

// Role-specific layouts (each has its own sidebar/navigation and visual design)
import AdminLayout from './components/admin/AdminLayout';
import DoctorLayout from './components/doctor/DoctorLayout';
import PatientLayout from './components/patient/PatientLayout';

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

function RoleRouter() {
  const { session, currentRole, authLoading, signOut } = useApp();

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
    return <AdminLayout onLogout={handleLogout} />;
  }

  if (currentRole === 'doctor') {
    return <DoctorLayout onLogout={handleLogout} />;
  }

  if (currentRole === 'patient') {
    return <PatientLayout onLogout={handleLogout} />;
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

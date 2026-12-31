import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function LoginPage() {
  const { signIn, signUpPatient, authError, setAuthError } = useApp();

  const [mode, setMode] = useState('login'); // 'login' | 'user_register'
  const [selectedPortal, setSelectedPortal] = useState('admin'); // Visual guide only; actual role comes from DB profile

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Patient User Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const displayedError = errorMessage || authError;

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setInfoMessage('');
    setAuthError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setAuthError('');

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn(loginEmail, loginPassword);
      // App.jsx automatically redirects based on profile.role from Supabase
    } catch (err) {
      setErrorMessage(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePatientRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setAuthError('');

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setErrorMessage('Please fill in all registration fields.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUpPatient({
        fullName: regName,
        email: regEmail,
        password: regPassword
      });

      if (result.requiresConfirmation) {
        setInfoMessage(
          `Account created for ${regName.trim()}! Please check ${regEmail.trim()} to confirm your email before signing in.`
        );
        setMode('login');
        setSelectedPortal('patient');
        setLoginEmail(regEmail.trim());
        setLoginPassword('');
        setRegName('');
        setRegEmail('');
        setRegPassword('');
      }
      // If session is returned immediately, App.jsx redirects to /patient automatically
    } catch (err) {
      setErrorMessage(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="h-screen w-screen flex flex-col items-center justify-center p-4 bg-background text-on-background bg-cover bg-center bg-no-repeat relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(248, 249, 255, 0.75), rgba(248, 249, 255, 0.75)), url('https://lh3.googleusercontent.com/aida-public/AB6AXuDfLloCzTMRXa1Gn0HvFnJLhE4tpeMa8ZJoglSpBH73wBzKm28eioT1XMCD0Z0VyAqLacAClOThKsQNPrhQ3h4qRsY1FszDUMHrE-EeQbLe3RLGTPmsxyuTETK0yhvGt0_GiRhM3LUUOj3-a_0U1eBu32YNhALLxRnhl-iFE8PuHLY6XkWlalJxq9gTmFqTIOY7aol7xxNQFn6RR0LS5wY1aa-gLqnYwDH_qiGc4CpZEc1_Lflpbc4')`
      }}
    >
      <main className="w-full max-w-md animate-in fade-in zoom-in-95 duration-300 z-10">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8">
            {/* Header / MediNexa AI Brand */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#005963] to-[#003b42] text-white shadow-md">
                <span className="material-symbols-outlined text-[26px] text-amber-300 icon-filled">
                  health_and_safety
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display-lg text-2xl font-black text-[#005963]">MediNexa</span>
                  <span className="font-display-lg text-2xl font-bold text-[#e65c00]">AI</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-500">Healthcare AI Platform</p>
              </div>
            </div>

            {/* Top Navigation Mode Tabs */}
            <div className="flex border-b border-slate-200 mb-6 text-xs font-bold">
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className={`flex-1 pb-2.5 transition-all ${
                  mode === 'login'
                    ? 'text-[#005963] border-b-2 border-[#005963]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('user_register')}
                className={`flex-1 pb-2.5 transition-all ${
                  mode === 'user_register'
                    ? 'text-[#ea580c] border-b-2 border-[#ea580c]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Patient Registration
              </button>
            </div>

            {/* Info / Registration Banner */}
            {infoMessage && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">check_circle</span>
                <span>{infoMessage}</span>
              </div>
            )}

            {/* Error Banner */}
            {displayedError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">warning</span>
                <span>{displayedError}</span>
              </div>
            )}

            {/* SIGN IN FORM */}
            {mode === 'login' ? (
              <>
                {/* Portal Tabs (informational; role is verified against Supabase profiles) */}
                <div className="mb-4">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Portal Access
                  </div>
                  <div className="p-1 bg-slate-100 rounded-xl flex border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setSelectedPortal('admin')}
                      className={`flex-1 py-1.5 px-3 text-center rounded-lg font-bold text-xs transition-all ${
                        selectedPortal === 'admin'
                          ? 'bg-[#005963] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPortal('doctor')}
                      className={`flex-1 py-1.5 px-3 text-center rounded-lg font-bold text-xs transition-all ${
                        selectedPortal === 'doctor'
                          ? 'bg-[#005963] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Doctor
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPortal('patient')}
                      className={`flex-1 py-1.5 px-3 text-center rounded-lg font-bold text-xs transition-all ${
                        selectedPortal === 'patient'
                          ? 'bg-[#ea580c] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Patient
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1.5">
                    You will be redirected to the dashboard assigned to your account role.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4 text-xs font-body-sm">
                  {/* Email Field */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-on-surface" htmlFor="login_email">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                        <span className="material-symbols-outlined text-[18px]">mail</span>
                      </div>
                      <input
                        id="login_email"
                        type="email"
                        autoComplete="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="Enter your email address..."
                        className="block w-full pl-9 pr-3 py-2 border border-[#E2E5EA] rounded-md bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-xs"
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-on-surface" htmlFor="login_pass">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                        <span className="material-symbols-outlined text-[18px]">lock</span>
                      </div>
                      <input
                        id="login_pass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter password..."
                        className="block w-full pl-9 pr-10 py-2 border border-[#E2E5EA] rounded-md bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-on-surface transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1 flex flex-col items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-xl bg-[#005963] hover:bg-[#00474f] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs transition-colors focus:outline-none shadow-xs"
                    >
                      {isSubmitting ? 'Signing in...' : 'Sign In to MediNexa AI'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* PATIENT SIGN UP FORM */
              <form onSubmit={handlePatientRegisterSubmit} className="flex flex-col gap-3.5 text-xs font-body-sm">
                <div className="p-3 bg-orange-50 rounded-xl border border-orange-200 text-[#ea580c] text-[11px] font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">account_circle</span>
                  <span>MediNexa AI Patient Sign Up — Register for Instant Doctor Care</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1" htmlFor="reg_name">
                    Your Full Name
                  </label>
                  <input
                    id="reg_name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-800 focus:outline-none focus:border-[#005963]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1" htmlFor="reg_email">
                    Email Address
                  </label>
                  <input
                    id="reg_email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="e.g. sarah@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-800 focus:outline-none focus:border-[#005963]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1" htmlFor="reg_password">
                    Create Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg_password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      placeholder="Minimum 6 characters..."
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 pr-10 py-2 text-slate-800 focus:outline-none focus:border-[#005963]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-on-surface transition-colors"
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showRegPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#ea580c] hover:bg-[#d94e07] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs transition-colors mt-2 shadow-xs"
                >
                  {isSubmitting ? 'Creating Account...' : 'Create MediNexa AI Patient Account'}
                </button>
              </form>
            )}
          </div>

          {/* Secure Footer */}
          <div className="bg-slate-50 px-8 py-3 border-t border-slate-200 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-slate-500 icon-filled">
              shield_lock
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              MediNexa AI • Secured by Supabase Auth
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

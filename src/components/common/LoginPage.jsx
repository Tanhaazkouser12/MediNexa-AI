
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

const PORTALS = {
  admin: {
    title: 'Administrator Portal',
    subtitle: 'Manage hospital operations and services',
    icon: 'admin_panel_settings',
    color: '#075985',
    light: '#e0f2fe',
    button: '#075985',
    description: 'Authorized hospital administrators only'
  },
  doctor: {
    title: 'Doctor Portal',
    subtitle: 'Your clinical workspace',
    icon: 'medical_services',
    color: '#0f766e',
    light: '#ccfbf1',
    button: '#0f766e',
    description: 'Secure access for medical professionals'
  },
  patient: {
    title: 'Patient Portal',
    subtitle: 'Your health, all in one place',
    icon: 'personal_injury',
    color: '#c2410c',
    light: '#ffedd5',
    button: '#ea580c',
    description: 'Access your personal healthcare services'
  }
};

export default function LoginPage() {
  const { signIn, signUpPatient, signOut, authError, setAuthError } = useApp();

  const [portal, setPortal] = useState(null);
  const [mode, setMode] = useState('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const currentPortal = portal ? PORTALS[portal] : null;

  const clearMessages = () => {
    setErrorMessage('');
    setInfoMessage('');
    setAuthError('');
  };

  const openPortal = (role) => {
    setPortal(role);
    setMode('login');
    setEmail('');
    setPassword('');
    clearMessages();
  };

  const goBack = () => {
    setPortal(null);
    setMode('login');
    setEmail('');
    setPassword('');
    setFullName('');
    clearMessages();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!email.trim() || !password) {
      setErrorMessage('Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const profile = await signIn(email, password);

      if (!profile || profile.role !== portal) {
        await signOut();
        throw new Error(
          `This account does not have ${portal} portal access. Please select the correct portal for your account.`
        );
      }

      // App.jsx automatically opens the dashboard for the authenticated role.
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage('Please complete all registration fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must contain at least 6 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signUpPatient({
        fullName,
        email,
        password
      });

      if (result.requiresConfirmation) {
        setInfoMessage(
          `Account created! Please confirm your email address: ${email.trim()}`
        );
        setMode('login');
        setPassword('');
        setFullName('');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const Brand = () => (
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#005963] to-[#003b42] flex items-center justify-center text-white shadow-lg">
        <span className="material-symbols-outlined text-3xl">
          health_and_safety
        </span>
      </div>
      <div>
        <div className="text-2xl font-black tracking-tight">
          <span className="text-[#005963]">MediNexa</span>
          <span className="text-[#e65c00]"> AI</span>
        </div>
        <p className="text-xs text-slate-500 font-semibold">
          Healthcare Management Platform
        </p>
      </div>
    </div>
  );

  const InputField = ({ label, type = 'text', value, onChange, placeholder, name, autoComplete }) => (
    <div className="space-y-1.5">
      <label htmlFor={name} className="text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-[#005963] focus:ring-2 focus:ring-[#005963]/10 transition"
      />
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#f4f8fa] text-slate-800 flex flex-col">
      <header className="w-full px-6 md:px-12 py-5 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Brand />
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="material-symbols-outlined text-green-600">
              verified_user
            </span>
            Secure Healthcare Access
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        {!portal ? (
          <div className="w-full max-w-5xl">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#e0f2f1] text-[#005963] text-xs font-bold mb-5">
                <span className="material-symbols-outlined text-sm">
                  shield_with_heart
                </span>
                YOUR DIGITAL HEALTHCARE PARTNER
              </div>

              <h1 className="text-3xl md:text-5xl font-black text-slate-800 mb-4">
                Welcome to MediNexa AI
              </h1>

              <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto">
                Choose your secure portal to continue to your personalized
                healthcare workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {Object.entries(PORTALS).map(([role, item]) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => openPortal(role)}
                  className="group text-left bg-white border border-slate-200 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                    style={{ backgroundColor: item.light, color: item.color }}
                  >
                    <span className="material-symbols-outlined text-4xl">
                      {item.icon}
                    </span>
                  </div>

                  <h2 className="text-xl font-extrabold text-slate-800 mb-2">
                    {role === 'admin' ? 'Admin Portal' : role === 'doctor' ? 'Doctor Portal' : 'Patient Portal'}
                  </h2>

                  <p className="text-sm text-slate-500 leading-relaxed mb-6">
                    {item.subtitle}
                  </p>

                  <div
                    className="flex items-center justify-between font-bold text-sm"
                    style={{ color: item.color }}
                  >
                    <span>Continue to portal</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <p className="text-center text-xs text-slate-400 mt-9">
              Select the portal assigned to your registered account.
            </p>
          </div>
        ) : (
          <div className="w-full max-w-md">
            <button
              type="button"
              onClick={goBack}
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#005963] mb-5"
            >
              <span className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              Back to portal selection
            </button>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              <div
                className="px-8 py-8 text-white"
                style={{
                  background: `linear-gradient(135deg, ${currentPortal.color}, #163b46)`
                }}
              >
                <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-4xl">
                    {currentPortal.icon}
                  </span>
                </div>

                <p className="text-xs font-bold tracking-widest uppercase text-white/70 mb-2">
                  MediNexa AI Secure Access
                </p>

                <h1 className="text-2xl font-black mb-2">
                  {currentPortal.title}
                </h1>

                <p className="text-sm text-white/80">
                  {currentPortal.subtitle}
                </p>
              </div>

              <div className="p-7 sm:p-8">
                {portal === 'patient' && (
                  <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        clearMessages();
                      }}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold ${
                        mode === 'login'
                          ? 'bg-white text-[#005963] shadow-sm'
                          : 'text-slate-500'
                      }`}
                    >
                      Sign In
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        clearMessages();
                      }}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold ${
                        mode === 'register'
                          ? 'bg-white text-[#c2410c] shadow-sm'
                          : 'text-slate-500'
                      }`}
                    >
                      Register
                    </button>
                  </div>
                )}

                {infoMessage && (
                  <div className="mb-5 p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm">
                    {infoMessage}
                  </div>
                )}

                {(errorMessage || authError) && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {errorMessage || authError}
                  </div>
                )}

                {mode === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-5">
                    <InputField
                      label="Email Address"
                      name="portal-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="Enter your registered email"
                    />

                    <div className="space-y-1.5">
                      <label htmlFor="portal-password" className="text-sm font-semibold text-slate-700">
                        Password
                      </label>

                      <div className="relative">
                        <input
                          id="portal-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="current-password"
                          placeholder="Enter your password"
                          required
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 outline-none focus:border-[#005963] focus:ring-2 focus:ring-[#005963]/10"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          <span className="material-symbols-outlined">
                            {showPassword ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-xl text-white font-bold text-sm shadow-md disabled:opacity-60 transition hover:brightness-95"
                      style={{ backgroundColor: currentPortal.button }}
                    >
                      {isSubmitting ? 'Signing in...' : 'Sign In to Your Portal'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegistration} className="space-y-5">
                    <InputField
                      label="Full Name"
                      name="register-name"
                      value={fullName}
                      onChange={setFullName}
                      placeholder="Enter your full name"
                      autoComplete="name"
                    />

                    <InputField
                      label="Email Address"
                      name="register-email"
                      type="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="Enter your email address"
                      autoComplete="email"
                    />

                    <div className="space-y-1.5">
                      <label htmlFor="register-password" className="text-sm font-semibold text-slate-700">
                        Create Password
                      </label>

                      <input
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                        autoComplete="new-password"
                        placeholder="Minimum 6 characters"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-[#005963]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-xl bg-[#ea580c] text-white font-bold text-sm disabled:opacity-60"
                    >
                      {isSubmitting ? 'Creating account...' : 'Create Patient Account'}
                    </button>
                  </form>
                )}

                <div className="mt-7 pt-5 border-t border-slate-100 text-center">
                  <p className="text-xs text-slate-500">
                    {currentPortal.description}
                  </p>
                  <div className="flex justify-center items-center gap-1.5 mt-3 text-xs text-slate-400">
                    <span className="material-symbols-outlined text-sm">
                      lock
                    </span>
                    Protected by secure authentication
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-5 px-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} MediNexa AI. Healthcare technology platform.
      </footer>
    </div>
  );
}

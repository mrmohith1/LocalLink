/**
 * src/pages/LoginPage.tsx
 * Secure Customer, Service Provider Admin, and Super Admin Login form panel.
 * Includes elegant one-click credentials auto-loaders!
 */

import React, { useState } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { KeyRound, Mail, Sparkles, Building2, UserCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, showToast, navigate, viewParams } = useApp();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Parse eventual custom redirect requested during routing
  const redirectBack = viewParams?.redirectBack;
  const redirectParams = viewParams?.redirectParams;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fulfill all credentials properties.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        login(data.user); // Triggers AppState & localStorage updates + dynamic redirect

        // Overwrite standard redirect if specified
        if (redirectBack) {
          navigate(redirectBack, redirectParams);
        }
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Login failure. Please test user credentials.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error during login routine.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper helper to load demo credentials
  const loadDemo = (demoMail: string, pass: string) => {
    setEmail(demoMail);
    setPassword(pass);
    showToast(`Loaded ${demoMail} configuration! Submit credentials to login.`, 'info');
  };

  return (
    <div id="login-page" className="max-w-md mx-auto space-y-6 py-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Container Card */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-xl space-y-6">
        
        {/* Title panel */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 mb-1">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-905 dark:text-white">
            Log In to LocalLink
          </h1>
          <p className="text-slate-400 text-xs">
            Authenticate to access clinic, business, or dashboard managers.
          </p>
        </div>

        {/* Input Form */}
        <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-email-input" className="text-xs font-semibold text-slate-500">Email Address</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <Mail className="w-4 h-4 text-slate-400" />
              <input
                id="login-email-input"
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="login-password-input" className="text-xs font-semibold text-slate-500">Password</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <KeyRound className="w-4 h-4 text-slate-400" />
              <input
                id="login-password-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <button
            id="login-action-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all active:scale-95 shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-1.5"
          >
            {loading ? 'Authenticating...' : 'Sign In Now'}
          </button>
        </form>

        {/* Redirect sign up links */}
        <div id="login-footer-links" className="text-center text-xs space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-slate-400">
          <div>
            Don't have an account?{' '}
            <button
              id="goto-register"
              onClick={() => navigate(PageView.REGISTER)}
              className="text-indigo-600 font-bold hover:underline"
            >
              Sign Up (Customer)
            </button>
          </div>
          <div>
            Want to list your local service?{' '}
            <button
              id="goto-provider-register"
              onClick={() => navigate(PageView.PROVIDER_REGISTER)}
              className="text-indigo-600 font-bold hover:underline"
            >
              Register as Business
            </button>
          </div>
        </div>
      </div>

      {/* PROACTIVE DEMO ACCOUNTS AUTO-LOADER PANEL */}
      <div id="demo-accs-panel" className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-4">
        <h3 className="font-extrabold text-xs text-slate-500 uppercase tracking-widest flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Evaluation Demo Accounts (One-Click)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          
          <button
            id="load-demo-customer"
            onClick={() => loadDemo('customer@locallink.com', 'customer123')}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl hover:border-indigo-400 text-left cursor-pointer"
          >
            <UserCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <div className="font-bold">John Doe</div>
              <div className="text-[10px] text-slate-400">Customer (History & Review)</div>
            </div>
          </button>

          <button
            id="load-demo-hospital"
            onClick={() => loadDemo('hospital@locallink.com', 'provider123')}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl hover:border-indigo-400 text-left cursor-pointer"
          >
            <Building2 className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <div className="font-bold">Dr. Jenkins (Hospital)</div>
              <div className="text-[10px] text-slate-400">Hospital Admin (Dashboard)</div>
            </div>
          </button>

          <button
            id="load-demo-plumber"
            onClick={() => loadDemo('plumber@locallink.com', 'provider123')}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl hover:border-indigo-400 text-left cursor-pointer"
          >
            <Building2 className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <div className="font-bold">Mario Rossi (Plumber)</div>
              <div className="text-[10px] text-slate-400">Plumber Admin (Accept/Reject)</div>
            </div>
          </button>

          <button
            id="load-demo-admin"
            onClick={() => loadDemo('admin@locallink.com', 'admin123')}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl hover:border-indigo-400 text-left cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <div className="font-bold">Super Admin</div>
              <div className="text-[10px] text-slate-400">Manage all users & approves</div>
            </div>
          </button>

        </div>
      </div>
    </div>
  );
};

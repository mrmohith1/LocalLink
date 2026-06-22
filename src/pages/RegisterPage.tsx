/**
 * src/pages/RegisterPage.tsx
 * Standard customer account sign up form.
 */

import React, { useState } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { User, Mail, KeyRound, UserPlus, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { login, showToast, navigate } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      showToast('All fields are required.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      if (res.ok) {
        const data = await res.json();
        showToast('Successfully registered Account!', 'success');
        login(data.user); // Enters session active state and navigates
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to complete registration.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error sending customer register request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="register-page" className="max-w-md mx-auto py-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Sign up form */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-xl space-y-6">
        
        {/* Title badge */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 mb-1">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-905 dark:text-white">
            Register Customer Account
          </h1>
          <p className="text-slate-400 text-xs">
            Create standard user credentials to organize, view, and book directories.
          </p>
        </div>

        <form id="register-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="reg-name" className="text-xs font-semibold text-slate-500">Your Full Name</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <User className="w-4 h-4 text-slate-400" />
              <input
                id="reg-name"
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-email" className="text-xs font-semibold text-slate-500">Email Address</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <Mail className="w-4 h-4 text-slate-400" />
              <input
                id="reg-email"
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-password" className="text-xs font-semibold text-slate-500">Password</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <KeyRound className="w-4 h-4 text-slate-400" />
              <input
                id="reg-password"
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
            id="register-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-5050 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all active:scale-95 shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-1.5"
          >
            {loading ? 'Creating account...' : 'Create Account Now'}
          </button>
        </form>

        <div className="text-center text-xs pt-4 border-t border-slate-100 dark:border-slate-700/60">
          <span className="text-slate-450 text-slate-400">Already have an account? </span>
          <button
            id="reg-goto-login"
            onClick={() => navigate(PageView.LOGIN)}
            className="text-indigo-600 font-extrabold hover:underline"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
};

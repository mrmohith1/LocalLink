/**
 * src/pages/AboutPage.tsx
 * Professional business about us screen for LocalLink.
 */

import React from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { Award, Compass, ShieldCheck, Sparkles, Building2, CalendarDays } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { navigate } = useApp();

  return (
    <div id="about-us-page" className="max-w-4xl mx-auto space-y-12 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Hero statement */}
      <section id="about-hero" className="text-center space-y-4 max-w-2xl mx-auto py-6">
        <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold uppercase tracking-wider">
          Our Mission Statement
        </span>
        <h1 className="text-4xl font-black text-slate-905 dark:text-white tracking-tight leading-tight">
          Pioneering Simple Local Service Bookings
        </h1>
        <p className="text-slate-5050 dark:text-slate-400 text-base md:text-lg">
          At LocalLink, we believe booking real-world slots shouldn't require infinite waiting lists or phone calls. We construct direct interfaces bridging customers and industry experts safely.
        </p>
      </section>

      {/* Corporate pillars */}
      <section id="about-pillars" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
          <div className="p-3 bg-indigo-50 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Discovery First</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Search listings filter-by-category, compare reviews, view operating schedules, and book slots with optimal confidence.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
          <div className="p-3 bg-teal-50 dark:bg-slate-900 text-teal-600 dark:text-teal-400 rounded-xl w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Strict Security Vetting</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Our platform mandates provider vetting. Only authenticated, approved merchants hold permission to host schedule grids on our directory lists.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
          <div className="p-3 bg-rose-50 dark:bg-slate-900 text-rose-600 dark:text-rose-400 rounded-xl w-fit">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Free For Communities</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            LocalLink has zero commissions or booking fees. We strive to connect neighbor trade experts directly, strengthening local city economies.
          </p>
        </div>
      </section>

      {/* Interactive stats */}
      <section id="about-counts" className="p-8 md:p-12 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-150 dark:border-slate-800 text-center space-y-6">
        <h3 className="font-extrabold text-xl text-slate-905 dark:text-white">Our Community Impact so far</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-1">
            <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">10k+</div>
            <div className="text-xs text-slate-400 font-bold uppercase">Successful Appointments</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-black text-indigo-650 dark:text-indigo-400">500+</div>
            <div className="text-xs text-slate-400 font-bold uppercase">Verified Providers</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-black text-indigo-650 dark:text-indigo-400">45+</div>
            <div className="text-xs text-slate-400 font-bold uppercase">Industry Sectors</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-black text-indigo-650 dark:text-indigo-400">99.8%</div>
            <div className="text-xs text-slate-400 font-bold uppercase">Positive Customer Feedback</div>
          </div>
        </div>
      </section>

      {/* Final Promo call to action */}
      <section id="about-cta" className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 text-white p-6 md:p-10 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <h4 className="font-extrabold text-xl">Are you looking to list clinical, salon or trade slots?</h4>
          <p className="text-xs text-slate-350 opacity-80 max-w-lg">Set up registration operator accounts and enjoy dashboard controls and appointment accept trackers with zero overhead costs.</p>
        </div>

        <button 
          id="about-cta-btn"
          onClick={() => navigate(PageView.PROVIDER_REGISTER)}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 font-bold text-xs rounded-xl shadow-lg shrink-0 cursor-pointer text-center"
        >
          Sign Up as Service Partner
        </button>
      </section>

    </div>
  );
};

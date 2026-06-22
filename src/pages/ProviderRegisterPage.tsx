/**
 * src/pages/ProviderRegisterPage.tsx
 * Comprehensive partner / service provider signup panel with service metadata parameters.
 * Submits requested listing context block, launching registration to Admin approval workflow.
 */

import React, { useState } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { Building2, User, Mail, ShieldAlert, KeyRound, MapPin, Phone, Clock, FileText, CheckCircle2 } from 'lucide-react';

export const ProviderRegisterPage: React.FC = () => {
  const { categories, navigate, showToast } = useApp();

  // User States
  const [operatorName, setOperatorName] = useState('');
  const [operatorEmail, setOperatorEmail] = useState('');
  const [operatorPassword, setOperatorPassword] = useState('');

  // Svc Provider States
  const [serviceName, setServiceName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [workingHours, setWorkingHours] = useState('09:00 - 18:00');

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !operatorName.trim() || !operatorEmail.trim() || !operatorPassword.trim() ||
      !serviceName.trim() || !categoryId || !address.trim() || !city.trim() || !phone.trim()
    ) {
      showToast('Please fulfill all mandatory service registration attributes.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/provider-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: operatorName,
          email: operatorEmail,
          password: operatorPassword,
          serviceName,
          categoryId,
          description,
          address,
          city,
          phone,
          workingHours
        })
      });

      if (res.ok) {
        const data = await res.json();
        showToast('Application sent! Log in as provider Jenkins/Rossi or test Super Admin approvals.', 'success');
        
        // Take them to login so they can inspect status or use demo accounts!
        navigate(PageView.LOGIN);
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to apply registration.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server connection failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="provider-register-page" className="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Title block */}
      <div className="text-center space-y-2 max-w-xl mx-auto py-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
          List Your Business & <span className="text-indigo-600 dark:text-indigo-400">Manage Bookings</span>
        </h1>
        <p className="text-slate-5050 dark:text-slate-400 text-sm">
          Fulfill your profile details to establish your automated appointment slots dashboard. New vendor proposals will undergo vetting by the Super Administrator.
        </p>
      </div>

      <form id="provider-registration-form" onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-xl overflow-hidden">
        
        {/* Banner with notice */}
        <div className="bg-slate-900 text-white p-6 md:p-8 flex items-start gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-lg">LocalLink Partner Registration</h3>
            <p className="text-xs text-slate-300 leading-normal">
              By listing your trade service, clinic, or class, you gain access to client histories, automatic state transitions (Accept/Reject/Completed), and real-time dashboard analytics.
            </p>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          
          {/* Section 1: User details / Owner Access */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase text-slate-400 dark:text-slate-500 tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-500" />
              <span>Owner / Administrator Credentials</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label htmlFor="powner-name" className="text-xs font-bold text-slate-500">Contact Person Name</label>
                <input
                  id="powner-name"
                  type="text"
                  required
                  placeholder="e.g. Thomas Edison"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="powner-email" className="text-xs font-bold text-slate-500">Login Email</label>
                <input
                  id="powner-email"
                  type="email"
                  required
                  placeholder="e.g. thomas@edison.com"
                  value={operatorEmail}
                  onChange={(e) => setOperatorEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="powner-pass" className="text-xs font-bold text-slate-500">Access Password</label>
                <input
                  id="powner-pass"
                  type="password"
                  required
                  placeholder="Password hint"
                  value={operatorPassword}
                  onChange={(e) => setOperatorPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-700/60" />

          {/* Section 2: Service profile */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase text-slate-400 dark:text-slate-500 tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-teal-500" />
              <span>Service Business details</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="pcompany-name" className="text-xs font-bold text-slate-500">Business / Service Name</label>
                <input
                  id="pcompany-name"
                  type="text"
                  required
                  placeholder="e.g. Elite Plumbing & Leak Detectors"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pcompany-category" className="text-xs font-bold text-slate-500">Service Category</label>
                <select
                  id="pcompany-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold text-slate-700 dark:text-slate-300"
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="pcompany-desc" className="text-xs font-bold text-slate-500">Service Short Description</label>
              <textarea
                id="pcompany-desc"
                rows={3}
                placeholder="Give details about your team size, standard consultation rates, and overall service quality guarantees..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label htmlFor="pcompany-address" className="text-xs font-bold text-slate-500">Street Address</label>
                <input
                  id="pcompany-address"
                  type="text"
                  required
                  placeholder="77 Pipe Lane"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pcompany-city" className="text-xs font-bold text-slate-500">City / Town</label>
                <input
                  id="pcompany-city"
                  type="text"
                  required
                  placeholder="Metro City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pcompany-phone" className="text-xs font-bold text-slate-500">Business Hotline/Phone</label>
                <input
                  id="pcompany-phone"
                  type="text"
                  required
                  placeholder="555-5325"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 md:w-1/2">
              <label htmlFor="pcompany-hours" className="text-xs font-bold text-slate-500">Working Hours (e.g., 09:00 - 18:00)</label>
              <input
                id="pcompany-hours"
                type="text"
                placeholder="09:00 - 18:00"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Action button panel */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-4 flex-wrap">
            <span className="text-[11px] text-slate-450 dark:text-slate-500 flex items-center gap-1.5 max-w-sm">
              <ShieldAlert className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>By operating, you acknowledge that LocalLink reserves the right to suspend or block accounts posting inappropriate media content.</span>
            </span>

            <button
              id="submit-register-business"
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all active:scale-95 text-sm flex items-center gap-2 cursor-pointer shrink-0"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Listing Business...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Partner Application</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

/**
 * src/pages/ProviderDashboard.tsx
 * Comprehensive Provider Admin control room.
 * Displays local statistics and lets them edit profile context and accept/reject/complete appointments.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { Appointment, ServiceProvider, AppointmentStatus } from '../types.js';
import { 
  Building2, 
  Clock, 
  MapPin, 
  FileText, 
  Check, 
  X, 
  CheckCircle,
  Save, 
  Phone, 
  Mail, 
  User, 
  Sparkles,
  TrendingUp,
  Inbox,
  Image
} from 'lucide-react';

export const ProviderDashboard: React.FC = () => {
  const { user, showToast, navigate, categories } = useApp();
  
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  });

  // Active sub-view tab within dashboard
  const [tab, setTab] = useState<'bookings' | 'settings'>('bookings');

  // Business profile Settings Form State
  const [serviceName, setServiceName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'provider') {
      showToast('Unauthorized access. Provider credentials required.', 'error');
      navigate(PageView.LOGIN);
      return;
    }
    loadProviderData();
  }, [user]);

  const loadProviderData = async () => {
    if (!user) return;
    try {
      setLoading(true);

      // 1. Fetch provider profile associated with this owner account
      const provRes = await fetch(`/api/services/owner/${user.id}`);
      if (provRes.ok) {
        const provData = await provRes.json();
        setProvider(provData);

        // Prepopulate settings form
        setServiceName(provData.serviceName || '');
        setCategoryId(provData.categoryId || '');
        setDescription(provData.description || '');
        setAddress(provData.address || '');
        setCity(provData.city || '');
        setPhone(provData.phone || '');
        setEmail(provData.email || '');
        setWorkingHours(provData.workingHours || '');
        setImageUrl(provData.imageUrl || '');

        // 2. Fetch appointments for this specific provider
        const aptRes = await fetch(`/api/appointments?providerId=${provData.id}`);
        if (aptRes.ok) {
          const aptData = await aptRes.json();
          setAppointments(aptData);

          // Calculate stats
          setStats({
            total: aptData.length,
            pending: aptData.filter((a: any) => a.status === AppointmentStatus.PENDING).length,
            confirmed: aptData.filter((a: any) => a.status === AppointmentStatus.CONFIRMED).length,
            completed: aptData.filter((a: any) => a.status === AppointmentStatus.COMPLETED).length
          });
        }
      } else {
        // If Provider profile does not exist yet (but account has provider role)
        // Set default category so they can quickly create one
        setCategoryId(categories[0]?.id || '');
      }
    } catch (err) {
      console.error(err);
      showToast('Error syncing provider control room properties.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!serviceName.trim() || !categoryId || !address.trim() || !city.trim() || !phone.trim() || !email.trim()) {
      showToast('All fields are mandatory to establish your listing profile.', 'error');
      return;
    }

    try {
      setSavingSettings(true);
      const res = await fetch('/api/auth/provider-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          password: 'skip-password-since-already-exists',
          serviceName,
          categoryId,
          description,
          address,
          city,
          phone,
          workingHours: workingHours || '09:00 - 17:00',
          // Explicitly set as Approved in UI since owner is logged in
          status: 'Approved' 
        })
      });

      if (res.ok) {
        showToast('Created merchant profile successfully!', 'success');
        await loadProviderData();
      } else {
        const errorData = await res.json();
        showToast(errorData.error || 'Failed to initialize.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error establishing merchant credentials.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider) return;

    try {
      setSavingSettings(true);
      const res = await fetch(`/api/services/${provider.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceName,
          categoryId,
          description,
          address,
          city,
          phone,
          email,
          workingHours,
          imageUrl
        })
      });

      if (res.ok) {
        showToast('Merchant settings updated successfully.', 'success');
        await loadProviderData();
      } else {
        showToast('Failed to save service specifications.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error saving settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const updateStatus = async (appointmentId: string, newStatus: AppointmentStatus) => {
    try {
      const res = await fetch(`/api/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        showToast(`Appointment marked as ${newStatus}!`, 'success');
        await loadProviderData(); // Reload analytics and values
      } else {
        showToast('Failed to update scheduled slot status.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network synchronization error.', 'error');
    }
  };

  if (loading && !provider && appointments.length === 0) {
    return (
      <div id="provider-loading" className="py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-500 font-semibold">Synchronizing Dashboard statistics...</p>
      </div>
    );
  }

  // Profile Onboarding layout if provider admin doesn't have a profile yet
  if (!provider) {
    return (
      <div id="provider-profile-onboarding" className="max-w-xl mx-auto space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold uppercase">
              Onboarding
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Setup Your Merchant Profile
            </h1>
            <p className="text-slate-400 text-xs">
              Complete your service description to start listing availability and receiving bookings.
            </p>
          </div>

          <form id="merchant-setup-form" onSubmit={handleCreateProfile} className="space-y-4 text-sm">
            <div className="space-y-1">
              <label htmlFor="comp-name" className="text-xs font-bold text-slate-500">Business / Service name</label>
              <input
                id="comp-name"
                required
                placeholder="e.g. Jenkins Family Clinic"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="comp-category" className="text-xs font-bold text-slate-500">Industry Category</label>
                <select
                  id="comp-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none text-slate-700 dark:text-slate-300"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="comp-phone" className="text-xs font-bold text-slate-500">Contact Phone</label>
                <input
                  id="comp-phone"
                  required
                  placeholder="555-0120"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="comp-address" className="text-xs font-bold text-slate-500">Address</label>
                <input
                  id="comp-address"
                  required
                  placeholder="e.g. 456 Clinic Way"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="comp-city" className="text-xs font-bold text-slate-500">City</label>
                <input
                  id="comp-city"
                  required
                  placeholder="Metro City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="comp-email" className="text-xs font-bold text-slate-500">Business Public Email</label>
              <input
                id="comp-email"
                type="email"
                required
                placeholder="contact@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>

            <button
              id="create-provider-profile"
              type="submit"
              disabled={savingSettings}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all focus:outline-none cursor-pointer"
            >
              {savingSettings ? 'Initializing Profile...' : 'Save and Start Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div id="provider-dashboard" className="space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Welcome Banner */}
      <div id="priv-banner" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1 flex items-center gap-3">
          <img 
            src={provider.imageUrl} 
            alt={provider.serviceName}
            className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-700 shadow-inner shrink-0"
          />
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">
              {provider.serviceName}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Logged in as Service Provider Admin • <span className="font-semibold text-teal-600 dark:text-teal-400">{provider.city}</span>
            </p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/85 self-start md:self-auto">
          <button
            id="tab-bookings"
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              tab === 'bookings'
                ? 'bg-white dark:bg-slate-705 bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Appointments ({appointments.length})
          </button>
          
          <button
            id="tab-settings"
            onClick={() => setTab('settings')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              tab === 'settings'
                ? 'bg-white dark:bg-slate-705 bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Manage profile
          </button>
        </div>
      </div>

      {tab === 'bookings' ? (
        <div id="bookings-tab-manager" className="space-y-6">
          
          {/* STATS COUNT GRID CARDS */}
          <div id="provider-stats-strip" className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-sm space-y-1">
              <span className="text-xs text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider">Total Bookings</span>
              <div id="provider-stat-total" className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{stats.total}</div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-705 shadow-sm space-y-1">
              <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Pending</span>
              <div id="provider-stat-pending" className="text-2xl md:text-3xl font-black text-amber-500">{stats.pending}</div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-705 shadow-sm space-y-1">
              <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Confirmed</span>
              <div id="provider-stat-confirmed" className="text-2xl md:text-3xl font-black text-indigo-500">{stats.confirmed}</div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-705 shadow-sm space-y-1">
              <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Completed</span>
              <div id="provider-stat-completed" className="text-2xl md:text-3xl font-black text-emerald-500">{stats.completed}</div>
            </div>
          </div>

          {/* ACTIVE REQUESTS APPOINTMENT LIST */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md">
            <div className="p-5 md:p-6 border-b border-slate-50 dark:border-slate-705 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-base md:text-lg flex items-center gap-1.5">
                <Inbox className="w-5 h-5 text-indigo-500" /> Appointments History
              </h3>
              <span className="text-xs text-slate-400 font-semibold">{appointments.length} total entries detected</span>
            </div>

            <div id="p-appointments-list" className="divide-y divide-slate-50 dark:divide-slate-700/40">
              {appointments.length === 0 ? (
                <div className="p-16 text-center text-slate-500 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto text-slate-350">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">No scheduled entries yet</h4>
                  <p className="text-xs max-w-sm mx-auto">Appointments will appear here when customers choose your calendar slots. Check back soon!</p>
                </div>
              ) : (
                appointments.map(apt => {
                  const isPending = apt.status === AppointmentStatus.PENDING;
                  const isConfirmed = apt.status === AppointmentStatus.CONFIRMED;

                  // Dynamic helper color status badge
                  let statusColor = 'text-slate-500';
                  if (apt.status === AppointmentStatus.PENDING) statusColor = 'text-amber-500 font-bold';
                  if (apt.status === AppointmentStatus.CONFIRMED) statusColor = 'text-indigo-650 dark:text-indigo-400 font-bold';
                  if (apt.status === AppointmentStatus.COMPLETED) statusColor = 'text-emerald-555 text-emerald-500 font-bold';
                  if (apt.status === AppointmentStatus.CANCELLED) statusColor = 'text-rose-500 font-semibold';

                  return (
                    <div 
                      id={`p-appointment-row-${apt.id}`}
                      key={apt.id} 
                      className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      {/* Customer details */}
                      <div className="space-y-1 max-w-md">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                            apt.status === 'Pending' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                            apt.status === 'Confirmed' ? 'bg-indigo-50 border-indigo-200 text-indigo-800' :
                            apt.status === 'Completed' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                            'bg-slate-540 bg-slate-50 border-slate-200 text-slate-800'
                          }`}>
                            {apt.status}
                          </span>
                          <span className="text-slate-400">{apt.id}</span>
                        </div>
                        <h4 className="font-extrabold text-slate-905 dark:text-white">{apt.customerName}</h4>
                        <div className="text-xs text-slate-450 text-slate-400 flex items-center gap-2">
                          <span className="flex items-center gap-0.5"><Clock className="w-3 h-3 text-indigo-400" /> {apt.appointmentDate} • {apt.timeSlot}</span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5"><Mail className="w-3 h-3" /> {apt.customerEmail}</span>
                        </div>

                        {apt.notes && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-2.5 rounded-xl italic mt-1">
                            "{apt.notes}"
                          </p>
                        )}
                      </div>

                      {/* State modifications Accept / Reject / Complete buttons */}
                      {isPending && (
                        <div className="flex gap-2 shrink-0">
                          <button
                            id={`accept-btn-${apt.id}`}
                            onClick={() => updateStatus(apt.id, AppointmentStatus.CONFIRMED)}
                            className="inline-flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept
                          </button>
                          
                          <button
                            id={`reject-btn-${apt.id}`}
                            onClick={() => updateStatus(apt.id, AppointmentStatus.REJECTED)}
                            className="inline-flex items-center gap-1 px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-bold rounded-xl cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}

                      {isConfirmed && (
                        <div className="shrink-0 flex items-center">
                          <button
                            id={`complete-btn-${apt.id}`}
                            onClick={() => updateStatus(apt.id, AppointmentStatus.COMPLETED)}
                            className="inline-flex items-center gap-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Mark Completed
                          </button>
                        </div>
                      )}

                      {!isPending && !isConfirmed && (
                        <div id={`static-status-${apt.id}`} className="text-xs font-bold text-slate-400 text-right">
                          No Pending Actions
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Settings Tab: Profile info modifications */
        <div id="settings-tab-manager" className="max-w-3xl bg-white dark:bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md">
          <form id="provider-modify-form" onSubmit={handleUpdateSettings} className="space-y-6">
            <h3 className="text-xl font-bold text-slate-909 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              <span>Manage Service Profile</span>
            </h3>

            <p className="text-xs text-slate-500">
              Customize how your healthcare clinic or technical agency presents on the public list. Ensure address and operational times remains valid.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label htmlFor="pdesc-name" className="text-xs font-bold text-slate-500">Public Service name</label>
                <input
                  id="pdesc-name"
                  type="text"
                  required
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label id="pdesc-category-label" className="text-xs font-bold text-slate-500">Category</label>
                <select
                  id="pdesc-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label htmlFor="pdesc-desc" className="text-xs font-bold text-slate-500">Overall Bio Description</label>
                <textarea
                  id="pdesc-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-address" className="text-xs font-bold text-slate-500">Service Street Address</label>
                <input
                  id="pdesc-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-city" className="text-xs font-bold text-slate-500">Operating City</label>
                <input
                  id="pdesc-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-202 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-phone" className="text-xs font-bold text-slate-500">Phone</label>
                <input
                  id="pdesc-phone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-email" className="text-xs font-bold text-slate-500">Business Public Email</label>
                <input
                  id="pdesc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-250 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-hours" className="text-xs font-bold text-slate-500">Available slots time description</label>
                <input
                  id="pdesc-hours"
                  type="text"
                  required
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pdesc-image" className="text-xs font-bold text-slate-500 flex items-center gap-1"><Image className="w-3.5 h-3.5 text-indigo-500" /> Service Image / Logo URL</label>
                <input
                  id="pdesc-image"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-250 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none text-slate-800 dark:text-slate-100 text-xs"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
              <button
                id="pdesc-save-btn"
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving details...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

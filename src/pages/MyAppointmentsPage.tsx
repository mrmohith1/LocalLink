/**
 * src/pages/MyAppointmentsPage.tsx
 * Customer portal showcasing scheduled appointment histories,
 * real-time cancellation actions, and customer profile detail editor.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { Appointment, AppointmentStatus } from '../types.js';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  AlertTriangle, 
  XSquare, 
  User, 
  ShieldAlert, 
  TrendingUp, 
  Mail,
  UserCheck,
  Compass
} from 'lucide-react';

export const MyAppointmentsPage: React.FC = () => {
  const { user, login, showToast, navigate } = useApp();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'appointments' | 'profile'>('appointments');

  // Customer Profile Editor States
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  useEffect(() => {
    if (!user) {
      showToast('Please sign in or register to view your appointments.', 'info');
      navigate(PageView.LOGIN);
      return;
    }

    setProfileName(user.name);
    setProfileEmail(user.email);
    fetchCustomerAppointments();
  }, [user]);

  const fetchCustomerAppointments = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/appointments?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      } else {
        showToast('Failed to load appointments.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error connecting to appointments database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to cancel this appointment slot?')) return;

    try {
      const res = await fetch(`/api/appointments/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: AppointmentStatus.CANCELLED })
      });

      if (res.ok) {
        showToast('Appointment successfully cancelled.', 'success');
        fetchCustomerAppointments();
      } else {
        showToast('Failed to cancel appointment.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error connecting to serve cancellation.', 'error');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!profileName.trim() || !profileEmail.trim()) {
      showToast('Name and email cannot be left empty.', 'error');
      return;
    }

    try {
      setUpdatingProfile(true);
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-User-Id': user.id
        },
        body: JSON.stringify({ name: profileName, email: profileEmail })
      });

      if (res.ok) {
        const data = await res.json();
        const updatedLocalUser = { ...user, name: data.user.name, email: data.user.email };
        login(updatedLocalUser); // Re-trigger local storage update & state reload
        showToast('Your profile account details have been successfully saved.', 'success');
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to update account profile.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error updating customer profile.', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  if (!user) return null;

  return (
    <div id="my-appointments-page" className="space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Title Header */}
      <div id="customer-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">
            Customer Account Portal
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Welcome back, <span className="font-semibold text-indigo-600 dark:text-indigo-400">{user.name}</span>! Modify your settings or track service bookings.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/85">
          <button
            id="tab-appointments-btn"
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            My Bookings ({appointments.length})
          </button>
          
          <button
            id="tab-profile-btn"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Update Profile settings
          </button>
        </div>
      </div>

      {activeTab === 'appointments' ? (
        <div id="appointments-tab-content" className="space-y-6">
          {loading ? (
            <div className="py-12 text-center">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto pb-4"></div>
              <p className="text-slate-400 mt-2 text-sm">Gathering historical bookings...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div id="no-appointments" className="text-center p-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-4">
              <div id="calendar-icon-bg" className="p-4 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-2xl">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Begin your First Booking</h3>
              <p className="text-slate-5050 dark:text-slate-400 max-w-sm text-sm">
                You haven't scheduled any service slots yet. Discover plumbers, clinics, salons, and tutors in your city!
              </p>
              <button
                id="discover-services-prompt"
                onClick={() => navigate(PageView.DIRECTORY)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/30 cursor-pointer animate-pulse"
              >
                <Compass className="w-4 h-4" />
                <span>Search Directories</span>
              </button>
            </div>
          ) : (
            <div id="appointments-timeline-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left col: Appointment cards */}
              <div className="lg:col-span-2 space-y-4">
                {appointments.map((apt) => {
                  let statusBadgeStyle = 'bg-slate-100 text-slate-700 border-slate-250';
                  
                  if (apt.status === AppointmentStatus.PENDING) {
                    statusBadgeStyle = 'bg-amber-100 text-amber-900 border-amber-250 dark:bg-amber-950/45 dark:text-amber-300 dark:border-amber-900/60';
                  } else if (apt.status === AppointmentStatus.CONFIRMED) {
                    statusBadgeStyle = 'bg-indigo-100 text-indigo-900 border-indigo-250 dark:bg-indigo-950/45 dark:text-indigo-300 dark:border-indigo-900/60';
                  } else if (apt.status === AppointmentStatus.COMPLETED) {
                    statusBadgeStyle = 'bg-emerald-100 text-emerald-990 border-emerald-250 dark:bg-emerald-950/45 dark:text-emerald-300 dark:border-emerald-900/60';
                  } else if (apt.status === AppointmentStatus.CANCELLED || apt.status === AppointmentStatus.REJECTED) {
                    statusBadgeStyle = 'bg-rose-100 text-rose-900 border-rose-250 dark:bg-rose-950/45 dark:text-rose-300 dark:border-rose-900/60';
                  }

                  const isPending = apt.status === AppointmentStatus.PENDING;
                  const isConfirmed = apt.status === AppointmentStatus.CONFIRMED;

                  return (
                    <div
                      id={`appointment-card-${apt.id}`}
                      key={apt.id}
                      className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-sm space-y-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-705 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 capitalize bg-indigo-50/70 dark:bg-indigo-950/50 px-2 py-0.5 rounded">
                            {apt.categoryName}
                          </span>
                          <h3 className="font-extrabold text-slate-900 dark:text-white">
                            {apt.providerName}
                          </h3>
                        </div>

                        {/* Booking Status Badge */}
                        <div className={`px-3 py-1 text-xs font-bold rounded-full border ${statusBadgeStyle} w-fit`}>
                          {apt.status}
                        </div>
                      </div>

                      {/* Info details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-350">
                            <Calendar className="w-4 h-4 text-indigo-500/85" />
                            <span className="font-semibold text-slate-900 dark:text-white">{apt.appointmentDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-605 text-slate-600 dark:text-slate-350">
                            <Clock className="w-4 h-4 text-indigo-500/85" />
                            <span>{apt.timeSlot}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-350">
                            <MapPin className="w-4 h-4 text-indigo-500/85" />
                            <span>City: <span className="font-semibold text-slate-900 dark:text-white">{apt.providerCity}</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Doctor symptoms note representation */}
                      {apt.notes && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl text-xs space-y-1">
                          <div className="font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" /> Special Request Notes
                          </div>
                          <div className="text-slate-600 dark:text-slate-300 italic">
                            "{apt.notes}"
                          </div>
                        </div>
                      )}

                      {/* Actions: Cancel triggers */}
                      {(isPending || isConfirmed) && (
                        <div className="flex justify-end pt-1">
                          <button
                            id={`cancel-appointment-${apt.id}`}
                            onClick={() => handleCancel(apt.id)}
                            className="inline-flex items-center gap-1 px-4 py-2 border border-rose-150 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-450 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            <XSquare className="w-4 h-4" />
                            <span>Cancel Appointment Slot</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right col: Stat helper widget */}
              <aside className="space-y-6">
                <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white p-6 rounded-3xl border border-indigo-500/20 shadow-md space-y-4">
                  <h3 className="font-bold text-lg">Platform Support</h3>
                  
                  <p className="text-xs text-indigo-200 leading-relaxed">
                    Need help or adjustments with scheduled slots? Use LocalLink quick support line. Available as 24/7 service coordinators.
                  </p>

                  <div className="pt-2 border-t border-indigo-500/20 space-y-1.5 text-xs text-indigo-150">
                    <div>Coordinator Hotline: <span className="font-bold text-white">555-0900</span></div>
                    <div>General Admin Mail: <span className="font-bold text-white">care@locallink.com</span></div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      ) : (
        /* Profile update editor */
        <div id="profile-tab-content" className="max-w-2xl bg-white dark:bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-md">
          <form id="profile-details-form" onSubmit={handleProfileUpdate} className="space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              <span>Update Profile Credentials</span>
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Change your display name or system communication email address. These updates are synchronized across all your scheduled appointments instantly.
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="pname" className="text-xs font-bold text-slate-500 dark:text-slate-400">Full Name</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl">
                  <User className="w-4 h-4 text-slate-400" />
                  <input
                    id="pname"
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-transparent text-sm text-slate-850 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pemail" className="text-xs font-bold text-slate-500 dark:text-slate-400">Email Address (Login Username)</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <input
                    id="pemail"
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full bg-transparent text-sm text-slate-850 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
              <button
                id="save-profile-btn"
                type="submit"
                disabled={updatingProfile}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-5050 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {updatingProfile ? 'Saving Account...' : 'Save Profile details'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

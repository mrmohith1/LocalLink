/**
 * src/pages/SuperAdminDashboard.tsx
 * Admin headquarters for LocalLink platform management.
 * Controls categories, reviews user registrations, approves service listings, and views global appointment lists.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { User, ServiceProvider, Category, Appointment, PlatformStats, PlatformSettings, ActivityLog } from '../types.js';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Calendar, 
  Trash2, 
  Plus, 
  Lock, 
  CheckCircle, 
  XSquare, 
  TrendingUp, 
  Eye,
  Settings,
  AlertOctagon,
  Power,
  FolderPlus
} from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const { user, showToast, navigate, categories, fetchCategories } = useApp();

  const [usersList, setUsersList] = useState<User[]>([]);
  const [providersList, setProvidersList] = useState<ServiceProvider[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Sub-tabs inside Super Admin
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'providers' | 'categories' | 'appointments' | 'settings' | 'logs'>('stats');

  // Add Category form state
  const [newCatName, setNewCatName] = useState('');
  const [submittingCat, setSubmittingCat] = useState(false);

  // Platform Settings state
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    id: 'platform_settings',
    platformName: 'LocalLink',
    maintenanceMode: false,
    allowPublicRegistration: true,
    supportEmail: 'support@locallink.com',
    bannerMessage: 'Welcome to LocalLink service directory'
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Activity Logs state
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'superadmin' && user.role !== 'SuperAdmin')) {
      showToast('Access denied. Administrator system access tier required.', 'error');
      navigate(PageView.LOGIN);
      return;
    }
    loadAdminIntelligence();
  }, [user]);

  const loadAdminIntelligence = async () => {
    try {
      setLoading(true);

      const headers = {
        'x-user-id': user?.id || ''
      };

      // 1. Fetch Platform stats metrics
      const statsRes = await fetch('/api/admin/stats', { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 2. Fetch User list
      const usersRes = await fetch('/api/admin/users', { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData);
      }

      // 3. Fetch Service list (contains regardless of status) Note: All services fetch is authorized
      const providersRes = await fetch('/api/services');
      if (providersRes.ok) {
        const providersData = await providersRes.json();
        setProvidersList(providersData);
      }

      // 4. Fetch all Appointments
      const aptsRes = await fetch('/api/appointments');
      if (aptsRes.ok) {
        const aptsData = await aptsRes.json();
        setAllAppointments(aptsData);
      }

      // 5. Fetch Platform Settings
      const settingsRes = await fetch('/api/admin/settings', { headers });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setPlatformSettings(settingsData);
      }

      // 6. Fetch Activity Logs
      const logsRes = await fetch('/api/admin/activity-logs', { headers });
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setActivityLogs(logsData);
      }

    } catch (err) {
      console.error(err);
      showToast('Error syncing administrator system logs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/providers/${id}/approve`, {
        method: 'POST',
        headers: { 'x-user-id': user?.id || '' }
      });
      if (res.ok) {
        showToast('Service listing approved successfully.', 'success');
        await loadAdminIntelligence();
      } else {
        showToast('Operation failed.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProviderReject = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/providers/${id}/reject`, {
        method: 'POST',
        headers: { 'x-user-id': user?.id || '' }
      });
      if (res.ok) {
        showToast('Service provider request flagged as Rejected.', 'info');
        await loadAdminIntelligence();
      } else {
        showToast('Operation failed.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSuspend = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/providers/${id}/toggle-suspend`, {
        method: 'POST',
        headers: { 'x-user-id': user?.id || '' }
      });
      if (res.ok) {
        showToast('Suspension toggle completed successfully.', 'success');
        await loadAdminIntelligence();
      } else {
        showToast('Suspension toggle failed.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (id === 'usr-admin' || id === 'usr-superadmin') {
      showToast('You cannot destroy an administrative or SuperAdmin master credentials account.', 'error');
      return;
    }
    if (!window.confirm(`Are you absolutely sure you want to permanently delete user account "${name}"? This will drop associated merchant directory and scheduled appointments.`)) return;

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user?.id || '' }
      });
      if (res.ok) {
        showToast('Account credentials permanently purged.', 'success');
        await loadAdminIntelligence();
      } else {
        showToast('Purging account failed.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Please type a category name.', 'error');
      return;
    }

    try {
      setSubmittingCat(true);
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id || ''
        },
        body: JSON.stringify({ name: newCatName })
      });

      if (res.ok) {
        showToast('New industry directory category registered!', 'success');
        setNewCatName('');
        await fetchCategories(); // Sync in React context
        await loadAdminIntelligence();
      } else {
        showToast('Failed to write category.', 'error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this industry category label? (Note: Merchants bound to this won\'t be deleted, but category card will disappear)')) return;

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user?.id || '' }
      });
      if (res.ok) {
        showToast('Category erased.', 'info');
        await fetchCategories();
        await loadAdminIntelligence();
      } else {
        showToast('Failed to pull category down.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id || ''
        },
        body: JSON.stringify(platformSettings)
      });
      if (res.ok) {
        showToast('Platform controls and parameters successfully saved!', 'success');
        await loadAdminIntelligence();
      } else {
        showToast('Failed to save settings.', 'error');
      }
    } catch (err: any) {
      console.error(err);
      showToast('Error saving settings: ' + err.message, 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading && stats === null) {
    return (
      <div id="admin-loading" className="py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-500 font-semibold">Generating Super Admin system logs...</p>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-page" className="space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Title Header */}
      <div id="admin-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-emerald-500 fill-current" />
            <span>Super Admin Dashboard</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Control platform operations, categories, vetting registrations, and user lists.
          </p>
        </div>

        {/* Tab navigation links */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80 flex-wrap gap-1">
          {[
            { id: 'stats', label: 'Overview stats' },
            { id: 'users', label: 'User accounts' },
            { id: 'providers', label: 'Vetting list' },
            { id: 'categories', label: 'Categories' },
            { id: 'appointments', label: 'View Appointments' },
            { id: 'settings', label: 'Platform Settings' },
            { id: 'logs', label: 'System Logs' }
          ].map(t => (
            <button
              id={`tab-admin-${t.id}`}
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-1.5 font-bold text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'stats' && stats && (
        <div id="stats-tab-content" className="space-y-8">
          
          {/* Main Counters strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wide">Total Platform Users</span>
                <div id="admin-stat-users" className="text-2xl md:text-3xl font-black text-slate-909 dark:text-white">{stats.totalUsers}</div>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-2xl">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wide">Listed Providers</span>
                <div id="admin-stat-providers" className="text-2xl md:text-3xl font-black text-slate-909 dark:text-white">{stats.totalProviders}</div>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-705 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-2xl">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wide">Total Scheduled Slots</span>
                <div id="admin-stat-appointments" className="text-2xl md:text-3xl font-black text-slate-909 dark:text-white">{stats.totalAppointments}</div>
              </div>
            </div>
          </div>

          {/* Substats analytics tables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Appointments distribution breakdown */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-105 dark:border-slate-700/80 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-700/60 pb-3">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                <span>Appointment Flow States Breakdown</span>
              </h3>
              
              <div id="status-bar-chart" className="space-y-4">
                {stats.appointmentsByStatus.map(statusObj => {
                  const percent = stats.totalAppointments > 0 
                    ? (statusObj.count / stats.totalAppointments) * 100 
                    : 0;

                  return (
                    <div key={statusObj.status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-750 dark:text-slate-350">
                        <span>{statusObj.status}</span>
                        <span>{statusObj.count} ({Math.round(percent)}%)</span>
                      </div>
                      <div className="w-full bg-slate-50 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            statusObj.status === 'Completed' ? 'bg-emerald-500' :
                            statusObj.status === 'Pending' ? 'bg-amber-500' :
                            statusObj.status === 'Confirmed' ? 'bg-indigo-600' :
                            'bg-slate-400'
                          }`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Popular Categories */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-105 dark:border-slate-700/80 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-700/60 pb-3">
                <Building2 className="w-4 h-4 text-teal-500" />
                <span>Popular Registered Categories</span>
              </h3>

              <div id="popular-cats-list" className="space-y-3.5">
                {stats.popularCategories.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{idx + 1}. {c.name}</span>
                    <span className="px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-bold border border-slate-100 dark:border-slate-800">
                      {c.count} active systems
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div id="users-tab-content" className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-105 dark:border-slate-700/80 overflow-hidden shadow-md">
          <div className="p-5 md:p-6 border-b border-slate-50 dark:border-slate-755 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider">Registered System Users</h3>
            <span className="text-xs text-slate-400">{usersList.length} global entities detect</span>
          </div>

          <div id="users-table-container" className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 text-xs font-semibold select-none border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role Assigned</th>
                  <th className="px-6 py-4">Member Since</th>
                  <th className="px-6 py-4 text-right">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/40">
                {usersList.map((usr) => (
                  <tr id={`user-row-${usr.id}`} key={usr.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{usr.name}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-350">{usr.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                        usr.role === 'admin' ? 'bg-emerald-50 text-emerald-800' :
                        usr.role === 'provider' ? 'bg-indigo-50 text-indigo-805' :
                        'bg-slate-50 text-slate-800'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(usr.createdDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {usr.role !== 'admin' && (
                        <button
                          id={`delete-user-${usr.id}`}
                          onClick={() => handleDeleteUser(usr.id, usr.name)}
                          className="p-1 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          Erase Account
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'providers' && (
        <div id="providers-tab-content" className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-105 dark:border-slate-700/80 overflow-hidden shadow-md">
            
            <div className="p-5 border-b border-slate-50 dark:border-slate-700/60">
              <h3 className="font-bold text-slate-950 dark:text-white text-base">Vetting Provider Registration Submissions</h3>
              <p className="text-xs text-slate-400 mt-1">Approve or Reject new partner registrations on the system. You can also suspended listings flags.</p>
            </div>

            <div id="prov-vetting-list" className="divide-y divide-slate-50 dark:divide-slate-700/40">
              {providersList.map(prov => {
                const isPending = prov.status === 'Pending';
                const isSuspended = prov.status === 'Suspended';

                return (
                  <div id={`vet-row-${prov.id}`} key={prov.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          prov.status === 'Approved' ? 'bg-indigo-50 text-indigo-800' :
                          prov.status === 'Suspended' ? 'bg-rose-50 text-rose-800' :
                          'bg-amber-50 text-amber-800'
                        }`}>
                          {prov.status}
                        </span>
                        <span className="text-xs font-extrabold text-slate-405">{categories.find(c => c.id === prov.categoryId)?.name || 'Service'}</span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white leading-tight">{prov.serviceName}</h4>
                      <p className="text-xs text-slate-450 text-slate-450 text-slate-400">
                        {prov.address}, {prov.city} • Operator ID: <span className="underline">{prov.ownerUserId}</span>
                      </p>
                    </div>

                    {/* Quick validation triggers */}
                    <div className="flex items-center gap-2">
                      {isPending && (
                        <>
                          <button
                            id={`prov-approve-${prov.id}`}
                            onClick={() => handleProviderApprove(prov.id)}
                            className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-500 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                          >
                            Approve
                          </button>
                          
                          <button
                            id={`prov-reject-${prov.id}`}
                            onClick={() => handleProviderReject(prov.id)}
                            className="px-3.5 py-1.5 border border-slate-205 dark:border-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {!isPending && (
                        <button
                          id={`prov-suspend-${prov.id}`}
                          onClick={() => handleToggleSuspend(prov.id)}
                          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                            isSuspended 
                              ? 'bg-indigo-100 text-indigo-850 dark:bg-indigo-950 dark:text-indigo-300' 
                              : 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/45 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isSuspended ? 'Lift Block' : 'Disable Listing'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div id="categories-tab-content" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left col: Add category */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-105 dark:border-slate-700/80 shadow-md h-fit space-y-4">
            <h3 className="font-bold text-slate-909 dark:text-white text-base flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-indigo-500" /> Add New Category
            </h3>

            <form id="admin-add-category" onSubmit={handleAddCategory} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label htmlFor="comp-new-cat" className="font-bold text-slate-500">Category Label Name</label>
                <input
                  id="comp-new-cat"
                  type="text"
                  required
                  placeholder="e.g. Accounting, Tutoring"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none"
                />
              </div>

              <button
                id="submit-new-category"
                type="submit"
                disabled={submittingCat}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-5050 hover:bg-indigo-500 text-white font-bold rounded-xl hover:shadow-lg cursor-pointer"
              >
                {submittingCat ? 'Adding...' : 'Register Category'}
              </button>
            </form>
          </div>

          {/* Right col: Categories listings */}
          <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-3xl border border-slate-105 dark:border-slate-700/80 overflow-hidden shadow-md">
            <div className="p-5 border-b border-slate-50 dark:border-slate-700/40">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider">Industry Directories Categories</h3>
            </div>

            <div id="admin-category-strip-list" className="divide-y divide-slate-50 dark:divide-slate-700/40">
              {categories.map(cat => (
                <div key={cat.id} className="p-4 flex items-center justify-between text-sm hover:bg-slate-50/50 dark:hover:bg-slate-700/20">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{cat.name}</div>
                    <div className="text-xs text-slate-400">ID Key: {cat.id}</div>
                  </div>

                  <button
                    id={`delete-cat-${cat.id}`}
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1 px-3 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded text-xs font-semibold cursor-pointer"
                    title="Purge Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {activeTab === 'appointments' && (
        <div id="appointments-tab-content-admin" className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-105 overflow-hidden shadow-md">
          <div className="p-5 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-950 dark:text-white text-base">Global Appointment Ledger</h3>
            <span className="text-xs text-slate-400">{allAppointments.length} total entries detected</span>
          </div>

          <div id="admin-apts-ledger" className="divide-y divide-slate-50 dark:divide-slate-700/40 text-sm">
            {allAppointments.map(apt => (
              <div key={apt.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/40 dark:hover:bg-slate-700/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-indigo-650 bg-indigo-50/70 dark:bg-indigo-950 px-2 py-0.5 rounded">
                      {apt.categoryName}
                    </span>
                    <span className="text-slate-400">{apt.id}</span>
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-white">
                    {apt.customerName} <span className="font-normal text-slate-400">booked at</span> {apt.providerName}
                  </h4>

                  <p className="text-xs text-slate-450 text-slate-400">
                    Slot Time: <span className="font-semibold text-slate-700 dark:text-slate-205">{apt.appointmentDate} • {apt.timeSlot}</span>
                  </p>
                </div>

                <div className="text-right">
                  <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                    apt.status === 'Completed' ? 'bg-emerald-50 text-emerald-800' :
                    apt.status === 'Pending' ? 'bg-amber-50 text-amber-800 font-bold' :
                    apt.status === 'Confirmed' ? 'bg-indigo-50 text-indigo-800 font-bold' :
                    'bg-slate-50 text-slate-800'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div id="settings-tab-content" className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 p-6 shadow-md max-w-4xl space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-700 pb-4">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">Platform Parameters & Controls</h3>
            <p className="text-xs text-slate-400">Configure global platform behavior, maintenance mode, and registration restrictions.</p>
          </div>

          <form id="admin-platform-settings" onSubmit={handleSaveSettings} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-1 text-xs">
                <label className="font-bold text-slate-500 uppercase tracking-wide">Platform Display Name</label>
                <input
                  type="text"
                  required
                  value={platformSettings.platformName}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, platformName: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-slate-205 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-bold text-slate-500 uppercase tracking-wide">Primary Support Email</label>
                <input
                  type="email"
                  required
                  value={platformSettings.supportEmail}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, supportEmail: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-slate-205 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1 text-xs md:col-span-2">
                <label className="font-bold text-slate-500 uppercase tracking-wide">Global Dashboard Banner Message</label>
                <input
                  type="text"
                  required
                  value={platformSettings.bannerMessage}
                  onChange={(e) => setPlatformSettings(prev => ({ ...prev, bannerMessage: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-slate-205 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between col-span-1">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">Scheduled Maintenance Mode</div>
                  <p className="text-xs text-slate-400 max-w-[250px]">Enforcing scheduled maintenance blocks access for all normal customers and providers.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="toggle-maintenance"
                    type="checkbox"
                    checked={platformSettings.maintenanceMode}
                    onChange={(e) => setPlatformSettings(prev => ({ ...prev, maintenanceMode: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between col-span-1">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">Allow New Public Registrations</div>
                  <p className="text-xs text-slate-400 max-w-[250px]">Allowing new people to sign up for LocalLink accounts immediately.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="toggle-registrations"
                    type="checkbox"
                    checked={platformSettings.allowPublicRegistration}
                    onChange={(e) => setPlatformSettings(prev => ({ ...prev, allowPublicRegistration: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
                </label>
              </div>

            </div>

            <div className="border-t border-slate-100 dark:border-slate-700/80 pt-4 flex justify-end">
              <button
                id="save-platform-settings"
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-500 bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all hover:shadow-lg disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Settings className={`w-4 h-4 ${savingSettings ? 'animate-spin' : ''}`} />
                <span>{savingSettings ? 'Applying Settings...' : 'Save and Apply changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'logs' && (
        <div id="logs-tab-content" className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 overflow-hidden shadow-md">
          <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">System Audit Activity Trail</h3>
              <p className="text-xs text-slate-400 mt-1">Real-time logs showing administrative actions, seeding updates, and status modifications.</p>
            </div>
            <span className="px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-bold border border-slate-100 dark:border-slate-800">
              {activityLogs.length} audit records
            </span>
          </div>

          <div id="admin-logs-viewer" className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 text-xs font-semibold select-none border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Action Type</th>
                  <th className="px-6 py-4">Description / Payload Details</th>
                  <th className="px-6 py-4">Operator Email</th>
                  <th className="px-6 py-4 text-right">Logged Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/40 font-medium">
                {activityLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-xs">No administrative actions have been logged yet.</td>
                  </tr>
                ) : (
                  activityLogs.map(log => (
                    <tr id={`log-row-${log.id}`} key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 text-xs text-slate-700 dark:text-slate-350">
                      <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">
                        <span className="px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[10px] font-black uppercase text-indigo-700 dark:text-indigo-300 font-mono">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300 max-w-[400px] break-words">{log.details}</td>
                      <td className="px-6 py-4 font-mono text-slate-400 text-[10px]">{log.operatorEmail}</td>
                      <td className="px-6 py-4 text-right text-slate-400 text-[10px] font-mono select-none">
                        {new Date(log.createdDate).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

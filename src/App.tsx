/**
 * src/App.tsx
 * Top-level application routing switcher, navigation controllers,
 * global layout wrappers, and custom dark theme integrations.
 */

import React from 'react';
import { AppProvider, useApp, PageView } from './context/AppContext.js';
import { ToastContainer } from './components/ToastContainer.js';

// Page Imports
import { HomePage } from './pages/HomePage.js';
import { ServicesDirectory } from './pages/ServicesDirectory.js';
import { ServiceDetailsPage } from './pages/ServiceDetailsPage.js';
import { BookAppointmentPage } from './pages/BookAppointmentPage.js';
import { MyAppointmentsPage } from './pages/MyAppointmentsPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { ProviderRegisterPage } from './pages/ProviderRegisterPage.js';
import { ProviderDashboard } from './pages/ProviderDashboard.js';
import { SuperAdminDashboard } from './pages/SuperAdminDashboard.js';
import { AboutPage } from './pages/AboutPage.js';
import { ContactPage } from './pages/ContactPage.js';

import { 
  Building, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  UserCircle2, 
  ShieldAlert, 
  ExternalLink,
  BookOpen,
  CalendarDays,
  LogOut,
  Mail,
  Users
} from 'lucide-react';

function AppContent() {
  const { currentView, navigate, user, logout, darkMode, toggleDarkMode } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Render active page component
  const renderActivePage = () => {
    switch (currentView) {
      case PageView.HOME:
        return <HomePage />;
      case PageView.DIRECTORY:
        return <ServicesDirectory />;
      case PageView.DETAILS:
        return <ServiceDetailsPage />;
      case PageView.BOOK_APPOINTMENT:
        return <BookAppointmentPage />;
      case PageView.MY_APPOINTMENTS:
        return <MyAppointmentsPage />;
      case PageView.LOGIN:
        return <LoginPage />;
      case PageView.REGISTER:
        return <RegisterPage />;
      case PageView.PROVIDER_REGISTER:
        return <ProviderRegisterPage />;
      case PageView.PROVIDER_DASHBOARD:
        return <ProviderDashboard />;
      case PageView.ADMIN_DASHBOARD:
        return <SuperAdminDashboard />;
      case PageView.ABOUT:
        return <AboutPage />;
      case PageView.CONTACT:
        return <ContactPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100`}>
      
      {/* 🧭 Top Navigation segment */}
      <header id="main-nav-header" className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo brand */}
          <button 
            id="logo-brand"
            onClick={() => navigate(PageView.HOME)} 
            className="flex items-center gap-2 group cursor-pointer"
          >
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/15 group-hover:scale-105 transition-transform">
              <Building className="w-5 h-5" />
            </div>
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-slate-950 to-slate-800 dark:from-white dark:to-slate-205 bg-clip-text text-transparent">
              LocalLink
            </span>
          </button>

          {/* Desktop navigation items */}
          <nav id="desktop-nav-menu" className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-300">
            <button id="nav-home" onClick={() => navigate(PageView.HOME)} className={`hover:text-indigo-600 cursor-pointer ${currentView === PageView.HOME ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>Home</button>
            <button id="nav-directory" onClick={() => navigate(PageView.DIRECTORY)} className={`hover:text-indigo-600 cursor-pointer ${currentView === PageView.DIRECTORY ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>Services</button>
            <button id="nav-about" onClick={() => navigate(PageView.ABOUT)} className={`hover:text-indigo-600 cursor-pointer ${currentView === PageView.ABOUT ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>About</button>
            <button id="nav-contact" onClick={() => navigate(PageView.CONTACT)} className={`hover:text-indigo-600 cursor-pointer ${currentView === PageView.CONTACT ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>Contact</button>

            {/* Dynamic dashboards */}
            {user?.role === 'customer' && (
              <button 
                id="nav-customer-bookings" 
                onClick={() => navigate(PageView.MY_APPOINTMENTS)} 
                className={`hover:text-indigo-600 flex items-center gap-1 cursor-pointer ${currentView === PageView.MY_APPOINTMENTS ? 'text-indigo-650' : ''}`}
              >
                <CalendarDays className="w-4 h-4 text-indigo-500" /> My Bookings
              </button>
            )}

            {user?.role === 'provider' && (
              <button 
                id="nav-provider-dashboard" 
                onClick={() => navigate(PageView.PROVIDER_DASHBOARD)} 
                className={`text-indigo-600 dark:text-indigo-450 hover:underline flex items-center gap-1 cursor-pointer font-extrabold`}
              >
                <Users className="w-4 h-4" /> Provider Dashboard
              </button>
            )}

            {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'SuperAdmin') && (
              <button 
                id="nav-admin-dashboard" 
                onClick={() => navigate(PageView.ADMIN_DASHBOARD)} 
                className={`text-emerald-600 dark:text-emerald-450 hover:underline flex items-center gap-1 cursor-pointer font-extrabold`}
              >
                <ShieldAlert className="w-4 h-4" /> Super Admin Control
              </button>
            )}
          </nav>

          {/* User auth and dark-theme controls */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Custom Premium Theme toggler */}
            <button
              id="theme-toggler"
              onClick={toggleDarkMode}
              className="p-2 sm:p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 shrink-0 transition-colors cursor-pointer"
              aria-label="Toggle Dark mode theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* User credentials action layout */}
            {user ? (
              <div id="logged-user-strip" className="flex items-center gap-3">
                <div className="flex flex-col items-end text-right">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100 max-w-[120px] truncate">{user.name}</span>
                  <span className="text-[10px] text-slate-400 capitalize font-bold leading-none">{user.role} Partner</span>
                </div>
                
                <button
                  id="action-logout"
                  onClick={logout}
                  className="p-2 border border-slate-150 dark:border-slate-700 bg-white dark:bg-slate-800 text-rose-600 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                  title="Sign Out Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div id="guest-buttons" className="flex items-center gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => navigate(PageView.LOGIN)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-755 hover:bg-slate-50 text-slate-705 dark:text-slate-205 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Log In
                </button>

                <button
                  id="nav-join-btn"
                  onClick={() => navigate(PageView.REGISTER)}
                  className="px-4 py-2 bg-indigo-650 dark:bg-indigo-650 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md transition-colors cursor-pointer"
                >
                  Join (Customer)
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="theme-toggler-mobile"
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-500 border border-slate-100"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              id="mobile-hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-slate-50 dark:bg-slate-805 rounded-xl border border-slate-150 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile menu navigation drawer view */}
        {mobileMenuOpen && (
          <div id="mobile-drawer" className="md:hidden border-t border-slate-100 bg-white dark:bg-slate-900 px-4 py-6 space-y-4 shadow-xl">
            <div className="flex flex-col gap-3 font-bold text-sm text-slate-600">
              <button onClick={() => { navigate(PageView.HOME); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-indigo-600">Home</button>
              <button onClick={() => { navigate(PageView.DIRECTORY); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-indigo-600">Explore Services</button>
              <button onClick={() => { navigate(PageView.ABOUT); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-indigo-600">About Us</button>
              <button onClick={() => { navigate(PageView.CONTACT); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-indigo-600">Contact Channels</button>
              
              {user?.role === 'customer' && (
                <button onClick={() => { navigate(PageView.MY_APPOINTMENTS); setMobileMenuOpen(false); }} className="text-left py-2 text-indigo-600">My Bookings</button>
              )}
              {user?.role === 'provider' && (
                <button onClick={() => { navigate(PageView.PROVIDER_DASHBOARD); setMobileMenuOpen(false); }} className="text-left py-2 text-indigo-600 font-extrabold">Provider Dashboard</button>
              )}
              {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'SuperAdmin') && (
                <button onClick={() => { navigate(PageView.ADMIN_DASHBOARD); setMobileMenuOpen(false); }} className="text-left py-2 text-emerald-600 font-extrabold">Super Admin Panel</button>
              )}
            </div>

            <hr className="border-slate-100" />

            {user ? (
              <div className="flex items-center justify-between">
                <div className="text-xs">
                  <div className="font-bold">{user.name}</div>
                  <div className="text-slate-400 capitalize">{user.role} account</div>
                </div>
                <button 
                  id="mobile-action-logout"
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="px-3 py-1.5 bg-rose-50 text-rose-600 font-bold rounded-xl text-xs"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="mobile-login"
                  onClick={() => { navigate(PageView.LOGIN); setMobileMenuOpen(false); }}
                  className="py-2.5 border border-slate-200 text-center font-bold text-xs rounded-xl"
                >
                  Log In
                </button>
                <button
                  id="mobile-join"
                  onClick={() => { navigate(PageView.REGISTER); setMobileMenuOpen(false); }}
                  className="py-2.5 bg-indigo-600 text-white text-center font-bold text-xs rounded-xl"
                >
                  Join Now
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 🚀 Main Core Body Frame */}
      <main id="main-content-area" className="flex-grow mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {renderActivePage()}
      </main>

      {/* 🔮 Humbler clean platform footer */}
      <footer id="global-footer" className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-12 text-xs text-slate-400 dark:text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">LocalLink Booking Platform</h4>
            <p className="max-w-xs leading-normal">Connecting neighborhood trade professionals, medical offices, tutoring schools, and beauty clinics with immediate, verified slots.</p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <div className="space-y-1.5">
              <span className="font-extrabold text-slate-700 dark:text-slate-350 tracking-wide uppercase">Core Directories</span>
              <div className="flex flex-col gap-1">
                <button onClick={() => navigate(PageView.DIRECTORY, { categoryId: 'cat-hospitals' })} className="hover:text-slate-700 text-left cursor-pointer">Hospitals</button>
                <button onClick={() => navigate(PageView.DIRECTORY, { categoryId: 'cat-salons' })} className="hover:text-slate-700 text-left cursor-pointer">Beauty Salons</button>
                <button onClick={() => navigate(PageView.DIRECTORY, { categoryId: 'cat-plumbers' })} className="hover:text-slate-700 text-left cursor-pointer">Plumbers</button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-extrabold text-slate-700 dark:text-slate-350 tracking-wide uppercase">Company</span>
              <div className="flex flex-col gap-1">
                <button onClick={() => navigate(PageView.ABOUT)} className="hover:text-slate-700 text-left cursor-pointer">About Us</button>
                <button onClick={() => navigate(PageView.CONTACT)} className="hover:text-slate-700 text-left cursor-pointer">Contact Desk</button>
                <button onClick={() => navigate(PageView.PROVIDER_REGISTER)} className="hover:text-slate-700 text-left cursor-pointer font-bold text-indigo-500">Add Business profile</button>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-slate-50 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} LocalLink Platform Inc. All rights reserved. Built with pride under verified licensing terms.</span>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer">Privacy Terms</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Usage Agreement</span>
          </div>
        </div>
      </footer>

      {/* Dynamic Context Notifications container */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

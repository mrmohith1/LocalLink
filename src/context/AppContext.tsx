/**
 * src/context/AppContext.tsx
 * Global application level React Context.
 * Manages Auth session, client-side routing, dark mode, categories, and dynamic toast alerts.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Category } from '../types.js';

export enum PageView {
  HOME = 'home',
  DIRECTORY = 'directory',
  DETAILS = 'details',
  BOOK_APPOINTMENT = 'book_appointment',
  MY_APPOINTMENTS = 'my_appointments',
  LOGIN = 'login',
  REGISTER = 'register',
  PROVIDER_REGISTER = 'provider_register',
  PROVIDER_DASHBOARD = 'provider_dashboard',
  ADMIN_DASHBOARD = 'admin_dashboard',
  ABOUT = 'about',
  CONTACT = 'contact'
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface AppContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  currentView: PageView;
  viewParams: any;
  navigate: (view: PageView, params?: any) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  categories: Category[];
  fetchCategories: () => Promise<void>;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  apiUrl: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<PageView>(PageView.HOME);
  const [viewParams, setViewParams] = useState<any>({});
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const apiUrl = ''; // Use relative requests on the same origin

  // Load user session and theme on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('locallink_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);

        // Sync local user profile with latest database record in Firebase Firestore
        fetch(`${apiUrl}/api/auth/me`, {
          headers: { 'x-user-id': parsedUser.id }
        })
        .then(res => {
          if (res.ok) {
            return res.json();
          } else {
            if (res.status === 401 || res.status === 404 || res.status === 403) {
              console.warn('[Session Sync] User was deleted, suspended, or session invalid. Logging out.');
              setUser(null);
              localStorage.removeItem('locallink_user');
            }
            throw new Error('Sync failed with status: ' + res.status);
          }
        })
        .then(data => {
          if (data && data.user) {
            setUser(data.user);
            localStorage.setItem('locallink_user', JSON.stringify(data.user));
            console.log('[Session Sync] Client-side user details successfully synced with Firebase.');
          }
        })
        .catch(err => {
          console.warn('[Session Sync] Session sync error:', err.message);
        });
      } catch (e) {
        localStorage.removeItem('locallink_user');
      }
    }

    const savedTheme = localStorage.getItem('locallink_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    fetchCategories();
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('locallink_user', JSON.stringify(userData));
    showToast(`Welcome back, ${userData.name}!`, 'success');

    // Automatically navigate to appropriate dashboard on login
    if ((userData.role as string) === 'admin' || (userData.role as string) === 'superadmin') {
      navigate(PageView.ADMIN_DASHBOARD);
    } else if (userData.role === 'provider') {
      navigate(PageView.PROVIDER_DASHBOARD);
    } else {
      navigate(PageView.HOME);
    }
  };

  const logout = () => {
    showToast('Logged out successfully.', 'info');
    setUser(null);
    localStorage.removeItem('locallink_user');
    navigate(PageView.HOME);
  };

  const navigate = (view: PageView, params: any = {}) => {
    setCurrentView(view);
    setViewParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const newVal = !prev;
      if (newVal) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('locallink_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('locallink_theme', 'light');
      }
      return newVal;
    });
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Automatically dismiss after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider value={{
      user,
      login,
      logout,
      currentView,
      viewParams,
      navigate,
      darkMode,
      toggleDarkMode,
      categories,
      fetchCategories,
      toasts,
      showToast,
      removeToast,
      apiUrl
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

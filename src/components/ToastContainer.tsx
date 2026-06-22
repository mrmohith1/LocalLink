/**
 * src/components/ToastContainer.tsx
 * Bottom-right notification toaster driven by React context and motion animations.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.js';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div id="toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => {
          let bgColor = 'bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700';
          let textColor = 'text-slate-800 dark:text-slate-200';
          let icon = <Info className="w-5 h-5 text-indigo-500" />;

          if (toast.type === 'success') {
            bgColor = 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/45 dark:border-emerald-800/60';
            textColor = 'text-emerald-900 dark:text-emerald-100';
            icon = <CheckCircle className="w-5 h-5 text-emerald-500" />;
          } else if (toast.type === 'error') {
            bgColor = 'bg-rose-50 border-rose-100 dark:bg-rose-950/45 dark:border-rose-800/60';
            textColor = 'text-rose-900 dark:text-rose-100';
            icon = <AlertTriangle className="w-5 h-5 text-rose-500" />;
          }

          return (
            <motion.div
              id={`toast-${toast.id}`}
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg pointer-events-auto ${bgColor} ${textColor}`}
            >
              <div className="flex-shrink-0 mt-0.5">{icon}</div>
              <div className="flex-1 text-sm font-medium leading-normal prose dark:prose-invert">
                {toast.message}
              </div>
              <button
                id={`toast-close-${toast.id}`}
                onClick={() => removeToast(toast.id)}
                className="flex-shrink-0 p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 transition-colors"
                aria-label="Dismiss toast"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

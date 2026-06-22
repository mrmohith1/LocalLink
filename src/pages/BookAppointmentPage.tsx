/**
 * src/pages/BookAppointmentPage.tsx
 * Calendar selection, custom notes description input, and online booking finalization.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { ServiceProvider } from '../types.js';
import { Calendar, User, Clock, FileText, CheckCircle2, ArrowLeft, Building2 } from 'lucide-react';

export const BookAppointmentPage: React.FC = () => {
  const { viewParams, navigate, user, showToast } = useApp();
  const providerId = viewParams.providerId;

  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [appointmentDate, setAppointmentDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const SLOTS = [
    "09:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "13:00 - 14:00",
    "14:00 - 15:00",
    "15:00 - 16:00",
    "16:00 - 17:00",
  ];

  useEffect(() => {
    if (!providerId) {
      showToast('No provider specified for booking.', 'error');
      navigate(PageView.DIRECTORY);
      return;
    }

    const fetchProvider = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/services/${providerId}`);
        if (res.ok) {
          const data = await res.json();
          setProvider(data);
        } else {
          showToast('Failed to load provider info.', 'error');
          navigate(PageView.DIRECTORY);
        }
      } catch (err) {
        console.error(err);
        showToast('Error loading booking provider.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProvider();

    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setAppointmentDate(tomorrow.toISOString().split('T')[0]);
  }, [providerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('Please login with your customer account to complete online booking.', 'info');
      navigate(PageView.LOGIN, { redirectBack: PageView.BOOK_APPOINTMENT, redirectParams: { providerId } });
      return;
    }

    if (!appointmentDate) {
      showToast('Please choose an appointment date.', 'error');
      return;
    }

    if (!selectedSlot) {
      showToast('Please select an available hourly time-slot.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          providerId,
          appointmentDate,
          timeSlot: selectedSlot,
          notes
        })
      });

      if (res.ok) {
        showToast('Appointment proposal submitted! Awaiting administrator approval.', 'success');
        navigate(PageView.MY_APPOINTMENTS);
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to place appointment.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error placing appointment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div id="booking-loading" className="py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto animate-bounce"></div>
        <p className="text-slate-5050 dark:text-slate-400 font-bold">Summoning business calendar details...</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div id="booking-empty" className="text-center py-20">
        <p className="text-slate-500">Service listing not found.</p>
        <button id="return-search" onClick={() => navigate(PageView.DIRECTORY)} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded">
          Return to Service Listings
        </button>
      </div>
    );
  }

  return (
    <div id="book-appointment-page" className="max-w-3xl mx-auto space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Back button */}
      <div>
        <button
          id="back-to-provider"
          onClick={() => navigate(PageView.DETAILS, { id: providerId })}
          className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile Details</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-xl overflow-hidden pb-8">
        
        {/* Banner with logo & provider stats context */}
        <div className="bg-slate-900 text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="px-2.5 py-1 bg-indigo-600 rounded-md text-slate-100 text-xs font-bold uppercase">
              Schedule Securely
            </span>
            <h1 className="text-xl md:text-2xl font-black">
              Book Appointment
            </h1>
            <p className="text-slate-350 text-xs md:text-sm flex items-center gap-1.5 opacity-80">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span>With {provider.serviceName}</span>
            </p>
          </div>

          <div className="flex-shrink-0 flex items-center gap-3">
            <img 
              src={provider.imageUrl} 
              alt={provider.serviceName}
              className="w-12 h-12 rounded-xl object-cover border border-white/20"
            />
            <div className="text-xs">
              <div className="font-bold">{provider.city}</div>
              <div className="opacity-75">{provider.workingHours}</div>
            </div>
          </div>
        </div>

        {/* Access validation alert if not logged in */}
        {!user && (
          <div id="booking-guest-banner" className="m-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-xs md:text-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="font-medium">
              You are booking as a potential guest. You must log in or register before submitting the booking so you can track progress.
            </span>
            <button
              id="booking-redirect-login"
              onClick={() => navigate(PageView.LOGIN)}
              className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer"
            >
              Log In Now
            </button>
          </div>
        )}

        <form id="appointment-booking-form" onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Step 1: Appointment Date */}
            <div className="space-y-2">
              <label htmlFor="booking-date" className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <span>1. Choose Appointment Date</span>
              </label>
              <input
                id="booking-date"
                type="date"
                required
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
              />
              <p className="text-xs text-slate-400">Available Monday through Sunday based on provider clinic hours.</p>
            </div>

            {/* Step 2: Time slot selection */}
            <div className="space-y-2">
              <label id="booking-time-label" className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-500" />
                <span>2. Select Hourly Time Slot</span>
              </label>

              <div id="booking-time-grid" className="grid grid-cols-2 gap-2">
                {SLOTS.map((slot) => (
                  <button
                    id={`slot-button-${slot.replace(/\s+/g, '')}`}
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Description Notes for provider */}
          <div className="space-y-2">
            <label htmlFor="booking-notes" className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-emerald-500" />
              <span>3. Specific Requests or Symptoms (Optional)</span>
            </label>
            <textarea
              id="booking-notes"
              rows={4}
              placeholder="e.g. Please note that I need assistance with kitchen sink pipe inspection. Any previous consultation details, doctor referrals, or specific hair trimmer preferences..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          {/* Interactive submit button */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-705 flex justify-end">
            <button
              id="submit-booking-action"
              type="submit"
              disabled={submitting}
              className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/35 transition-all text-sm flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Securing Calendar Slot...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm and Schedule Booking</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * src/pages/ContactPage.tsx
 * Support channel, FAQ, and email submission sheet.
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { Mail, Phone, MapPin, Send, HelpCircle, ArrowRight } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { showToast } = useApp();

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formMessage) {
      showToast('Please fulfill all support ticket fields.', 'error');
      return;
    }

    setSubmitting(true);
    // Simulate API dispatch latency
    setTimeout(() => {
      showToast('Your support message has been logged! Our team will contact you shortly.', 'success');
      setFormName('');
      setFormEmail('');
      setFormMessage('');
      setSubmitting(false);
    }, 1200);
  };

  const FAQS = [
    { q: "Is booking free on LocalLink?", a: "Yes absolutely. We charge zero commissions or convenience fees on scheduled clinic or trade slots." },
    { q: "How long until my appointment is approved?", a: "Most service providers review schedule requests within 2-4 business hours. You'll see real-time updates inside your Customer Portal." },
    { q: "Can I cancel a scheduled appointment?", a: "Yes, you can cancel any pending or confirmed booking directly from your 'My Bookings' page with one click." }
  ];

  return (
    <div id="contact-page" className="max-w-4xl mx-auto space-y-12 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Title */}
      <section id="contact-intro" className="text-center space-y-2 max-w-xl mx-auto py-4">
        <h1 className="text-3xl font-black text-slate-905 dark:text-white leading-tight">
          How can we help you?
        </h1>
        <p className="text-slate-500 text-sm">
          Have critical bugs, credential questions, listings inquiries or partnership proposals? Drop our support specialists a ticket.
        </p>
      </section>

      {/* Grid: Details vs Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Left side details */}
        <section id="contact-details" className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm uppercase text-slate-400 dark:text-slate-500 tracking-wider">Office Information</h3>
            
            <div className="space-y-4 text-sm font-medium">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">Support Mailbox</div>
                  <div className="text-slate-900 dark:text-white">support@locallink.com</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">Hotline phone</div>
                  <div className="text-slate-900 dark:text-white">555-0900 (Mon - Sun 24/7)</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">HQ Location</div>
                  <div className="text-slate-900 dark:text-white">90 Velocity Ring Road, Metro City</div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQs micro list */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base">Frequently Asked Questions</h4>
            
            <div id="faq-accordions" className="space-y-3">
              {FAQS.map((faq, i) => (
                <div key={i} className="bg-slate-50 dark:bg-slate-800/40 border border-slate-150 p-4 rounded-xl space-y-1.5 dark:border-slate-800">
                  <div className="font-bold text-slate-900 dark:text-white text-xs md:text-sm flex items-center gap-1">
                    <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0" /> {faq.q}
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed italic">
                    "{faq.a}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right side interactive Form */}
        <section id="contact-form-panel">
          <form id="contact-ticket-form" onSubmit={handleContactSubmit} className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl space-y-5 text-sm">
            <h3 className="font-bold text-slate-950 dark:text-white text-lg">Leave a ticket message</h3>

            <div className="space-y-1">
              <label htmlFor="contact-form-name" className="text-xs font-bold text-slate-500">FullName</label>
              <input
                id="contact-form-name"
                type="text"
                required
                placeholder="e.g. Nicola Tesla"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-205 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="contact-form-email" className="text-xs font-bold text-slate-500">Communicative Email</label>
              <input
                id="contact-form-email"
                type="email"
                required
                placeholder="you@example.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-205 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="contact-form-msg" className="text-xs font-bold text-slate-500">Your message thoughts</label>
              <textarea
                id="contact-form-msg"
                rows={4}
                required
                placeholder="How can we assist? Describe error codes or general feedback..."
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-205 dark:border-slate-755 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              id="submit-contact-form"
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Sending Ticket...' : 'Dispatch Ticket'}</span>
            </button>
          </form>
        </section>

      </div>
    </div>
  );
};

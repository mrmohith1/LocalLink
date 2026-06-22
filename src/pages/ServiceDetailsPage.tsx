/**
 * src/pages/ServiceDetailsPage.tsx
 * In-depth review, details directory showcase, listing contact options,
 * and user reviews with rating submission flow.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { ServiceProvider, Review } from '../types.js';
import { 
  Building, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star, 
  MessageSquare,
  ArrowLeft,
  CalendarDays,
  UserCheck,
  Award
} from 'lucide-react';

export const ServiceDetailsPage: React.FC = () => {
  const { viewParams, navigate, user, showToast, categories } = useApp();
  const providerId = viewParams.id;

  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // New Review Form State
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProviderAndReviews = async () => {
    if (!providerId) return;
    try {
      setLoading(true);

      // Fetch Provider Details
      const provRes = await fetch(`/api/services/${providerId}`);
      if (provRes.ok) {
        const provData = await provRes.json();
        setProvider(provData);
      } else {
        showToast('Provider profile not found.', 'error');
        navigate(PageView.DIRECTORY);
        return;
      }

      // Fetch Reviews
      const revRes = await fetch(`/api/reviews/${providerId}`);
      if (revRes.ok) {
        const revData = await revRes.json();
        setReviews(revData);
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading listing specifics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviderAndReviews();
  }, [providerId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in or register to submit a rating!', 'info');
      navigate(PageView.LOGIN);
      return;
    }

    if (!reviewComment.trim()) {
      showToast('Please enter review thoughts or comments.', 'error');
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          providerId,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      if (res.ok) {
        showToast('Review posted successfully! Thank you.', 'success');
        setReviewComment('');
        setReviewRating(5);
        // Refresh provider & review list to update rating
        await fetchProviderAndReviews();
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to submit review.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error submitting review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div id="details-loading" className="py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-500 font-semibold">Retrieving provider specifics...</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div id="provider-details-empty" className="text-center py-20">
        <p className="text-slate-500">Service listing details could not be found.</p>
        <button id="go-back-search" onClick={() => navigate(PageView.DIRECTORY)} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded">
          Return to Service Listings
        </button>
      </div>
    );
  }

  const categoryName = categories.find(c => c.id === provider.categoryId)?.name || 'Service';

  // Static recommended slots
  const DEFAULT_SLOTS = [
    "09:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "13:00 - 14:00",
    "14:00 - 15:00",
    "15:00 - 16:00",
    "16:00 - 17:00",
  ];

  return (
    <div id="service-details-page" className="space-y-8 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Dynamic Back button link */}
      <div>
        <button
          id="back-to-directory"
          onClick={() => navigate(PageView.DIRECTORY)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </button>
      </div>

      {/* Main Grid: Info card and schedule sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left main: Profile context block */}
        <section id="details-left" className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 overflow-hidden shadow-md">
            
            {/* Cover Image styling */}
            <div className="relative h-64 md:h-80 bg-slate-900">
              <img 
                src={provider.imageUrl} 
                alt={provider.serviceName} 
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <span className="px-3 py-1 bg-indigo-600 text-white rounded-md text-xs font-bold uppercase tracking-wider">
                  {categoryName}
                </span>

                <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-normal drop-shadow-md">
                  {provider.serviceName}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-slate-200">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-indigo-400" />
                    <span>{provider.address}, {provider.city}</span>
                  </div>
                  <div>•</div>
                  <div className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-4 h-4 fill-current text-amber-400" />
                    <span>{provider.rating || '5.0'} ({reviews.length} customer feedback)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* General About Description of the service */}
            <div className="p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  About the Service
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm md:text-base prose dark:prose-invert">
                  {provider.description || "No complete description has been provided by the administrator yet. Rest assured, this is a fully verified LocalLink partner. Contact them for specific service terms, pricing estimates, and specialty inquiries using the phone number or active clinic email listed."}
                </p>
              </div>

              {/* Service details lists */}
              <div id="service-metadata-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 text-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">Phone contact</div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold">{provider.phone}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">Business Email</div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold underline underline-offset-2">{provider.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">Daily Trading Hours</div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold">{provider.workingHours}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex-shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">Platform Status</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-1">
                      <UserCheck className="w-4 h-4" />
                      <span>{provider.status} Profile</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews section context */}
          <div id="reviews-block" className="space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-500" />
              <span>Customer Reviews & Ratings ({reviews.length})</span>
            </h3>

            {/* List Reviews */}
            <div id="reviews-list" className="space-y-4">
              {reviews.length === 0 ? (
                <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-slate-500 text-sm border border-slate-100 dark:border-slate-800">
                  No ratings are available for this partner yet. Be the first to tell others about your experience!
                </div>
              ) : (
                reviews.map(rev => (
                  <div 
                    id={`review-item-${rev.id}`}
                    key={rev.id} 
                    className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {rev.customerName || 'Anonymous Customer'}
                      </div>
                      <div className="flex gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star 
                            key={idx} 
                            className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-600'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm italic">
                      "{rev.comment}"
                    </p>
                    <div className="text-xs text-slate-400 dark:text-slate-500">
                      Posted on {new Date(rev.createdDate).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Write a review form (Available to Customer users or guests with prompt) */}
            <form id="write-review-form" onSubmit={handleReviewSubmit} className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-inner space-y-4">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500" /> Share your experience
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="space-y-1">
                  <label htmlFor="review-rating-select" className="text-xs font-bold text-slate-500 dark:text-slate-400">Rating Stars</label>
                  <select
                    id="review-rating-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="5">5 Stars (Excellent)</option>
                    <option value="4">4 Stars (Good)</option>
                    <option value="3">3 Stars (Average)</option>
                    <option value="2">2 Stars (Fair)</option>
                    <option value="1">1 Star (Poor)</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="review-comment-input" className="text-xs font-bold text-slate-500 dark:text-slate-400">Your Feedback Comment</label>
                  <input
                    id="review-comment-input"
                    type="text"
                    placeholder="Describe how the appointment or general communication went..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  id="submit-review-btn"
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors shrink-0 cursor-pointer"
                >
                  {submittingReview ? 'Posting...' : 'Submit Profile Review'}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Right side: Appointment Action sidebar card */}
        <aside id="details-right" className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-lg space-y-6">
            <h3 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-500" />
              <span>Available Slots</span>
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Listed below are the operational clinic slots. Select "Book Appointment Online" to specify dates, notes, and finalize confirmation.
            </p>

            <div id="service-slots-list" className="grid grid-cols-2 gap-2">
              {DEFAULT_SLOTS.map((slot, i) => (
                <div 
                  key={i} 
                  className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-lg text-center text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {slot}
                </div>
              ))}
            </div>

            <button
              id="details-book-appointment-btn"
              onClick={() => navigate(PageView.BOOK_APPOINTMENT, { providerId: provider.id })}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/30 text-sm text-center flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" /> Book Appointment Online
            </button>
          </div>
        </aside>

      </div>
    </div>
  );
};

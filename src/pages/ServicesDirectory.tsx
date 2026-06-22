/**
 * src/pages/ServicesDirectory.tsx
 * The main search, filter, and browse catalog of verified service providers.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { ServiceProvider } from '../types.js';
import { 
  Building, 
  MapPin, 
  Search, 
  Star, 
  Phone, 
  Mail, 
  Clock, 
  ChevronRight, 
  SlidersHorizontal, 
  RefreshCw,
  Sparkles
} from 'lucide-react';

export const ServicesDirectory: React.FC = () => {
  const { categories, navigate, viewParams, showToast } = useApp();
  const [services, setServices] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCat, setSelectedCat] = useState<string>(viewParams.categoryId || 'all');
  const [searchQuery, setSearchQuery] = useState<string>(viewParams.search || '');
  const [cityQuery, setCityQuery] = useState<string>(viewParams.city || '');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    // If viewParams change, update our filters.
    if (viewParams.categoryId) setSelectedCat(viewParams.categoryId);
    if (viewParams.search !== undefined) setSearchQuery(viewParams.search);
    if (viewParams.city !== undefined) setCityQuery(viewParams.city);
  }, [viewParams]);

  const fetchFilteredServices = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCat && selectedCat !== 'all') params.append('categoryId', selectedCat);
      if (searchQuery) params.append('search', searchQuery);
      if (cityQuery) params.append('city', cityQuery);

      const res = await fetch(`/api/services?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      } else {
        showToast('Failed to pull directory listings.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error updating directories filter.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredServices();
  }, [selectedCat, searchQuery, cityQuery]);

  const clearFilters = () => {
    setSelectedCat('all');
    setSearchQuery('');
    setCityQuery('');
    navigate(PageView.DIRECTORY, {});
    showToast('Filters reset.', 'info');
  };

  return (
    <div id="directory-page" className="space-y-6 pb-12 animate-fade-in text-slate-800 dark:text-slate-100">
      {/* Page Header */}
      <div id="dir-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">
            Discover Verified Local Services
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Find nearby top specialists, trade professionals, and local agencies ready to serve you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="toggle-filters-mobile"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm font-bold shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
            <span>Filters</span>
          </button>

          <button
            id="reset-filters"
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* SIDEBAR FILTERS - DESKTOP */}
        <aside id="desktop-filters" className="hidden md:block w-72 flex-shrink-0 space-y-6">
          {/* Quick Find Bar */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Search Filters
            </h3>

            {/* Keyword */}
            <div className="space-y-1.5">
              <label htmlFor="search-input-side" className="text-xs font-bold text-slate-500 dark:text-slate-400">Search Keywords</label>
              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  id="search-input-side"
                  type="text"
                  placeholder="e.g. Master, Dr."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <label htmlFor="city-input-side" className="text-xs font-bold text-slate-500 dark:text-slate-400">City / Location</label>
              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl">
                <MapPin className="w-4 h-4 text-indigo-500" />
                <input
                  id="city-input-side"
                  type="text"
                  placeholder="e.g. Volt City"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Categories select list */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/80 shadow-md">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Service Categories
            </h3>

            <div id="side-category-buttons" className="space-y-1">
              <button
                id="cat-button-all"
                onClick={() => setSelectedCat('all')}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-xl text-left font-semibold transition-colors cursor-pointer ${
                  selectedCat === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                }`}
              >
                <span>All Categories</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {categories.map((cat) => (
                <button
                  id={`cat-button-${cat.id}`}
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-xl text-left font-semibold transition-colors cursor-pointer ${
                    selectedCat === cat.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* MOBILE FILTERS DRAWER (COLLAPSIBLE) */}
        {showMobileFilters && (
          <div id="mobile-filters-drawer" className="md:hidden block bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-150 dark:border-slate-700 shadow-xl space-y-4">
            <h3 className="font-extrabold text-slate-900 dark:text-white">Active Filters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="search-input-mobile" className="text-xs font-bold text-slate-500">Search</label>
                <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl mt-1">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    id="search-input-mobile"
                    type="text"
                    placeholder="Search keywords"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="city-input-mobile" className="text-xs font-bold text-slate-500">City</label>
                <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl mt-1">
                  <MapPin className="w-4 h-4 text-indigo-500" />
                  <input
                    id="city-input-mobile"
                    type="text"
                    placeholder="City"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="category-select-mobile" className="text-xs font-bold text-slate-500">Category</label>
              <select
                id="category-select-mobile"
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <button
              id="apply-filters-mobile"
              onClick={() => setShowMobileFilters(false)}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold cursor-pointer"
            >
              Apply Filter Parameters
            </button>
          </div>
        )}

        {/* LISTINGS CONTAINER */}
        <div className="flex-1 space-y-6">
          {loading ? (
            <div id="directory-loading" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[1, 2, 4].map(n => (
                <div key={n} className="bg-slate-100 dark:bg-slate-800 h-64 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div id="no-services-found" className="text-center p-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-4">
              <div className="p-4 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Verified Listings Found</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md text-sm">
                We couldn't find any approved service listings matching your selected filter. Try clearing filters or revising your query search terms.
              </p>
              <button
                id="clear-all-filters-btn"
                onClick={clearFilters}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/35 cursor-pointer"
              >
                Refresh & Clear Filter Set
              </button>
            </div>
          ) : (
            <div id="services-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {services.map((prov) => {
                const categoryName = categories.find(c => c.id === prov.categoryId)?.name || 'Service';
                const isPending = prov.status === 'Pending';
                const isSuspended = prov.status === 'Suspended';

                return (
                  <div
                    id={`service-card-${prov.id}`}
                    key={prov.id}
                    className="flex flex-col bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200 group relative"
                  >
                    {/* Status badge overlays if not approved */}
                    {(isPending || isSuspended) && (
                      <div className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-xs font-bold shadow-md bg-rose-600 text-white">
                        {prov.status}
                      </div>
                    )}

                    {/* Image Header wrapper */}
                    <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
                      <img
                        src={prov.imageUrl}
                        alt={prov.serviceName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-amber-400 text-xs font-bold shadow-md">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{prov.rating || '5.0'}</span>
                      </div>
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-indigo-600 text-white text-xs font-extrabold tracking-wide uppercase">
                        {categoryName}
                      </div>
                    </div>

                    {/* Core description details */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{prov.city}</span>
                        </div>
                        <h3 className="font-extrabold text-slate-900 dark:text-white line-clamp-1">
                          {prov.serviceName}
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2">
                          {prov.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-indigo-500/80" />
                            <span>{prov.workingHours}</span>
                          </div>
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">Verified Partner</span>
                        </div>

                        {/* Booking or Details button trigger */}
                        <div className="flex gap-2 pt-1">
                          <button
                            id={`details-button-${prov.id}`}
                            onClick={() => navigate(PageView.DETAILS, { id: prov.id })}
                            className="flex-1 py-2 text-center bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 dark:hover:bg-slate-650 transition-colors cursor-pointer"
                          >
                            Explore Details
                          </button>
                          
                          <button
                            id={`book-button-${prov.id}`}
                            onClick={() => navigate(PageView.BOOK_APPOINTMENT, { providerId: prov.id })}
                            className="flex-1 py-2 text-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/10 cursor-pointer"
                          >
                            Book Online
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

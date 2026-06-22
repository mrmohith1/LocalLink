/**
 * src/pages/HomePage.tsx
 * Visually arresting, professional home screen for LocalLink.
 */

import React, { useState, useEffect } from 'react';
import { useApp, PageView } from '../context/AppContext.js';
import { ServiceProvider } from '../types.js';
import { 
  Building, 
  MapPin, 
  Search, 
  Sparkles, 
  CalendarDays, 
  ShieldCheck, 
  Users, 
  Star,
  ArrowRight,
  TrendingUp,
  Cpu,
  BookmarkCheck
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { categories, navigate, showToast } = useApp();
  const [featured, setFeatured] = useState<ServiceProvider[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch random approved providers as featured
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/services');
        if (res.ok) {
          const data = await res.json();
          // Filter only approved ones
          const approved = data.filter((p: any) => p.status === 'Approved');
          setFeatured(approved.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching featured services:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery && !cityQuery) {
      showToast('Please enter a service name or city to search.', 'info');
      return;
    }
    navigate(PageView.DIRECTORY, { search: searchQuery, city: cityQuery });
  };

  const handleCategoryClick = (catId: string) => {
    navigate(PageView.DIRECTORY, { categoryId: catId });
  };

  return (
    <div className="space-y-16 pb-12 animate-fade-in">
      {/* 🚀 Hero Section */}
      <section id="hero-section" className="relative overflow-hidden rounded-3xl bg-slate-900 text-white py-16 md:py-24 px-6 md:px-12 shadow-2xl">
        {/* Subtle glowing mesh background */}
        <div className="absolute inset-0 bg-radial-[circle_at_top_right] from-indigo-500/20 via-transparent to-transparent opacity-60"></div>
        
        <div className="relative mx-auto max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Book local high-quality services instantly
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            Find & Book the <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-indigo-300 bg-clip-text text-transparent">Best Local Services</span>
          </h1>
          
          <p className="mx-auto max-w-2xl text-slate-300 text-lg md:text-xl">
            Connect directly with verified hospitals, salons, plumbers, mechanics, and tutors. Scheduling made stress-free with zero additional fees.
          </p>

          {/* Search bar */}
          <form id="hero-search-form" onSubmit={handleSearch} className="mx-auto max-w-3xl flex flex-col md:flex-row gap-3 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/15 shadow-xl">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-800/85 rounded-xl border border-slate-700">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input 
                id="search-input"
                type="text" 
                placeholder="What service do you need? (e.g. Salon, Doctor)" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-white focus:outline-none placeholder-slate-400 text-sm md:text-base"
              />
            </div>

            <div className="md:w-1/3 flex items-center gap-2 px-3 py-2 bg-slate-800/85 rounded-xl border border-slate-700">
              <MapPin className="w-5 h-5 text-indigo-400 flex-shrink-0" />
              <input 
                id="city-input"
                type="text" 
                placeholder="City/Region" 
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                className="w-full bg-transparent border-none text-white focus:outline-none placeholder-slate-400 text-sm md:text-base"
              />
            </div>

            <button 
              id="search-submit"
              type="submit" 
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white font-semibold transition-all duration-200 active:scale-95 shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              Discover
            </button>
          </form>

          <div id="quick-links" className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-2 flex-wrap">
            <span className="font-semibold text-slate-300">Popular:</span>
            <button id="quick-link-hospitals" type="button" onClick={() => handleCategoryClick('cat-hospitals')} className="hover:text-white underline decoration-indigo-400 underline-offset-4">Hospitals</button>
            <span>•</span>
            <button id="quick-link-salons" type="button" onClick={() => handleCategoryClick('cat-salons')} className="hover:text-white underline decoration-indigo-400 underline-offset-4">Salons</button>
            <span>•</span>
            <button id="quick-link-plumbers" type="button" onClick={() => handleCategoryClick('cat-plumbers')} className="hover:text-white underline decoration-indigo-400 underline-offset-4">Plumbers</button>
            <span>•</span>
            <button id="quick-link-electricians" type="button" onClick={() => handleCategoryClick('cat-electricians')} className="hover:text-white underline decoration-indigo-400 underline-offset-4">Electricians</button>
          </div>
        </div>
      </section>

      {/* 📂 Category Section */}
      <section id="categories-section" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Browse by Industry Category
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl">
              Instant access to expert professionals, specialty centers, and local trade masters.
            </p>
          </div>
          <button 
            id="all-categories-btn"
            onClick={() => navigate(PageView.DIRECTORY)} 
            className="group inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Explore all directories <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div id="category-grid" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => {
            // Pick appropriate static icons
            let bgStyle = "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400";
            if (cat.id.includes('hospital') || cat.id.includes('clinic') || cat.id.includes('pharmacy')) {
              bgStyle = "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400";
            } else if (cat.id.includes('electric') || cat.id.includes('plumber') || cat.id.includes('mech') || cat.id.includes('homeserv')) {
              bgStyle = "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400";
            } else if (cat.id.includes('salon')) {
              bgStyle = "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/40 dark:text-fuchsia-400";
            } else if (cat.id.includes('tutor')) {
              bgStyle = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400";
            }

            return (
              <button
                id={`category-card-${cat.id}`}
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className="group flex flex-col items-center justify-center p-6 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/80 hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500 transition-all duration-200 cursor-pointer"
              >
                <div className={`p-4 rounded-xl mb-3 group-hover:scale-110 transition-transform ${bgStyle}`}>
                  <Building className="w-6 h-6" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-100 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {cat.name}
                </span>
                <span className="text-xs text-slate-400 mt-1">Book Online</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 🌟 Featured Providers Section */}
      <section id="featured-section" className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Featured Service Providers
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Highly rated service destinations voted by our community.
          </p>
        </div>

        {loading ? (
          <div id="featured-loading" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-100 dark:bg-slate-800 h-72 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div id="no-featured" className="text-center p-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-slate-500 border border-slate-100 dark:border-slate-700">
            No featured services available at the moment.
          </div>
        ) : (
          <div id="featured-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((prov) => (
              <div
                id={`featured-card-${prov.id}`}
                key={prov.id}
                className="group flex flex-col bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200"
              >
                {/* Image & rating overlay */}
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img 
                    src={prov.imageUrl} 
                    alt={prov.serviceName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/85 text-amber-400 text-xs font-bold shadow-md">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{prov.rating || '5.0'}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-indigo-600 text-white text-xs font-semibold tracking-wide uppercase">
                    {categories.find(c => c.id === prov.categoryId)?.name || 'Service'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{prov.city}</span>
                    </div>
                    <h3 className="font-bold text-slate-950 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {prov.serviceName}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2">
                      {prov.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Hours: </span>{prov.workingHours}
                    </div>

                    <button
                      id={`view-featured-${prov.id}`}
                      onClick={() => navigate(PageView.DETAILS, { id: prov.id })}
                      className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-950 dark:text-indigo-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 🛡️ Explaining LocalLink Service Quality */}
      <section id="why-choose-us" className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-slate-50 dark:bg-slate-800/40 p-8 md:p-12 rounded-3xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
            <CalendarDays className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Instant Appointments</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Say goodbye to endless phone calls and busy lines. View real-time slots and book and secure dates in seconds.
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Verified Businesses</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            We review and approve every vendor with Super Admin verification, ensuring licenses, photos, and contacts remain authentic.
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl w-fit">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Transparent Reviews</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Read experience reports uploaded by genuine customers. Leave absolute feedback directly on provider profiles.
          </p>
        </div>
      </section>

      {/* 💼 Provider Registration Promotion Banner */}
      <section id="provider-cta" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-8 md:p-12 shadow-xl border border-indigo-500/20">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 hidden md:block">
          <Building className="w-full h-full object-contain text-indigo-400" />
        </div>
        
        <div className="relative max-w-2xl space-y-6">
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
            Are you a service provider?
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            Grow your business with LocalLink Booking Manager
          </h2>
          <p className="text-indigo-200 text-base md:text-lg">
            Register your company/profile, list your active categories, custom-configure your daily hours, receive alerts, and process patient or customer orders instantly.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              id="cta-join-provider"
              onClick={() => navigate(PageView.PROVIDER_REGISTER)}
              className="px-6 py-3 bg-white text-indigo-950 font-bold hover:bg-indigo-50 rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              Sign Up as Service Provider <ArrowRight className="w-4 h-4" />
            </button>
            <button
              id="cta-about-us"
              onClick={() => navigate(PageView.ABOUT)}
              className="px-6 py-3 bg-slate-800/80 hover:bg-slate-800 text-indigo-200 border border-slate-700 hover:text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

import React, { useState, useEffect, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import {
  Calendar, Users, Award, MapPin, TrendingUp, Play,
  Sparkles, ArrowRight, ShieldCheck, Heart, Globe2, Gift, BarChart3
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getPlatformStats, getEvents } from '../../services/eventService';
import StatSkeleton from '../../components/ui/StatSkeleton';
import HeroGlobe from '../../components/ui/HeroGlobe';

const LandingPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getPlatformStats()
      .then((data) => { if (!cancelled && data) setStats(data); })
      .finally(() => { if (!cancelled) setStatsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getEvents()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setTrendingEvents(list.filter((e) => e.trending).slice(0, 3));
        }
      })
      .finally(() => { if (!cancelled) setTrendingLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <main className="relative w-full min-h-screen overflow-x-hidden bg-[#020617] text-slate-200">
      
      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background dark gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-[#020617] to-[#020617]" />
        
        {/* R3F Canvas for the Interactive Globe */}
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <Suspense fallback={null}>
              <HeroGlobe />
            </Suspense>
          </Canvas>
          {/* Subtle overlay to blend globe with background */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#020617]/50 to-[#020617] pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 flex flex-col items-center text-center mt-12">
          
          {/* Web3 style badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold tracking-wide backdrop-blur-md mb-8 animate-fade-in-up">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            Next-Gen Volunteer Ecosystem
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight mb-6 tracking-tight drop-shadow-2xl">
            Empower the{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
              Future
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 leading-relaxed max-w-2xl mb-10 font-medium tracking-wide">
            A decentralized approach to planetary impact. Connect with NGOs, track real-time volunteering data, and build a measurable legacy of positive change.
          </p>

          <div className="flex flex-col sm:flex-row gap-5">
            <Link
              to="/events"
              className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-emerald-500 text-slate-950 font-bold rounded-xl overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-[150%] skew-x-[-20deg] group-hover:animate-shine" />
              <span>Launch App</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            
            <a
              href="#impact"
              className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-slate-800/50 hover:bg-slate-800 text-white font-semibold rounded-xl border border-slate-700 backdrop-blur-md transition-all hover:border-emerald-500/50"
            >
              <Globe2 className="w-5 h-5 text-emerald-400" />
              View Protocol Impact
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════ IMPACT STATS ═══════════════ */}
      <section id="impact" className="py-24 sm:py-32 relative z-10 border-t border-slate-800/50 bg-[#020617]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-4">
              Protocol{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                Metrics
              </span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Live data visualization of our decentralized community impact.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {statsLoading ? (
              [1, 2, 3, 4].map((i) => <StatSkeleton key={i} />)
            ) : stats ? (
              <>
                <StatCard icon={<Calendar className="w-6 h-6" />} value={stats.totalEvents ?? 0} label="Active Missions" />
                <StatCard icon={<Users className="w-6 h-6" />} value={stats.totalVolunteers ?? 0} label="Network Users" />
                <StatCard icon={<Award className="w-6 h-6" />} value={stats.totalAttendanceMarked ?? 0} label="Proof of Work (hrs)" />
                <StatCard icon={<MapPin className="w-6 h-6" />} value={stats.citiesCovered ?? 0} label="Nodes (Cities)" />
              </>
            ) : null}
          </div>
        </div>
      </section>

      {/* ═══════════════ CORE FEATURES ═══════════════ */}
      <section id="features" className="py-24 sm:py-32 px-4 sm:px-6 relative bg-slate-950">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-4">
              System{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">
                Architecture
              </span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Next-generation tools built for operational efficiency and maximum community engagement.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className={`group relative bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 overflow-hidden hover:border-emerald-500/50 transition-colors duration-500 ${i === 0 ? 'md:row-span-2 flex flex-col justify-center' : ''}`}
              >
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 via-teal-500/0 to-emerald-500/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
                
                <div className={`w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 mb-6 shadow-[0_0_15px_rgba(20,184,166,0.15)] group-hover:shadow-[0_0_25px_rgba(20,184,166,0.3)] transition-all`}>
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3 tracking-wide">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
                
                {/* Decorative circuit lines */}
                <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent pointer-events-none" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TRENDING EVENTS ═══════════════ */}
      <section className="py-24 sm:py-32 px-4 sm:px-6 bg-[#020617] border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-14">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-400" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Live Missions</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trendingLoading ? (
              <div className="col-span-full text-center py-16 text-slate-500">Syncing live missions...</div>
            ) : trendingEvents.length > 0 ? (
              trendingEvents.map((event) => (
                <Link
                  key={event.id || event._id}
                  to={`/events/${event.id ?? event._id}`}
                  className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:border-emerald-500/40 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.3)]"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={event.bannerImage || 'https://placehold.co/600x300/0f172a/334155?text=MISSION'}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                    <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-500/20 border border-emerald-500/50 backdrop-blur-md text-emerald-300 text-xs font-bold uppercase tracking-wider rounded-md">
                      {event.mode || 'Offline'}
                    </div>
                  </div>
                  <div className="p-6 relative">
                    <h3 className="font-bold text-xl text-white mb-2 line-clamp-1 group-hover:text-emerald-400 transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-slate-400 text-sm mb-5 line-clamp-2">
                      {event.description || 'Mission data restricted. Authorize to view full debrief.'}
                    </p>
                    <div className="space-y-3 pt-4 border-t border-slate-800">
                      <div className="flex items-center text-sm font-medium text-slate-300">
                        <MapPin className="w-4 h-4 mr-3 text-emerald-500" />
                        {event.location || 'Location Classified'}
                      </div>
                      <div className="flex items-center text-sm font-medium text-slate-300">
                        <Calendar className="w-4 h-4 mr-3 text-emerald-500" />
                        {event.date ? new Date(event.date).toLocaleDateString() : 'TBD'}
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full py-16 text-center text-slate-500 bg-slate-900/50 border border-slate-800 rounded-2xl">
                No active missions detected on the network.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA BANNER ═══════════════ */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl px-8 sm:px-16 py-14 text-center text-white shadow-2xl shadow-emerald-200">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-emerald-100 text-lg max-w-xl mx-auto mb-8">
            Join thousands of volunteers creating lasting change in communities worldwide.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3.5 bg-white text-emerald-700 font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              Sign Up Free
            </Link>
            <Link
              to="/about"
              className="px-8 py-3.5 border-2 border-white/30 text-white font-semibold rounded-full hover:bg-white/10 transition-all duration-300"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

/* ═══════════════ STAT CARD ═══════════════ */
function StatCard({ icon, value, label }) {
  // Safe parsing for stat value formatting
  const parseValue = (val) => {
    if (typeof val === 'number') return val;
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  return (
    <div className="relative bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 text-center flex flex-col items-center justify-center hover:border-emerald-500/30 hover:bg-slate-900 transition-colors duration-300 group">
      <div className="w-12 h-12 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div className="text-4xl sm:text-5xl font-black text-white mb-2 tracking-tight">
        {value}
        <span className="text-emerald-500">+</span>
      </div>
      <div className="text-sm font-semibold tracking-wider uppercase text-slate-400">
        {label}
      </div>
    </div>
  );
}

/* ═══════════════ FEATURES DATA ═══════════════ */
const FEATURES = [
  {
    title: 'Decentralized Proof-of-Work',
    description: "Verified geolocation tracking and photo-based confirmations to ensure untampered proof of volunteer work.",
    icon: <ShieldCheck className="w-6 h-6" />,
  },
  {
    title: 'Gamified Impact Tracking',
    description: "Earn reputation tokens and climb the global leaderboards by unlocking impact achievements across modules.",
    icon: <Globe2 className="w-6 h-6" />,
  },
  {
    title: 'Automated Operations',
    description: "Advanced analytics, logistics tracking, and task delegation natively integrated for non-profit efficiency.",
    icon: <Sparkles className="w-6 h-6" />,
  },
  {
    title: 'Donation Marketplace',
    description: 'Post donation offers or browse NGO needs — connect donors with organizations seamlessly.',
    icon: <Gift className="w-6 h-6" />,
  },
  {
    title: 'Impact Analytics',
    description: 'Track your volunteer hours, events attended, and the real-world impact of your contributions.',
    icon: <BarChart3 className="w-6 h-6" />,
    gradient: 'from-rose-500 to-pink-500',
  },
];

export default LandingPage;

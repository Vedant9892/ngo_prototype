import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Users,
  Award,
  MapPin,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getPlatformStats, getEvents } from "../../services/eventService";
import AnimatedCounter from "../../components/ui/AnimatedCounter";
import StatSkeleton from "../../components/ui/StatSkeleton";

import About from "../../components/Valorant/About";
import Contact from "../../components/Valorant/Contact";
import Features from "../../components/Valorant/Features";
import Hero from "../../components/Valorant/Hero";

const LandingPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  // Stats
  useEffect(() => {
    let cancelled = false;
    getPlatformStats()
      .then((data) => {
        if (!cancelled && data) setStats(data);
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Trending
  useEffect(() => {
    let cancelled = false;
    getEvents()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          const trending = list.filter((e) => e.trending).slice(0, 3);
          setTrendingEvents(trending);
        }
      })
      .finally(() => {
        if (!cancelled) setTrendingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="relative w-screen min-h-screen overflow-x-hidden bg-[#F8FAFC]">
      <Hero />

      <section className="py-12 sm:py-24 px-4 sm:px-6 bg-gradient-to-br from-[#F8FAFC] via-white to-[#ECFDF5]">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-700 to-emerald-500 bg-clip-text text-transparent">
            Global Impact
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-8 sm:mb-16 text-sm sm:text-base px-2">
            Real-time statistics showcasing the collective efforts of NGOs,
            volunteers, and coordinators creating meaningful impact.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {statsLoading ? (
              [1, 2, 3, 4].map((i) => <StatSkeleton key={i} />)
            ) : stats ? (
              <>
                <StatCard icon={<Calendar />} value={stats.totalEvents ?? 0} label="Total Events" gradient="from-emerald-600 to-cyan-500" />
                <StatCard icon={<Users />} value={stats.totalVolunteers ?? 0} label="Total Volunteers" gradient="from-emerald-500 to-emerald-500" />
                <StatCard icon={<Award />} value={stats.totalAttendanceMarked ?? 0} label="Total Attendance" gradient="from-purple-500 to-indigo-500" />
                <StatCard icon={<MapPin />} value={stats.citiesCovered ?? 0} label="Cities Covered" gradient="from-orange-500 to-pink-500" />
              </>
            ) : null}
          </div>
        </div>
      </section>

      <About />
      <Features />
      
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-[#F1F5F9]">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6 sm:mb-10">
            <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500" />
            <h2 className="text-xl sm:text-3xl font-bold text-[#0F172A]">
              Trending Events
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {trendingLoading ? (
              <div className="col-span-full text-center py-10 text-gray-500">Loading trending events...</div>
            ) : trendingEvents.length > 0 ? (
              trendingEvents.map((event) => (
                <Link
                  key={event.id || event._id}
                  to={`/events/${event.id ?? event._id}`}
                  className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden group"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={event.bannerImage || "https://placehold.co/600x300?text=Event"}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-4 sm:p-6">
                    <h3 className="font-bold text-lg mb-2 text-[#0F172A]">
                      {event.title}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {event.description}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-gray-500">No trending events at the moment.</div>
            )}
          </div>
        </div>
      </section>

      <Contact />
    </main>
  );
};

/* ===== Improved Stat Card Design ===== */
function StatCard({ icon, value, label, gradient }) {
  return (
    <div className="group relative bg-white/80 backdrop-blur-md p-6 sm:p-10 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-3 border border-gray-100">
      <div className={`w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center rounded-full bg-gradient-to-r ${gradient} text-white mx-auto mb-4 sm:mb-6 shadow-lg`}>
        {icon}
      </div>
      <div className="text-2xl sm:text-4xl font-bold text-[#0F172A]">
        <AnimatedCounter value={value} />
      </div>
      <div className="text-gray-500 mt-3 font-medium">
        {label}
      </div>
      <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-emerald-100 transition"></div>
    </div>
  );
}

export default LandingPage;

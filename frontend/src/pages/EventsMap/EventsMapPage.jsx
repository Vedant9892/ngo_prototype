import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Map, List, Filter, ChevronDown } from 'lucide-react';
import { getEvents, registerForEvent } from '../../services/eventService';
import { useAuth } from '../../hooks/useAuth';
import EventsMapView from '../../components/map/EventsMapView';
import Loader from '../../components/ui/Loader';

export default function EventsMapPage() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [registering, setRegistering] = useState(null);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getEvents()
      .then((data) => {
        if (!cancelled) {
          setEvents(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load events. Please try again.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = events.filter((ev) => {
    const matchSearch =
      !search.trim() ||
      ev.title?.toLowerCase().includes(search.trim().toLowerCase()) ||
      ev.location?.toLowerCase().includes(search.trim().toLowerCase());
    const matchMode = !modeFilter || ev.mode === modeFilter;
    return matchSearch && matchMode;
  });

  const handleRegister = async (event) => {
    if (!token || !user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'volunteer') {
      setRegisterError('Only volunteers can register for events.');
      return;
    }
    const id = event.id ?? event._id;
    setRegistering(id);
    setRegisterError('');
    setRegisterSuccess('');
    try {
      await registerForEvent(id);
      setRegisterSuccess(`Successfully registered for "${event.title}"!`);
    } catch (err) {
      setRegisterError(err?.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setRegistering(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ════════════ Hero Section ════════════ */}
      <div className="relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-teal-200/20 rounded-full blur-3xl" />

        <div className="relative bg-gradient-to-r from-emerald-700 to-emerald-500 text-white">
          {/* Pattern overlay */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 md:pt-34 md:pb-16 lg:pt-32 lg:pb-20">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <h1 className="text-3xl font-bold mb-1 flex items-center gap-2">
                  <Map className="h-8 w-8" />
                  Events Map
                </h1>
                <p className="text-lg text-emerald-100/70 max-w-lg leading-relaxed">
                  Explore all events near you on the map and sign up directly.
                </p>
              </div>
            </div>

            {/* ─── Search & Filters Bar ─── */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-300/60 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Search by event name or location…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 text-white placeholder-white/40 border border-white/10 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20 focus:outline-none transition-all text-sm"
                  />
                </div>
                <div className="relative w-full sm:w-48">
                  <select
                    value={modeFilter}
                    onChange={(e) => setModeFilter(e.target.value)}
                    className="w-full appearance-none pl-4 pr-10 py-3.5 rounded-xl bg-white/10 text-white border border-white/10 focus:outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20 backdrop-blur-sm text-sm cursor-pointer transition-all"
                  >
                    <option className="text-black" value="">All Modes</option>
                    <option className="text-black" value="Offline">Offline</option>
                    <option className="text-black" value="Online">Online</option>
                    <option className="text-black" value="Hybrid">Hybrid</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 h-4 w-4 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status messages */}
        {registerSuccess && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-center justify-between">
            <span>{registerSuccess}</span>
            <button onClick={() => setRegisterSuccess('')} className="text-emerald-600 hover:text-emerald-800 font-semibold">✕</button>
          </div>
        )}
        {registerError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
            <span>{registerError}</span>
            <button onClick={() => setRegisterError('')} className="text-red-500 hover:text-red-700 font-semibold">✕</button>
          </div>
        )}

        {/* Info banner for guests / non-volunteers */}
        {!token && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
            <Link to="/login" className="font-semibold underline">Sign in</Link> or{' '}
            <Link to="/register" className="font-semibold underline">register</Link> as a volunteer to join events directly from the map.
          </div>
        )}
        {token && user?.role !== 'volunteer' && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
            You are logged in as <span className="font-semibold capitalize">{user.role}</span>. Only volunteers can register for events.
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader size="lg" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-600">
            <p className="text-lg mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Map className="h-14 w-14 mx-auto mb-3 text-gray-300" />
            <p className="text-lg">No events match your search.</p>
            {search || modeFilter ? (
              <button
                onClick={() => { setSearch(''); setModeFilter(''); }}
                className="mt-4 text-emerald-700 font-semibold hover:underline"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <EventsMapView
            events={filtered}
            height="600px"
            role={user?.role === 'volunteer' ? 'volunteer' : 'public'}
            onRegister={handleRegister}
            onViewEvent={(id) => navigate(`/events/${id}`)}
          />
        )}

        {/* Summary */}
        {!loading && !error && filtered.length > 0 && (
          <p className="mt-3 text-sm text-gray-500 text-center">
            Showing {filtered.length} event{filtered.length !== 1 ? 's' : ''} on map.
            Events without saved GPS coordinates are geocoded from their address (shown as approximate).
          </p>
        )}
      </div>
    </div>
  );
}

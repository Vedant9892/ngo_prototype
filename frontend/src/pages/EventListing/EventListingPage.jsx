import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Heart,
  Map,
  MapPin,
  Search,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { getEvents } from '../../services/eventService';
import Loader from '../../components/ui/Loader';

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Events' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'trending', label: 'Trending' },
  { id: 'past', label: 'Past Events' },
];

function getStartOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function getEventId(event) {
  return event?.id ?? event?._id;
}

function getEventMeta(event) {
  const registrationCount = event?.volunteersRegistered ?? event?.registrationCount ?? 0;
  const eventDate = event?.date ? new Date(event.date) : null;
  const today = getStartOfToday();
  const isValidDate = eventDate && !Number.isNaN(eventDate.getTime());

  return {
    registrationCount,
    isPastEvent: Boolean(isValidDate && eventDate < today),
    isUpcomingEvent: Boolean(isValidDate && eventDate >= today),
  };
}

function EventCard({ event, index, activeCategory = 'all', trending = false }) {
  const volunteersRequired = event.volunteersRequired ?? 0;
  const volunteersRegistered = event.volunteersRegistered ?? 0;
  const spotsLeft = Math.max(0, volunteersRequired - volunteersRegistered);
  const isAlmostFull = spotsLeft <= 10 && spotsLeft > 0;
  const isFull = spotsLeft === 0 && volunteersRequired > 0;
  const skills = event.skills ?? [];
  const { isPastEvent, isUpcomingEvent } = getEventMeta(event);
  const eventId = getEventId(event);
  const isTrending = trending || Boolean(event.trending);

  const badges = [];
  if (activeCategory === 'trending' || isTrending) {
    badges.push({
      key: 'trending',
      label: 'Trending',
      className: 'bg-orange-500 text-white',
      icon: <TrendingUp className="h-4 w-4" />,
    });
  }
  if (activeCategory === 'past' || isPastEvent) {
    badges.push({
      key: 'past',
      label: 'Past Event',
      className: 'bg-slate-800/90 text-white',
    });
  } else if (activeCategory === 'upcoming' || isUpcomingEvent) {
    badges.push({
      key: 'upcoming',
      label: 'Upcoming',
      className: 'bg-emerald-600 text-white',
    });
  }

  const progressPercent =
    volunteersRequired > 0
      ? Math.min(100, Math.round((volunteersRegistered / volunteersRequired) * 100))
      : 0;

  const modeBadge = {
    Online: 'bg-blue-500/90 text-white',
    Offline: 'bg-slate-800/80 text-white',
    Hybrid: 'bg-violet-500/90 text-white',
  };

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-emerald-100/60 dark:border-slate-800 dark:bg-slate-900"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={event.bannerImage || 'https://placehold.co/600x400/1a1a2e/eaeaea?text=Event'}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/600x400/1a1a2e/eaeaea?text=Event';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide backdrop-blur-md ${
              modeBadge[event.mode] || modeBadge.Offline
            }`}
          >
            {event.mode || 'Offline'}
          </span>
          {badges.map((badge) => (
            <span
              key={badge.key}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${badge.className}`}
            >
              {badge.icon ?? null}
              {badge.label}
            </span>
          ))}
        </div>

        {isFull ? (
          <div className="absolute bottom-3.5 right-3.5 rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
            Fully Booked
          </div>
        ) : isAlmostFull ? (
          <div className="absolute bottom-3.5 right-3.5 animate-pulse rounded-full bg-amber-500/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
            Almost Full!
          </div>
        ) : null}

        <button className="absolute right-3.5 top-3.5 rounded-full bg-white/20 p-2 text-white opacity-0 backdrop-blur-md transition-all duration-300 hover:bg-white/40 group-hover:opacity-100">
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-emerald-600">
          {event.ngoName || 'NGO'}
        </p>

        <h3 className="mb-2 line-clamp-2 text-lg font-bold leading-snug text-gray-900 transition-colors duration-300 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
          {event.title}
        </h3>

        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
          {event.description || 'Join this exciting volunteer opportunity and make a difference in your community.'}
        </p>

        <div className="mb-4 space-y-2.5">
          <div className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <MapPin className="h-3.5 w-3.5" />
            </div>
            <span className="truncate">{event.location || 'TBD'}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Calendar className="h-3.5 w-3.5" />
            </div>
            <span>
              {event.date
                ? new Date(event.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'TBD'}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            <span>Spots Filled</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-50 dark:bg-emerald-900/30">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                isAlmostFull ? 'bg-amber-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {isPastEvent
              ? `${volunteersRegistered} volunteers joined`
              : `${spotsLeft} slot${spotsLeft === 1 ? '' : 's'} remaining`}
          </p>
        </div>

        {skills.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {skills.slice(0, 3).map((skill, skillIndex) => (
              <span
                key={`${skill}-${skillIndex}`}
                className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-emerald-700"
              >
                {skill}
              </span>
            ))}
            {skills.length > 3 && (
              <span className="rounded-md bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-500">
                +{skills.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto" />

        <Link
          to={`/events/${eventId}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-200/50 active:scale-[0.98]"
        >
          View Details
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

export default function EventListingPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters =
    searchQuery !== '' ||
    locationFilter !== 'all' ||
    modeFilter !== 'all' ||
    skillFilter !== 'all';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = activeCategory === 'all' ? {} : { filter: activeCategory };

    getEvents(params)
      .then((data) => {
        if (!cancelled) {
          setEvents(Array.isArray(data) ? data : data?.events ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load events');
          setEvents([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory]);

  const filteredEvents = events.filter((event) => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const searchPool = [event.title, event.description, event.ngoName, event.location, ...(event.skills ?? [])]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    const matchesSearch = !normalizedQuery || searchPool.some((value) => value.includes(normalizedQuery));
    const matchesLocation =
      locationFilter === 'all' ||
      (event.location && event.location.toLowerCase().includes(locationFilter.toLowerCase()));
    const matchesMode = modeFilter === 'all' || event.mode === modeFilter;
    const matchesSkill =
      skillFilter === 'all' ||
      (Array.isArray(event.skills) && event.skills.includes(skillFilter));

    return matchesSearch && matchesLocation && matchesMode && matchesSkill;
  });

  const trendingEvents = events.filter((event) => event.trending);
  const activeFilters = [locationFilter, modeFilter, skillFilter].filter((value) => value !== 'all').length;
  const activeCategoryLabel =
    CATEGORY_OPTIONS.find((option) => option.id === activeCategory)?.label ?? 'All Events';

  const clearFilters = () => {
    setLocationFilter('all');
    setModeFilter('all');
    setSkillFilter('all');
    setSearchQuery('');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-white to-emerald-50/30">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-white to-emerald-50/30 px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50">
            <X className="h-10 w-10 text-red-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900">Something went wrong</h2>
          <p className="mb-6 text-gray-500">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-gradient-to-r from-emerald-700 to-teal-500 px-8 py-3 font-semibold text-white transition-all hover:shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/30">
      <div className="relative overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-teal-200/20 blur-3xl" />

        <div className="relative bg-gradient-to-r from-emerald-700 to-emerald-500 text-white">
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-32 sm:px-6 md:pb-16 md:pt-34 lg:px-8 lg:pb-20 lg:pt-32">
            <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="mb-1 flex items-center gap-2 text-3xl font-bold">
                  <Map className="h-8 w-8" />
                  Find Events That Matter to You
                </h1>
                <p className="max-w-lg text-lg leading-relaxed text-emerald-100/70">
                  Browse volunteer opportunities, connect with NGOs, and create lasting impact in your community.
                </p>
              </div>

              <Link
                to="/events/map"
                className="inline-flex items-center gap-2.5 self-start rounded-xl bg-white px-6 py-3 font-bold text-emerald-800 transition-all hover:scale-105 hover:shadow-xl hover:shadow-white/10 active:scale-100 lg:self-auto"
              >
                <Map className="h-5 w-5" />
                Explore Map
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xl sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300/60" />
                  <input
                    type="text"
                    placeholder="Search events, organizations, causes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/10 py-3.5 pl-12 pr-4 text-sm text-white placeholder-white/40 transition-all focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                  />
                </div>

                <div className="hidden items-center gap-3 lg:flex">
                  <FilterSelect value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} label="Location">
                    <option value="all">All Locations</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Pune">Pune</option>
                  </FilterSelect>

                  <FilterSelect value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} label="Mode">
                    <option value="all">All Modes</option>
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                    <option value="Hybrid">Hybrid</option>
                  </FilterSelect>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((current) => !current)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {activeFilters > 0 && (
                    <span className="ml-1 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">
                      {activeFilters}
                    </span>
                  )}
                </button>
              </div>

              {showFilters && (
                <div className="mt-3 flex flex-col gap-3 border-t border-white/10 pt-3 sm:flex-row lg:hidden">
                  <FilterSelect value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} label="Location">
                    <option value="all">All Locations</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Pune">Pune</option>
                  </FilterSelect>

                  <FilterSelect value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} label="Mode">
                    <option value="all">All Modes</option>
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                    <option value="Hybrid">Hybrid</option>
                  </FilterSelect>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-40 border-b border-gray-100 bg-white/80 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/80 sm:top-20">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="group relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-emerald-500" />
              <input
                type="text"
                placeholder="Search events, skills, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border-2 border-transparent bg-gray-50 py-3.5 pl-12 pr-4 font-medium text-gray-900 transition-all placeholder-gray-500 focus:border-emerald-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 dark:bg-slate-800 dark:text-white dark:focus:border-emerald-800"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-200 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <FilterSelect value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} label="Location" dark>
                <option value="all">All Locations</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Chennai">Chennai</option>
                <option value="Pune">Pune</option>
              </FilterSelect>

              <FilterSelect value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} label="Mode" dark>
                <option value="all">All Modes</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Hybrid">Hybrid</option>
              </FilterSelect>

              <FilterSelect value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} label="Skill" dark>
                <option value="all">All Skills</option>
                <option value="Teaching">Teaching</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Environment">Environment</option>
                <option value="Animal Care">Animal Care</option>
                <option value="Event Management">Event Management</option>
              </FilterSelect>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
              {searchQuery || activeFilters > 0 ? `${activeCategoryLabel} Results` : activeCategoryLabel}
            </h2>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              <span className="font-bold text-emerald-600">{filteredEvents.length}</span>{' '}
              {filteredEvents.length === 1 ? 'opportunity' : 'opportunities'} found
            </p>
          </div>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700 sm:self-auto"
            >
              <X className="h-4 w-4" />
              Clear all filters
            </button>
          )}
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = activeCategory === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setActiveCategory(option.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200/70'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-700'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {activeCategory === 'all' && trendingEvents.length > 0 && !searchQuery && activeFilters === 0 && (
          <div className="mb-14">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-200/40">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Trending Now</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Most popular opportunities right now</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {trendingEvents.map((event, index) => (
                <EventCard
                  key={`trending-${getEventId(event)}`}
                  event={event}
                  index={index}
                  activeCategory={activeCategory}
                  trending
                />
              ))}
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-slate-700" />
              <span className="text-xs font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
                All Opportunities
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-slate-700" />
            </div>
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-center rounded-3xl border border-gray-100 bg-white px-4 py-20 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-900/30">
              <Search className="h-10 w-10" />
            </div>
            <h3 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">No events match your criteria</h3>
            <p className="mb-8 max-w-md text-lg text-gray-500 dark:text-gray-400">
              We couldn&apos;t find any events right now. Try adjusting your filters or search terms to see more opportunities.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-emerald-600 px-8 py-3 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-200"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:gap-8">
            {filteredEvents.map((event, index) => (
              <EventCard
                key={getEventId(event)}
                event={event}
                index={index}
                activeCategory={activeCategory}
                trending={Boolean(event.trending)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSelect({ value, onChange, label, children, dark = false }) {
  const baseClassName = dark
    ? 'w-full appearance-none rounded-xl border border-gray-200 bg-white py-3.5 pl-4 pr-10 text-sm text-gray-900 transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white'
    : 'w-full appearance-none rounded-xl border border-white/10 bg-white/10 py-3.5 pl-4 pr-10 text-sm text-white transition-all focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20';

  return (
    <div className="relative min-w-[160px]">
      <select value={value} onChange={onChange} aria-label={label} className={baseClassName}>
        {children}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
          dark ? 'text-gray-500 dark:text-slate-400' : 'text-white/50'
        }`}
      />
    </div>
  );
}

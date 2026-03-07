import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Eye, ChevronDown, ChevronUp, Bell, Map } from 'lucide-react';
import { getCoordinatorEvents, updateEventCoordinates } from '../../services/eventService';
import Loader from '../../components/ui/Loader';
import EventAttendancePanel from './EventAttendancePanel';
import SendNotificationPanel from './SendNotificationPanel';
import EventsMapView from '../../components/map/EventsMapView';

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [activeView, setActiveView] = useState('list'); // 'list' | 'map'

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCoordinatorEvents()
      .then((data) => {
        if (!cancelled) {
          setEvents(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Failed to load events');
          setEvents([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const toggleExpand = (eventId) => {
    setExpandedEventId((prev) => (prev === eventId ? null : eventId));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Coordinator Dashboard</h1>
          <p className="text-emerald-100">Manage events assigned to you</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Assigned Events</h2>
          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex rounded-lg overflow-hidden border border-gray-200">
              <button
                onClick={() => setActiveView('list')}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${activeView === 'list' ? 'bg-emerald-700 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                List
              </button>
              <button
                onClick={() => setActiveView('map')}
                className={`px-4 py-2 text-sm font-semibold transition-colors flex items-center gap-1 ${activeView === 'map' ? 'bg-emerald-700 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                <Map className="h-4 w-4" />
                Map
              </button>
            </div>
            {events.length > 0 && (
              <SendNotificationPanel events={events} />
            )}
          </div>
        </div>
        <div>
        {activeView === 'map' ? (
          <CoordinatorMapView events={events} navigate={navigate} />
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {events.map((event) => {
              const isExpanded = expandedEventId === event.id;
              return (
                <div
                  key={event.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col md:flex-row">
                    <img
                      src={event.bannerImage || 'https://placehold.co/400x200?text=Event'}
                      alt={event.title}
                      className="w-full md:w-48 h-48 object-cover"
                    />
                    <div className="flex-1 p-4 sm:p-6">
                      <div className="flex flex-col gap-3 mb-2">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{event.title}</h3>
                          <p className="text-sm text-gray-600">
                            {event.location || 'TBD'} · {event.mode || 'Offline'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/events/${event.id ?? event._id}`}
                            className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <Eye className="h-5 w-5" />
                          </Link>
                          <Link
                            to={`/events/${event.id ?? event._id}?markAttendance=true`}
                            className="px-3 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap"
                          >
                            Mark Attendance
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleExpand(event.id)}
                            className="px-3 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            Manage
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-4">{event.description || ''}</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          {event.date
                            ? new Date(event.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'TBD'}
                        </div>
                        <div className="flex items-center text-gray-600">
                          <Users className="h-4 w-4 mr-2" />
                          {event.volunteersRegistered ?? 0} / {event.volunteersRequired ?? 0}{' '}
                          volunteers
                        </div>
                        <div className="flex items-center text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          {event.ngoName || 'NGO'}
                        </div>
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <EventAttendancePanel event={event} />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl text-gray-500">
            <p className="text-lg">No events assigned to you yet.</p>
            <p className="mt-2 text-sm mb-4">Events will appear here when an NGO assigns you as coordinator.</p>
            <Link
              to="/events"
              className="inline-block px-6 py-2 bg-emerald-700 text-white font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
            >
              Explore Events
            </Link>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function CoordinatorMapView({ events, navigate }) {
  const [localEvents, setLocalEvents] = useState(events);
  useEffect(() => { setLocalEvents(events); }, [events]);

  const handleUpdateCoords = async (eventId, lat, lng) => {
    await updateEventCoordinates(eventId, lat, lng);
    setLocalEvents((prev) =>
      prev.map((ev) =>
        (ev.id ?? ev._id) === eventId ? { ...ev, coordinates: { lat, lng } } : ev
      )
    );
  };

  if (localEvents.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl text-gray-500">
        <p className="text-lg">No events to show on the map.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">
        Showing {localEvents.length} assigned event{localEvents.length !== 1 ? 's' : ''} on map.
        Click a marker to view details or update GPS coordinates.
      </p>
      <EventsMapView
        events={localEvents}
        height="520px"
        role="coordinator"
        onUpdateCoords={handleUpdateCoords}
        onViewEvent={(id) => navigate(`/events/${id}`)}
      />
    </div>
  );
}



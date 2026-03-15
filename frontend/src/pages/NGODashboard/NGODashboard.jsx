import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, Calendar, TrendingUp, Clock, Plus, Edit, Trash2, Eye, UserCheck, Download, FileText, Map, ChevronDown, ChevronUp, User, Target, Activity, AlertCircle, Lightbulb, MessageSquare, BarChart3, Building2, Gift, Heart } from 'lucide-react';
import {
  getNGOStats,
  getNGOEvents,
  getNGORegistrations,
  getNGOCoordinators,
  updateEvent,
  updateEventCoordinates,
  getAdminReports,
  generateNgoImprovementReport,
} from '../../services/eventService';
import { getDonationFeed, getNGODonationHub, createDonationNeed, requestDonationOffer } from '../../services/donationService';
import Loader from '../../components/ui/Loader';
import ManageCoordinatorsTab from './ManageCoordinatorsTab';
import EditEventModal from './EditEventModal';
import EventsMapView from '../../components/map/EventsMapView';

function getEventId(event) {
  return event?.id ?? event?._id;
}

export default function NGODashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshCoordinators = () =>
    getNGOCoordinators()
      .then((list) => setCoordinators(Array.isArray(list) ? list : []))
      .catch(() => setCoordinators([]));

  const refreshEvents = () =>
    getNGOEvents()
      .then((data) => setEvents(Array.isArray(data) ? data : (data?.events ?? [])))
      .catch(() => setEvents([]));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getNGOStats(), getNGOEvents(), getNGORegistrations(), getNGOCoordinators()])
      .then(([statsData, eventsData, regsData, coordsData]) => {
        if (cancelled) return;
        setStats(statsData);
        setEvents(Array.isArray(eventsData) ? eventsData : (eventsData?.events ?? []));
        setRegistrations(Array.isArray(regsData) ? regsData : (regsData?.registrations ?? []));
        setCoordinators(Array.isArray(coordsData) ? coordsData : []);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Failed to load dashboard data');
          setStats(null);
          setEvents([]);
          setRegistrations([]);
          setCoordinators([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const requestedTab = searchParams.get('tab');
    const allowedTabs = ['overview', 'events', 'map', 'registrations', 'coordinators', 'attendance', 'reports', 'donations'];
    const nextTab = allowedTabs.includes(requestedTab) ? requestedTab : 'overview';
    if (requestedTab !== nextTab) {
      setSearchParams({ tab: nextTab }, { replace: true });
    }
    setActiveTab(nextTab);
  }, [searchParams, setSearchParams]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-950 flex items-center justify-center min-h-[60vh]">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-slate-950 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-700 dark:bg-emerald-600 text-white rounded-lg hover:bg-emerald-800 dark:hover:bg-emerald-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statValues = {
    totalVolunteers: stats?.totalVolunteers ?? 0,
    activeEvents: stats?.activeEvents ?? 0,
    attendanceRate: stats?.attendanceRate ?? 0,
    totalVolunteerHours: stats?.totalVolunteerHours ?? 0,
  };

  return (
    <>
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-900 dark:to-slate-800 border border-emerald-100 dark:border-slate-700 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-4">
          <Building2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">NGO Dashboard</h2>
            <p className="text-slate-500 dark:text-slate-400">Manage your events and track volunteer engagement</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/profile/ngo"
            className="inline-flex items-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            NGO Profile
          </Link>
          <Link
            to="/create-event"
            className="inline-flex items-center px-5 py-2 bg-emerald-700 dark:bg-emerald-600 text-white font-bold rounded-lg hover:shadow-lg dark:hover:shadow-emerald-900/40 transition-all"
          >
            <Plus className="h-4 w-4 mr-2" />
            Host Event
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {activeTab === 'overview' && <OverviewTab stats={statValues} events={events} />}
        {activeTab === 'events' && (
          <ManageEventsTab
            events={events}
            coordinators={coordinators}
            onRefresh={refreshEvents}
          />
        )}
        {activeTab === 'map' && (
          <NGOMapTab events={events} onRefresh={refreshEvents} />
        )}
        {activeTab === 'registrations' && <RegistrationsTab registrations={registrations} />}
        {activeTab === 'coordinators' && (
          <ManageCoordinatorsTab coordinators={coordinators} onRefresh={refreshCoordinators} />
        )}
        {activeTab === 'attendance' && <AttendanceTab events={events} />}
        {activeTab === 'reports' && <ReportsTab events={events} registrations={registrations} />}
        {activeTab === 'donations' && <NGODonationsTab />}
      </div>
    </>
  );
}

function OverviewTab({ stats, events }) {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="theme-stat-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Total Volunteers</span>
            <Users className="h-6 w-6 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalVolunteers}</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border-l-4 border-emerald-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Active Events</span>
            <Calendar className="h-6 w-6 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.activeEvents}</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Attendance Rate</span>
            <TrendingUp className="h-6 w-6 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.attendanceRate}%</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Volunteer Hours</span>
            <Clock className="h-6 w-6 text-orange-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalVolunteerHours}</div>
          <div className="text-sm text-gray-500 mt-1">Total contributed</div>
        </div>
      </div>

      <div className="theme-section-card p-4 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Recent Events</h2>
        {events.length > 0 ? (
          <div className="space-y-4">
            {events.slice(0, 5).map((event) => (
              <div
                key={getEventId(event)}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={event.bannerImage || 'https://placehold.co/64x64?text=Event'}
                    alt={event.title}
                    className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{event.title}</h3>
                    <p className="text-sm text-gray-600">
                      {(event.volunteersRegistered ?? 0)} / {(event.volunteersRequired ?? 0)} volunteers
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/events/${event.id ?? event._id}`}
                    className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    <Eye className="h-5 w-5" />
                  </Link>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No events yet. Host your first event to get started.</p>
            <Link to="/create-event" className="mt-4 inline-block text-emerald-700 font-semibold hover:underline">
              Host Event
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function ManageEventsTab({ events, coordinators = [], onRefresh }) {
  const [editingEvent, setEditingEvent] = useState(null);
  const [assigningCoordinatorEvent, setAssigningCoordinatorEvent] = useState(null);
  const [coordinatorId, setCoordinatorId] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const handleOpenAssignCoordinator = (event) => {
    const coordId =
      event.coordinatorId?._id ||
      event.coordinatorId?.id ||
      (typeof event.coordinatorId === 'string' ? event.coordinatorId : '');
    setAssigningCoordinatorEvent(event);
    setCoordinatorId(coordId || '');
    setEditError('');
  };

  const handleCloseAssignCoordinator = () => {
    setAssigningCoordinatorEvent(null);
    setCoordinatorId('');
    setEditError('');
  };

  const handleSaveCoordinator = async (e) => {
    e.preventDefault();
    const eventId = getEventId(assigningCoordinatorEvent);
    if (!eventId) return;
    setSaving(true);
    setEditError('');
    try {
      await updateEvent(eventId, {
        coordinatorId: coordinatorId || null,
      });
      handleCloseAssignCoordinator();
      onRefresh?.();
    } catch (err) {
      setEditError(err.response?.data?.message || err.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Your Events</h2>
        <Link
          to="/create-event"
          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-700 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
        >
          <Plus className="h-5 w-5 mr-2" />
          Host New Event
        </Link>
      </div>

      {events.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {events.map((event) => (
            <div
              key={getEventId(event)}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="flex flex-col md:flex-row">
                <img
                  src={event.bannerImage || 'https://placehold.co/400x200?text=Event'}
                  alt={event.title}
                  className="w-full md:w-48 h-48 object-cover"
                />
                <div className="flex-1 p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-2">
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{event.title}</h3>
                      <p className="text-sm text-gray-600">
                        {event.location || 'TBD'} · {event.mode || 'Offline'}
                      </p>
                      {event.coordinatorId && (
                        <p className="text-sm text-emerald-700 mt-1">
                          Coordinator: {event.coordinatorId?.name || event.coordinatorId}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/events/${event.id ?? event._id}`}
                        className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="h-5 w-5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingEvent(event)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit Event"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAssignCoordinator(event)}
                        className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Assign Coordinator"
                      >
                        <UserCheck className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">{event.description || ''}</p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Date: </span>
                      <span className="font-semibold text-gray-900">
                        {event.date
                          ? new Date(event.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                          : 'TBD'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Registrations: </span>
                      <span className="font-semibold text-gray-900">
                        {event.volunteersRegistered ?? 0} / {event.volunteersRequired ?? 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status: </span>
                      <span
                        className={`font-semibold ${(event.volunteersRegistered ?? 0) >= (event.volunteersRequired ?? 1)
                          ? 'text-emerald-700'
                          : 'text-orange-600'
                          }`}
                      >
                        {(event.volunteersRegistered ?? 0) >= (event.volunteersRequired ?? 1)
                          ? 'Full'
                          : 'Open'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl text-gray-500">
          <p className="text-lg">No events yet. Host your first event to get started.</p>
          <Link to="/create-event" className="mt-4 inline-block text-emerald-700 font-semibold hover:underline">
            Host Event
          </Link>
        </div>
      )}

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          coordinators={coordinators}
          onClose={() => setEditingEvent(null)}
          onSuccess={onRefresh}
        />
      )}

      {assigningCoordinatorEvent && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={handleCloseAssignCoordinator} aria-hidden />
            <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Assign Coordinator</h3>
              <p className="text-sm text-gray-600 mb-4">{assigningCoordinatorEvent.title}</p>
              <form onSubmit={handleSaveCoordinator}>
                {editError && (
                  <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{editError}</div>
                )}
                <div className="mb-6">
                  <label htmlFor="edit-coordinatorId" className="block text-sm font-semibold text-gray-700 mb-1">
                    Coordinator
                  </label>
                  <select
                    id="edit-coordinatorId"
                    value={coordinatorId}
                    onChange={(e) => setCoordinatorId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                  >
                    <option value="">None</option>
                    {coordinators.map((c) => (
                      <option key={c.id ?? c._id} value={c.id ?? c._id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                  {coordinators.length === 0 && (
                    <p className="text-sm text-gray-500 mt-1">Add coordinators in Manage Coordinators first.</p>
                  )}
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={handleCloseAssignCoordinator}
                    className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2 bg-gradient-to-r from-emerald-700 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RegistrationsTab({ registrations }) {
  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Volunteer Registrations</h2>
      <div className="bg-white rounded-xl shadow-md overflow-hidden overflow-x-auto">
        {registrations.length > 0 ? (
          <table className="min-w-[600px] divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Volunteer Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Registration Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{reg.volunteerName ?? reg.name ?? '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {reg.eventName ?? reg.event ?? '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {reg.date
                      ? new Date(reg.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                      : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${(reg.status ?? '').toLowerCase() === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-yellow-100 text-yellow-600'
                        }`}
                    >
                      {reg.status ?? 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button className="text-emerald-700 hover:text-emerald-700 font-medium">
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <p>No registrations yet. Events will show volunteer registrations here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AttendanceTab({ events }) {
  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Attendance Management</h2>

      <div className="bg-white rounded-xl shadow-md overflow-hidden overflow-x-auto">
        {events.length > 0 ? (
          <table className="min-w-[500px] divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Registered
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Attended
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Attendance Rate
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {events.slice(0, 10).map((event) => {
                const registered = event.volunteersRegistered ?? 0;
                const attended = event.attended ?? Math.floor(registered * 0.9);
                const rate = registered > 0 ? Math.round((attended / registered) * 100) : 0;
                return (
                  <tr key={getEventId(event)} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{event.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {event.date
                        ? new Date(event.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{registered}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{attended}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${rate >= 90
                          ? 'bg-emerald-100 text-emerald-700'
                          : rate >= 70
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-red-100 text-red-600'
                          }`}
                      >
                        {rate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <p>No events to show attendance for yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ReportsTab({ events = [], registrations = [] }) {
  const [adminReports, setAdminReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [expandedReportId, setExpandedReportId] = useState(null);
  const [improvementLoading, setImprovementLoading] = useState(false);
  const [improvementError, setImprovementError] = useState('');
  const [improvementReport, setImprovementReport] = useState(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    setLoadingReports(true);
    getAdminReports()
      .then((data) => setAdminReports(Array.isArray(data) ? data : []))
      .catch(() => setAdminReports([]))
      .finally(() => setLoadingReports(false));
  }, []);

  const handleGenerateImprovementReport = async () => {
    setImprovementLoading(true);
    setImprovementError('');
    try {
      const data = await generateNgoImprovementReport();
      setImprovementReport(data);
    } catch (err) {
      setImprovementError(err?.response?.data?.message || 'Failed to generate improvement report');
    } finally {
      setImprovementLoading(false);
    }
  };

  const completedEvents = events.filter((e) => {
    const d = e.date ? new Date(e.date) : null;
    return d && d < today;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const getRegistrationsForEvent = (event) => {
    const id = (event.id ?? event._id)?.toString?.();
    const name = event.title;
    return registrations.filter((r) => {
      const rid = (r.eventId ?? r.event)?.toString?.();
      return rid ? rid === id : (r.eventName ?? r.event) === name;
    });
  };

  const downloadCSV = (filename, rows, headers) => {
    const escape = (v) => (v == null ? '' : String(v).replace(/"/g, '""'));
    const headerRow = headers.join(',');
    const dataRows = rows.map((row) => headers.map((h) => `"${escape(row[h])}"`).join(','));
    const csv = [headerRow, ...dataRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadEventReport = (event) => {
    const regs = getRegistrationsForEvent(event);
    const attended = regs.filter((r) => (r.status || '').toLowerCase() === 'attended').length;
    const rows = [
      { Field: 'Title', Value: event.title },
      { Field: 'Date', Value: event.date ? new Date(event.date).toLocaleDateString() : '-' },
      { Field: 'Location', Value: event.location || '-' },
      { Field: 'Mode', Value: event.mode || '-' },
      { Field: 'Description', Value: (event.description || '-').replace(/\n/g, ' ') },
      { Field: 'Volunteers Required', Value: event.volunteersRequired ?? 0 },
      { Field: 'Registered', Value: regs.length },
      { Field: 'Attended', Value: attended },
      { Field: 'Attendance Rate', Value: regs.length ? `${Math.round((attended / regs.length) * 100)}%` : '-' },
    ];
    const slug = (event.title || 'event').replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
    downloadCSV(`event-report-${slug}.csv`, rows, ['Field', 'Value']);
  };

  const downloadImpactReport = (event) => {
    const regs = getRegistrationsForEvent(event);
    const attended = regs.filter((r) => (r.status || '').toLowerCase() === 'attended').length;
    const hours = attended * 4;
    const rows = [
      { Metric: 'Event', Value: event.title },
      { Metric: 'Date', Value: event.date ? new Date(event.date).toLocaleDateString() : '-' },
      { Metric: 'Volunteers Registered', Value: regs.length },
      { Metric: 'Volunteers Attended', Value: attended },
      { Metric: 'Volunteer Hours Contributed', Value: hours },
      { Metric: 'Attendance Rate', Value: regs.length ? `${Math.round((attended / regs.length) * 100)}%` : '-' },
    ];
    const slug = (event.title || 'event').replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
    downloadCSV(`impact-report-${slug}.csv`, rows, ['Metric', 'Value']);
  };

  const downloadVolunteerReport = (event) => {
    const regs = getRegistrationsForEvent(event);
    const rows = regs.map((r) => ({
      Name: r.volunteerName ?? r.name ?? '-',
      Email: r.volunteerEmail ?? r.email ?? '-',
      AppliedRole: r.appliedRole ?? '-',
      OfferedRole: r.offeredRole ?? '-',
      Status: r.status ?? '-',
      RegisteredDate: r.date ? new Date(r.date).toLocaleDateString() : '-',
    }));
    const slug = (event.title || 'event').replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
    downloadCSV(`volunteer-report-${slug}.csv`, rows, ['Name', 'Email', 'AppliedRole', 'OfferedRole', 'Status', 'RegisteredDate']);
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>

      <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-indigo-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">NGO Improvement Report</h3>
            <p className="text-sm text-gray-600">Analyze historical coordinator reports and generate prioritized improvements.</p>
          </div>
          <button
            type="button"
            onClick={handleGenerateImprovementReport}
            disabled={improvementLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60"
          >
            <BarChart3 className="h-4 w-4" />
            {improvementLoading ? 'Generating...' : 'Generate Improvement Report'}
          </button>
        </div>

        {improvementError && (
          <div className="mb-4 rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{improvementError}</div>
        )}

        {improvementReport?.analysis && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Health Score" value={`${improvementReport.analysis.overallHealthScore}/100`} tone="indigo" />
              <MetricCard label="Avg Attendance" value={`${improvementReport.analysis.kpis?.avgAttendanceRate || 0}%`} tone="emerald" />
              <MetricCard label="Events Analyzed" value={improvementReport.analysis.kpis?.totalEventsAnalyzed || 0} tone="blue" />
              <MetricCard label="Volunteers Reached" value={improvementReport.analysis.kpis?.totalVolunteersReached || 0} tone="purple" />
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2">Executive Summary</h4>
              <p className="text-sm text-gray-700 leading-relaxed">{improvementReport.analysis.executiveSummary}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SimpleBarChart
                title="Attendance Trend by Event"
                items={(improvementReport.chartData?.attendanceTrend || []).map((x) => ({ label: x.eventTitle, value: x.attendancePercent }))}
                unit="%"
                color="bg-emerald-500"
              />
              <SimpleBarChart
                title="Event Category Distribution"
                items={improvementReport.chartData?.categoryDistribution || []}
                unit=""
                color="bg-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Top Issues</h4>
                <ul className="space-y-1">
                  {(improvementReport.analysis.topIssues || []).map((issue, idx) => (
                    <li key={idx} className="text-sm text-gray-700">• {issue}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Recommended Actions</h4>
                <div className="space-y-2">
                  {(improvementReport.analysis.recommendations || []).map((r, idx) => (
                    <div key={idx} className="rounded-md border border-gray-200 p-3 text-sm">
                      <p className="font-semibold text-gray-900">[{(r.priority || 'medium').toUpperCase()}] {r.issue}</p>
                      <p className="text-gray-700 mt-1">{r.recommendation}</p>
                      <p className="text-xs text-gray-500 mt-1">Owner: {r.owner} · Timeline: {r.timeline}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── Coordinator-Submitted Reports ─── */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-purple-700 to-purple-600 text-white flex items-center gap-3">
          <FileText className="h-5 w-5" />
          <div>
            <h3 className="font-bold text-lg">Coordinator Event Reports</h3>
            <p className="text-purple-200 text-sm">Reports submitted by event coordinators</p>
          </div>
          {adminReports.length > 0 && (
            <span className="ml-auto px-3 py-1 bg-white/20 text-white text-sm font-bold rounded-full">
              {adminReports.length}
            </span>
          )}
        </div>

        <div className="p-4 sm:p-6">
          {loadingReports ? (
            <div className="text-center py-8 text-gray-400">Loading reports...</div>
          ) : adminReports.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-xl">
              <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500">No coordinator reports received yet.</p>
              <p className="text-sm text-gray-400 mt-1">Reports will appear here once coordinators submit them.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {adminReports.map((report) => {
                const isExpanded = expandedReportId === report.id;
                return (
                  <div key={report.id} className="border border-gray-200 rounded-xl overflow-hidden hover:border-purple-200 transition-colors">
                    <button
                      type="button"
                      onClick={() => setExpandedReportId(isExpanded ? null : report.id)}
                      className="w-full p-4 sm:p-5 text-left flex items-start gap-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-gray-900 truncate">{report.eventTitle}</h4>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full flex-shrink-0">
                            Report Received
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">
                          By {report.coordinatorName} · Sent {report.sentAt ? new Date(report.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'recently'}
                        </p>
                      </div>
                      {isExpanded ? <ChevronUp className="h-5 w-5 text-gray-400 flex-shrink-0" /> : <ChevronDown className="h-5 w-5 text-gray-400 flex-shrink-0" />}
                    </button>

                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 border-t border-gray-100 bg-gray-50/50">
                        {/* Analytics */}
                        {report.analytics && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 mb-5">
                            <div className="bg-white rounded-lg p-3 border border-gray-200">
                              <p className="text-xs text-gray-500 mb-1">Registered</p>
                              <p className="text-xl font-bold text-gray-900">{report.analytics.totalRegistered}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-200">
                              <p className="text-xs text-gray-500 mb-1">Attended</p>
                              <p className="text-xl font-bold text-emerald-700">{report.analytics.attended}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-200">
                              <p className="text-xs text-gray-500 mb-1">Absent</p>
                              <p className="text-xl font-bold text-amber-600">{report.analytics.absent}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-200">
                              <p className="text-xs text-gray-500 mb-1">Attendance %</p>
                              <p className="text-xl font-bold text-purple-700">{report.analytics.attendancePercent}%</p>
                            </div>
                          </div>
                        )}

                        {/* Report Content */}
                        <div className="space-y-4">
                          {report.summary && <ReportDetailSection icon={<FileText className="h-4 w-4" />} title="Event Summary" content={report.summary} />}
                          {report.totalVolunteersParticipated > 0 && <ReportDetailSection icon={<Users className="h-4 w-4" />} title="Total Volunteers Participated" content={String(report.totalVolunteersParticipated)} />}
                          {report.activitiesConducted && <ReportDetailSection icon={<Activity className="h-4 w-4" />} title="Activities Conducted" content={report.activitiesConducted} />}
                          {report.challengesFaced && <ReportDetailSection icon={<AlertCircle className="h-4 w-4" />} title="Challenges Faced" content={report.challengesFaced} />}
                          {report.impactCreated && <ReportDetailSection icon={<Target className="h-4 w-4" />} title="Impact Created" content={report.impactCreated} />}
                          {report.volunteerPerformanceNotes && <ReportDetailSection icon={<MessageSquare className="h-4 w-4" />} title="Volunteer Performance Notes" content={report.volunteerPerformanceNotes} />}
                          {report.suggestionsForFuture && <ReportDetailSection icon={<Lightbulb className="h-4 w-4" />} title="Suggestions for Future" content={report.suggestionsForFuture} />}
                        </div>

                        {/* Coordinator info + Download */}
                        <div className="mt-5 pt-4 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                              <User className="h-4 w-4 text-purple-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{report.coordinatorName}</p>
                              <p className="text-xs text-gray-500">{report.coordinatorEmail}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const rows = [
                                { Section: 'Event', Value: report.eventTitle || '' },
                                { Section: 'Date', Value: report.eventDate ? new Date(report.eventDate).toLocaleDateString() : '' },
                                { Section: 'Coordinator', Value: report.coordinatorName || '' },
                                { Section: 'Sent At', Value: report.sentAt ? new Date(report.sentAt).toLocaleString() : '' },
                                { Section: 'Summary', Value: report.summary || '' },
                                { Section: 'Volunteers Participated', Value: String(report.totalVolunteersParticipated || 0) },
                                { Section: 'Activities Conducted', Value: report.activitiesConducted || '' },
                                { Section: 'Challenges Faced', Value: report.challengesFaced || '' },
                                { Section: 'Impact Created', Value: report.impactCreated || '' },
                                { Section: 'Volunteer Performance', Value: report.volunteerPerformanceNotes || '' },
                                { Section: 'Suggestions', Value: report.suggestionsForFuture || '' },
                              ];
                              if (report.analytics) {
                                rows.push({ Section: 'Registered', Value: String(report.analytics.totalRegistered || 0) });
                                rows.push({ Section: 'Attended', Value: String(report.analytics.attended || 0) });
                                rows.push({ Section: 'Attendance %', Value: `${report.analytics.attendancePercent || 0}%` });
                              }
                              const esc = (v) => `"${String(v || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
                              const csv = ['Section,Value', ...rows.map((r) => `${esc(r.Section)},${esc(r.Value)}`)].join('\n');
                              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `coordinator-report-${(report.eventTitle || 'event').replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '')}.csv`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 border-2 border-purple-600 text-purple-600 font-semibold rounded-lg hover:bg-purple-50 transition-colors text-sm"
                          >
                            <Download className="h-4 w-4" />
                            Download Report
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ─── CSV Downloads ─── */}
      <div className="bg-white rounded-xl shadow-md p-4 sm:p-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed Events — CSV Downloads</h3>
        <p className="text-gray-600 mb-6">
          Download Event, Impact, and Volunteer reports for each completed event.
        </p>

        {completedEvents.length === 0 ? (
          <div className="text-center py-12 text-gray-500 rounded-lg border-2 border-dashed border-gray-200">
            <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No completed events yet.</p>
            <p className="text-sm mt-1">Reports will be available once you have events with past dates.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {completedEvents.map((event) => (
              <div
                key={event.id ?? event._id}
                className="border border-gray-200 rounded-xl p-6 hover:border-emerald-200 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{event.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {event.date
                        ? new Date(event.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                        : '-'}
                      {event.location ? ` · ${event.location}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadEventReport(event)}
                      className="inline-flex items-center gap-2 px-4 py-2 border-2 border-emerald-700 text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition-colors text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Event Report
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadImpactReport(event)}
                      className="inline-flex items-center gap-2 px-4 py-2 border-2 border-purple-600 text-purple-600 font-semibold rounded-lg hover:bg-purple-50 transition-colors text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Impact Report
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadVolunteerReport(event)}
                      className="inline-flex items-center gap-2 px-4 py-2 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Volunteer Report
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReportDetailSection({ icon, title, content }) {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-purple-600">{icon}</span>
        <h5 className="text-sm font-bold text-gray-800">{title}</h5>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{content}</p>
    </div>
  );
}

function MetricCard({ label, value, tone = 'indigo' }) {
  const tones = {
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    blue: 'border-blue-200 bg-blue-50 text-blue-800',
    purple: 'border-purple-200 bg-purple-50 text-purple-800',
  };
  return (
    <div className={`rounded-lg border p-3 ${tones[tone] || tones.indigo}`}>
      <p className="text-xs opacity-80">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function SimpleBarChart({ title, items = [], unit = '', color = 'bg-emerald-500' }) {
  const max = Math.max(1, ...items.map((i) => Number(i.value) || 0));
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h4 className="font-semibold text-gray-900 mb-3">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">No data</p>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => {
            const value = Number(item.value) || 0;
            const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
            return (
              <div key={`${item.label}-${idx}`}>
                <div className="flex justify-between text-xs text-gray-600 mb-1 gap-2">
                  <span className="truncate">{item.label}</span>
                  <span>{value}{unit}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-2 ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NGOMapTab({ events, onRefresh }) {
  const navigate = useNavigate();
  const [localEvents, setLocalEvents] = useState(events);

  // Sync with parent events prop
  useEffect(() => { setLocalEvents(events); }, [events]);

  const handleUpdateCoords = async (eventId, lat, lng) => {
    await updateEventCoordinates(eventId, lat, lng);
    // Optimistically update the local copy so the map re-renders with new coords
    setLocalEvents((prev) =>
      prev.map((ev) =>
        (ev.id ?? ev._id) === eventId
          ? { ...ev, coordinates: { lat, lng } }
          : ev
      )
    );
    onRefresh?.();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Event Map</h2>
          <p className="text-gray-600 text-sm mt-1">
            Track all your events on the map. Click a marker to view details or update GPS coordinates.
          </p>
        </div>
        <Link
          to="/events/map"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors text-sm font-semibold"
        >
          <Map className="h-4 w-4" />
          Public Map View
        </Link>
      </div>

      {localEvents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-200 text-gray-500">
          <p className="text-lg">No events to display on the map.</p>
          <Link to="/create-event" className="mt-4 inline-block text-emerald-700 font-semibold hover:underline">
            Host Event
          </Link>
        </div>
      ) : (
        <EventsMapView
          events={localEvents}
          height="520px"
          role="ngo"
          onUpdateCoords={handleUpdateCoords}
          onViewEvent={(id) => navigate(`/events/${id}`)}
        />
      )}
    </div>
  );
}

const emptyNeedForm = {
  title: '', category: '', quantity: 1, unit: 'items',
  description: '', urgency: 'medium', location: '', neededBy: '',
};

function NGODonationsTab() {
  const [feed, setFeed] = useState({ offers: [], needs: [] });
  const [myHub, setMyHub] = useState({ needs: [], requests: [] });
  const [form, setNeedForm] = useState(emptyNeedForm);
  const [requestDrafts, setRequestDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requesting, setRequesting] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [feedData, hubData] = await Promise.all([getDonationFeed(), getNGODonationHub()]);
      setFeed(feedData || { offers: [], needs: [] });
      setMyHub(hubData || { needs: [], requests: [] });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmitNeed = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(''); setSuccess('');
    try {
      await createDonationNeed({ ...form, quantity: Number(form.quantity) });
      setNeedForm(emptyNeedForm);
      setSuccess('Need posted successfully!');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to post need');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequest = async (offerId) => {
    setRequesting(offerId);
    setError('');
    try {
      await requestDonationOffer(offerId, requestDrafts[offerId] || {});
      setRequestDrafts((prev) => ({ ...prev, [offerId]: { message: '' } }));
      setSuccess('Donation requested successfully!');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to request donation');
    } finally {
      setRequesting('');
    }
  };

  const field = (label, key, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setNeedForm((p) => ({ ...p, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );

  if (loading) return <div className="flex justify-center py-16"><Loader size="lg" /></div>;

  return (
    <div className="space-y-6">
      {error && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-5 py-4 border border-red-100 dark:border-red-800">{error}</div>}
      {success && <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-5 py-4 border border-emerald-100 dark:border-emerald-800">{success}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Post a need */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Post a Need</h2>
          </div>
          <div className="p-6">
            <form onSubmit={handleSubmitNeed} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {field('Item needed *', 'title', 'text', 'Blankets, food packets…')}
                {field('Category *', 'category', 'text', 'Clothing, Food, Books…')}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {field('Quantity', 'quantity', 'number')}
                {field('Unit', 'unit', 'text', 'bags, boxes, pcs')}
              </div>
              {field('Location', 'location', 'text', 'City or collection area')}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Urgency</label>
                  <select
                    value={form.urgency}
                    onChange={(e) => setNeedForm((p) => ({ ...p, urgency: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                {field('Needed by', 'neededBy', 'date')}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setNeedForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Additional details about the need"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !form.title || !form.category}
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                {submitting ? 'Posting…' : 'Post Need'}
              </button>
            </form>
          </div>
        </div>

        {/* Volunteer offers available */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <Gift className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Volunteer Offers Available</h2>
          </div>
          <div className="p-6 space-y-3 max-h-[480px] overflow-y-auto">
            {feed.offers.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-sm text-center py-8">No volunteer offers available right now.</p>
            ) : feed.offers.map((offer) => (
              <div key={offer._id} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{offer.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {offer.quantity} {offer.unit} · {offer.condition} · {offer.location || 'Location TBD'}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 shrink-0">
                    {offer.status}
                  </span>
                </div>
                {offer.status === 'available' && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={requestDrafts[offer._id]?.message || ''}
                      onChange={(e) => setRequestDrafts((p) => ({ ...p, [offer._id]: { message: e.target.value } }))}
                      placeholder="Optional message to donor"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    />
                    <button
                      onClick={() => handleRequest(offer._id)}
                      disabled={requesting === offer._id}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 shrink-0"
                    >
                      {requesting === offer._id ? '…' : 'Request'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My posted needs */}
      {myHub.needs?.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Posted Needs</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myHub.needs.map((need) => (
              <div key={need._id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{need.title}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{need.quantity} {need.unit} · {need.category}</div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  need.status === 'open' ? 'bg-teal-100 text-teal-700' :
                  need.status === 'fulfilled' ? 'bg-blue-100 text-blue-700' :
                  'bg-slate-100 text-slate-600'
                }`}>
                  {need.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


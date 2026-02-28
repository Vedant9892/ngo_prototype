import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Award,
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getVolunteerProfileByCoordinator } from '../../services/eventService';
import { getProfile } from '../../services/userService';
import { getVolunteerStats, getVolunteerEvents } from '../../services/eventService';
import Loader from '../../components/ui/Loader';

const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  confirmed: 'Confirmed',
  role_offered: 'Role Offered',
  attended: 'Attended',
};

export default function VolunteerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isOwnProfile =
    user?.role === 'volunteer' && (id === 'me' || String(id) === String(user?._id ?? user?.id));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    if (isOwnProfile) {
      Promise.all([getProfile(), getVolunteerStats(), getVolunteerEvents()])
        .then(([profileData, statsData, eventsData]) => {
          if (cancelled) return;
          const registered = eventsData?.registered ?? [];
          const completed = eventsData?.completed ?? [];
          const participationHistory = [...registered, ...completed].map((ev) => ({
            id: ev.id ?? ev._id,
            eventId: ev.id ?? ev._id,
            eventTitle: ev.title,
            ngoName: ev.ngoName || 'NGO',
            date: ev.date,
            status: ev.registrationStatus ?? ev.status,
            appliedRole: ev.appliedRole,
            offeredRole: ev.offeredRole,
            attendedAt: ev.status === 'attended' ? ev.date : null,
          }));
          setProfile({
            id: user._id ?? user.id,
            name: profileData?.name ?? user?.name,
            email: profileData?.email ?? user?.email,
            profileImage: profileData?.profileImage ?? null,
            skills: profileData?.skills ?? [],
            experienceLevel: profileData?.experienceLevel ?? null,
            preferredRoles: profileData?.preferredRoles ?? [],
            stats: {
              totalEventsJoined: statsData?.totalEventsJoined ?? participationHistory.length,
              totalEventsAttended: statsData?.completedEvents ?? completed.length,
              totalHoursVolunteered: statsData?.totalHoursVolunteered ?? completed.length * 4,
            },
            participationHistory,
          });
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err?.response?.data?.message || 'Failed to load profile');
            setProfile(null);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else if (user?.role === 'coordinator' && id && id !== 'me') {
      getVolunteerProfileByCoordinator(id)
        .then((data) => {
          if (!cancelled && data) setProfile(data);
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err?.response?.data?.message || 'Failed to load volunteer profile');
            setProfile(null);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      setError('You do not have permission to view this profile');
      setLoading(false);
    }

    return () => { cancelled = true; };
  }, [id, isOwnProfile, user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-700 text-lg mb-4">{error || 'Profile not found'}</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-6 py-2 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200"
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center overflow-hidden ring-2 ring-white/30">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt={profile.name || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-10 w-10" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{profile.name || 'Volunteer'}</h1>
              <p className="text-emerald-100 flex items-center gap-2 mt-1">
                <Mail className="h-4 w-4" />
                {profile.email}
              </p>
              {profile.experienceLevel && (
                <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm">
                  {profile.experienceLevel}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-emerald-700">
                  {profile.stats?.totalEventsJoined ?? 0}
                </div>
                <div className="text-sm text-gray-600">Events Joined</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-emerald-700">
                  {profile.stats?.totalEventsAttended ?? 0}
                </div>
                <div className="text-sm text-gray-600">Events Attended</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-emerald-700">
                  {profile.stats?.totalHoursVolunteered ?? 0}
                </div>
                <div className="text-sm text-gray-600">Hours Volunteered</div>
              </div>
            </div>
          </section>

          {Array.isArray(profile.skills) && profile.skills.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-600" />
              Participation History
            </h2>
            {profile.participationHistory?.length > 0 ? (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Event
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        NGO
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {profile.participationHistory.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <Link
                            to={`/events/${p.eventId}`}
                            className="font-medium text-emerald-700 hover:underline"
                          >
                            {p.eventTitle || 'Event'}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.ngoName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {p.date
                            ? new Date(p.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                              p.status === 'attended'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ['approved', 'confirmed'].includes(p.status)
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.status === 'attended' && <CheckCircle2 className="h-3.5 w-3.5" />}
                            {STATUS_LABELS[p.status] || p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>No participation history yet.</p>
              </div>
            )}
          </section>

          {isOwnProfile && (
            <div className="pt-4">
              <Link
                to="/dashboard/volunteer"
                className="inline-flex items-center gap-2 text-emerald-700 font-semibold hover:underline"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

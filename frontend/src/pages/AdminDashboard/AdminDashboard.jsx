import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, FolderKanban, ShieldCheck, Users, XCircle } from 'lucide-react';
import Loader from '../../components/ui/Loader';
import {
  approveNGOApplication,
  getAdminDonations,
  getAdminEvents,
  getAdminOverview,
  getAdminUsers,
  getNGOApplications,
  rejectNGOApplication,
} from '../../services/adminService';

const tabs = ['overview', 'applications', 'users', 'events', 'donations'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState({ volunteers: [], coordinators: [], ngos: [] });
  const [events, setEvents] = useState([]);
  const [donations, setDonations] = useState({ offers: [], needs: [], requests: [] });
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewData, applicationsData, usersData, eventsData, donationsData] = await Promise.all([
        getAdminOverview(),
        getNGOApplications('all'),
        getAdminUsers(),
        getAdminEvents(),
        getAdminDonations(),
      ]);
      setOverview(overviewData);
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);
      setUsers(usersData || { volunteers: [], coordinators: [], ngos: [] });
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setDonations(donationsData || { offers: [], needs: [], requests: [] });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDecision = async (id, action) => {
    try {
      if (action === 'approve') {
        await approveNGOApplication(id, notes[id] || '');
      } else {
        await rejectNGOApplication(id, notes[id] || '');
      }
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to update NGO application');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-2xl p-8 shadow-md text-center max-w-lg w-full">
          <div className="text-red-600 font-semibold mb-3">{error}</div>
          <button
            onClick={loadDashboard}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const pendingApplications = applications.filter((item) => item.verificationStatus === 'pending');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ════════════ Hero Section ════════════ */}
      <div className="relative overflow-hidden mb-8">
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

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 md:pt-36 md:pb-16 lg:pt-40 lg:pb-20">
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <ShieldCheck className="h-10 w-10 text-emerald-300" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold">Platform Admin Dashboard</h1>
            </div>
            <p className="text-lg text-emerald-100/70 max-w-3xl leading-relaxed">
              Approve NGO identities, review platform users, monitor donations, and oversee events.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-4 font-semibold capitalize whitespace-nowrap ${
                  activeTab === tab
                    ? 'text-slate-900 border-b-2 border-emerald-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { label: 'Pending NGO approvals', value: overview?.pendingApplications ?? 0, icon: Clock3 },
                { label: 'Verified NGOs', value: overview?.ngos ?? 0, icon: CheckCircle2 },
                { label: 'Volunteers', value: overview?.volunteers ?? 0, icon: Users },
                { label: 'Donation requests', value: overview?.donationRequests ?? 0, icon: FolderKanban },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm text-slate-500">{item.label}</div>
                      <Icon className="h-5 w-5 text-slate-700" />
                    </div>
                    <div className="text-3xl font-bold text-slate-900">{item.value}</div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Approval queue</h2>
              {pendingApplications.length === 0 ? (
                <p className="text-slate-500">No NGO applications are waiting for review.</p>
              ) : (
                <div className="space-y-4">
                  {pendingApplications.slice(0, 5).map((application) => (
                    <ApplicationCard
                      key={application.id}
                      application={application}
                      note={notes[application.id] || ''}
                      onNoteChange={(value) => setNotes((prev) => ({ ...prev, [application.id]: value }))}
                      onApprove={() => handleDecision(application.id, 'approve')}
                      onReject={() => handleDecision(application.id, 'reject')}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="space-y-4">
            {applications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                note={notes[application.id] || ''}
                onNoteChange={(value) => setNotes((prev) => ({ ...prev, [application.id]: value }))}
                onApprove={() => handleDecision(application.id, 'approve')}
                onReject={() => handleDecision(application.id, 'reject')}
              />
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <UserSection title="Volunteers" users={users.volunteers} />
            <UserSection title="Coordinators" users={users.coordinators} />
            <UserSection title="NGOs" users={users.ngos} />
          </div>
        )}

        {activeTab === 'events' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">All events</h2>
            </div>
            <div className="divide-y divide-slate-200">
              {events.map((event) => (
                <div key={event._id} className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{event.title}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    NGO: {event.ngoId?.organization || event.ngoId?.name || 'Unknown'}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {event.location || 'Location not set'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'donations' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <SimpleListCard
              title="Donation offers"
              items={donations.offers}
              renderItem={(item) => (
                <>
                  <div className="font-semibold text-slate-900">{item.title}</div>
                  <div className="text-sm text-slate-600">Donor: {item.donorUserId?.name || 'Unknown'}</div>
                  <div className="text-xs text-slate-500">Status: {item.status}</div>
                </>
              )}
            />
            <SimpleListCard
              title="NGO needs"
              items={donations.needs}
              renderItem={(item) => (
                <>
                  <div className="font-semibold text-slate-900">{item.title}</div>
                  <div className="text-sm text-slate-600">NGO: {item.ngoId?.organization || item.ngoId?.name || 'Unknown'}</div>
                  <div className="text-xs text-slate-500">Urgency: {item.urgency || 'medium'}</div>
                </>
              )}
            />
            <SimpleListCard
              title="Donation requests"
              items={donations.requests}
              renderItem={(item) => (
                <>
                  <div className="font-semibold text-slate-900">{item.offerId?.title || 'Donation request'}</div>
                  <div className="text-sm text-slate-600">NGO: {item.ngoId?.organization || item.ngoId?.name || 'Unknown'}</div>
                  <div className="text-xs text-slate-500">Status: {item.status}</div>
                </>
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ApplicationCard({ application, note, onNoteChange, onApprove, onReject }) {
  const isPending = application.verificationStatus === 'pending';
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-bold text-slate-900">{application.organization || application.name}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              application.verificationStatus === 'approved'
                ? 'bg-emerald-100 text-emerald-800'
                : application.verificationStatus === 'rejected'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-amber-100 text-amber-800'
            }`}>
              {application.verificationStatus}
            </span>
          </div>
          <div className="text-sm text-slate-600 space-y-1">
            <div>Name: {application.name}</div>
            <div>Email: {application.email}</div>
            {application.website && <div>Website: {application.website}</div>}
            {application.contactPhone && <div>Phone: {application.contactPhone}</div>}
          </div>
          {application.mission && (
            <p className="mt-3 text-sm text-slate-700 bg-slate-50 rounded-xl p-3">{application.mission}</p>
          )}
          {application.supportingDocument?.dataUrl && (
            <a
              href={application.supportingDocument.dataUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex mt-4 text-sm font-semibold text-emerald-700 hover:underline"
            >
              View supporting document
            </a>
          )}
          {application.verificationNote && (
            <div className="mt-3 text-sm text-slate-500">Latest note: {application.verificationNote}</div>
          )}
        </div>
        <div className="w-full lg:w-80 space-y-3">
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            rows={4}
            placeholder="Optional admin note"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onApprove}
              disabled={!isPending}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 bg-emerald-700 text-white font-semibold disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </button>
            <button
              type="button"
              onClick={onReject}
              disabled={!isPending}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 bg-red-600 text-white font-semibold disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserSection({ title, users = [] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <div className="divide-y divide-slate-200 max-h-[32rem] overflow-y-auto">
        {users.map((user) => (
          <div key={user.id} className="px-6 py-4">
            <div className="font-semibold text-slate-900">{user.name}</div>
            <div className="text-sm text-slate-600">{user.email}</div>
            {user.organization && <div className="text-sm text-slate-500">{user.organization}</div>}
          </div>
        ))}
        {users.length === 0 && <div className="px-6 py-6 text-sm text-slate-500">No records available.</div>}
      </div>
    </div>
  );
}

function SimpleListCard({ title, items = [], renderItem }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <div className="divide-y divide-slate-200 max-h-[32rem] overflow-y-auto">
        {items.map((item) => (
          <div key={item._id} className="px-6 py-4">
            {renderItem(item)}
          </div>
        ))}
        {items.length === 0 && <div className="px-6 py-6 text-sm text-slate-500">No records available.</div>}
      </div>
    </div>
  );
}
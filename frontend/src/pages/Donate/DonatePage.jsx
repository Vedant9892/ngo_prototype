import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Gift, HeartHandshake, PackageCheck, PlusCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/ui/Loader';
import {
  approveDonationRequest,
  createDonationNeed,
  createDonationOffer,
  declineDonationRequest,
  getDonationFeed,
  getNGODonationHub,
  getVolunteerDonationHub,
  requestDonationOffer,
  scheduleDonationPickup,
} from '../../services/donationService';

const emptyOfferForm = {
  title: '',
  category: '',
  quantity: 1,
  unit: 'items',
  description: '',
  condition: 'Good',
  location: '',
  imageFile: null,
  preferredPickupWindow: '',
};

const emptyNeedForm = {
  title: '',
  category: '',
  quantity: 1,
  unit: 'items',
  description: '',
  urgency: 'medium',
  location: '',
  imageFile: null,
  neededBy: '',
};

export default function DonatePage() {
  const { token, user } = useAuth();
  const role = user?.role || 'public';
  const [feed, setFeed] = useState({ offers: [], needs: [] });
  const [volunteerHub, setVolunteerHub] = useState({ offers: [], requests: [] });
  const [ngoHub, setNgoHub] = useState({ needs: [], requests: [] });
  const [offerForm, setOfferForm] = useState(emptyOfferForm);
  const [needForm, setNeedForm] = useState(emptyNeedForm);
  const [requestDrafts, setRequestDrafts] = useState({});
  const [pickupDrafts, setPickupDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const feedData = await getDonationFeed();
      setFeed(feedData || { offers: [], needs: [] });
      if (token && role === 'volunteer') {
        setVolunteerHub(await getVolunteerDonationHub());
      }
      if (token && role === 'ngo') {
        setNgoHub(await getNGODonationHub());
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load donation hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, role]);

  const submitOffer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createDonationOffer({ ...offerForm, quantity: Number(offerForm.quantity) });
      setOfferForm(emptyOfferForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to post donation offer');
    } finally {
      setSubmitting(false);
    }
  };

  const submitNeed = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createDonationNeed({ ...needForm, quantity: Number(needForm.quantity) });
      setNeedForm(emptyNeedForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to post NGO need');
    } finally {
      setSubmitting(false);
    }
  };

  const submitOfferRequest = async (offerId) => {
    setSubmitting(true);
    setError('');
    try {
      await requestDonationOffer(offerId, requestDrafts[offerId] || {});
      setRequestDrafts((prev) => ({ ...prev, [offerId]: { message: '', needId: '' } }));
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to request donation');
    } finally {
      setSubmitting(false);
    }
  };

  const submitPickupSchedule = async (requestId) => {
    setSubmitting(true);
    setError('');
    try {
      await scheduleDonationPickup(requestId, pickupDrafts[requestId] || {});
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to schedule pickup');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50/30">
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

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 md:pt-36 md:pb-16 lg:pt-40 lg:pb-20 text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
              Impact Stories
            </h1>
            <p className="text-lg text-emerald-100/70 max-w-3xl mx-auto leading-relaxed">
              Real stories of volunteers and NGOs making measurable change
              through structured coordination and collaboration.
            </p>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Open donation offers', value: feed.offers.length, icon: Gift },
            { label: 'Open NGO needs', value: feed.needs.length, icon: Building2 },
            { label: 'Volunteer-managed flow', value: volunteerHub.requests.length, icon: PackageCheck },
            { label: 'NGO request pipeline', value: ngoHub.requests.length, icon: Calendar },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-100 shadow-sm p-5 hover:shadow-md transition-all group">
                <div className="flex items-center justify-between text-slate-500 mb-3">
                  <span className="text-sm font-medium">{item.label}</span>
                  <div className="p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">
                    <Icon className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{item.value}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        {error && <div className="rounded-2xl bg-red-50 text-red-700 px-5 py-4 border border-red-100">{error}</div>}

        {role === 'volunteer' && (
          <div className="grid grid-cols-1 xl:grid-cols-[0.9fr_1.1fr] gap-6">
            <Panel title="Post a donation" icon={PlusCircle}>
              <DonationOfferForm form={offerForm} setForm={setOfferForm} onSubmit={submitOffer} submitting={submitting} />
            </Panel>
            <Panel title="Incoming NGO requests" icon={HeartHandshake}>
              <VolunteerRequestList
                requests={volunteerHub.requests}
                onApprove={async (id) => {
                  await approveDonationRequest(id);
                  await loadData();
                }}
                onDecline={async (id) => {
                  await declineDonationRequest(id);
                  await loadData();
                }}
              />
            </Panel>
          </div>
        )}

        {role === 'ngo' && (
          <div className="grid grid-cols-1 xl:grid-cols-[0.9fr_1.1fr] gap-6">
            <Panel title="Post what your NGO needs" icon={Building2}>
              <DonationNeedForm form={needForm} setForm={setNeedForm} onSubmit={submitNeed} submitting={submitting} />
            </Panel>
            <Panel title="Approved requests and pickup" icon={PackageCheck}>
              <NGORequestList
                requests={ngoHub.requests}
                pickupDrafts={pickupDrafts}
                setPickupDrafts={setPickupDrafts}
                onSchedule={submitPickupSchedule}
                submitting={submitting}
              />
            </Panel>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
          <Panel title="Donation offers from volunteers" icon={Gift}>
            <DonationOfferFeed
              offers={feed.offers}
              role={role}
              ngoNeeds={ngoHub.needs}
              requestDrafts={requestDrafts}
              setRequestDrafts={setRequestDrafts}
              onRequest={submitOfferRequest}
              submitting={submitting}
            />
          </Panel>
          <Panel title="Current NGO needs" icon={Building2}>
            <DonationNeedFeed needs={feed.needs} />
          </Panel>
        </div>

        {role === 'volunteer' && (
          <Panel title="Your donation offers" icon={PackageCheck}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {volunteerHub.offers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
              {volunteerHub.offers.length === 0 && <EmptyState text="You have not posted any donation offers yet." />}
            </div>
          </Panel>
        )}

        {role === 'ngo' && (
          <Panel title="Your NGO needs" icon={Building2}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ngoHub.needs.map((need) => (
                <NeedCard key={need.id} need={need} />
              ))}
              {ngoHub.needs.length === 0 && <EmptyState text="You have not posted any NGO needs yet." />}
            </div>
          </Panel>
        )}
      </section>
    </div>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-[1.75rem] border border-amber-200 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-amber-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function DonationOfferForm({ form, setForm, onSubmit, submitting }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <TwoColFields>
        <Field label="Donation item" value={form.title} onChange={(value) => setForm((prev) => ({ ...prev, title: value }))} placeholder="Clothes, books, blankets" />
        <Field label="Category" value={form.category} onChange={(value) => setForm((prev) => ({ ...prev, category: value }))} placeholder="Clothing" />
      </TwoColFields>
      <TwoColFields>
        <Field label="Quantity" type="number" value={form.quantity} onChange={(value) => setForm((prev) => ({ ...prev, quantity: value }))} />
        <Field label="Unit" value={form.unit} onChange={(value) => setForm((prev) => ({ ...prev, unit: value }))} placeholder="bags, boxes, pcs" />
      </TwoColFields>
      <TwoColFields>
        <Field label="Condition" value={form.condition} onChange={(value) => setForm((prev) => ({ ...prev, condition: value }))} />
        <Field label="Location" value={form.location} onChange={(value) => setForm((prev) => ({ ...prev, location: value }))} placeholder="Pickup area" />
      </TwoColFields>
      <ImageFileField
        label="Donation image"
        file={form.imageFile}
        onChange={(file) => setForm((prev) => ({ ...prev, imageFile: file }))}
      />
      <Field label="Preferred pickup window" value={form.preferredPickupWindow} onChange={(value) => setForm((prev) => ({ ...prev, preferredPickupWindow: value }))} placeholder="Weekend afternoons" />
      <TextArea label="Description" value={form.description} onChange={(value) => setForm((prev) => ({ ...prev, description: value }))} />
      <button type="submit" disabled={submitting} className="w-full rounded-xl bg-slate-900 text-white font-semibold px-4 py-3 disabled:opacity-50">
        Post donation offer
      </button>
    </form>
  );
}

function DonationNeedForm({ form, setForm, onSubmit, submitting }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <TwoColFields>
        <Field label="Required item" value={form.title} onChange={(value) => setForm((prev) => ({ ...prev, title: value }))} placeholder="School uniforms" />
        <Field label="Category" value={form.category} onChange={(value) => setForm((prev) => ({ ...prev, category: value }))} placeholder="Education" />
      </TwoColFields>
      <TwoColFields>
        <Field label="Quantity" type="number" value={form.quantity} onChange={(value) => setForm((prev) => ({ ...prev, quantity: value }))} />
        <Field label="Unit" value={form.unit} onChange={(value) => setForm((prev) => ({ ...prev, unit: value }))} placeholder="kits, pieces" />
      </TwoColFields>
      <TwoColFields>
        <SelectField label="Urgency" value={form.urgency} onChange={(value) => setForm((prev) => ({ ...prev, urgency: value }))} options={['low', 'medium', 'high']} />
        <Field label="Needed by" type="date" value={form.neededBy} onChange={(value) => setForm((prev) => ({ ...prev, neededBy: value }))} />
      </TwoColFields>
      <Field label="Location" value={form.location} onChange={(value) => setForm((prev) => ({ ...prev, location: value }))} placeholder="NGO location" />
      <ImageFileField
        label="Need image"
        file={form.imageFile}
        onChange={(file) => setForm((prev) => ({ ...prev, imageFile: file }))}
      />
      <TextArea label="Description" value={form.description} onChange={(value) => setForm((prev) => ({ ...prev, description: value }))} />
      <button type="submit" disabled={submitting} className="w-full rounded-xl bg-slate-900 text-white font-semibold px-4 py-3 disabled:opacity-50">
        Publish NGO need
      </button>
    </form>
  );
}

function DonationOfferFeed({ offers, role, ngoNeeds, requestDrafts, setRequestDrafts, onRequest, submitting }) {
  return (
    <div className="space-y-4">
      {offers.map((offer) => (
        <div key={offer.id} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60">
          <OfferCard offer={offer} />
          {role === 'ngo' && offer.status === 'open' && (
            <div className="mt-4 border-t border-slate-200 pt-4 space-y-3">
              <SelectField
                label="Link this to an NGO need"
                value={requestDrafts[offer.id]?.needId || ''}
                onChange={(value) => setRequestDrafts((prev) => ({ ...prev, [offer.id]: { ...(prev[offer.id] || {}), needId: value } }))}
                options={['', ...ngoNeeds.map((need) => need.id)]}
                optionLabels={{ '': 'No linked need', ...Object.fromEntries(ngoNeeds.map((need) => [need.id, need.title])) }}
              />
              <TextArea
                label="Message to donor"
                value={requestDrafts[offer.id]?.message || ''}
                onChange={(value) => setRequestDrafts((prev) => ({ ...prev, [offer.id]: { ...(prev[offer.id] || {}), message: value } }))}
              />
              <button
                type="button"
                disabled={submitting}
                onClick={() => onRequest(offer.id)}
                className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-3 disabled:opacity-50"
              >
                Request this donation
              </button>
            </div>
          )}
        </div>
      ))}
      {offers.length === 0 && <EmptyState text="No donation offers are available right now." />}
    </div>
  );
}

function DonationNeedFeed({ needs }) {
  return (
    <div className="space-y-4">
      {needs.map((need) => (
        <NeedCard key={need.id} need={need} />
      ))}
      {needs.length === 0 && <EmptyState text="No NGO needs are open right now." />}
    </div>
  );
}

function VolunteerRequestList({ requests, onApprove, onDecline }) {
  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div key={request.id} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-slate-900">{request.offer?.title}</div>
              <div className="text-sm text-slate-600">{request.ngo?.organization || request.ngo?.name}</div>
              {request.ngo?.mission && <p className="text-sm text-slate-500 mt-2">{request.ngo.mission}</p>}
              {request.message && <p className="text-sm text-slate-700 mt-2">Request note: {request.message}</p>}
            </div>
            <StatusBadge status={request.status} />
          </div>
          {request.ngo?.website && (
            <a href={request.ngo.website} target="_blank" rel="noreferrer" className="inline-flex mt-3 text-sm font-semibold text-emerald-700 hover:underline">
              Visit NGO website
            </a>
          )}
          {request.status === 'requested' && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => onApprove(request.id)} className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-3">
                Approve donation
              </button>
              <button type="button" onClick={() => onDecline(request.id)} className="rounded-xl bg-red-600 text-white font-semibold px-4 py-3">
                Decline
              </button>
            </div>
          )}
        </div>
      ))}
      {requests.length === 0 && <EmptyState text="No NGOs have requested your donation offers yet." />}
    </div>
  );
}

function NGORequestList({ requests, pickupDrafts, setPickupDrafts, onSchedule, submitting }) {
  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div key={request.id} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-slate-900">{request.offer?.title}</div>
              <div className="text-sm text-slate-600">Status: {request.status}</div>
            </div>
            <StatusBadge status={request.status} />
          </div>
          {request.status === 'approved' && (
            <div className="mt-4 space-y-3">
              <TwoColFields>
                <Field
                  label="Pickup date"
                  type="datetime-local"
                  value={pickupDrafts[request.id]?.pickupDate || ''}
                  onChange={(value) => setPickupDrafts((prev) => ({ ...prev, [request.id]: { ...(prev[request.id] || {}), pickupDate: value } }))}
                />
                <Field
                  label="Pickup location"
                  value={pickupDrafts[request.id]?.location || ''}
                  onChange={(value) => setPickupDrafts((prev) => ({ ...prev, [request.id]: { ...(prev[request.id] || {}), location: value } }))}
                />
              </TwoColFields>
              <TextArea
                label="Pickup notes"
                value={pickupDrafts[request.id]?.notes || ''}
                onChange={(value) => setPickupDrafts((prev) => ({ ...prev, [request.id]: { ...(prev[request.id] || {}), notes: value } }))}
              />
              <button
                type="button"
                disabled={submitting}
                onClick={() => onSchedule(request.id)}
                className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-3 disabled:opacity-50"
              >
                Schedule pickup
              </button>
            </div>
          )}
          {request.pickupSchedule?.pickupDate && (
            <div className="mt-4 text-sm text-slate-600">
              Pickup scheduled for {new Date(request.pickupSchedule.pickupDate).toLocaleString()} at {request.pickupSchedule.location || 'TBD'}
            </div>
          )}
        </div>
      ))}
      {requests.length === 0 && <EmptyState text="You have not requested any donations yet." />}
    </div>
  );
}

function OfferCard({ offer }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5 bg-white">
      {offer.imageUrl && <img src={offer.imageUrl} alt={offer.title} className="w-full h-40 object-cover rounded-xl mb-4" />}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold text-slate-900">{offer.title}</div>
          <div className="text-sm text-slate-500">{offer.category}</div>
        </div>
        <StatusBadge status={offer.status} />
      </div>
      <div className="mt-3 text-sm text-slate-700">{offer.quantity} {offer.unit}</div>
      {offer.description && <p className="mt-2 text-sm text-slate-600">{offer.description}</p>}
      <div className="mt-3 text-xs text-slate-500 space-y-1">
        {offer.location && <div>Location: {offer.location}</div>}
        {offer.condition && <div>Condition: {offer.condition}</div>}
        {offer.preferredPickupWindow && <div>Pickup window: {offer.preferredPickupWindow}</div>}
      </div>
    </div>
  );
}

function NeedCard({ need }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5 bg-white">
      {need.imageUrl && <img src={need.imageUrl} alt={need.title} className="w-full h-40 object-cover rounded-xl mb-4" />}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold text-slate-900">{need.title}</div>
          <div className="text-sm text-slate-500">{need.category}</div>
        </div>
        <StatusBadge status={need.status || need.urgency} />
      </div>
      <div className="mt-3 text-sm text-slate-700">{need.quantity} {need.unit}</div>
      {need.description && <p className="mt-2 text-sm text-slate-600">{need.description}</p>}
      <div className="mt-3 text-xs text-slate-500 space-y-1">
        <div>NGO: {need.ngo?.organization || need.ngo?.name || 'Unknown'}</div>
        {need.location && <div>Location: {need.location}</div>}
        {need.neededBy && <div>Needed by: {new Date(need.neededBy).toLocaleDateString()}</div>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || 'open').toLowerCase();
  const palette = normalized.includes('approve') || normalized.includes('matched')
    ? 'bg-emerald-100 text-emerald-800'
    : normalized.includes('declin') || normalized.includes('reject')
      ? 'bg-red-100 text-red-700'
      : normalized.includes('pending') || normalized.includes('request')
        ? 'bg-amber-100 text-amber-800'
        : 'bg-slate-100 text-slate-700';

  return <span className={`px-3 py-1 rounded-full text-xs font-semibold ${palette}`}>{status}</span>;
}

function Field({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1.5 block">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
    </label>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1.5 block">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options, optionLabels = {} }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1.5 block">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {optionLabels[option] || option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TwoColFields({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>;
}

function EmptyState({ text }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">{text}</div>;
}

function ImageFileField({ label, file, onChange }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1.5 block">{label}</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      {file && (
        <span className="mt-2 block text-xs text-slate-500">Selected: {file.name}</span>
      )}
    </label>
  );
}
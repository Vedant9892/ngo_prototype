import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Globe, Mail, Phone, ShieldCheck, Upload } from 'lucide-react';
import { getProfile, updateNGOProfile, uploadProfilePhoto } from '../../services/userService';
import Loader from '../../components/ui/Loader';

export default function NGOProfilePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    organization: '',
    contactPhone: '',
    website: '',
    mission: '',
  });

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProfile();
      setProfile(data);
      setForm({
        name: data?.name || '',
        organization: data?.organization || '',
        contactPhone: data?.contactPhone || '',
        website: data?.website || '',
        mission: data?.mission || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load NGO profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateNGOProfile(form);
      setProfile(updated);
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update NGO profile');
    } finally {
      setSaving(false);
    }
  };

  const onPhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const updated = await uploadProfilePhoto(file);
      setProfile(updated);
      setSuccess('Profile photo updated');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to upload profile photo');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        Back
      </button>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-emerald-100">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 text-white p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center overflow-hidden ring-2 ring-white/30">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="h-10 w-10" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">NGO Profile</h1>
              <p className="text-emerald-100 mt-1">Manage your organization details visible across the platform.</p>
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-sm">
                <ShieldCheck className="h-4 w-4" />
                Verification: {profile?.verificationStatus || 'pending'}
              </div>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-white text-emerald-700 font-semibold rounded-lg cursor-pointer hover:bg-emerald-50">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Change Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onPhotoChange}
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <div className="p-8">
          {error && <div className="mb-5 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mb-5 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm">{success}</div>}

          <form onSubmit={onSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledInput
                label="Contact Person Name"
                value={form.name}
                onChange={(v) => setForm((prev) => ({ ...prev, name: v }))}
              />
              <LabeledInput
                label="Organization Name"
                value={form.organization}
                onChange={(v) => setForm((prev) => ({ ...prev, organization: v }))}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledInput
                label="Contact Phone"
                value={form.contactPhone}
                onChange={(v) => setForm((prev) => ({ ...prev, contactPhone: v }))}
                icon={<Phone className="h-4 w-4 text-gray-500" />}
              />
              <LabeledInput
                label="Website"
                value={form.website}
                onChange={(v) => setForm((prev) => ({ ...prev, website: v }))}
                icon={<Globe className="h-4 w-4 text-gray-500" />}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
              <textarea
                rows={5}
                value={form.mission}
                onChange={(e) => setForm((prev) => ({ ...prev, mission: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Describe your mission and impact areas"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Account Email
                </div>
                <div className="mt-1 font-medium text-gray-900">{profile?.email || '-'}</div>
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="text-sm text-gray-500">Verification Note</div>
                <div className="mt-1 font-medium text-gray-900">{profile?.verificationNote || 'No note available'}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-emerald-700 text-white font-semibold rounded-lg hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <Link
                to="/dashboard/ngo"
                className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
              >
                Back to Dashboard
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function LabeledInput({ label, value, onChange, required = false, icon = null }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <div className="relative">
        {icon ? <span className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</span> : null}
        <input
          type="text"
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${icon ? 'pl-10' : ''}`}
        />
      </div>
    </label>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Heart, Upload, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath, ROLES } from '../../utils/constants';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const ROLE_OPTIONS = [
  { value: ROLES.VOLUNTEER, label: 'Volunteer', desc: 'Donate time, resources, and support', icon: Users },
  { value: ROLES.NGO, label: 'NGO', desc: 'Apply for verified access to create events and receive donations', icon: Heart },
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, user, token } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.VOLUNTEER);
  const [organization, setOrganization] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [mission, setMission] = useState('');
  const [supportingDocument, setSupportingDocument] = useState(null);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const needsOrganization = role === ROLES.NGO;

  useEffect(() => {
    if (token && user) {
      navigate(getDashboardPath(user.role || 'volunteer'), { replace: true });
    }
  }, [token, user, navigate]);

  const handleDocumentChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setSupportingDocument(null);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Supporting document must be 3MB or smaller');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSupportingDocument({
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl,
      });
      setError('');
    } catch {
      setError('Failed to read the selected document');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmittedMessage('');

    if (needsOrganization && !organization.trim()) {
      setError('Organization is required for NGO accounts');
      return;
    }
    if (needsOrganization && !supportingDocument?.dataUrl) {
      setError('Please upload NGO proof before submitting for approval');
      return;
    }

    setLoading(true);
    try {
      const data = await register({
        email,
        password,
        name,
        role,
        organization: needsOrganization ? organization.trim() : undefined,
        contactPhone: needsOrganization ? contactPhone.trim() : undefined,
        website: needsOrganization ? website.trim() : undefined,
        mission: needsOrganization ? mission.trim() : undefined,
        supportingDocument: needsOrganization ? supportingDocument : undefined,
      });

      if (data?.pendingApproval) {
        const message =
          data?.message || 'Your NGO application has been submitted and is awaiting admin approval.';
        setSubmittedMessage(message);
        setPassword('');
        navigate('/login', { state: { message } });
        return;
      }

      const userData = data?.user ?? data;
      navigate(getDashboardPath(userData?.role || role));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8 sm:py-12 px-4 bg-gradient-to-b from-emerald-50 to-white">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Volunteers can join instantly. NGO accounts are verified before access is enabled.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-6 sm:p-8 border border-emerald-100">
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>
          )}
          {submittedMessage && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-lg text-sm">
              <div className="font-semibold mb-1">Application submitted</div>
              <div>{submittedMessage}</div>
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Join as</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                      <Icon className={`h-5 w-5 ${isSelected ? 'text-emerald-700' : 'text-gray-600'}`} />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{opt.label}</div>
                      <div className="text-sm text-gray-600">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-4"
          />

          {needsOrganization && (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold">
                <Building2 className="h-5 w-5" />
                NGO Verification Details
              </div>
              <Input
                label="Organization"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g., Green Earth Foundation"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Contact Phone"
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Optional"
                />
                <Input
                  label="Website"
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Mission</label>
                <textarea
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Briefly describe your NGO and the communities you support"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Supporting document</label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-emerald-300 bg-white px-4 py-4 cursor-pointer hover:border-emerald-500 transition-colors">
                  <div>
                    <div className="font-medium text-gray-900">Upload NGO proof</div>
                    <div className="text-sm text-gray-600">PDF, image, registration certificate, trust deed, or similar proof</div>
                  </div>
                  <Upload className="h-5 w-5 text-emerald-700" />
                  <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleDocumentChange} />
                </label>
                {supportingDocument && (
                  <div className="mt-2 text-sm text-gray-700">
                    Selected: <span className="font-medium">{supportingDocument.name}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full mt-6">
            {loading
              ? 'Submitting...'
              : needsOrganization
                ? 'Submit for Approval'
                : 'Create Account'}
          </Button>
          <p className="mt-6 text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}


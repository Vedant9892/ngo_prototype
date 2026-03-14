import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/constants';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user, token } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && user) {
      navigate(getDashboardPath(user.role || 'volunteer'), { replace: true });
    }
  }, [token, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const user = data?.user ?? data;
      const role = user?.role || 'volunteer';
      navigate(getDashboardPath(role));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center py-8 sm:py-12 px-4 overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10 pt-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-emerald-900 to-emerald-700 bg-clip-text text-transparent mb-2">
            Welcome Back
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium">Access your SevaSetu dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-2xl border border-black/20 shadow-xl shadow-emerald-900/5 rounded-3xl p-6 sm:p-10">
          {location.state?.message && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-lg text-sm">
              {location.state.message}
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>
          )}
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6"
          />
          <Button type="submit" disabled={loading} className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-bold shadow-md hover:shadow-emerald-200 transition-all duration-300">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>

          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm font-medium">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-emerald-700 font-bold hover:text-emerald-800 hover:underline transition-colors">
                Create one now
              </Link>
            </p>
            <p className="mt-4 text-xs text-slate-500 font-medium max-w-[250px] mx-auto leading-relaxed">
              NGO accounts must be approved by admin before sign-in is enabled.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}


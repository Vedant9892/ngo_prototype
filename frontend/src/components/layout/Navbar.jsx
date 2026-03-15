import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Heart, ChevronDown, LogOut } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/constants';

export default function Navbar() {
  const location = useLocation();
  const { user, token, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const role = user?.role;
  const dashboardPath = role ? getDashboardPath(role) : '/login';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinkClass = (path) =>
    `relative rounded-full px-3 py-2 text-sm font-semibold transition-all duration-300 ${
      location.pathname === path
        ? 'bg-emerald-50 text-emerald-800 shadow-sm'
        : 'text-slate-700 hover:bg-white/80 hover:text-emerald-700'
    }`;

  return (
    <nav
      className={`fixed w-full z-[1001] transition-all duration-300 ${
        scrolled
          ? 'theme-glass-nav py-3 shadow-[0_10px_30px_rgba(15,118,110,0.12)]'
          : 'theme-glass-nav py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-600 p-2.5 shadow-[0_12px_24px_rgba(6,95,70,0.2)] transition group-hover:scale-105">
            <Heart className="h-5 w-5 text-white" fill="white" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight text-slate-900 transition group-hover:text-emerald-700">
              SevaSetu
            </div>
            <div className="hidden text-[11px] uppercase tracking-[0.24em] text-slate-500 sm:block">
              Volunteer Platform
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-3 rounded-full border border-emerald-100 bg-white/80 px-3 py-2 shadow-sm backdrop-blur-sm md:flex">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link to="/events" className={navLinkClass('/events')}>
            Explore Events
          </Link>
          <Link to="/events/map" className={navLinkClass('/events/map')}>
            Event Map
          </Link>
          <Link to="/stories" className={navLinkClass('/stories')}>
            Impact Stories
          </Link>
          <Link to="/about" className={navLinkClass('/about')}>
            About
          </Link>
          {token && (
            <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
              Dashboard
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {token && role === 'ngo' && (
            <Link to="/create-event" className="theme-button-primary px-4 py-2.5 text-sm">
              Host Event
            </Link>
          )}

          {token ? (
            <>
              <NotificationDropdown />

              <div className="relative">
                <button
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white/90 px-3 py-2 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-emerald-700 to-teal-600 font-semibold text-white shadow-sm">
                    {user?.name?.charAt(0)}
                  </div>
                  <div className="pr-1 text-left">
                    <div className="max-w-28 truncate text-sm font-semibold text-slate-800">{user?.name}</div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{role || 'user'}</div>
                  </div>
                  <ChevronDown size={16} className="text-slate-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-56 space-y-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xl">
                    <div className="border-b border-slate-100 pb-3">
                      <div className="text-sm font-semibold text-slate-800">{user?.name}</div>
                      <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{role}</div>
                    </div>

                    <Link
                      to={dashboardPath}
                      className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                      onClick={() => setProfileOpen(false)}
                    >
                      Dashboard
                    </Link>

                    {role === 'ngo' && (
                      <Link
                        to="/ngo/profile"
                        className="block text-sm hover:text-emerald-700"
                        onClick={() => setProfileOpen(false)}
                      >
                        NGO Profile
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white/80 hover:text-emerald-700"
              >
                Sign In
              </Link>
              <Link to="/register" className="theme-button-primary text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-xl p-2 text-gray-700 hover:bg-white/80 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-emerald-100 bg-white/98 shadow-lg backdrop-blur-md md:hidden">
          <div className="space-y-1 px-4 py-4">
            <Link to="/" className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/events" className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>Explore Events</Link>
            <Link to="/events/map" className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>Event Map</Link>
            <Link to="/stories" className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>Impact Stories</Link>
            <Link to="/about" className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>About</Link>

            {token && (
              <>
                <Link to={dashboardPath} className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                {role === 'ngo' && (
                  <Link to="/create-event" className="block rounded-xl bg-gradient-to-r from-emerald-800 to-teal-600 px-4 py-3 text-center font-semibold text-white shadow-sm" onClick={() => setIsOpen(false)}>
                    Host Event
                  </Link>
                )}
                <div className="border-t border-gray-100 py-3">
                  <NotificationDropdown mobile />
                </div>
                <div className="px-4 py-2 text-sm font-semibold text-gray-700">{user?.name}</div>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            )}

            {!token && (
              <div className="space-y-2 border-t pt-4">
                <Link to="/login" className="block rounded-xl border border-gray-300 py-3 text-center font-medium" onClick={() => setIsOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="block rounded-xl bg-gradient-to-r from-emerald-800 to-teal-600 py-3 text-center font-semibold text-white shadow-sm" onClick={() => setIsOpen(false)}>
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
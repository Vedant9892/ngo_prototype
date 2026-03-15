import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, LogOut } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/constants';

export default function Navbar() {
  const location = useLocation();
  const { user, token, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const role = user?.role;
  const dashboardPath = role ? getDashboardPath(role) : '/login';

  const navLinkClass = (path) =>
    `relative text-sm font-semibold transition-all duration-300 ${
      location.pathname === path
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400'
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full z-[1001] transition-all duration-300 pointer-events-none pt-3">
      <div className="mx-auto w-[94%] max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-row flex-nowrap justify-between items-center pointer-events-auto transition-all duration-300 bg-white/60 dark:bg-slate-900/80 backdrop-blur-2xl shadow-lg shadow-slate-200/30 dark:shadow-none border border-white/40 dark:border-slate-800/50 rounded-2xl py-3 relative">

        {/* Mobile toggle - Left side */}
        <button className="md:hidden text-slate-700 dark:text-slate-300 p-2 -ml-2 shrink-0 z-50" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Logo - Center on mobile, Left on desktop */}
        <Link to="/" className="flex items-center gap-2 group absolute md:relative left-1/2 md:left-auto -translate-x-1/2 md:translate-x-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-emerald-200 dark:shadow-none">
            S
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-white">SevaSetu</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className={navLinkClass('/')}>Home</Link>
          <Link to="/events" className={navLinkClass('/events')}>Explore Events</Link>
          <Link to="/events/map" className={navLinkClass('/events/map')}>Event Map</Link>
          <Link to="/donate" className={navLinkClass('/donate')}>Donate</Link>
          <Link to="/stories" className={navLinkClass('/stories')}>Impact Stories</Link>
          <Link to="/about" className={navLinkClass('/about')}>About</Link>
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {token ? (
            <>
              <NotificationDropdown />
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 bg-white/90 dark:bg-slate-800 border border-emerald-100 dark:border-slate-700 shadow-sm rounded-xl hover:shadow-md transition"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center font-semibold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl dark:shadow-2xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">{user?.name}</div>
                    <Link to={dashboardPath} className="block text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400" onClick={() => setProfileOpen(false)}>
                      Dashboard
                    </Link>
                    {role === 'ngo' && (
                      <Link to="/profile/ngo" className="block text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400" onClick={() => setProfileOpen(false)}>
                        NGO Profile
                      </Link>
                    )}
                    {role === 'volunteer' && (
                      <Link to="/volunteer/me" className="block text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400" onClick={() => setProfileOpen(false)}>
                        My Profile
                      </Link>
                    )}
                    <button
                      onClick={() => { logout(); setProfileOpen(false); }}
                      className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 w-full"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition">
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-full font-semibold text-sm shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300 hover:scale-105 transition-all duration-300"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden mx-auto w-[94%] mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white/20 dark:border-slate-800 shadow-xl rounded-2xl overflow-hidden pointer-events-auto">
          <div className="px-4 py-4 space-y-1">
            <Link to="/" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/events" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Explore Events</Link>
            <Link to="/events/map" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Event Map</Link>
            <Link to="/stories" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Impact Stories</Link>
            <Link to="/donate" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Donate</Link>
            <Link to="/about" className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>About</Link>

            {token ? (
              <>
                <Link to={dashboardPath} className="block py-3 text-slate-700 dark:text-slate-300 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                {role === 'ngo' && (
                  <Link to="/create-event" className="block mt-2 py-3 px-4 bg-emerald-600 text-white rounded-xl font-semibold text-center" onClick={() => setIsOpen(false)}>
                    Create Event
                  </Link>
                )}
                <div className="py-3 border-t border-slate-100 dark:border-slate-800 mt-2">
                  <NotificationDropdown mobile />
                </div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 py-2">{user?.name}</div>
                <button
                  onClick={() => { logout(); setIsOpen(false); }}
                  className="flex items-center gap-2 w-full py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg px-4 transition-colors"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
                <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
                    <Link to="/login" className="block py-3 px-4 text-center text-slate-700 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700 rounded-xl" onClick={() => setIsOpen(false)}>
                        Sign In
                    </Link>
                    <Link to="/register" className="block py-3 px-4 bg-emerald-600 text-white font-semibold text-center rounded-xl" onClick={() => setIsOpen(false)}>
                        Get Started
                    </Link>
                </div>
            )}

            {!token && (
              <div className="pt-4 border-t space-y-2">
                <Link to="/login" className="block py-3 text-center border border-slate-200 rounded-xl font-medium" onClick={() => setIsOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="block py-3 text-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold" onClick={() => setIsOpen(false)}>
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
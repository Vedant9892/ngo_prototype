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
  const dashboardPath = role ? getDashboardPath(role) : "/login";



  const navLinkClass = (path) =>
    `relative text-sm font-semibold transition-all duration-300
     ${location.pathname === path
      ? "text-black-800"
      : "text-slate-700 hover:text-black-900"
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full z-[1001] transition-all duration-300 pointer-events-none pt-3">
      <div
        className="mx-auto w-[94%] max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center pointer-events-auto transition-all duration-300 bg-white/40 backdrop-blur-xl shadow-lg border border-white/20 rounded-2xl py-3"
      >

        <Link to="/" className="flex items-center group">
          <div className="flex items-center">
            <img
              src="/img/logooo.png"
              alt="Logo"
              className="h-10 w-auto scale-240"
            />
          </div>
          <span className="text-xl font-bold text-gray-800">
            SevaSetu
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-10">
          <Link to="/" className={navLinkClass("/")}>
            Home
          </Link>

          <Link to="/events" className={navLinkClass("/events")}>
            Explore Events
          </Link>

          <Link to="/events/map" className={navLinkClass("/events/map")}>
            Event Map
          </Link>

          <Link to="/donate" className={navLinkClass("/donate")}>
            Donate
          </Link>

          <Link to="/stories" className={navLinkClass("/stories")}>
            Impact Stories
          </Link>

          <Link to="/about" className={navLinkClass("/about")}>
            About
          </Link>

          {token && (
            <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
              Dashboard
            </Link>
          )}

          {token && role === "ngo" && (
            <Link
              to="/create-event"
              className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition"
            >
              Create Event
            </Link>
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex items-center gap-4">

          {token ? (
            <>
              {/* Notifications */}
              <NotificationDropdown />

              {/* PROFILE */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 bg-white/90 border border-emerald-100 shadow-sm rounded-xl hover:shadow-md transition"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white flex items-center justify-center font-semibold">
                    {user?.name?.charAt(0)}
                  </div>
                  <ChevronDown size={16} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-white rounded-xl shadow-xl border border-emerald-100 p-4 space-y-3">
                    <div className="text-sm font-semibold text-gray-700">
                      {user?.name}
                    </div>

                    <Link
                      to={dashboardPath}
                      className="block text-sm hover:text-emerald-700"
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

                    {role === 'volunteer' && (
                      <Link
                        to="/volunteer/me"
                        className="block text-sm hover:text-emerald-700"
                        onClick={() => setProfileOpen(false)}
                      >
                        My Profile
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-black-700 hover:text-emerald-700 transition"
              >
                Sign In
              </Link>

              <Link
                to="/register"
                className="px-6 py-2 bg-green-600 text-white rounded-xl font-semibold shadow-lg hover:scale-105 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-black p-2 -mr-2"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden mx-auto w-[94%] mt-2 bg-white/95 backdrop-blur-xl border border-white/20 shadow-xl rounded-2xl overflow-hidden pointer-events-auto">
          <div className="px-4 py-4 space-y-1">
            <Link to="/" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/events" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Explore Events</Link>
            <Link to="/events/map" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Event Map</Link>
            <Link to="/stories" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Impact Stories</Link>
            <Link to="/donate" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Donate</Link>
            <Link to="/about" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>About</Link>

            {token && (
              <>
                <Link to={dashboardPath} className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                {role === 'ngo' && (
                  <>
                    <Link to="/ngo/profile" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>
                      NGO Profile
                    </Link>
                    <Link to="/create-event" className="block py-3 px-4 bg-emerald-700 text-white rounded-lg font-semibold text-center" onClick={() => setIsOpen(false)}>
                      Create Event
                    </Link>
                  </>
                )}
                <div className="py-3 border-t border-gray-100">
                  <NotificationDropdown mobile />
                </div>
                <div className="text-sm font-semibold text-gray-700 py-2">{user?.name}</div>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-2 w-full py-3 text-red-600 hover:bg-red-50 rounded-lg px-4"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            )}

            {!token && (
              <div className="pt-4 border-t space-y-2">
                <Link to="/login" className="block py-3 text-center border border-gray-300 rounded-lg font-medium" onClick={() => setIsOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="block py-3 text-center bg-green-600 text-white rounded-lg font-semibold" onClick={() => setIsOpen(false)}>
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
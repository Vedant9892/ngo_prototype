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
        className="mx-auto w-[94%] max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center pointer-events-auto transition-all duration-300 bg-white/90 backdrop-blur-2xl shadow-lg shadow-emerald-900/5 border border-white/20 rounded-2xl py-3"
      >

        <Link to="/" className="flex items-center group gap-2">
          <div className="flex items-center relative">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-md group-hover:bg-emerald-500/30 transition-all duration-300"></div>
            <img
              src="/img/logooo.png"
              alt="Logo"
              className="h-10 w-auto scale-125 relative z-10 drop-shadow-sm"
            />
          </div>
          <span className="text-xl font-extrabold bg-gradient-to-r from-emerald-900 to-emerald-700 bg-clip-text text-transparent">
            SevaSetu
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-6 lg:gap-10">
          {!token ? (
            <>
              <Link to="/" className={navLinkClass("/")}>Home</Link>
              <Link to="/events" className={navLinkClass("/events")}>Explore Events</Link>
              <Link to="/events/map" className={navLinkClass("/events/map")}>Event Map</Link>
              <Link to="/donate" className={navLinkClass("/donate")}>Donate</Link>
              <Link to="/stories" className={navLinkClass("/stories")}>Impact Stories</Link>
              <Link to="/about" className={navLinkClass("/about")}>About</Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to={dashboardPath}
                className={`flex items-center gap-2 text-sm font-bold transition-all duration-300 px-5 py-2.5 rounded-xl
                  ${location.pathname.startsWith('/dashboard')
                    ? "bg-emerald-100/50 text-emerald-800 shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-emerald-800"}`}
              >
                Dashboard
              </Link>
              
              {role === "ngo" && (
                <Link
                  to="/create-event"
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-700 to-emerald-600 text-white rounded-xl text-sm font-bold hover:from-emerald-800 hover:to-emerald-700 transition shadow-sm hover:shadow-emerald-200"
                >
                  Create Event
                </Link>
              )}

              <div className="relative group">
                <button className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 
                  ${['/', '/events', '/events/map', '/donate', '/stories', '/about'].includes(location.pathname)
                    ? "bg-emerald-100/50 text-emerald-800 shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-emerald-800"}`}>
                  Explore Platform
                  <ChevronDown size={16} className="text-slate-400 group-hover:text-emerald-600 group-hover:rotate-180 transition-all duration-300" />
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-emerald-900/5 border border-emerald-50 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 flex flex-col z-50">
                  <div className="absolute -top-3 w-full h-3"></div> {/* bridge */}
                  <Link to="/" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">Home</Link>
                  <Link to="/events" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">Explore Events</Link>
                  <Link to="/events/map" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">Event Map</Link>
                  <Link to="/donate" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">Donate</Link>
                  <Link to="/stories" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">Impact Stories</Link>
                  <Link to="/about" className="px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-sm font-medium transition-colors">About</Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex items-center gap-5">

          {token ? (
            <div className="flex items-center gap-2 pr-2">
              {/* Notifications */}
              <div className="relative text-slate-500 hover:text-emerald-700 transition flex items-center justify-center p-2 rounded-xl hover:bg-emerald-50 cursor-pointer">
                <NotificationDropdown />
              </div>

              {/* PROFILE */}
              <div className="relative border-l border-emerald-100 pl-5">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 pr-3 bg-white border border-emerald-100 hover:border-emerald-200 shadow-sm rounded-full hover:shadow-md transition-all duration-300 group"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-inner">
                    {user?.name?.charAt(0)}
                  </div>
                  <ChevronDown size={16} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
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
            </div>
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
        <div className="md:hidden mx-auto w-[94%] mt-2 bg-white/95 backdrop-blur-2xl border border-emerald-100 shadow-xl shadow-emerald-900/10 rounded-2xl overflow-hidden pointer-events-auto">
          <div className="px-4 py-4">
            {!token ? (
              <div className="space-y-1">
                <Link to="/" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Home</Link>
                <Link to="/events" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Explore Events</Link>
                <Link to="/events/map" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Event Map</Link>
                <Link to="/stories" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Impact Stories</Link>
                <Link to="/donate" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>Donate</Link>
                <Link to="/about" className="block py-3 text-slate-700 hover:text-emerald-700 font-medium" onClick={() => setIsOpen(false)}>About</Link>
                
                <div className="pt-4 mt-2 border-t border-emerald-50 space-y-3">
                  <Link to="/login" className="block py-3 text-center border border-emerald-200 text-emerald-800 rounded-xl font-semibold hover:bg-emerald-50 transition" onClick={() => setIsOpen(false)}>
                    Sign In
                  </Link>
                  <Link to="/register" className="block py-3 text-center bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition" onClick={() => setIsOpen(false)}>
                    Get Started
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="flex items-center justify-between pb-4 mb-2 border-b border-emerald-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white flex items-center justify-center font-bold text-lg">
                      {user?.name?.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{user?.name}</div>
                      <div className="text-xs text-slate-500 capitalize">{role}</div>
                    </div>
                  </div>
                  <NotificationDropdown mobile />
                </div>
                
                <div className="space-y-1">
                  <Link to={dashboardPath} className="block py-3 px-4 bg-emerald-50 text-emerald-800 rounded-xl font-bold" onClick={() => setIsOpen(false)}>
                    Dashboard
                  </Link>
                  {role === 'ngo' && (
                    <>
                      <Link to="/ngo/profile" className="block py-3 px-4 text-slate-700 font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>
                        NGO Profile
                      </Link>
                      <Link to="/create-event" className="block py-3 px-4 bg-emerald-700 text-white rounded-xl font-bold text-center mt-2 shadow-sm transition" onClick={() => setIsOpen(false)}>
                        Create Event
                      </Link>
                    </>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-emerald-50">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Explore Platform</div>
                  <div className="grid grid-cols-2 gap-1">
                    <Link to="/" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>Home</Link>
                    <Link to="/events" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>Explore Events</Link>
                    <Link to="/events/map" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>Event Map</Link>
                    <Link to="/donate" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>Donate</Link>
                    <Link to="/stories" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>Impact Stories</Link>
                    <Link to="/about" className="block py-2.5 px-3 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-xl transition" onClick={() => setIsOpen(false)}>About</Link>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-emerald-50">
                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 text-red-600 bg-red-50/50 hover:bg-red-50 border border-red-100/50 rounded-xl font-bold transition-all"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { FiMenu, FiX, FiBell, FiUser, FiLogOut, FiCalendar, FiHome } from 'react-icons/fi';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoggedIn, user } = useSelector(s => s.auth);
  const { unreadCount } = useSelector(s => s.messages);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const dashboardLink = {
    STUDENT: '/dashboard/student',
    CLUB_HEAD: '/dashboard/club-head',
    PROFESSOR: '/dashboard/professor',
  }[user?.role] || '/';

  const roleColors = {
    STUDENT: 'bg-blue-600',
    CLUB_HEAD: 'bg-purple-600',
    PROFESSOR: 'bg-emerald-600',
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#1a1a2e]/95 backdrop-blur border-b border-indigo-900/40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <FiCalendar className="text-white text-sm" />
            </div>
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              EventMS
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-gray-300 hover:text-indigo-400 transition-colors flex items-center gap-1">
              <FiHome size={14} /> Home
            </Link>
            <Link to="/events" className="text-gray-300 hover:text-indigo-400 transition-colors flex items-center gap-1">
              <FiCalendar size={14} /> Events
            </Link>
            {isLoggedIn && (
              <Link to={dashboardLink} className="text-gray-300 hover:text-indigo-400 transition-colors flex items-center gap-1">
                <FiUser size={14} /> Dashboard
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <>
                {/* Role badge */}
                <span className={`text-xs px-2 py-1 rounded-full text-white font-semibold ${roleColors[user?.role] || 'bg-gray-600'}`}>
                  {user?.role?.replace('_', ' ')}
                </span>

                {/* Notifications (professors/club heads) */}
                {user?.role !== 'STUDENT' && (
                  <Link to={dashboardLink} className="relative p-2 rounded-full hover:bg-indigo-900/40 transition-colors">
                    <FiBell className="text-gray-300" size={18} />
                    {unreadCount > 0 && (
                      <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* Avatar */}
                <div className="flex items-center gap-2">
                  <img
                    src={user?.avatar?.secure_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff`}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-indigo-500/50"
                  />
                  <span className="text-gray-200 text-sm font-medium">{user?.name?.split(' ')[0]}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-400 transition-colors"
                >
                  <FiLogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white text-sm transition-colors px-4 py-2">
                  Login
                </Link>
                <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#16213e] border-t border-indigo-900/40 px-4 py-4 flex flex-col gap-3 text-sm">
          <Link to="/" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-indigo-400">Home</Link>
          <Link to="/events" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-indigo-400">Events</Link>
          {isLoggedIn ? (
            <>
              <Link to={dashboardLink} onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-indigo-400">Dashboard</Link>
              <button onClick={handleLogout} className="text-left text-red-400 hover:text-red-300">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-indigo-400">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="text-indigo-400 font-semibold">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiMail, FiGithub } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-[#1a1a2e] border-t border-indigo-900/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <FiCalendar className="text-white text-xs" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              EventMS
            </span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">
            A comprehensive event management system for colleges — connecting students, club heads, and faculty.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-gray-200 mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/" className="hover:text-indigo-400 transition-colors">Home</Link></li>
            <li><Link to="/events" className="hover:text-indigo-400 transition-colors">Events</Link></li>
            <li><Link to="/login" className="hover:text-indigo-400 transition-colors">Login</Link></li>
            <li><Link to="/register" className="hover:text-indigo-400 transition-colors">Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-gray-200 mb-3">Portals</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/dashboard/student" className="hover:text-blue-400 transition-colors">Student Portal</Link></li>
            <li><Link to="/dashboard/club-head" className="hover:text-purple-400 transition-colors">Club Head Portal</Link></li>
            <li><Link to="/dashboard/professor" className="hover:text-emerald-400 transition-colors">Professor Portal</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-indigo-900/40 text-center text-xs text-gray-500 py-4">
        © {new Date().getFullYear()} EventMS — All rights reserved.
      </div>
    </footer>
  );
}

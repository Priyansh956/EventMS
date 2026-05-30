import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEvents } from '../redux/slices/eventSlice';
import EventCard from '../components/Shared/EventCard';
import { FiCalendar, FiUsers, FiShield, FiArrowRight } from 'react-icons/fi';

export default function Home() {
  const dispatch = useDispatch();
  const { events } = useSelector(s => s.events);

  useEffect(() => {
    dispatch(getAllEvents({ limit: 6, sortBy: 'date' }));
  }, [dispatch]);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[80vh] flex items-center">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#0f0f1a]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-indigo-900/50 border border-indigo-600/40 text-indigo-300 text-sm font-medium">
            🎉 College Event Management Portal
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
            <span className="text-white">Manage Events</span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Seamlessly
            </span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            From registration to approval — a unified platform for students, club heads, and faculty to collaborate on college events.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/events" className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/50">
              Browse Events <FiArrowRight />
            </Link>
            <Link to="/register" className="px-8 py-3.5 bg-[#16213e] hover:bg-[#1a1a2e] text-indigo-300 border border-indigo-700 rounded-xl font-semibold transition-all">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Role cards */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-display font-bold text-center mb-3 text-white">Three Portals, One System</h2>
        <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto">Tailored dashboards for every role in the college ecosystem.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { role: 'Students', icon: '🎓', desc: 'Browse events, view timings, venue & fees, and register for events with a single click.', color: 'from-blue-900/60 to-indigo-900/60', border: 'border-blue-700/40', link: '/dashboard/student', badge: 'bg-blue-600' },
            { role: 'Club Heads', icon: '🏆', desc: 'Submit venue & resource requests, track approval status, and publish events after authorization.', color: 'from-purple-900/60 to-indigo-900/60', border: 'border-purple-700/40', link: '/dashboard/club-head', badge: 'bg-purple-600' },
            { role: 'Professors', icon: '📋', desc: 'Review permission requests, sign approvals, send feedback to club heads, and manage venues.', color: 'from-emerald-900/60 to-teal-900/60', border: 'border-emerald-700/40', link: '/dashboard/professor', badge: 'bg-emerald-600' },
          ].map(({ role, icon, desc, color, border, link, badge }) => (
            <Link key={role} to={link} className={`group rounded-2xl p-7 bg-gradient-to-br ${color} border ${border} hover:scale-[1.02] transition-all duration-300 hover:shadow-xl`}>
              <div className={`w-12 h-12 ${badge} rounded-xl flex items-center justify-center text-2xl mb-4`}>{icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{role}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">{desc}</p>
              <span className="text-indigo-400 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Go to Portal <FiArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming events */}
      <section className="max-w-7xl mx-auto px-4 py-10 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-white mb-1">Upcoming Events</h2>
            <p className="text-gray-400 text-sm">Explore the latest events from your college clubs</p>
          </div>
          <Link to="/events" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center gap-1">
            View all <FiArrowRight size={14} />
          </Link>
        </div>
        {events.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <FiCalendar size={40} className="mx-auto mb-3 opacity-30" />
            <p>No events yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.slice(0, 6).map(event => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Stats */}
      <section className="bg-[#16213e] border-y border-indigo-900/40 py-16">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['500+', 'Students'], ['50+', 'Events Hosted'], ['15+', 'Active Clubs'], ['10+', 'Faculty Members']].map(([n, l]) => (
            <div key={l}>
              <div className="text-3xl font-display font-bold text-indigo-400 mb-1">{n}</div>
              <div className="text-gray-400 text-sm">{l}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

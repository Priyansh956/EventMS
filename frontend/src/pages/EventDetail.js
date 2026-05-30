import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getEventById, registerForEvent, unregisterFromEvent } from '../redux/slices/eventSlice';
import { FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiClock, FiArrowLeft, FiUser } from 'react-icons/fi';
import axios from 'axios';

const categoryImages = {
  Technical: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=1000&auto=format&fit=crop&q=80',
  Cultural:  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1000&auto=format&fit=crop&q=80',
  Sports:    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop&q=80',
  Literary:  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1000&auto=format&fit=crop&q=80',
  Workshop:  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1000&auto=format&fit=crop&q=80',
  Other:     'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=80',
};

export default function EventDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedEvent: event } = useSelector(s => s.events);
  const { isLoggedIn, user } = useSelector(s => s.auth);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dispatch(getEventById(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (event && user) {
      setIsRegistered(event.registeredStudents?.some(r => r.student === user._id || r.student?._id === user._id));
    }
  }, [event, user]);

  if (!event) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const dateStr = new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const handleRegister = async () => {
    if (!isLoggedIn) { navigate('/login'); return; }
    setLoading(true);
    if (isRegistered) {
      await dispatch(unregisterFromEvent(id));
      setIsRegistered(false);
    } else {
      const res = await dispatch(registerForEvent(id));
      if (res.payload?.success) setIsRegistered(true);
    }
    setLoading(false);
  };

  const imageUrl = (!event.thumbnail?.secure_url || event.thumbnail.secure_url.includes('placeholder'))
    ? (categoryImages[event.category] || categoryImages.Other)
    : event.thumbnail.secure_url;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-indigo-400 text-sm mb-6 transition-colors">
        <FiArrowLeft size={16} /> Back to Events
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero image */}
          <div className="relative rounded-2xl overflow-hidden h-64">
            <img src={imageUrl}
              alt={event.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f1a] via-transparent to-transparent" />
            <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 bg-indigo-600 text-white rounded-full">{event.category}</span>
          </div>

          {/* Title & club */}
          <div>
            <p className="text-indigo-400 font-semibold text-sm uppercase tracking-wider mb-2">{event.club}</p>
            <h1 className="text-3xl font-display font-bold text-white mb-3">{event.title}</h1>
            <p className="text-gray-300 leading-relaxed">{event.description}</p>
          </div>

          {/* Tags */}
          {event.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {event.tags.map(tag => (
                <span key={tag} className="text-xs px-3 py-1 bg-indigo-900/40 text-indigo-300 rounded-full border border-indigo-800/50">{tag}</span>
              ))}
            </div>
          )}

          {/* Organizer */}
          {event.clubHead && (
            <div className="bg-[#16213e] rounded-xl p-4 border border-indigo-900/40">
              <h3 className="text-gray-300 font-semibold mb-3 text-sm">Event Organizer</h3>
              <div className="flex items-center gap-3">
                <img src={event.clubHead.avatar?.secure_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(event.clubHead.name)}&background=6366f1&color=fff`}
                  alt={event.clubHead.name} className="w-10 h-10 rounded-full border-2 border-indigo-600/50" />
                <div>
                  <p className="text-white font-medium text-sm">{event.clubHead.name}</p>
                  <p className="text-gray-400 text-xs">{event.clubHead.email}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Event info card */}
          <div className="bg-[#1a1a2e] rounded-2xl p-6 border border-indigo-900/40 space-y-4">
            <h3 className="text-white font-bold text-lg">Event Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-3 items-start">
                <FiCalendar className="text-indigo-400 mt-0.5 flex-shrink-0" size={16} />
                <span className="text-gray-300">{dateStr}</span>
              </div>
              <div className="flex gap-3 items-center">
                <FiClock className="text-indigo-400 flex-shrink-0" size={16} />
                <span className="text-gray-300">{event.startTime} – {event.endTime}</span>
              </div>
              <div className="flex gap-3 items-start">
                <FiMapPin className="text-indigo-400 mt-0.5 flex-shrink-0" size={16} />
                <div>
                  <span className="text-gray-300">{event.venue?.name || event.venueName || 'TBD'}</span>
                  {event.venue?.location && <p className="text-gray-500 text-xs mt-0.5">{event.venue.location}</p>}
                </div>
              </div>
              <div className="flex gap-3 items-center">
                <FiUsers className="text-indigo-400 flex-shrink-0" size={16} />
                <span className="text-gray-300">{event.registeredStudents?.length || 0} / {event.maxParticipants} registered</span>
              </div>
              <div className="flex gap-3 items-center">
                <FiDollarSign className="text-indigo-400 flex-shrink-0" size={16} />
                <span className={event.registrationFee === 0 ? 'text-green-400 font-semibold' : 'text-amber-400 font-semibold'}>
                  {event.registrationFee === 0 ? 'FREE' : `₹${event.registrationFee}`}
                </span>
              </div>
            </div>

            {/* Capacity bar */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Spots filled</span>
                <span>{Math.round(((event.registeredStudents?.length || 0) / event.maxParticipants) * 100)}%</span>
              </div>
              <div className="h-2 bg-[#16213e] rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full transition-all"
                  style={{ width: `${Math.min(((event.registeredStudents?.length || 0) / event.maxParticipants) * 100, 100)}%` }} />
              </div>
            </div>

            {user?.role === 'STUDENT' && (
              <button onClick={handleRegister} disabled={loading}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${isRegistered ? 'bg-red-900/40 border border-red-700 text-red-400 hover:bg-red-900/60' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-900/40'} disabled:opacity-50`}>
                {loading ? '...' : isRegistered ? '✓ Registered (Click to cancel)' : 'Register for Event'}
              </button>
            )}
            {!isLoggedIn && (
              <button onClick={() => navigate('/login')} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm">
                Login to Register
              </button>
            )}
          </div>

          {/* Venue info */}
          {event.venue && (
            <div className="bg-[#1a1a2e] rounded-2xl p-5 border border-indigo-900/40">
              <h4 className="text-white font-semibold text-sm mb-3">Venue Facilities</h4>
              <div className="flex flex-wrap gap-1.5">
                {event.venue.facilities?.map(f => (
                  <span key={f} className="text-xs px-2 py-1 bg-indigo-900/30 text-indigo-300 rounded">{f}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

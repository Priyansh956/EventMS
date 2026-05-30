import React from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiClock } from 'react-icons/fi';

const categoryColors = {
  Cultural:  'bg-pink-900/50 text-pink-300 border border-pink-700/50',
  Technical: 'bg-cyan-900/50 text-cyan-300 border border-cyan-700/50',
  Sports:    'bg-orange-900/50 text-orange-300 border border-orange-700/50',
  Literary:  'bg-yellow-900/50 text-yellow-300 border border-yellow-700/50',
  Workshop:  'bg-green-900/50 text-green-300 border border-green-700/50',
  Other:     'bg-gray-800 text-gray-300 border border-gray-700',
};

const categoryImages = {
  Technical: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=600&auto=format&fit=crop&q=80',
  Cultural:  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
  Sports:    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&auto=format&fit=crop&q=80',
  Literary:  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80',
  Workshop:  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&auto=format&fit=crop&q=80',
  Other:     'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80',
};

export default function EventCard({ event, showRegisterBtn = false, onRegister }) {
  const dateStr = event.date ? new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
  }) : 'TBD';

  const imageUrl = (!event.thumbnail?.secure_url || event.thumbnail.secure_url.includes('placeholder'))
    ? (categoryImages[event.category] || categoryImages.Other)
    : event.thumbnail.secure_url;

  return (
    <div className="group bg-[#1a1a2e] rounded-2xl overflow-hidden border border-indigo-900/40 hover:border-indigo-500/60 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-900/30 flex flex-col">
      {/* Thumbnail */}
      <div className="relative overflow-hidden h-44">
        <img
          src={imageUrl}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a2e] via-transparent to-transparent" />
        <span className={`absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded-full ${categoryColors[event.category] || categoryColors.Other}`}>
          {event.category}
        </span>
        {event.registrationFee === 0 && (
          <span className="absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded-full bg-green-900/70 text-green-300 border border-green-700/50">
            FREE
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <div>
          <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-1">{event.club}</p>
          <h3 className="text-gray-100 font-bold text-lg leading-snug line-clamp-2 group-hover:text-indigo-300 transition-colors">
            {event.title}
          </h3>
        </div>

        <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">{event.description}</p>

        {/* Meta info */}
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mt-auto">
          <div className="flex items-center gap-1.5">
            <FiCalendar className="text-indigo-400 flex-shrink-0" size={12} />
            <span className="truncate">{dateStr}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FiClock className="text-indigo-400 flex-shrink-0" size={12} />
            <span>{event.startTime} – {event.endTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FiMapPin className="text-indigo-400 flex-shrink-0" size={12} />
            <span className="truncate">{event.venueName || event.venue?.name || 'TBD'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FiUsers className="text-indigo-400 flex-shrink-0" size={12} />
            <span>{event.registeredStudents?.length || 0}/{event.maxParticipants}</span>
          </div>
        </div>

        {event.registrationFee > 0 && (
          <div className="flex items-center gap-1 text-sm font-semibold text-amber-400">
            <FiDollarSign size={14} />
            <span>₹{event.registrationFee}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <Link
            to={`/events/${event._id}`}
            className="flex-1 text-center text-sm py-2 px-4 rounded-lg border border-indigo-600 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all"
          >
            View Details
          </Link>
          {showRegisterBtn && onRegister && (
            <button
              onClick={() => onRegister(event._id)}
              className="flex-1 text-sm py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all font-medium"
            >
              Register
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRegisteredEvents, unregisterFromEvent } from '../../redux/slices/eventSlice';
import { FiCalendar, FiMapPin, FiClock, FiDollarSign, FiUser, FiMail, FiPhone, FiBookOpen, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { registeredEvents, loading } = useSelector(s => s.events);

  useEffect(() => {
    dispatch(getRegisteredEvents());
  }, [dispatch]);

  const handleUnregister = async (eventId) => {
    if (window.confirm('Are you sure you want to unregister from this event?')) {
      dispatch(unregisterFromEvent(eventId));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 min-h-screen">
      {/* Welcome Banner */}
      <div className="rounded-3xl p-8 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-[#1a1a2e] border border-blue-900/30 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-xs font-semibold rounded-full uppercase tracking-wider">Student Portal</span>
          <h1 className="text-3xl md:text-4xl font-display font-bold mt-2 mb-1 text-white">Hello, {user?.name}!</h1>
          <p className="text-gray-400 text-sm">Welcome to your dashboard. Browse events, manage registrations, and track schedules.</p>
        </div>
        <div className="flex gap-4">
          <div className="px-5 py-3 rounded-2xl bg-[#16213e] border border-indigo-900/40 text-center">
            <div className="text-2xl font-bold text-indigo-400">{registeredEvents?.length || 0}</div>
            <div className="text-xs text-gray-400">Registered Events</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl bg-[#1a1a2e] border border-indigo-900/40 p-6 sticky top-24 shadow-xl">
            <div className="flex flex-col items-center text-center pb-6 border-b border-indigo-950/40">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg mb-4">
                {user?.name?.charAt(0)}
              </div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <span className="text-sm text-gray-400 mt-1 font-medium">{user?.role}</span>
            </div>

            <div className="py-6 space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Student Information</h3>
              
              <div className="flex items-center gap-3 text-gray-300 text-sm">
                <FiMail className="text-indigo-400 shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              
              {user?.rollNumber && (
                <div className="flex items-center gap-3 text-gray-300 text-sm">
                  <FiBookOpen className="text-indigo-400 shrink-0" />
                  <span>Roll No: {user.rollNumber}</span>
                </div>
              )}

              {user?.department && (
                <div className="flex items-center gap-3 text-gray-300 text-sm">
                  <FiUser className="text-indigo-400 shrink-0" />
                  <span>Dept: {user.department}</span>
                </div>
              )}

              {user?.phone && (
                <div className="flex items-center gap-3 text-gray-300 text-sm">
                  <FiPhone className="text-indigo-400 shrink-0" />
                  <span>Phone: {user.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Registered Events */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-[#1a1a2e] border border-indigo-900/40 p-6 shadow-xl">
            <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
              <FiCalendar className="text-indigo-400" />
              Registered Events
            </h2>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
              </div>
            ) : registeredEvents?.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-indigo-950/40 rounded-xl">
                <FiCalendar className="mx-auto text-gray-600 mb-3" size={40} />
                <p className="text-gray-400 font-medium">You haven't registered for any events yet.</p>
                <p className="text-gray-500 text-sm mt-1">Check out the events page to explore and join!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {registeredEvents.map(event => {
                  const studentRegistration = event.registeredStudents?.find(
                    reg => reg.student === user?._id || reg.student?._id === user?._id
                  );
                  const paymentStatus = studentRegistration?.paymentStatus || 'FREE';

                  return (
                    <div key={event._id} className="group rounded-xl p-5 bg-[#16213e]/40 border border-indigo-950/60 hover:border-indigo-800/40 hover:bg-[#16213e]/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-2">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 uppercase">
                          {event.category}
                        </span>
                        <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                          {event.title}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-xs text-gray-400 mt-1">
                          <div className="flex items-center gap-1">
                            <FiCalendar />
                            <span>{new Date(event.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <FiClock />
                            <span>{event.startTime} - {event.endTime}</span>
                          </div>
                          {event.venue && (
                            <div className="flex items-center gap-1">
                              <FiMapPin />
                              <span>{event.venue.name || event.venueName}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-0 border-indigo-950/40 pt-4 md:pt-0">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            paymentStatus === 'PAID' ? 'bg-emerald-500/20 text-emerald-300' :
                            paymentStatus === 'FREE' ? 'bg-indigo-500/20 text-indigo-300' :
                            'bg-amber-500/20 text-amber-300'
                          }`}>
                            <FiDollarSign className="inline mr-0.5" />
                            {paymentStatus}
                          </span>
                        </div>
                        <button
                          onClick={() => handleUnregister(event._id)}
                          className="p-2.5 bg-red-950/20 border border-red-900/40 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                          title="Unregister"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMyRequests, createPermissionRequest, deletePermissionRequest } from '../../redux/slices/permissionSlice';
import { getMyEvents, deleteEvent } from '../../redux/slices/eventSlice';
import { sendMessage, getInbox, getSent, deleteMessage } from '../../redux/slices/messageSlice';
import { FiCalendar, FiPlus, FiMessageSquare, FiSend, FiFileText, FiInfo, FiCheckCircle, FiXCircle, FiClock, FiMapPin, FiMail } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function ClubHeadDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { myRequests } = useSelector(s => s.permissions);
  const { myEvents } = useSelector(s => s.events);
  const { inbox, sent } = useSelector(s => s.messages);

  const [activeTab, setActiveTab] = useState('requests');
  const [venues, setVenues] = useState([]);
  const [professors, setProfessors] = useState([]);
  const [expandedMsg, setExpandedMsg] = useState(null);

  // Form State: Permission Request
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [formData, setFormData] = useState({
    eventTitle: '',
    eventDescription: '',
    requestedVenue: '',
    requestedDate: '',
    startTime: '',
    endTime: '',
    estimatedAttendees: '',
    registrationFee: 0,
    category: 'Other',
    additionalRequirements: '',
  });

  // Form State: Messaging
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgData, setMsgData] = useState({
    receiverId: '',
    subject: '',
    content: '',
  });

  useEffect(() => {
    dispatch(getMyRequests());
    dispatch(getMyEvents());
    dispatch(getInbox());
    dispatch(getSent());
    fetchVenues();
    fetchProfessors();
  }, [dispatch]);

  const fetchVenues = async () => {
    try {
      const res = await axios.get('/api/v1/venues', { withCredentials: true });
      setVenues(res.data.data.venues || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProfessors = async () => {
    try {
      const res = await axios.get('/api/v1/messages/professors', { withCredentials: true });
      setProfessors(res.data.data.professors || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!formData.requestedVenue) {
      return toast.error('Please select a venue');
    }
    const res = await dispatch(createPermissionRequest(formData));
    if (res.meta.requestStatus === 'fulfilled') {
      setShowRequestModal(false);
      setFormData({
        eventTitle: '',
        eventDescription: '',
        requestedVenue: '',
        requestedDate: '',
        startTime: '',
        endTime: '',
        estimatedAttendees: '',
        registrationFee: 0,
        category: 'Other',
        additionalRequirements: '',
      });
      dispatch(getMyRequests());
    }
  };

  const handleMsgSubmit = async (e) => {
    e.preventDefault();
    if (!msgData.receiverId) {
      return toast.error('Please select a professor');
    }
    const res = await dispatch(sendMessage(msgData));
    if (res.meta.requestStatus === 'fulfilled') {
      setShowMsgModal(false);
      setMsgData({ receiverId: '', subject: '', content: '' });
      dispatch(getSent());
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'REJECTED': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'UNDER_REVIEW': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 min-h-screen">
      {/* Header Banner */}
      <div className="rounded-3xl p-8 bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-[#1a1a2e] border border-purple-900/30 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-semibold rounded-full uppercase tracking-wider">Club Head Portal</span>
          <h1 className="text-3xl md:text-4xl font-display font-bold mt-2 mb-1 text-white">Club head: {user?.clubName || 'Club Head'}</h1>
          <p className="text-gray-400 text-sm">Host events, draft permission requests, track approvals, and communicate with university faculty.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowRequestModal(true)}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/50"
          >
            <FiPlus /> New Request
          </button>
          <button
            onClick={() => setShowMsgModal(true)}
            className="px-5 py-3 rounded-2xl bg-[#16213e] hover:bg-[#1a1a2e] text-indigo-300 border border-indigo-700 font-semibold flex items-center gap-2 transition-all"
          >
            <FiMessageSquare /> Contact Faculty
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-indigo-950/40 mb-8">
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'requests' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <FiFileText /> Permission Requests ({myRequests?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'events' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <FiCalendar /> Published Events ({myEvents?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'messages' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <FiMail /> Messages Panel ({inbox?.length || 0})
        </button>
      </div>

      {/* Content Panels */}
      {activeTab === 'requests' ? (
        <div className="space-y-6">
          {myRequests?.length === 0 ? (
            <div className="text-center py-20 bg-[#1a1a2e] border border-indigo-900/30 rounded-2xl">
              <FiFileText size={48} className="mx-auto text-gray-600 mb-4" />
              <h3 className="text-lg font-bold text-white">No Permission Requests Yet</h3>
              <p className="text-gray-400 text-sm mt-1 mb-6">Create a request to schedule an event and obtain professor signatures.</p>
              <button
                onClick={() => setShowRequestModal(true)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all"
              >
                Create Request
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {myRequests.map((req) => (
                <div key={req._id} className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] p-6 shadow-xl space-y-6">
                  {/* Top line */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-indigo-950/40 pb-4">
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 uppercase">
                        {req.category}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1">{req.eventTitle}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Submitted at: {new Date(req.submittedAt || req.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusColor(req.overallStatus)}`}>
                        {req.overallStatus}
                      </span>
                      <button
                        onClick={async () => {
                          if (window.confirm('Delete proposal? This will remove the request record.')) {
                            dispatch(deletePermissionRequest(req._id));
                          }
                        }}
                        className="text-xs font-bold text-red-400 hover:text-red-300 border border-red-950/40 bg-red-950/20 px-3 py-1.5 rounded-xl transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Body grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-300">
                    <div className="space-y-3 bg-[#16213e]/20 p-4 rounded-xl border border-indigo-950/40">
                      <h4 className="font-bold text-indigo-400 text-xs uppercase tracking-wider">Schedule & Venue</h4>
                      <div className="flex items-center gap-2">
                        <FiCalendar className="text-gray-400" />
                        <span>{new Date(req.requestedDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-gray-400" />
                        <span>{req.startTime} - {req.endTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiMapPin className="text-gray-400" />
                        <span className="truncate">{req.requestedVenue?.name || 'Venue'}</span>
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <h4 className="font-bold text-indigo-400 text-xs uppercase tracking-wider">Description & Details</h4>
                      <p className="text-gray-400 line-clamp-3 text-xs leading-relaxed">{req.eventDescription}</p>
                      {req.additionalRequirements && (
                        <div className="mt-2 text-xs text-gray-500">
                          <strong>Requirements:</strong> {req.additionalRequirements}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Approval Chain Progress Tracker */}
                  <div className="bg-[#0f0f1a]/50 border border-indigo-950/40 p-4 rounded-xl">
                    <h4 className="font-bold text-gray-400 text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                      <FiInfo className="text-indigo-400" />
                      Approval Chain Progress Tracker
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {req.signatures?.map((sig) => (
                        <div key={sig._id} className="p-3.5 rounded-xl border border-indigo-950/50 bg-[#16213e]/20 flex items-start justify-between gap-3">
                          <div className="space-y-1 truncate">
                            <div className="font-bold text-xs text-white truncate">{sig.professorName}</div>
                            <div className="text-[10px] text-gray-500 uppercase">{sig.professorTitle}</div>
                            {sig.remarks && <div className="text-[10px] text-indigo-300 italic truncate mt-1">"{sig.remarks}"</div>}
                          </div>
                          
                          <span>
                            {sig.status === 'SIGNED' ? (
                              <FiCheckCircle className="text-emerald-400" size={18} title="Signed" />
                            ) : sig.status === 'REJECTED' ? (
                              <FiXCircle className="text-red-400" size={18} title="Rejected" />
                            ) : (
                              <FiClock className="text-amber-400" size={18} title="Pending" />
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'events' ? (
        /* Published Events */
        <div className="space-y-6">
          {myEvents?.length === 0 ? (
            <div className="text-center py-20 bg-[#1a1a2e] border border-indigo-900/30 rounded-2xl">
              <FiCalendar size={48} className="mx-auto text-gray-600 mb-4" />
              <h3 className="text-lg font-bold text-white">No Published Events Yet</h3>
              <p className="text-gray-400 text-sm mt-1">Once your permission requests are fully signed by professors, your events will be auto-published here!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myEvents.map((event) => (
                <div key={event._id} className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] overflow-hidden flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 shadow-xl">
                  <div className="p-6 space-y-4">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 uppercase">
                      {event.category}
                    </span>
                    <h3 className="text-lg font-bold text-white leading-snug">{event.title}</h3>
                    <p className="text-gray-400 text-xs line-clamp-3 leading-relaxed">{event.description}</p>
                    
                    <div className="space-y-2 border-t border-indigo-950/40 pt-4 text-xs text-gray-300">
                      <div className="flex items-center gap-2">
                        <FiCalendar className="text-gray-400" />
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-gray-400" />
                        <span>{event.startTime} - {event.endTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiMapPin className="text-gray-400" />
                        <span>{event.venueName || 'Venue'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-[#16213e]/20 border-t border-indigo-950/40 flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-400">
                      👥 {event.registeredStudents?.length || 0} Registered
                    </span>
                    <button
                      onClick={async () => {
                        if (window.confirm('Delete event?')) {
                          dispatch(deleteEvent(event._id));
                        }
                      }}
                      className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
                    >
                      Delete Event
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Messages Panel */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Inbox */}
          <div className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] p-6 shadow-xl space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-indigo-950/40 pb-4">
              📥 Inbox Messages
            </h3>
            {inbox?.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">Your inbox is empty.</div>
            ) : (
              <div className="space-y-4">
                {inbox.map(msg => (
                  <div key={msg._id} className="rounded-xl border border-indigo-950/40 bg-[#16213e]/20 p-4 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="font-bold text-sm text-indigo-300">{msg.sender?.name}</div>
                        <div className="text-[10px] text-gray-500 uppercase">{msg.sender?.professorTitle || 'Professor'} ({msg.sender?.department})</div>
                      </div>
                      <button
                        onClick={() => dispatch(deleteMessage(msg._id))}
                        className="text-[10px] text-red-400 hover:text-red-300 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="font-semibold text-sm text-white">{msg.subject}</div>
                    
                    {expandedMsg === msg._id ? (
                      <div className="text-xs text-gray-300 bg-[#0f0f1a]/50 p-3 rounded-lg border border-indigo-950/40 leading-relaxed">
                        {msg.content}
                        <button onClick={() => setExpandedMsg(null)} className="block mt-2 text-[10px] text-indigo-400 font-bold hover:underline">Close</button>
                      </div>
                    ) : (
                      <button onClick={() => setExpandedMsg(msg._id)} className="text-[10px] text-indigo-400 font-bold hover:underline">Read Message →</button>
                    )}
                    <div className="text-[10px] text-gray-600 text-right">{new Date(msg.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sent */}
          <div className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] p-6 shadow-xl space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-indigo-950/40 pb-4">
              📤 Sent Messages
            </h3>
            {sent?.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">You haven't sent any messages yet.</div>
            ) : (
              <div className="space-y-4">
                {sent.map(msg => (
                  <div key={msg._id} className="rounded-xl border border-indigo-950/40 bg-[#16213e]/20 p-4 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="font-bold text-sm text-gray-300">To: {msg.receiver?.name}</div>
                        <div className="text-[10px] text-gray-500 uppercase">{msg.receiver?.professorTitle || 'Professor'}</div>
                      </div>
                      <button
                        onClick={() => dispatch(deleteMessage(msg._id))}
                        className="text-[10px] text-red-400 hover:text-red-300 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="font-semibold text-sm text-white">{msg.subject}</div>
                    
                    {expandedMsg === msg._id ? (
                      <div className="text-xs text-gray-300 bg-[#0f0f1a]/50 p-3 rounded-lg border border-indigo-950/40 leading-relaxed">
                        {msg.content}
                        <button onClick={() => setExpandedMsg(null)} className="block mt-2 text-[10px] text-indigo-400 font-bold hover:underline">Close</button>
                      </div>
                    ) : (
                      <button onClick={() => setExpandedMsg(msg._id)} className="text-[10px] text-indigo-400 font-bold hover:underline">View Sent Message →</button>
                    )}
                    <div className="text-[10px] text-gray-600 text-right">{new Date(msg.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 bg-[#07070d]/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#1a1a2e] border border-indigo-900/40 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-indigo-950/40 pb-3">
              <h3 className="text-xl font-bold text-white">Create Permission Request</h3>
              <button onClick={() => setShowRequestModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Event Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hackathon 2026"
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.eventTitle}
                    onChange={(e) => setFormData({ ...formData, eventTitle: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Category</label>
                  <select
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {['Cultural', 'Technical', 'Sports', 'Literary', 'Workshop', 'Other'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Event Description</label>
                <textarea
                  required
                  placeholder="Describe your event purpose, activities, agenda, etc."
                  rows="3"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={formData.eventDescription}
                  onChange={(e) => setFormData({ ...formData, eventDescription: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Requested Venue</label>
                  <select
                    required
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.requestedVenue}
                    onChange={(e) => setFormData({ ...formData, requestedVenue: e.target.value })}
                  >
                    <option value="">-- Select Venue --</option>
                    {venues.map(v => (
                      <option key={v._id} value={v._id}>{v.name} ({v.location} - Cap: {v.capacity})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Requested Date</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.requestedDate}
                    onChange={(e) => setFormData({ ...formData, requestedDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-gray-400 text-xs">Start & End Time (e.g. 10:00 AM)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="10:00 AM"
                      className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    />
                    <input
                      type="text"
                      required
                      placeholder="04:00 PM"
                      className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Attendees Cap</label>
                  <input
                    type="number"
                    required
                    placeholder="100"
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.estimatedAttendees}
                    onChange={(e) => setFormData({ ...formData, estimatedAttendees: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 text-xs">Fee (0 = Free)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                    value={formData.registrationFee}
                    onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Additional Requirements</label>
                <input
                  type="text"
                  placeholder="AC required, sound equipment, microphone, chairs, etc."
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={formData.additionalRequirements}
                  onChange={(e) => setFormData({ ...formData, additionalRequirements: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all mt-4"
              >
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {showMsgModal && (
        <div className="fixed inset-0 z-50 bg-[#07070d]/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#1a1a2e] border border-indigo-900/40 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-indigo-950/40 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FiMail className="text-indigo-400" /> Send Message to Faculty
              </h3>
              <button onClick={() => setShowMsgModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleMsgSubmit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Select Professor</label>
                <select
                  required
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={msgData.receiverId}
                  onChange={(e) => setMsgData({ ...msgData, receiverId: e.target.value })}
                >
                  <option value="">-- Select Professor --</option>
                  {professors.map(prof => (
                    <option key={prof._id} value={prof._id}>{prof.name} ({prof.professorTitle || 'Professor'} - {prof.department})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Query regarding Hackathon venue approval"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={msgData.subject}
                  onChange={(e) => setMsgData({ ...msgData, subject: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Content</label>
                <textarea
                  required
                  placeholder="Write your query or message..."
                  rows="4"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={msgData.content}
                  onChange={(e) => setMsgData({ ...msgData, content: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all mt-4"
              >
                Send Message <FiSend />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

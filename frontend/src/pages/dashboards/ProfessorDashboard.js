import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAllRequests, signRequest, deletePermissionRequest } from '../../redux/slices/permissionSlice';
import { sendMessage, getInbox, getSent, deleteMessage } from '../../redux/slices/messageSlice';
import { FiCheckSquare, FiPlus, FiMessageSquare, FiSend, FiFileText, FiMap, FiUsers, FiClock, FiCalendar, FiMapPin, FiUser, FiSliders, FiDollarSign, FiMail, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function ProfessorDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { allRequests } = useSelector(s => s.permissions);
  const { inbox, sent } = useSelector(s => s.messages);

  const [activeTab, setActiveTab] = useState('review');
  const [venues, setVenues] = useState([]);
  const [clubHeads, setClubHeads] = useState([]);
  const [expandedMsg, setExpandedMsg] = useState(null);

  // Signing State
  const [selectedReq, setSelectedReq] = useState(null);
  const [showSignModal, setShowSignModal] = useState(false);
  const [signData, setSignData] = useState({ action: 'SIGN', remarks: '' });

  // Venue Management State
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [venueForm, setVenueForm] = useState({
    name: '',
    location: '',
    capacity: '',
    facilities: '',
  });

  // Message State
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgData, setMsgData] = useState({ receiverId: '', subject: '', content: '' });

  useEffect(() => {
    dispatch(getAllRequests());
    dispatch(getInbox());
    dispatch(getSent());
    fetchVenues();
    fetchClubHeads();
  }, [dispatch]);

  const fetchVenues = async () => {
    try {
      const res = await axios.get('/api/v1/venues', { withCredentials: true });
      setVenues(res.data.data.venues || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchClubHeads = async () => {
    try {
      const res = await axios.get('/api/v1/users/club-heads', { withCredentials: true });
      setClubHeads(res.data.data.clubHeads || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(signRequest({
      id: selectedReq._id,
      action: signData.action,
      remarks: signData.remarks,
    }));
    if (res.meta.requestStatus === 'fulfilled') {
      setShowSignModal(false);
      setSignData({ action: 'SIGN', remarks: '' });
      setSelectedReq(null);
      dispatch(getAllRequests());
    }
  };

  const handleVenueSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...venueForm,
        capacity: Number(venueForm.capacity),
        facilities: venueForm.facilities.split(',').map(f => f.trim()).filter(Boolean),
      };
      await axios.post('/api/v1/venues', data, { withCredentials: true });
      toast.success('Venue created successfully!');
      setShowVenueModal(false);
      setVenueForm({ name: '', location: '', capacity: '', facilities: '' });
      fetchVenues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create venue');
    }
  };

  const handleVenueDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this venue?')) {
      try {
        await axios.delete(`/api/v1/venues/${id}`, { withCredentials: true });
        toast.success('Venue deleted');
        fetchVenues();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const handleMsgSubmit = async (e) => {
    e.preventDefault();
    if (!msgData.receiverId) {
      return toast.error('Please select a club head');
    }
    const res = await dispatch(sendMessage(msgData));
    if (res.meta.requestStatus === 'fulfilled') {
      setShowMsgModal(false);
      setMsgData({ receiverId: '', subject: '', content: '' });
      dispatch(getSent());
    }
  };

  const getOverallStatusBadge = (status) => {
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
      <div className="rounded-3xl p-8 bg-gradient-to-r from-emerald-900/40 via-teal-900/30 to-[#1a1a2e] border border-emerald-900/30 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full uppercase tracking-wider">Faculty Portal</span>
          <h1 className="text-3xl md:text-4xl font-display font-bold mt-2 mb-1 text-white">Welcome, Prof. {user?.name}!</h1>
          <p className="text-gray-400 text-sm">Review permission requests, sign approvals, manage physical venues, and communicate with club coordinators.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowVenueModal(true)}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/50"
          >
            <FiPlus /> Add Venue
          </button>
          <button
            onClick={() => setShowMsgModal(true)}
            className="px-5 py-3 rounded-2xl bg-[#16213e] hover:bg-[#1a1a2e] text-indigo-300 border border-indigo-700 font-semibold flex items-center gap-2 transition-all"
          >
            <FiMessageSquare /> Contact Club Head
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-indigo-950/40 mb-8">
        <button
          onClick={() => setActiveTab('review')}
          className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'review' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <FiCheckSquare /> Review Proposals ({allRequests?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('venues')}
          className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'venues' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <FiMap /> Manage Venues ({venues?.length || 0})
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

      {/* Panels */}
      {activeTab === 'review' ? (
        <div className="space-y-6">
          {allRequests?.length === 0 ? (
            <div className="text-center py-20 bg-[#1a1a2e] border border-indigo-900/30 rounded-2xl">
              <FiFileText size={48} className="mx-auto text-gray-600 mb-4" />
              <h3 className="text-lg font-bold text-white">No Proposals Pending Review</h3>
              <p className="text-gray-400 text-sm mt-1">There are currently no event permission requests submitted for review.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {allRequests.map((req) => {
                const mySig = req.signatures?.find(s => {
                  const profId = s.professor && typeof s.professor === 'object' ? s.professor._id : s.professor;
                  return profId === user?._id;
                });
                const signedStatus = mySig?.status || 'PENDING';

                return (
                  <div key={req._id} className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] p-6 shadow-xl space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-indigo-950/40 pb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 uppercase">
                            {req.category}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                            signedStatus === 'SIGNED' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                            signedStatus === 'REJECTED' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                            'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}>
                            Your Status: {signedStatus}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mt-1.5">{req.eventTitle}</h3>
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <FiUser /> By <strong>{req.requestedBy?.name || 'Club Head'}</strong> ({req.clubName})
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase ${getOverallStatusBadge(req.overallStatus)}`}>
                          Overall: {req.overallStatus}
                        </span>
                        {signedStatus === 'PENDING' && (
                          <button
                            onClick={() => {
                              setSelectedReq(req);
                              setShowSignModal(true);
                            }}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-all shadow-md"
                          >
                            Review & Sign
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            if (window.confirm('Delete proposal? This will remove the request record.')) {
                              dispatch(deletePermissionRequest(req._id));
                            }
                          }}
                          className="text-xs font-bold text-red-400 hover:text-red-300 border border-red-950/40 bg-red-950/20 px-3 py-2 rounded-xl transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-300">
                      <div className="space-y-3 bg-[#16213e]/20 p-4 rounded-xl border border-indigo-950/40">
                        <h4 className="font-bold text-indigo-400 text-xs uppercase tracking-wider">Proposal Details</h4>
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
                          <span className="truncate">{req.requestedVenue?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiUsers className="text-gray-400" />
                          <span>Estimated: {req.estimatedAttendees} attendees</span>
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <h4 className="font-bold text-indigo-400 text-xs uppercase tracking-wider">Event Agenda</h4>
                        <p className="text-gray-400 text-xs leading-relaxed">{req.eventDescription}</p>
                        {req.additionalRequirements && (
                          <div className="mt-2 text-xs text-indigo-300">
                            <strong>Additional requirements:</strong> {req.additionalRequirements}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === 'venues' ? (
        /* Venue Management */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <div key={venue._id} className="rounded-2xl border border-indigo-950/60 bg-[#1a1a2e] overflow-hidden flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 shadow-xl">
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-white">{venue.name}</h3>
                    <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-semibold">
                      Cap: {venue.capacity}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs text-gray-300 border-t border-indigo-950/40 pt-4">
                    <div className="flex items-center gap-2">
                      <FiMapPin className="text-gray-400" />
                      <span>{venue.location}</span>
                    </div>
                    {venue.facilities?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {venue.facilities.map((fac) => (
                          <span key={fac} className="px-1.5 py-0.5 bg-[#16213e] rounded text-[10px] text-gray-400">
                            {fac}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-[#16213e]/20 border-t border-indigo-950/40 flex justify-end">
                  <button
                    onClick={() => handleVenueDelete(venue._id)}
                    className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
                  >
                    Delete Venue
                  </button>
                </div>
              </div>
            ))}
          </div>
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
                        <div className="text-[10px] text-gray-500 uppercase">{msg.sender?.clubName || 'Club Head'}</div>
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
                        <div className="text-[10px] text-gray-500 uppercase">{msg.receiver?.clubName || 'Club Head'}</div>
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

      {/* Signature Review Modal */}
      {showSignModal && (
        <div className="fixed inset-0 z-50 bg-[#07070d]/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#1a1a2e] border border-indigo-900/40 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-indigo-950/40 pb-3">
              <h3 className="text-lg font-bold text-white">Review & Sign Proposal</h3>
              <button onClick={() => { setShowSignModal(false); setSelectedReq(null); }} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="text-xs text-gray-400 space-y-2 bg-[#16213e]/40 p-4 rounded-xl border border-indigo-950/40">
              <div><strong>Event:</strong> {selectedReq?.eventTitle}</div>
              <div><strong>Club Name:</strong> {selectedReq?.clubName}</div>
              <div><strong>Venue:</strong> {selectedReq?.requestedVenue?.name}</div>
              <div><strong>Time Slot:</strong> {selectedReq?.startTime} - {selectedReq?.endTime}</div>
            </div>

            <form onSubmit={handleSignSubmit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Approval Verdict</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSignData({ ...signData, action: 'SIGN' })}
                    className={`py-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all ${
                      signData.action === 'SIGN'
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-[#16213e] border-indigo-950 text-gray-400 hover:text-white'
                    }`}
                  >
                    👍 Approve / Sign
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignData({ ...signData, action: 'REJECT' })}
                    className={`py-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all ${
                      signData.action === 'REJECT'
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-[#16213e] border-indigo-950 text-gray-400 hover:text-white'
                    }`}
                  >
                    👎 Reject Proposal
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Remarks / Feedback</label>
                <textarea
                  required
                  placeholder="e.g. Approved. Please ensure sound equipment is turned down after 6 PM."
                  rows="3"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={signData.remarks}
                  onChange={(e) => setSignData({ ...signData, remarks: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-3 text-white rounded-xl font-semibold transition-all mt-4 ${
                  signData.action === 'SIGN' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Submit Approval Verdict
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Venue Modal */}
      {showVenueModal && (
        <div className="fixed inset-0 z-50 bg-[#07070d]/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#1a1a2e] border border-indigo-900/40 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-indigo-950/40 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FiMapPin className="text-indigo-400" /> Add New Venue
              </h3>
              <button onClick={() => setShowVenueModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleVenueSubmit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Venue Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Seminar Hall A"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={venueForm.name}
                  onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Location / Building</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science Block, 3rd Floor"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={venueForm.location}
                  onChange={(e) => setVenueForm({ ...venueForm, location: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Capacity</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 150"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={venueForm.capacity}
                  onChange={(e) => setVenueForm({ ...venueForm, capacity: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Facilities (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. AC, Projector, Sound System"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={venueForm.facilities}
                  onChange={(e) => setVenueForm({ ...venueForm, facilities: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all mt-4"
              >
                Create Physical Venue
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
                <FiMail className="text-indigo-400" /> Message Club Coordinator
              </h3>
              <button onClick={() => setShowMsgModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleMsgSubmit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Select Club Coordinator</label>
                <select
                  required
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={msgData.receiverId}
                  onChange={(e) => setMsgData({ ...msgData, receiverId: e.target.value })}
                >
                  <option value="">-- Select Coordinator --</option>
                  {clubHeads.map(ch => (
                    <option key={ch._id} value={ch._id}>{ch.name} ({ch.clubName || 'Club Head'})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Query on pending request budget"
                  className="w-full rounded-xl bg-[#16213e] border border-indigo-950 p-3 text-white focus:outline-none focus:border-indigo-500"
                  value={msgData.subject}
                  onChange={(e) => setMsgData({ ...msgData, subject: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 text-xs">Message Context</label>
                <textarea
                  required
                  placeholder="Write your comments here..."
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

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../redux/slices/authSlice';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

const ROLES = [
  { value: 'STUDENT', label: '🎓 Student', desc: 'Browse and register for events' },
  { value: 'CLUB_HEAD', label: '🏆 Club Head', desc: 'Create events and request permissions' },
  { value: 'PROFESSOR', label: '📋 Professor', desc: 'Approve requests and manage venues' },
];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT', clubName: '', professorTitle: '', rollNumber: '', phone: '' });
  const [showPwd, setShowPwd] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    const res = await dispatch(register(form));
    if (res.payload?.success) {
      const routes = { STUDENT: '/dashboard/student', CLUB_HEAD: '/dashboard/club-head', PROFESSOR: '/dashboard/professor' };
      navigate(routes[form.role] || '/');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        <div className="bg-[#1a1a2e] border border-indigo-900/40 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-white mb-2">Create Account</h1>
            <p className="text-gray-400 text-sm">Join EventMS and get started</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {ROLES.map(r => (
              <button key={r.value} type="button" onClick={() => setForm({ ...form, role: r.value })}
                className={`p-3 rounded-xl border text-center transition-all ${form.role === r.value ? 'border-indigo-500 bg-indigo-900/40' : 'border-indigo-900/40 bg-[#16213e] hover:border-indigo-700'}`}>
                <div className="text-lg mb-1">{r.label.split(' ')[0]}</div>
                <div className="text-xs text-gray-300 font-medium">{r.label.split(' ').slice(1).join(' ')}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-1.5">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type="text" name="name" value={form.name} onChange={handleChange} required
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 pl-9 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="Your full name" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-1.5">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type="email" name="email" value={form.email} onChange={handleChange} required
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 pl-9 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="you@college.edu" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300 block mb-1.5">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type={showPwd ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 pl-9 pr-10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="Min. 6 characters" />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPwd ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                  </button>
                </div>
              </div>

              {/* Role-specific fields */}
              {form.role === 'STUDENT' && (
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-1.5">Roll Number</label>
                  <input type="text" name="rollNumber" value={form.rollNumber} onChange={handleChange}
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="e.g. 2021CS001" />
                </div>
              )}
              {form.role === 'CLUB_HEAD' && (
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-1.5">Club Name</label>
                  <input type="text" name="clubName" value={form.clubName} onChange={handleChange} required
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="e.g. Coding Club" />
                </div>
              )}
              {form.role === 'PROFESSOR' && (
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-1.5">Title</label>
                  <select name="professorTitle" value={form.professorTitle} onChange={handleChange}
                    className="w-full bg-[#16213e] border border-indigo-900/50 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-indigo-500 text-sm">
                    <option value="">Select title</option>
                    <option value="Director">Director</option>
                    <option value="Dean">Dean</option>
                    <option value="HOD">HOD</option>
                    <option value="Club Coordinator">Club Coordinator</option>
                    <option value="Faculty Coordinator">Faculty Coordinator</option>
                  </select>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-all mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-gray-400 text-sm mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

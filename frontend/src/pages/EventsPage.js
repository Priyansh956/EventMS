// EventsPage.js
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEvents } from '../redux/slices/eventSlice';
import { registerForEvent } from '../redux/slices/eventSlice';
import EventCard from '../components/Shared/EventCard';
import { FiSearch, FiFilter } from 'react-icons/fi';

const CATEGORIES = ['All', 'Cultural', 'Technical', 'Sports', 'Literary', 'Workshop', 'Other'];

export default function EventsPage() {
  const dispatch = useDispatch();
  const { events, loading, total, pages } = useSelector(s => s.events);
  const { isLoggedIn, user } = useSelector(s => s.auth);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = { page, limit: 9 };
    if (search) params.search = search;
    if (category !== 'All') params.category = category;
    dispatch(getAllEvents(params));
  }, [dispatch, page, category]);

  const handleSearch = e => {
    e.preventDefault();
    dispatch(getAllEvents({ search, category: category !== 'All' ? category : undefined, page: 1 }));
  };

  const handleRegister = id => {
    if (!isLoggedIn) { window.location.href = '/login'; return; }
    dispatch(registerForEvent(id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">All Events</h1>
        <p className="text-gray-400">Discover events happening at your college</p>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#1a1a2e] border border-indigo-900/40 rounded-xl py-2.5 pl-9 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
              placeholder="Search events, clubs..." />
          </div>
          <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
            Search
          </button>
        </form>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => { setCategory(cat); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${category === cat ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-[#1a1a2e] border-indigo-900/40 text-gray-400 hover:border-indigo-600 hover:text-indigo-300'}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-gray-500 text-sm mb-6">{total} event{total !== 1 ? 's' : ''} found</p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-[#1a1a2e] rounded-2xl h-80 animate-pulse border border-indigo-900/20" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <FiFilter size={40} className="mx-auto mb-3 opacity-30" />
          <p>No events found. Try a different search or category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <EventCard key={event._id} event={event}
              showRegisterBtn={isLoggedIn && user?.role === 'STUDENT'}
              onRegister={handleRegister} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-indigo-600 text-white' : 'bg-[#1a1a2e] text-gray-400 hover:bg-indigo-900/40 border border-indigo-900/40'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

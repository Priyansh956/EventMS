// eventSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import toast from 'react-hot-toast';

const BASE = '/api/v1/events';

export const getAllEvents = createAsyncThunk('events/getAll', async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await axios.get(`${BASE}?${query}`);
  return res.data;
});

export const getEventById = createAsyncThunk('events/getById', async (id) => {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
});

export const createEvent = createAsyncThunk('events/create', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(BASE, data, { withCredentials: true });
    toast.success('Event created!');
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to create event');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const getMyEvents = createAsyncThunk('events/getMyEvents', async () => {
  const res = await axios.get(`${BASE}/my-events`, { withCredentials: true });
  return res.data;
});

export const getRegisteredEvents = createAsyncThunk('events/getRegistered', async () => {
  const res = await axios.get(`${BASE}/registered`, { withCredentials: true });
  return res.data;
});

export const registerForEvent = createAsyncThunk('events/register', async (id, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${BASE}/${id}/register`, {}, { withCredentials: true });
    toast.success('Registered for event!');
    return { id, ...res.data };
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const unregisterFromEvent = createAsyncThunk('events/unregister', async (id, { rejectWithValue }) => {
  try {
    const res = await axios.delete(`${BASE}/${id}/register`, { withCredentials: true });
    toast.success('Unregistered successfully!');
    return { id, ...res.data };
  } catch (err) {
    toast.error(err.response?.data?.message || 'Unregistration failed');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deleteEvent = createAsyncThunk('events/delete', async (id) => {
  await axios.delete(`${BASE}/${id}`, { withCredentials: true });
  toast.success('Event deleted');
  return id;
});

const eventSlice = createSlice({
  name: 'events',
  initialState: {
    events: [], myEvents: [], registeredEvents: [],
    selectedEvent: null, loading: false, total: 0, pages: 1,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllEvents.pending, (s) => { s.loading = true; })
      .addCase(getAllEvents.fulfilled, (s, a) => { s.loading = false; s.events = a.payload.data.events; s.total = a.payload.data.total; s.pages = a.payload.data.pages; })
      .addCase(getAllEvents.rejected, (s) => { s.loading = false; })
      .addCase(getEventById.fulfilled, (s, a) => { s.selectedEvent = a.payload.data.event; })
      .addCase(getMyEvents.fulfilled, (s, a) => { s.myEvents = a.payload.data.events; })
      .addCase(getRegisteredEvents.fulfilled, (s, a) => { s.registeredEvents = a.payload.data.events; })
      .addCase(createEvent.fulfilled, (s, a) => { s.myEvents.unshift(a.payload.data.event); })
      .addCase(unregisterFromEvent.fulfilled, (s, a) => { s.registeredEvents = s.registeredEvents.filter(e => e._id !== a.payload.id); })
      .addCase(deleteEvent.fulfilled, (s, a) => { s.myEvents = s.myEvents.filter(e => e._id !== a.payload); });
  },
});

export default eventSlice.reducer;

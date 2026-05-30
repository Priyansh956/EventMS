import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import toast from 'react-hot-toast';

const BASE = '/api/v1/messages';

export const sendMessage = createAsyncThunk('messages/send', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(BASE, data, { withCredentials: true });
    toast.success('Message sent!');
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to send');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const getInbox = createAsyncThunk('messages/inbox', async () => {
  const res = await axios.get(`${BASE}/inbox`, { withCredentials: true });
  return res.data;
});

export const getSent = createAsyncThunk('messages/sent', async () => {
  const res = await axios.get(`${BASE}/sent`, { withCredentials: true });
  return res.data;
});

export const getUnreadCount = createAsyncThunk('messages/unread', async () => {
  const res = await axios.get(`${BASE}/unread-count`, { withCredentials: true });
  return res.data;
});

export const deleteMessage = createAsyncThunk('messages/delete', async (id) => {
  await axios.delete(`${BASE}/${id}`, { withCredentials: true });
  toast.success('Message deleted');
  return id;
});

const messageSlice = createSlice({
  name: 'messages',
  initialState: { inbox: [], sent: [], unreadCount: 0, loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getInbox.fulfilled, (s, a) => { s.inbox = a.payload.data.messages; })
      .addCase(getSent.fulfilled, (s, a) => { s.sent = a.payload.data.messages; })
      .addCase(getUnreadCount.fulfilled, (s, a) => { s.unreadCount = a.payload.data.count; })
      .addCase(sendMessage.fulfilled, (s, a) => { s.sent.unshift(a.payload.data.message); })
      .addCase(deleteMessage.fulfilled, (s, a) => {
        s.inbox = s.inbox.filter(m => m._id !== a.payload);
        s.sent = s.sent.filter(m => m._id !== a.payload);
      });
  },
});

export default messageSlice.reducer;

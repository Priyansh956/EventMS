// permissionSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import toast from 'react-hot-toast';

const BASE = '/api/v1/permissions';

export const createPermissionRequest = createAsyncThunk('permissions/create', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(BASE, data, { withCredentials: true });
    toast.success('Permission request submitted!');
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const getMyRequests = createAsyncThunk('permissions/getMine', async () => {
  const res = await axios.get(`${BASE}/my-requests`, { withCredentials: true });
  return res.data;
});

export const getAllRequests = createAsyncThunk('permissions/getAll', async () => {
  const res = await axios.get(BASE, { withCredentials: true });
  return res.data;
});

export const signRequest = createAsyncThunk('permissions/sign', async ({ id, action, remarks }, { rejectWithValue }) => {
  try {
    const res = await axios.patch(`${BASE}/${id}/sign`, { action, remarks }, { withCredentials: true });
    toast.success(action === 'SIGN' ? 'Signed successfully!' : 'Request rejected.');
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deletePermissionRequest = createAsyncThunk('permissions/delete', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${BASE}/${id}`, { withCredentials: true });
    toast.success('Proposal deleted successfully');
    return id;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to delete proposal');
    return rejectWithValue(err.response?.data?.message);
  }
});

const permissionSlice = createSlice({
  name: 'permissions',
  initialState: { myRequests: [], allRequests: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getMyRequests.fulfilled, (s, a) => { s.myRequests = a.payload.data.requests; })
      .addCase(getAllRequests.fulfilled, (s, a) => { s.allRequests = a.payload.data.requests; })
      .addCase(createPermissionRequest.fulfilled, (s, a) => { s.myRequests.unshift(a.payload.data.request); })
      .addCase(deletePermissionRequest.fulfilled, (s, a) => {
        s.myRequests = s.myRequests.filter(r => r._id !== a.payload);
        s.allRequests = s.allRequests.filter(r => r._id !== a.payload);
      })
      .addCase(signRequest.fulfilled, (s, a) => {
        const updated = a.payload.data.request;
        s.allRequests = s.allRequests.map(r => r._id === updated._id ? updated : r);
      });
  },
});

export default permissionSlice.reducer;

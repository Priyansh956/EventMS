import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import toast from 'react-hot-toast';

const BASE = '/api/v1/auth';

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${BASE}/register`, data, { withCredentials: true });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${BASE}/login`, data, { withCredentials: true });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await axios.post(`${BASE}/logout`, {}, { withCredentials: true });
    return true;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(`${BASE}/me`, { withCredentials: true });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isLoggedIn: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // Register
    builder.addCase(register.pending, (state) => { state.loading = true; });
    builder.addCase(register.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.data.user;
      state.isLoggedIn = true;
      toast.success('Registered successfully!');
    });
    builder.addCase(register.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      toast.error(action.payload || 'Registration failed');
    });
    // Login
    builder.addCase(login.pending, (state) => { state.loading = true; });
    builder.addCase(login.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.data.user;
      state.isLoggedIn = true;
      toast.success(`Welcome back, ${action.payload.data.user.name}!`);
    });
    builder.addCase(login.rejected, (state, action) => {
      state.loading = false;
      toast.error(action.payload || 'Login failed');
    });
    // Logout
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.isLoggedIn = false;
      toast.success('Logged out');
    });
    // GetMe
    builder.addCase(getMe.fulfilled, (state, action) => {
      state.user = action.payload.data.user;
      state.isLoggedIn = true;
    });
    builder.addCase(getMe.rejected, (state) => {
      state.user = null;
      state.isLoggedIn = false;
    });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import eventReducer from './slices/eventSlice';
import permissionReducer from './slices/permissionSlice';
import messageReducer from './slices/messageSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventReducer,
    permissions: permissionReducer,
    messages: messageReducer,
  },
});

export default store;

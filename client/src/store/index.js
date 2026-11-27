import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import studentReducer from './slices/studentSlice';
import roomReducer from './slices/roomSlice';
import assetReducer from './slices/assetSlice';
import complaintReducer from './slices/complaintSlice';
import messReducer from './slices/messSlice';
import expenseReducer from './slices/expenseSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    student: studentReducer,
    rooms: roomReducer,
    assets: assetReducer,
    complaints: complaintReducer,
    mess: messReducer,
    expenses: expenseReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;

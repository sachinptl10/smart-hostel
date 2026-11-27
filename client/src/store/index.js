import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import studentReducer from './slices/studentSlice';
import roomReducer from './slices/roomSlice';
import assetReducer from './slices/assetSlice';
import complaintReducer from './slices/complaintSlice';
import messReducer from './slices/messSlice';
import expenseReducer from './slices/expenseSlice';
import noticeReducer from './slices/noticeSlice';
import attendanceReducer from './slices/attendanceSlice';
import adminReducer from './slices/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    student: studentReducer,
    rooms: roomReducer,
    assets: assetReducer,
    complaints: complaintReducer,
    mess: messReducer,
    expenses: expenseReducer,
    notices: noticeReducer,
    attendance: attendanceReducer,
    admin: adminReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;

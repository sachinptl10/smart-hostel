import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import studentReducer from './slices/studentSlice';
import roomReducer from './slices/roomSlice';
import assetReducer from './slices/assetSlice';
import complaintReducer from './slices/complaintSlice';
import messReducer from './slices/messSlice';
import expenseReducer from './slices/expenseSlice';
import noticeReducer from './slices/noticeSlice';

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
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;

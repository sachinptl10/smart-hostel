import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { adminApi } from '../../config/adminApi';

export const fetchAdminDashboard = createAsyncThunk(
  'admin/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await adminApi.getDashboard();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  metrics: {
    totalStudents: 0,
    totalRooms: 0,
    availableRooms: 0,
    pendingComplaints: 0,
    totalAssets: 0,
    damagedAssets: 0,
    replacedAssets: 0,
    monthlyExpenses: 0,
    pendingDuesTotal: 0,
    pendingLeaves: 0,
  },
  recentComplaints: [],
  damagedAssetsList: [],
  isLoading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.metrics = action.payload.metrics || initialState.metrics;
        state.recentComplaints = action.payload.recentComplaints || [];
        state.damagedAssetsList = action.payload.damagedAssetsList || [];
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load admin dashboard';
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;

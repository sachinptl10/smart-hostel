import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { complaintApi } from '../../config/complaintApi';

export const fetchComplaints = createAsyncThunk(
  'complaints/fetchComplaints',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await complaintApi.getComplaints(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchMaintenanceStaff = createAsyncThunk(
  'complaints/fetchStaff',
  async (_, { rejectWithValue }) => {
    try {
      const data = await complaintApi.getMaintenanceStaff();
      return data.staff;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createComplaintThunk = createAsyncThunk(
  'complaints/createComplaint',
  async (complaintData, { dispatch, rejectWithValue }) => {
    try {
      const data = await complaintApi.createComplaint(complaintData);
      await dispatch(fetchComplaints());
      return data.complaint;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const assignStaffThunk = createAsyncThunk(
  'complaints/assignStaff',
  async ({ id, staffId }, { dispatch, rejectWithValue }) => {
    try {
      const data = await complaintApi.assignStaff(id, staffId);
      await dispatch(fetchComplaints());
      return data.complaint;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateComplaintStatusThunk = createAsyncThunk(
  'complaints/updateStatus',
  async ({ id, status, resolutionNotes }, { dispatch, rejectWithValue }) => {
    try {
      const data = await complaintApi.updateStatus(id, {
        status,
        resolutionNotes,
      });
      await dispatch(fetchComplaints());
      return data.complaint;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  complaints: [],
  summary: {
    total: 0,
    pending: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
  },
  maintenanceStaff: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const complaintSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    clearComplaintError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComplaints.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.isLoading = false;
        state.complaints = action.payload.complaints || [];
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch complaints';
      })
      .addCase(fetchMaintenanceStaff.fulfilled, (state, action) => {
        state.maintenanceStaff = action.payload || [];
      })
      .addCase(createComplaintThunk.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createComplaintThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createComplaintThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(assignStaffThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(assignStaffThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(assignStaffThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(updateComplaintStatusThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(updateComplaintStatusThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(updateComplaintStatusThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearComplaintError } = complaintSlice.actions;
export default complaintSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { attendanceApi } from '../../config/attendanceApi';

export const fetchAttendanceOverview = createAsyncThunk(
  'attendance/fetchOverview',
  async (date, { rejectWithValue }) => {
    try {
      const response = await attendanceApi.getOverview(date);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markAttendanceThunk = createAsyncThunk(
  'attendance/markAttendance',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const response = await attendanceApi.markAttendance(payload);
      await dispatch(fetchAttendanceOverview(payload.date));
      return response.record;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createLeaveRequestThunk = createAsyncThunk(
  'attendance/createLeave',
  async (leaveData, { dispatch, rejectWithValue }) => {
    try {
      const response = await attendanceApi.createLeaveRequest(leaveData);
      await dispatch(fetchAttendanceOverview());
      return response.leave;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateLeaveStatusThunk = createAsyncThunk(
  'attendance/updateLeaveStatus',
  async ({ id, status, adminRemarks }, { dispatch, rejectWithValue }) => {
    try {
      const response = await attendanceApi.updateLeaveStatus(id, {
        status,
        adminRemarks,
      });
      await dispatch(fetchAttendanceOverview());
      return response.leave;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedAttendanceThunk = createAsyncThunk(
  'attendance/seedData',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await attendanceApi.seedAttendance();
      await dispatch(fetchAttendanceOverview());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const getLocalDateStr = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const initialState = {
  selectedDate: getLocalDateStr(),
  todayRecord: null,
  dailyRoster: [],
  history: [],
  summary: {},
  leaveRequests: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    clearAttendanceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceOverview.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceOverview.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedDate = action.payload.selectedDate;
        state.todayRecord = action.payload.todayRecord;
        state.dailyRoster = action.payload.dailyRoster || [];
        state.history = action.payload.history || [];
        state.summary = action.payload.summary || {};
        state.leaveRequests = action.payload.leaveRequests || [];
      })
      .addCase(fetchAttendanceOverview.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load attendance';
      })
      .addCase(markAttendanceThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(markAttendanceThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(markAttendanceThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(createLeaveRequestThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(createLeaveRequestThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createLeaveRequestThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(updateLeaveStatusThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(updateLeaveStatusThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(updateLeaveStatusThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(seedAttendanceThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedAttendanceThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAttendanceError } = attendanceSlice.actions;
export default attendanceSlice.reducer;

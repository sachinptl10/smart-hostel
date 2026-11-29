import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { studentApi } from '../../config/studentApi';

export const fetchStudentDashboard = createAsyncThunk(
  'student/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await studentApi.getDashboard();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateStudentProfileThunk = createAsyncThunk(
  'student/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await studentApi.updateProfile(profileData);
      return response.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const uploadProfilePhotoThunk = createAsyncThunk(
  'student/uploadProfilePhoto',
  async (imageUri, { rejectWithValue }) => {
    try {
      const response = await studentApi.uploadProfilePhoto(imageUri);
      return response.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedStudentDemoThunk = createAsyncThunk(
  'student/seedDemo',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await studentApi.seedDemoData();
      const dashboard = await dispatch(fetchStudentDashboard()).unwrap();
      return dashboard;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  profile: null,
  room: null,
  roommates: [],
  todayMessMenu: null,
  weeklyMessMenu: [],
  notices: [],
  expenses: [],
  complaints: [],
  isLoading: false,
  isUpdating: false,
  error: null,
};

const studentSlice = createSlice({
  name: 'student',
  initialState,
  reducers: {
    clearStudentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentDashboard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload.profile;
        state.room = action.payload.room;
        state.roommates = action.payload.roommates || [];
        state.todayMessMenu = action.payload.todayMessMenu;
        state.weeklyMessMenu = action.payload.weeklyMessMenu || [];
        state.notices = action.payload.notices || [];
        state.expenses = action.payload.expenses || [];
        state.complaints = action.payload.complaints || [];
      })
      .addCase(fetchStudentDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load dashboard';
      })
      .addCase(updateStudentProfileThunk.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateStudentProfileThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.profile = action.payload;
      })
      .addCase(updateStudentProfileThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload || 'Failed to update profile';
      })
      .addCase(uploadProfilePhotoThunk.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(uploadProfilePhotoThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.profile = action.payload;
      })
      .addCase(uploadProfilePhotoThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload || 'Failed to upload profile photo';
      })
      .addCase(seedStudentDemoThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedStudentDemoThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStudentError } = studentSlice.actions;
export default studentSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { noticeApi } from '../../config/noticeApi';

export const fetchNotices = createAsyncThunk(
  'notices/fetchNotices',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await noticeApi.getNotices(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createNoticeThunk = createAsyncThunk(
  'notices/createNotice',
  async (noticeData, { dispatch, rejectWithValue }) => {
    try {
      const data = await noticeApi.createNotice(noticeData);
      await dispatch(fetchNotices());
      return data.notice;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateNoticeThunk = createAsyncThunk(
  'notices/updateNotice',
  async ({ id, noticeData }, { dispatch, rejectWithValue }) => {
    try {
      const data = await noticeApi.updateNotice(id, noticeData);
      await dispatch(fetchNotices());
      return data.notice;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteNoticeThunk = createAsyncThunk(
  'notices/deleteNotice',
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await noticeApi.deleteNotice(id);
      await dispatch(fetchNotices());
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markNoticeReadThunk = createAsyncThunk(
  'notices/markRead',
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await noticeApi.markRead(id);
      await dispatch(fetchNotices());
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markAllNoticesReadThunk = createAsyncThunk(
  'notices/markAllRead',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await noticeApi.markAllRead();
      await dispatch(fetchNotices());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  notices: [],
  unreadCount: 0,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const noticeSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {
    clearNoticeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notices = action.payload.notices || [];
        state.unreadCount = action.payload.unreadCount || 0;
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch notices';
      })
      .addCase(createNoticeThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(createNoticeThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createNoticeThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(updateNoticeThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(updateNoticeThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(updateNoticeThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(deleteNoticeThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(deleteNoticeThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(deleteNoticeThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearNoticeError } = noticeSlice.actions;
export default noticeSlice.reducer;

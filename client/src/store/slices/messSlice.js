import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { messApi } from '../../config/messApi';

export const fetchMessOverview = createAsyncThunk(
  'mess/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const response = await messApi.getOverview();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const upsertDayMenuThunk = createAsyncThunk(
  'mess/upsertMenu',
  async ({ dayOfWeek, menuData }, { dispatch, rejectWithValue }) => {
    try {
      const response = await messApi.upsertDayMenu(dayOfWeek, menuData);
      await dispatch(fetchMessOverview());
      return response.menu;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addMessExpenseThunk = createAsyncThunk(
  'mess/addExpense',
  async (expenseData, { dispatch, rejectWithValue }) => {
    try {
      const response = await messApi.addMessExpense(expenseData);
      await dispatch(fetchMessOverview());
      return response.expense;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const submitFeedbackThunk = createAsyncThunk(
  'mess/submitFeedback',
  async (feedbackData, { dispatch, rejectWithValue }) => {
    try {
      const response = await messApi.submitFeedback(feedbackData);
      await dispatch(fetchMessOverview());
      return response.feedback;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedMessDataThunk = createAsyncThunk(
  'mess/seedData',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await messApi.seedMessData();
      await dispatch(fetchMessOverview());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  todayMenu: null,
  weeklyMenu: [],
  messExpenses: [],
  feedbacks: [],
  averageRating: 0,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const messSlice = createSlice({
  name: 'mess',
  initialState,
  reducers: {
    clearMessError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessOverview.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMessOverview.fulfilled, (state, action) => {
        state.isLoading = false;
        state.todayMenu = action.payload.todayMenu;
        state.weeklyMenu = action.payload.weeklyMenu || [];
        state.messExpenses = action.payload.messExpenses || [];
        state.feedbacks = action.payload.feedbacks || [];
        state.averageRating = action.payload.averageRating || 0;
      })
      .addCase(fetchMessOverview.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load mess data';
      })
      .addCase(upsertDayMenuThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(upsertDayMenuThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(upsertDayMenuThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(addMessExpenseThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(addMessExpenseThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(addMessExpenseThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(submitFeedbackThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(submitFeedbackThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(submitFeedbackThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(seedMessDataThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedMessDataThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessError } = messSlice.actions;
export default messSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { expenseApi } from '../../config/expenseApi';

export const fetchExpenses = createAsyncThunk(
  'expenses/fetchExpenses',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await expenseApi.getExpenses(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createExpenseThunk = createAsyncThunk(
  'expenses/createExpense',
  async (expenseData, { dispatch, rejectWithValue }) => {
    try {
      const data = await expenseApi.createExpense(expenseData);
      await dispatch(fetchExpenses());
      return data.expense;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateExpenseStatusThunk = createAsyncThunk(
  'expenses/updateStatus',
  async ({ id, status, paymentMethod }, { dispatch, rejectWithValue }) => {
    try {
      const data = await expenseApi.updateExpenseStatus(id, {
        status,
        paymentMethod,
      });
      await dispatch(fetchExpenses());
      return data.expense;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedExpensesThunk = createAsyncThunk(
  'expenses/seedExpenses',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await expenseApi.seedExpenses();
      await dispatch(fetchExpenses());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  expenses: [],
  summary: {
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    hostelFeeTotal: 0,
    messChargeTotal: 0,
    electricityTotal: 0,
    maintenanceTotal: 0,
  },
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    clearExpenseError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.expenses = action.payload.expenses || [];
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load expenses';
      })
      .addCase(createExpenseThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(createExpenseThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createExpenseThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(updateExpenseStatusThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(updateExpenseStatusThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(updateExpenseStatusThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(seedExpensesThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedExpensesThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearExpenseError } = expenseSlice.actions;
export default expenseSlice.reducer;

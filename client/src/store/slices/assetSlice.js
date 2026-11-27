import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { assetApi } from '../../config/assetApi';

export const fetchAssets = createAsyncThunk(
  'assets/fetchAssets',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await assetApi.getAssets(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createAssetThunk = createAsyncThunk(
  'assets/createAsset',
  async (assetData, { dispatch, rejectWithValue }) => {
    try {
      const data = await assetApi.createAsset(assetData);
      await dispatch(fetchAssets());
      return data.asset;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addRepairRecordThunk = createAsyncThunk(
  'assets/addRepair',
  async ({ id, repairData }, { dispatch, rejectWithValue }) => {
    try {
      const data = await assetApi.addRepairRecord(id, repairData);
      await dispatch(fetchAssets());
      return data.asset;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const registerReplacementThunk = createAsyncThunk(
  'assets/registerReplacement',
  async ({ id, replacementData }, { dispatch, rejectWithValue }) => {
    try {
      const data = await assetApi.registerReplacement(id, replacementData);
      await dispatch(fetchAssets());
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedAssetsThunk = createAsyncThunk(
  'assets/seedAssets',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await assetApi.seedAssets();
      await dispatch(fetchAssets());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  assets: [],
  summary: {
    totalAssets: 0,
    workingAssets: 0,
    damagedAssets: 0,
    replacedAssets: 0,
  },
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const assetSlice = createSlice({
  name: 'assets',
  initialState,
  reducers: {
    clearAssetError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAssets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assets = action.payload.assets || [];
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchAssets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to load assets';
      })
      .addCase(createAssetThunk.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createAssetThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createAssetThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(addRepairRecordThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(addRepairRecordThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(addRepairRecordThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(registerReplacementThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(registerReplacementThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(registerReplacementThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(seedAssetsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedAssetsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAssetError } = assetSlice.actions;
export default assetSlice.reducer;

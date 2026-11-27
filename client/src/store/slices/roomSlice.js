import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { roomApi } from '../../config/roomApi';

export const fetchRooms = createAsyncThunk(
  'rooms/fetchRooms',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await roomApi.getRooms(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchStudentsForAllocation = createAsyncThunk(
  'rooms/fetchStudents',
  async (_, { rejectWithValue }) => {
    try {
      const data = await roomApi.getStudentsForAllocation();
      return data.students;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createRoomThunk = createAsyncThunk(
  'rooms/createRoom',
  async (roomData, { dispatch, rejectWithValue }) => {
    try {
      const data = await roomApi.createRoom(roomData);
      await dispatch(fetchRooms());
      return data.room;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const allocateRoomThunk = createAsyncThunk(
  'rooms/allocateRoom',
  async ({ roomId, studentId }, { dispatch, rejectWithValue }) => {
    try {
      const data = await roomApi.allocateRoom(roomId, studentId);
      await dispatch(fetchRooms());
      await dispatch(fetchStudentsForAllocation());
      return data.room;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deallocateRoomThunk = createAsyncThunk(
  'rooms/deallocateRoom',
  async ({ roomId, studentId }, { dispatch, rejectWithValue }) => {
    try {
      const data = await roomApi.deallocateRoom(roomId, studentId);
      await dispatch(fetchRooms());
      await dispatch(fetchStudentsForAllocation());
      return data.room;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const seedRoomsThunk = createAsyncThunk(
  'rooms/seedRooms',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await roomApi.seedRooms();
      await dispatch(fetchRooms());
      await dispatch(fetchStudentsForAllocation());
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSwapRequests = createAsyncThunk(
  'rooms/fetchSwapRequests',
  async (_, { rejectWithValue }) => {
    try {
      const data = await roomApi.getSwapRequests();
      return data.requests || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createSwapRequestThunk = createAsyncThunk(
  'rooms/createSwapRequest',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const data = await roomApi.createSwapRequest(payload);
      await dispatch(fetchSwapRequests());
      return data.request;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const reviewSwapRequestThunk = createAsyncThunk(
  'rooms/reviewSwapRequest',
  async ({ id, status, targetRoomId, adminRemarks }, { dispatch, rejectWithValue }) => {
    try {
      const data = await roomApi.reviewSwapRequest(id, {
        status,
        targetRoomId,
        adminRemarks,
      });
      await dispatch(fetchSwapRequests());
      await dispatch(fetchRooms());
      return data.request;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  rooms: [],
  swapRequests: [],
  summary: {
    totalRooms: 0,
    availableRooms: 0,
    fullRooms: 0,
    totalCapacity: 0,
    totalOccupied: 0,
  },
  students: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
};

const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    clearRoomError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rooms = action.payload.rooms || [];
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch rooms';
      })
      .addCase(fetchStudentsForAllocation.fulfilled, (state, action) => {
        state.students = action.payload || [];
      })
      .addCase(createRoomThunk.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createRoomThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createRoomThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(allocateRoomThunk.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(allocateRoomThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(allocateRoomThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(deallocateRoomThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(deallocateRoomThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(deallocateRoomThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(seedRoomsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(seedRoomsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchSwapRequests.fulfilled, (state, action) => {
        state.swapRequests = action.payload;
      })
      .addCase(createSwapRequestThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(createSwapRequestThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createSwapRequestThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })
      .addCase(reviewSwapRequestThunk.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(reviewSwapRequestThunk.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(reviewSwapRequestThunk.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearRoomError } = roomSlice.actions;
export default roomSlice.reducer;

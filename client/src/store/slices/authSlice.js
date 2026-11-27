import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../../config/authApi';

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@auth_user';

// Async Thunk: Check existing auth session on app start
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      const userJson = await AsyncStorage.getItem(USER_KEY);

      if (!token || !userJson) {
        return { token: null, user: null };
      }

      const user = JSON.parse(userJson);
      // Optionally verify with server
      try {
        const verified = await authApi.getMe();
        return { token, user: verified.user || user };
      } catch (err) {
        // If server token is invalid/expired, clear storage
        await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
        return rejectWithValue('Session expired. Please log in again.');
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async Thunk: Login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, role }, { rejectWithValue }) => {
    try {
      const data = await authApi.login({ email, password, role });
      if (data.token && data.user) {
        await AsyncStorage.setItem(TOKEN_KEY, data.token);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async Thunk: Register
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const data = await authApi.register(userData);
      if (data.token && data.user) {
        await AsyncStorage.setItem(TOKEN_KEY, data.token);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async Thunk: Logout
export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  return null;
});

const initialState = {
  user: null,
  token: null,
  role: null, // 'student' | 'admin' | 'maintenance'
  isAuthenticated: false,
  isLoading: false,
  isCheckingAuth: true,
  error: null,
  selectedRoleTab: 'student', // UI state for login/register screen tabs
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    setSelectedRoleTab: (state, action) => {
      state.selectedRoleTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Check Auth
    builder
      .addCase(checkAuth.pending, (state) => {
        state.isCheckingAuth = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        if (action.payload.token && action.payload.user) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.role = action.payload.user.role;
          state.isAuthenticated = true;
        } else {
          state.token = null;
          state.user = null;
          state.role = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isCheckingAuth = false;
        state.token = null;
        state.user = null;
        state.role = null;
        state.isAuthenticated = false;
      });

    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.role = action.payload.user.role;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to login';
      });

    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.role = action.payload.user.role;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to register';
      });

    // Logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    });
  },
});

export const { clearAuthError, setSelectedRoleTab } = authSlice.actions;
export default authSlice.reducer;

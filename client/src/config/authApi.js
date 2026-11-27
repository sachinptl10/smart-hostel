import axiosInstance from './axiosInstance';

export const authApi = {
  /**
   * Login with email and password (with optional role check)
   */
  login: async ({ email, password, role }) => {
    const response = await axiosInstance.post('/auth/login', {
      email,
      password,
      role,
    });
    return response.data;
  },

  /**
   * Register a new user
   */
  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Fetch current authenticated user's profile
   */
  getMe: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  /**
   * Seed demo accounts for quick testing
   */
  seedDemoAccounts: async () => {
    const response = await axiosInstance.post('/auth/seed');
    return response.data;
  },
};

import axiosInstance from './axiosInstance';

export const studentApi = {
  getDashboard: async () => {
    const response = await axiosInstance.get('/student/dashboard');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosInstance.put('/student/profile', profileData);
    return response.data;
  },

  seedDemoData: async () => {
    const response = await axiosInstance.post('/student/seed-demo');
    return response.data;
  },
};

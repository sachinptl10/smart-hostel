import axiosInstance from './axiosInstance';

export const adminApi = {
  getDashboard: async () => {
    const response = await axiosInstance.get('/admin/dashboard');
    return response.data;
  },
  getMonthlyReport: async (type, month) => {
    const response = await axiosInstance.get('/admin/reports', {
      params: { type, month },
    });
    return response.data;
  },
};

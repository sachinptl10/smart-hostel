import axiosInstance from './axiosInstance';

export const messApi = {
  getOverview: async () => {
    const response = await axiosInstance.get('/mess');
    return response.data;
  },

  upsertDayMenu: async (dayOfWeek, menuData) => {
    const response = await axiosInstance.put(`/mess/menu/${dayOfWeek}`, menuData);
    return response.data;
  },

  addMessExpense: async (expenseData) => {
    const response = await axiosInstance.post('/mess/expenses', expenseData);
    return response.data;
  },

  submitFeedback: async (feedbackData) => {
    const response = await axiosInstance.post('/mess/feedback', feedbackData);
    return response.data;
  },

  seedMessData: async () => {
    const response = await axiosInstance.post('/mess/seed');
    return response.data;
  },

  getMealPreferences: async (date) => {
    const response = await axiosInstance.get('/mess/preferences', {
      params: date ? { date } : {},
    });
    return response.data;
  },

  updateMealPreference: async (data) => {
    const response = await axiosInstance.put('/mess/preferences', data);
    return response.data;
  },
};

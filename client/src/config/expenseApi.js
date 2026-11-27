import axiosInstance from './axiosInstance';

export const expenseApi = {
  getExpenses: async (params = {}) => {
    const response = await axiosInstance.get('/expenses', { params });
    return response.data;
  },

  createExpense: async (expenseData) => {
    const response = await axiosInstance.post('/expenses', expenseData);
    return response.data;
  },

  updateExpenseStatus: async (id, { status, paymentMethod }) => {
    const response = await axiosInstance.put(`/expenses/${id}/status`, {
      status,
      paymentMethod,
    });
    return response.data;
  },

  seedExpenses: async () => {
    const response = await axiosInstance.post('/expenses/seed');
    return response.data;
  },
};

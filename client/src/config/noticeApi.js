import axiosInstance from './axiosInstance';

export const noticeApi = {
  getNotices: async (params = {}) => {
    const response = await axiosInstance.get('/notices', { params });
    return response.data;
  },

  createNotice: async (noticeData) => {
    const response = await axiosInstance.post('/notices', noticeData);
    return response.data;
  },

  updateNotice: async (id, noticeData) => {
    const response = await axiosInstance.put(`/notices/${id}`, noticeData);
    return response.data;
  },

  deleteNotice: async (id) => {
    const response = await axiosInstance.delete(`/notices/${id}`);
    return response.data;
  },

  markRead: async (id) => {
    const response = await axiosInstance.put(`/notices/${id}/read`);
    return response.data;
  },

  markAllRead: async () => {
    const response = await axiosInstance.put('/notices/read-all');
    return response.data;
  },
};

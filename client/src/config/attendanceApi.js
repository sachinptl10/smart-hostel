import axiosInstance from './axiosInstance';

export const attendanceApi = {
  getOverview: async (date) => {
    const response = await axiosInstance.get('/attendance', {
      params: date ? { date } : {},
    });
    return response.data;
  },

  markAttendance: async (data) => {
    const response = await axiosInstance.post('/attendance/mark', data);
    return response.data;
  },

  createLeaveRequest: async (leaveData) => {
    const response = await axiosInstance.post('/attendance/leave', leaveData);
    return response.data;
  },

  updateLeaveStatus: async (id, { status, adminRemarks }) => {
    const response = await axiosInstance.put(`/attendance/leave/${id}`, {
      status,
      adminRemarks,
    });
    return response.data;
  },

  seedAttendance: async () => {
    const response = await axiosInstance.post('/attendance/seed');
    return response.data;
  },
};

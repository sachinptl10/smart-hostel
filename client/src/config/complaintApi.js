import axiosInstance from './axiosInstance';

export const complaintApi = {
  getComplaints: async (params = {}) => {
    const response = await axiosInstance.get('/complaints', { params });
    return response.data;
  },

  getMaintenanceStaff: async () => {
    const response = await axiosInstance.get('/complaints/staff');
    return response.data;
  },

  createComplaint: async (complaintData) => {
    const response = await axiosInstance.post('/complaints', complaintData);
    return response.data;
  },

  assignStaff: async (id, staffId) => {
    const response = await axiosInstance.put(`/complaints/${id}/assign`, {
      staffId,
    });
    return response.data;
  },

  updateStatus: async (id, { status, resolutionNotes }) => {
    const response = await axiosInstance.put(`/complaints/${id}/status`, {
      status,
      resolutionNotes,
    });
    return response.data;
  },
};

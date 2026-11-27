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

  uploadPhoto: async (imageUri) => {
    const filename = imageUri.split('/').pop() || `photo-${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    const formData = new FormData();
    formData.append('photo', {
      uri: imageUri,
      name: filename,
      type,
    });

    const response = await axiosInstance.post('/complaints/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data; // { success: true, url: '/uploads/complaints/...' }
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

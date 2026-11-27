import axiosInstance from './axiosInstance';

export const roomApi = {
  getRooms: async (params = {}) => {
    const response = await axiosInstance.get('/rooms', { params });
    return response.data;
  },

  getStudentsForAllocation: async () => {
    const response = await axiosInstance.get('/rooms/students');
    return response.data;
  },

  createRoom: async (roomData) => {
    const response = await axiosInstance.post('/rooms', roomData);
    return response.data;
  },

  updateRoom: async (id, roomData) => {
    const response = await axiosInstance.put(`/rooms/${id}`, roomData);
    return response.data;
  },

  allocateRoom: async (roomId, studentId) => {
    const response = await axiosInstance.post(`/rooms/${roomId}/allocate`, {
      studentId,
    });
    return response.data;
  },

  deallocateRoom: async (roomId, studentId) => {
    const response = await axiosInstance.post(`/rooms/${roomId}/deallocate`, {
      studentId,
    });
    return response.data;
  },

  seedRooms: async () => {
    const response = await axiosInstance.post('/rooms/seed');
    return response.data;
  },

  getSwapRequests: async () => {
    const response = await axiosInstance.get('/rooms/swap-requests');
    return response.data;
  },

  createSwapRequest: async (data) => {
    const response = await axiosInstance.post('/rooms/swap-requests', data);
    return response.data;
  },

  reviewSwapRequest: async (id, data) => {
    const response = await axiosInstance.put(`/rooms/swap-requests/${id}`, data);
    return response.data;
  },
};

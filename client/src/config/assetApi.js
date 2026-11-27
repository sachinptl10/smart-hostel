import axiosInstance from './axiosInstance';

export const assetApi = {
  getAssets: async (params = {}) => {
    const response = await axiosInstance.get('/assets', { params });
    return response.data;
  },

  getAssetById: async (id) => {
    const response = await axiosInstance.get(`/assets/${id}`);
    return response.data;
  },

  createAsset: async (assetData) => {
    const response = await axiosInstance.post('/assets', assetData);
    return response.data;
  },

  updateAsset: async (id, assetData) => {
    const response = await axiosInstance.put(`/assets/${id}`, assetData);
    return response.data;
  },

  addRepairRecord: async (id, repairData) => {
    const response = await axiosInstance.post(`/assets/${id}/repair`, repairData);
    return response.data;
  },

  registerReplacement: async (id, replacementData) => {
    const response = await axiosInstance.post(
      `/assets/${id}/replace`,
      replacementData
    );
    return response.data;
  },

  seedAssets: async () => {
    const response = await axiosInstance.post('/assets/seed');
    return response.data;
  },
};

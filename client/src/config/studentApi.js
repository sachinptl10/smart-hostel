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

  uploadProfilePhoto: async (imageUri) => {
    const filename = imageUri.split('/').pop() || `profile-${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    const formData = new FormData();
    formData.append('photo', {
      uri: imageUri,
      name: filename,
      type,
    });

    const response = await axiosInstance.post('/student/profile/photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  seedDemoData: async () => {
    const response = await axiosInstance.post('/student/seed-demo');
    return response.data;
  },
};

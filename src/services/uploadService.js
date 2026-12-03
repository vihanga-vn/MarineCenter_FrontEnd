import api from './api';

export const uploadService = {
  /**
   * Upload an image file to Cloudinary via the backend upload endpoint.
   * @param {File} file
   * @param {'categories'|'products'} folderType
   */
  async uploadImage(file, folderType) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folderType', folderType);

    const response = await api.post('/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default uploadService;

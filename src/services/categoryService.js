import api from './api';

export const categoryService = {
  /**
   * Fetch all categories
   * @param {Object} [params] - Optional query parameters (e.g. { isActive: true })
   */
  async getAll(params = {}) {
    const response = await api.get('/categories', { params });
    return response.data;
  },

  /**
   * Fetch a single category by ID
   * @param {string} id
   */
  async getById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  /**
   * Create a new category
   * @param {Object} categoryData
   */
  async create(categoryData) {
    const response = await api.post('/categories', categoryData);
    return response.data;
  },

  /**
   * Update an existing category
   * @param {string} id
   * @param {Object} categoryData
   */
  async update(id, categoryData) {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  },

  /**
   * Delete a category
   * @param {string} id
   */
  async delete(id) {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};

export default categoryService;

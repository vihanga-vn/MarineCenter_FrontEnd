import api from './api';

export const productService = {
  /**
   * Fetch all products with optional filters
   * @param {Object} [params] - Optional query parameters (e.g. { category, brand, isActive, search })
   */
  async getAll(params = {}) {
    const response = await api.get('/products', { params });
    return response.data;
  },

  /**
   * Fetch a single product by ID
   * @param {string} id
   */
  async getById(id) {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  /**
   * Create a new product
   * @param {Object} productData
   */
  async create(productData) {
    const response = await api.post('/products', productData);
    return response.data;
  },

  /**
   * Update an existing product
   * @param {string} id
   * @param {Object} productData
   */
  async update(id, productData) {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  /**
   * Delete a product
   * @param {string} id
   */
  async delete(id) {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export default productService;

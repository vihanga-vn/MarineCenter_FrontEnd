import { useState, useEffect, useCallback } from 'react';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import ImageUploadField from '../../components/admin/ImageUploadField';

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    partNumber: '',
    brand: '',
    category: '',
    description: '',
    image: { url: null, publicId: null },
    price: '',
    stockQuantity: 0,
    lowStockThreshold: 5,
    isActive: true,
  });
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Deletion confirm modal
  const [productToDelete, setProductToDelete] = useState(null);

  const loadCategories = async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch {
      // non-blocking
    }
  };

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (statusFilter !== '') params.isActive = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await productService.getAll(params);
      setProducts(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, statusFilter, searchQuery]);

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, [loadProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadProducts();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setStatusFilter('');
    setTimeout(loadProducts, 0);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      partNumber: '',
      brand: '',
      category: categories[0]?._id || '',
      description: '',
      image: { url: null, publicId: null },
      price: '',
      stockQuantity: 0,
      lowStockThreshold: 5,
      isActive: true,
    });
    setImageUploading(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      partNumber: prod.partNumber,
      brand: prod.brand,
      category: prod.category?._id || prod.category || '',
      description: prod.description || '',
      image: prod.image || { url: null, publicId: null },
      price: prod.price,
      stockQuantity: prod.stockQuantity,
      lowStockThreshold: prod.lowStockThreshold || 5,
      isActive: prod.isActive,
    });
    setImageUploading(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormError(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    // Front-end validations
    if (!formData.name.trim()) return setFormError('Product name is required.');
    if (!formData.partNumber.trim()) return setFormError('Part number is required.');
    if (!formData.brand.trim()) return setFormError('Brand is required.');
    if (!formData.category) return setFormError('Please select a category.');

    const numPrice = Number(formData.price);
    if (isNaN(numPrice) || !Number.isInteger(numPrice) || numPrice < 0) {
      return setFormError('Price must be a non-negative whole integer in LKR (no decimals).');
    }

    const numStock = Number(formData.stockQuantity);
    if (isNaN(numStock) || !Number.isInteger(numStock) || numStock < 0) {
      return setFormError('Stock quantity must be a non-negative whole integer.');
    }

    const numThreshold = Number(formData.lowStockThreshold);
    if (isNaN(numThreshold) || !Number.isInteger(numThreshold) || numThreshold < 0) {
      return setFormError('Low-stock threshold must be a non-negative whole integer.');
    }

    const payload = {
      ...formData,
      price: numPrice,
      stockQuantity: numStock,
      lowStockThreshold: numThreshold,
    };

    try {
      setSubmitting(true);
      if (editingProduct) {
        await productService.update(editingProduct._id, payload);
        showSuccess('Product updated successfully.');
      } else {
        await productService.create(payload);
        showSuccess('Product created successfully.');
      }
      closeModal();
      loadProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await productService.delete(productToDelete._id);
      showSuccess(`Product "${productToDelete.partNumber}" deleted.`);
      setProductToDelete(null);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
      setProductToDelete(null);
    }
  };

  const toggleProductStatus = async (prod) => {
    try {
      await productService.update(prod._id, { isActive: !prod.isActive });
      showSuccess(
        `Product "${prod.partNumber}" status changed to ${!prod.isActive ? 'Active' : 'Inactive'}.`
      );
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const formatLKR = (amount) => {
    return `Rs. ${Number(amount || 0).toLocaleString('en-LK')}`;
  };

  const renderStockBadge = (prod) => {
    const qty = prod.stockQuantity || 0;
    const threshold = prod.lowStockThreshold || 5;

    if (qty === 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          Out of Stock (0)
        </span>
      );
    }
    if (qty <= threshold) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          Low Stock ({qty})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
        In Stock ({qty})
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Product Management</h1>
          <p className="text-sm text-gray-400 mt-1">
            Maintain spare parts catalog, LKR pricing, and physical stock counts.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-marine-teal hover:bg-marine-teal-light text-white text-sm font-semibold rounded-lg shadow-md shadow-marine-teal/20 transition"
        >
          <span>+</span>
          <span>Add Product</span>
        </button>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="bg-emerald-900/30 border border-emerald-500/50 p-4 rounded-lg text-emerald-200 text-sm flex items-center justify-between">
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div className="bg-rose-900/30 border border-rose-500/50 p-4 rounded-lg text-rose-200 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-marine-navy-light/40 border border-marine-teal/20 p-4 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search part #, name, or brand..."
            className="w-full bg-marine-navy-dark border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-marine-navy-light hover:bg-marine-navy border border-marine-teal/30 text-xs font-semibold text-white rounded-lg transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setTimeout(loadProducts, 0);
            }}
            className="bg-marine-navy-dark border border-marine-teal/30 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-marine-teal"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setTimeout(loadProducts, 0);
            }}
            className="bg-marine-navy-dark border border-marine-teal/30 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-marine-teal"
          >
            <option value="">All Statuses</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>

          {(searchQuery || selectedCategory || statusFilter) && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 text-xs text-gray-400 hover:text-white transition"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-marine-navy-light/40 border border-marine-teal/20 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            <div className="w-8 h-8 border-4 border-marine-teal border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm space-y-2">
            <span className="text-3xl block">⚙️</span>
            <p className="font-medium text-gray-300">No products found</p>
            <p className="text-xs text-gray-500">
              {searchQuery || selectedCategory || statusFilter
                ? 'Try adjusting your filters.'
                : 'Click &quot;Add Product&quot; above to create your first inventory item.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-marine-navy-dark text-xs uppercase text-gray-400 tracking-wider border-b border-marine-teal/20">
                <tr>
                  <th className="py-3.5 px-4">Part #</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Price (LKR)</th>
                  <th className="py-3.5 px-4 text-center">Stock</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-marine-teal/10">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-marine-navy-light/60 transition">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-white">
                      {prod.partNumber}
                    </td>
                    <td className="py-3.5 px-4 text-gray-200 max-w-xs truncate font-medium">
                      <div className="flex items-center gap-2.5">
                        {prod.image?.url && (
                          <img
                            src={prod.image.url}
                            alt={prod.name}
                            className="w-8 h-8 rounded object-cover border border-marine-teal/40 shrink-0"
                          />
                        )}
                        <span className="truncate">{prod.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 text-xs">{prod.brand}</td>
                    <td className="py-3.5 px-4 text-gray-300 text-xs">
                      {prod.category?.name || (
                        <span className="text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-white">
                      {formatLKR(prod.price)}
                    </td>
                    <td className="py-3.5 px-4 text-center">{renderStockBadge(prod)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => toggleProductStatus(prod)}
                        className={`inline-block px-2.5 py-1 text-[11px] font-semibold rounded-full border transition ${
                          prod.isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-gray-700/50 text-gray-400 border-gray-600 hover:bg-gray-700'
                        }`}
                        title="Click to toggle active status"
                      >
                        {prod.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="px-2.5 py-1 bg-marine-teal/20 hover:bg-marine-teal/30 text-marine-teal-light border border-marine-teal/40 rounded text-xs transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setProductToDelete(prod)}
                        className="px-2.5 py-1 bg-rose-900/30 hover:bg-rose-900/50 text-rose-300 border border-rose-700/40 rounded text-xs transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-marine-navy-dark border border-marine-teal/30 rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-marine-teal/20">
              <h2 className="text-lg font-bold text-white">
                {editingProduct ? 'Edit Product' : 'Add New Spare Part'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-900/40 border border-rose-500/50 rounded text-rose-200 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Product Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Water Pump Impeller Repair Kit"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Part Number (OEM / SKU) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="partNumber"
                    value={formData.partNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. 6E5-W0078-01-00"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Brand <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    placeholder="e.g. Yamaha, Mercury, Suzuki"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                    required
                  />
                  <span className="text-[11px] text-gray-400 mt-0.5 block">
                    Automatically normalized to standard Title Case.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Category <span className="text-rose-400">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-marine-teal"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Price (LKR) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    placeholder="e.g. 28500"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal font-mono"
                    required
                  />
                  <span className="text-[11px] text-gray-400 mt-0.5 block">
                    Whole LKR amount (no cents).
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Stock Quantity <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    name="stockQuantity"
                    value={formData.stockQuantity}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-marine-teal"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Low Stock Alert Threshold
                  </label>
                  <input
                    type="number"
                    name="lowStockThreshold"
                    value={formData.lowStockThreshold}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-marine-teal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Technical Specifications / Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Engine compatibility, fitment notes, and specs..."
                  className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                />
              </div>

              <ImageUploadField
                value={formData.image}
                onChange={(nextImage) => setFormData((prev) => ({ ...prev, image: nextImage }))}
                folderType="products"
                onUploadingChange={setImageUploading}
              />

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="prodIsActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded text-marine-teal focus:ring-marine-teal bg-marine-navy-light border-gray-600"
                />
                <label htmlFor="prodIsActive" className="text-sm text-gray-200">
                  Active (Visible in customer catalogue)
                </label>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-marine-teal/20">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-marine-navy-light hover:bg-marine-navy text-gray-300 text-sm rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || imageUploading}
                  className="px-5 py-2 bg-marine-teal hover:bg-marine-teal-light text-white text-sm font-semibold rounded-lg shadow-md transition disabled:opacity-50"
                >
                  {submitting
                    ? 'Saving...'
                    : imageUploading
                      ? 'Uploading Image...'
                      : editingProduct
                        ? 'Save Changes'
                        : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-marine-navy-dark border border-rose-500/40 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">Confirm Product Deletion</h2>
            <p className="text-sm text-gray-300">
              Are you sure you want to delete spare part{' '}
              <span className="font-mono font-bold text-white">{productToDelete.partNumber}</span> (
              {productToDelete.name})?
            </p>
            <p className="text-xs text-rose-300/90 bg-rose-950/40 p-3 rounded border border-rose-800/40">
              This will remove the product permanently from the database.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 bg-marine-navy-light hover:bg-marine-navy text-gray-300 text-sm rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg shadow transition"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

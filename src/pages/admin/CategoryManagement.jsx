import { useState, useEffect } from 'react';
import categoryService from '../../services/categoryService';
import ImageUploadField from '../../components/admin/ImageUploadField';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: { url: null, publicId: null },
    isActive: true,
  });
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Deletion conflict state (when products reference it)
  const [deleteConflict, setDeleteConflict] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image: { url: null, publicId: null },
      isActive: true,
    });
    setImageUploading(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image: cat.image || { url: null, publicId: null },
      isActive: cat.isActive,
    });
    setImageUploading(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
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

    if (!formData.name.trim()) {
      setFormError('Category name is required.');
      return;
    }

    try {
      setSubmitting(true);
      if (editingCategory) {
        await categoryService.update(editingCategory._id, formData);
        showSuccess('Category updated successfully.');
      } else {
        await categoryService.create(formData);
        showSuccess('Category created successfully.');
      }
      closeModal();
      loadCategories();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Are you sure you want to delete category "${category.name}"?`)) {
      return;
    }

    setDeleteConflict(null);
    try {
      await categoryService.delete(category._id);
      showSuccess(`Category "${category.name}" deleted successfully.`);
      loadCategories();
    } catch (err) {
      if (err.response?.status === 409) {
        setDeleteConflict({
          category,
          message: err.response.data.message,
        });
      } else {
        setError(err.response?.data?.message || 'Failed to delete category.');
      }
    }
  };

  const handleDeactivateInstead = async (cat) => {
    try {
      await categoryService.update(cat._id, { isActive: false });
      setDeleteConflict(null);
      showSuccess(`Category "${cat.name}" has been deactivated.`);
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate category.');
    }
  };

  const toggleStatus = async (cat) => {
    try {
      await categoryService.update(cat._id, { isActive: !cat.isActive });
      showSuccess(
        `Category "${cat.name}" status changed to ${!cat.isActive ? 'Active' : 'Inactive'}.`
      );
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update category status.');
    }
  };

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Category Management</h1>
          <p className="text-sm text-gray-400 mt-1">
            Organize marine spare parts into customer-facing catalog groups.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-marine-teal hover:bg-marine-teal-light text-white text-sm font-semibold rounded-lg shadow-md shadow-marine-teal/20 transition"
        >
          <span>+</span>
          <span>Add Category</span>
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

      {/* Deletion Conflict Notice */}
      {deleteConflict && (
        <div className="bg-amber-900/40 border border-amber-500/60 p-5 rounded-lg text-amber-200 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-amber-300 text-sm">Deletion Restricted by Policy</h3>
              <p className="text-xs text-amber-200 mt-1">{deleteConflict.message}</p>
            </div>
            <button
              onClick={() => setDeleteConflict(null)}
              className="text-amber-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center space-x-3 pt-2">
            <button
              onClick={() => handleDeactivateInstead(deleteConflict.category)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded shadow transition"
            >
              Deactivate &quot;{deleteConflict.category.name}&quot; Instead
            </button>
            <button
              onClick={() => setDeleteConflict(null)}
              className="px-3 py-1.5 bg-marine-navy-light text-gray-300 hover:text-white text-xs rounded transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-marine-navy-light/40 border border-marine-teal/20 rounded-xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            <div className="w-8 h-8 border-4 border-marine-teal border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            <span className="text-3xl block mb-2">📁</span>
            No categories registered yet. Click &quot;Add Category&quot; above to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-marine-navy-dark text-xs uppercase text-gray-400 tracking-wider border-b border-marine-teal/20">
                <tr>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">URL Slug</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-marine-teal/10">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-marine-navy-light/60 transition">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-3">
                        {cat.image?.url && (
                          <img
                            src={cat.image.url}
                            alt={cat.name}
                            className="w-8 h-8 rounded-full object-cover border border-marine-teal/40 shrink-0"
                          />
                        )}
                        <span>{cat.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-marine-teal-light">
                      {cat.slug}
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 max-w-xs truncate text-xs">
                      {cat.description || (
                        <span className="text-gray-500 italic">No description</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => toggleStatus(cat)}
                        className={`inline-block px-2.5 py-1 text-[11px] font-semibold rounded-full border transition ${
                          cat.isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-gray-700/50 text-gray-400 border-gray-600 hover:bg-gray-700'
                        }`}
                        title="Click to toggle status"
                      >
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="px-2.5 py-1 bg-marine-teal/20 hover:bg-marine-teal/30 text-marine-teal-light border border-marine-teal/40 rounded text-xs transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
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

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-marine-navy-dark border border-marine-teal/30 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-marine-teal/20">
              <h2 className="text-lg font-bold text-white">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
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
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Category Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Outboard Engine Parts"
                  className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  URL Slug (Optional)
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="Auto-generated if left blank"
                  className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                />
                <span className="text-[11px] text-gray-400 mt-0.5 block">
                  Leave empty to automatically generate from name (e.g. outboard-engine-parts).
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Brief summary of parts in this category..."
                  className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
                />
              </div>

              <ImageUploadField
                value={formData.image}
                onChange={(nextImage) => setFormData((prev) => ({ ...prev, image: nextImage }))}
                folderType="categories"
                onUploadingChange={setImageUploading}
              />

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded text-marine-teal focus:ring-marine-teal bg-marine-navy-light border-gray-600"
                />
                <label htmlFor="isActive" className="text-sm text-gray-200">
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
                      : editingCategory
                        ? 'Save Changes'
                        : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

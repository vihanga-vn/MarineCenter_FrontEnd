import { useState, useRef, useEffect } from 'react';
import uploadService from '../../services/uploadService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const isValidHttpUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function ImageUploadField({
  value = { url: null, publicId: null },
  onChange,
  folderType,
  onUploadingChange,
}) {
  const initialMode = value?.url && !value?.publicId ? 'url' : 'upload';
  const [mode, setMode] = useState(initialMode);
  const [urlInput, setUrlInput] = useState(value?.url && !value?.publicId ? value.url : '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [previewError, setPreviewError] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (value?.url && !value?.publicId) {
      setUrlInput(value.url);
    } else if (!value?.url) {
      setUrlInput('');
    }
    setPreviewError(false);
  }, [value?.url, value?.publicId]);

  const setUploadingState = (next) => {
    setUploading(next);
    if (onUploadingChange) onUploadingChange(next);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setPreviewError(false);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please select a JPEG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File size exceeds the 5MB limit.');
      e.target.value = '';
      return;
    }

    try {
      setUploadingState(true);
      const res = await uploadService.uploadImage(file, folderType);
      onChange({
        url: res.data?.url || null,
        publicId: res.data?.publicId || null,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image. Please try again.');
    } finally {
      setUploadingState(false);
      e.target.value = '';
    }
  };

  const handleUrlChange = (e) => {
    const nextUrl = e.target.value;
    setUrlInput(nextUrl);
    setError(null);
    setPreviewError(false);

    const trimmed = nextUrl.trim();
    if (!trimmed) {
      onChange({ url: null, publicId: null });
      return;
    }

    if (!isValidHttpUrl(trimmed)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }

    onChange({
      url: trimmed,
      publicId: null,
    });
  };

  const handleRemove = () => {
    setError(null);
    setPreviewError(false);
    setUrlInput('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange({ url: null, publicId: null });
  };

  const triggerFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const currentUrl = value?.url || null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
          Image (Optional)
        </label>
        <div className="inline-flex rounded-lg bg-marine-navy-light p-0.5 border border-marine-teal/30 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setError(null);
            }}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              mode === 'upload' ? 'bg-marine-teal text-white' : 'text-gray-300 hover:text-white'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('url');
              setError(null);
            }}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              mode === 'url' ? 'bg-marine-teal text-white' : 'text-gray-300 hover:text-white'
            }`}
          >
            Image URL
          </button>
        </div>
      </div>

      {/* Option A: Upload from computer */}
      {mode === 'upload' ? (
        <div className="space-y-2">
          <input
            key="file-input"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            aria-label="Upload image file"
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={uploading}
              className="px-3.5 py-2 bg-marine-navy-light hover:bg-marine-navy border border-marine-teal/40 rounded-lg text-xs font-semibold text-marine-teal-light transition disabled:opacity-50"
            >
              {uploading
                ? 'Uploading to Cloudinary...'
                : currentUrl
                  ? 'Replace Image'
                  : 'Choose Image File'}
            </button>
            <span className="text-[11px] text-gray-400">JPEG, PNG, WebP up to 5MB</span>
          </div>
        </div>
      ) : (
        /* Option B: Direct Image URL */
        <div>
          <input
            key="url-input"
            type="url"
            value={urlInput}
            onChange={handleUrlChange}
            placeholder="https://example.com/marine-part.jpg"
            aria-label="Image URL"
            className="w-full bg-marine-navy-light border border-marine-teal/30 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-marine-teal"
          />
          <span className="text-[11px] text-gray-400 mt-1 block">
            Paste a direct http:// or https:// image link.
          </span>
        </div>
      )}

      {/* Validation / Upload Error */}
      {error && (
        <p
          role="alert"
          className="text-xs text-rose-300 bg-rose-900/30 border border-rose-500/40 rounded px-2.5 py-1.5"
        >
          {error}
        </p>
      )}

      {/* Responsive Image Preview */}
      {currentUrl && (
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-marine-navy-light/60 border border-marine-teal/20">
          <div className="w-16 h-16 rounded-lg bg-marine-navy-dark border border-marine-teal/30 overflow-hidden flex items-center justify-center shrink-0">
            {previewError ? (
              <span className="text-[10px] text-rose-300 text-center px-1">
                Preview unavailable
              </span>
            ) : (
              <img
                src={currentUrl}
                alt="Preview"
                onError={() => setPreviewError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-200 truncate">{currentUrl}</p>
            <p className="text-[11px] text-marine-teal-light mt-0.5">
              {value?.publicId ? 'Managed via Cloudinary' : 'External Image URL'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="px-2.5 py-1 bg-rose-900/40 hover:bg-rose-900/70 text-rose-200 border border-rose-700/40 rounded text-xs transition shrink-0"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ImageUploadField from '../components/admin/ImageUploadField';
import uploadService from '../services/uploadService';

vi.mock('../services/uploadService');

describe('ImageUploadField Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uploads a valid image file and calls onChange with url and publicId', async () => {
    const handleChange = vi.fn();
    uploadService.uploadImage.mockResolvedValueOnce({
      success: true,
      data: {
        url: 'https://res.cloudinary.com/demo/image/upload/v1/marine-service-center/products/part.png',
        publicId: 'marine-service-center/products/part',
      },
    });

    render(
      <ImageUploadField
        value={{ url: null, publicId: null }}
        onChange={handleChange}
        folderType="products"
      />
    );

    const file = new File(['png-bytes'], 'part.png', { type: 'image/png' });
    const fileInput = screen.getByLabelText(/Upload image file/i);
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(uploadService.uploadImage).toHaveBeenCalledWith(file, 'products');
      expect(handleChange).toHaveBeenCalledWith({
        url: 'https://res.cloudinary.com/demo/image/upload/v1/marine-service-center/products/part.png',
        publicId: 'marine-service-center/products/part',
      });
    });
  });

  it('shows validation error for unsupported file types without calling upload API', () => {
    const handleChange = vi.fn();
    render(
      <ImageUploadField
        value={{ url: null, publicId: null }}
        onChange={handleChange}
        folderType="categories"
      />
    );

    const badFile = new File(['hello'], 'doc.txt', { type: 'text/plain' });
    const fileInput = screen.getByLabelText(/Upload image file/i);
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    expect(screen.getByRole('alert')).toHaveTextContent(/Unsupported file type/i);
    expect(uploadService.uploadImage).not.toHaveBeenCalled();
  });

  it('supports switching to Image URL mode, validates URLs, and clears publicId', () => {
    const handleChange = vi.fn();
    render(
      <ImageUploadField
        value={{ url: null, publicId: null }}
        onChange={handleChange}
        folderType="categories"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Image URL/i }));
    const urlInput = screen.getByLabelText(/Image URL/i);

    fireEvent.change(urlInput, { target: { value: 'not-a-url' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/valid http:\/\/ or https:\/\//i);

    fireEvent.change(urlInput, { target: { value: 'https://cdn.example.com/propeller.jpg' } });
    expect(handleChange).toHaveBeenCalledWith({
      url: 'https://cdn.example.com/propeller.jpg',
      publicId: null,
    });
  });

  it('displays existing image preview and allows removing it', () => {
    const handleChange = vi.fn();
    render(
      <ImageUploadField
        value={{
          url: 'https://res.cloudinary.com/demo/image/upload/v1/marine-service-center/categories/cat.jpg',
          publicId: 'marine-service-center/categories/cat',
        }}
        onChange={handleChange}
        folderType="categories"
      />
    );

    expect(screen.getByAltText('Preview')).toBeInTheDocument();
    expect(screen.getByText(/Managed via Cloudinary/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Remove/i }));
    expect(handleChange).toHaveBeenCalledWith({ url: null, publicId: null });
  });
});

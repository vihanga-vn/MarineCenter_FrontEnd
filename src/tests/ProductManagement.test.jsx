import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ProductManagement from '../pages/admin/ProductManagement';
import productService from '../services/productService';
import categoryService from '../services/categoryService';

vi.mock('../services/productService');
vi.mock('../services/categoryService');

describe('ProductManagement Component', () => {
  const mockCategories = [
    { _id: 'cat-1', name: 'Outboard Engine Parts', slug: 'outboard-engine-parts' },
  ];

  const mockProducts = [
    {
      _id: 'prod-1',
      name: 'Water Pump Impeller Repair Kit',
      partNumber: '6E5-W0078-01-00',
      brand: 'Yamaha',
      category: { _id: 'cat-1', name: 'Outboard Engine Parts' },
      price: 28500,
      stockQuantity: 8,
      lowStockThreshold: 4,
      isActive: true,
      inStock: true,
      isLowStock: false,
    },
    {
      _id: 'prod-2',
      name: 'Spark Plug NGK B7HS-10',
      partNumber: 'B7HS-10',
      brand: 'NGK',
      category: { _id: 'cat-1', name: 'Outboard Engine Parts' },
      price: 1250,
      stockQuantity: 2,
      lowStockThreshold: 5,
      isActive: true,
      inStock: true,
      isLowStock: true,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.getAll.mockResolvedValue({
      success: true,
      data: mockCategories,
    });
    productService.getAll.mockResolvedValue({
      success: true,
      data: mockProducts,
    });
  });

  it('renders products table with formatted LKR prices and stock badges', async () => {
    render(<ProductManagement />);

    expect(screen.getByText(/Loading products.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('6E5-W0078-01-00')).toBeInTheDocument();
      expect(screen.getByText('Water Pump Impeller Repair Kit')).toBeInTheDocument();
      expect(screen.getByText('Yamaha')).toBeInTheDocument();
      expect(screen.getByText(/Rs\.\s*28,500/i)).toBeInTheDocument();
      expect(screen.getByText(/In Stock \(8\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Low Stock \(2\)/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /\+ Add Product/i })).toBeInTheDocument();
  });

  it('opens and closes Add Product modal', async () => {
    render(<ProductManagement />);

    await waitFor(() => {
      expect(screen.getByText('6E5-W0078-01-00')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /\+ Add Product/i }));

    expect(screen.getByRole('heading', { name: /Add New Spare Part/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. 6E5-W0078-01-00/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /Add New Spare Part/i })
      ).not.toBeInTheDocument();
    });
  });
});

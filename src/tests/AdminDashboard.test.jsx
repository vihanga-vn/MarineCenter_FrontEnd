import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../pages/admin/AdminDashboard';
import productService from '../services/productService';
import categoryService from '../services/categoryService';

vi.mock('../services/productService');
vi.mock('../services/categoryService');

describe('AdminDashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.getAll.mockResolvedValue({
      success: true,
      data: [{ _id: 'cat-1', name: 'Engines' }],
    });
    productService.getAll.mockResolvedValue({
      success: true,
      data: [
        {
          _id: 'prod-1',
          name: 'Impeller',
          partNumber: 'IMP-01',
          brand: 'Yamaha',
          stockQuantity: 2,
          lowStockThreshold: 5,
          isActive: true,
        },
        {
          _id: 'prod-2',
          name: 'Gasket',
          partNumber: 'GSK-01',
          brand: 'Mercury',
          stockQuantity: 0,
          lowStockThreshold: 5,
          isActive: true,
        },
      ],
    });
  });

  it('renders KPI metrics and low stock alerts', async () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading catalog statistics/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Dashboard Overview')).toBeInTheDocument();
      expect(screen.getByText('Total Products')).toBeInTheDocument();
      expect(screen.getByText('Categories')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument(); // total products
      expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(1); // 1 category, 1 low stock, 1 out of stock
    });

    expect(screen.getByText(/Low Stock Warnings/i)).toBeInTheDocument();
    expect(screen.getByText(/Out of Stock/i)).toBeInTheDocument();
    expect(screen.getByText('IMP-01')).toBeInTheDocument();
  });
});

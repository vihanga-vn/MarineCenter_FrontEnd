import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import CategoryManagement from '../pages/admin/CategoryManagement';
import categoryService from '../services/categoryService';

vi.mock('../services/categoryService');

describe('CategoryManagement Component', () => {
  const mockCategories = [
    {
      _id: 'cat-1',
      name: 'Outboard Engine Parts',
      slug: 'outboard-engine-parts',
      description: 'Motors and fuel components',
      isActive: true,
    },
    {
      _id: 'cat-2',
      name: 'Electrical Systems',
      slug: 'electrical-systems',
      description: 'Batteries and wiring',
      isActive: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.getAll.mockResolvedValue({
      success: true,
      data: mockCategories,
    });
  });

  it('renders category list and action buttons', async () => {
    render(<CategoryManagement />);

    expect(screen.getByText(/Loading categories.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Outboard Engine Parts')).toBeInTheDocument();
      expect(screen.getByText('Electrical Systems')).toBeInTheDocument();
      expect(screen.getByText('outboard-engine-parts')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /\+ Add Category/i })).toBeInTheDocument();
  });

  it('opens and closes Add Category modal', async () => {
    render(<CategoryManagement />);

    await waitFor(() => {
      expect(screen.getByText('Outboard Engine Parts')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /\+ Add Category/i }));

    expect(screen.getByRole('heading', { name: /Add New Category/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. Outboard Engine Parts/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /Add New Category/i })).not.toBeInTheDocument();
    });
  });
});

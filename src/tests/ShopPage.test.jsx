import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ShopPage from '../pages/customer/ShopPage';
import productService from '../services/productService';
import categoryService from '../services/categoryService';

vi.mock('../services/productService');
vi.mock('../services/categoryService');

describe('ShopPage Component', () => {
  const mockCategories = [
    { _id: 'cat-1', name: 'PowerHead', slug: 'powerhead', isActive: true },
    { _id: 'cat-2', name: 'Propellers', slug: 'propellers', isActive: true },
  ];

  const mockProducts = [
    {
      _id: 'prod-1',
      name: '140 Degree Thermostat',
      partNumber: 'E3000020',
      brand: 'Yamaha',
      price: 4400,
      isActive: true,
      image: { url: 'https://res.cloudinary.com/demo/image/upload/thermostat.jpg' },
    },
    {
      _id: 'prod-2',
      name: 'Yamaha Impeller Kit',
      partNumber: '6E5-W0078-01',
      brand: 'Yamaha',
      price: 18500,
      isActive: true,
    },
    {
      _id: 'prod-3',
      name: 'Mercury Fuel Filter',
      partNumber: '35-8M0093688',
      brand: 'Mercury',
      price: 6200,
      isActive: true,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches active products and categories, renders sidebar filters, sort dropdown, and reused product cards', async () => {
    productService.getAll.mockResolvedValueOnce({ success: true, data: mockProducts });
    categoryService.getAll.mockResolvedValueOnce({ success: true, data: mockCategories });

    render(<ShopPage />);

    expect(screen.getByLabelText('Loading store products')).toBeInTheDocument();

    await waitFor(() => {
      expect(productService.getAll).toHaveBeenCalledWith({ isActive: true });
      expect(categoryService.getAll).toHaveBeenCalledWith({ isActive: true });
      expect(screen.getByText('140 Degree Thermostat')).toBeInTheDocument();
    });

    // Product cards (reused ProductCard)
    expect(screen.getByText('Part No: E3000020')).toBeInTheDocument();
    expect(screen.getByText('Rs. 4,400')).toBeInTheDocument();
    expect(screen.getByText('Yamaha Impeller Kit')).toBeInTheDocument();
    expect(screen.getByText('Mercury Fuel Filter')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add 140 Degree Thermostat' })).toBeInTheDocument();

    // Unique Brands in Sidebar (Yamaha appears only once despite 2 Yamaha products)
    const yamahaCheckboxes = screen.getAllByLabelText('Yamaha');
    expect(yamahaCheckboxes).toHaveLength(1);
    expect(screen.getByLabelText('Mercury')).toBeInTheDocument();

    // Active Categories in Sidebar
    expect(screen.getByLabelText('PowerHead')).toBeInTheDocument();
    expect(screen.getByLabelText('Propellers')).toBeInTheDocument();

    // Sorting Panel exact options
    const sortSelect = screen.getByLabelText(/Sort by:/i);
    expect(sortSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Newest Updates' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Price: Low to High' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Price: High to Low' })).toBeInTheDocument();
  });

  it('renders empty state when no active products exist', async () => {
    productService.getAll.mockResolvedValueOnce({ success: true, data: [] });
    categoryService.getAll.mockResolvedValueOnce({ success: true, data: [] });

    render(<ShopPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/No active products available in the store right now/i)
      ).toBeInTheDocument();
    });
  });

  it('renders error state and retries fetching when Retry is clicked', async () => {
    productService.getAll
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ success: true, data: [mockProducts[0]] });
    categoryService.getAll.mockResolvedValue({ success: true, data: mockCategories });

    render(<ShopPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText('140 Degree Thermostat')).toBeInTheDocument();
    });
  });
});


import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import HotDealsSection from '../components/HotDealsSection';
import { selectRandomProducts, formatLkrPrice } from '../utils/productUtils';
import productService from '../services/productService';

vi.mock('../services/productService');

describe('HotDealsSection Helpers', () => {
  it('selectRandomProducts returns unique items up to max count without duplicates', () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    const selected = selectRandomProducts(items, 5);
    expect(selected).toHaveLength(5);
    expect(new Set(selected).size).toBe(5);
    selected.forEach((item) => expect(items).toContain(item));

    expect(selectRandomProducts([1, 2], 5)).toHaveLength(2);
    expect(selectRandomProducts([], 5)).toEqual([]);
  });

  it('formatLkrPrice formats whole-number LKR prices with thousands separators', () => {
    expect(formatLkrPrice(4400)).toBe('Rs. 4,400');
    expect(formatLkrPrice(28500)).toBe('Rs. 28,500');
    expect(formatLkrPrice(0)).toBe('Rs. 0');
  });
});

describe('HotDealsSection Component', () => {
  const mockProducts = [
    {
      _id: 'prod-1',
      name: '140 Degree Thermostat',
      partNumber: 'E3000020',
      price: 4400,
      isActive: true,
      image: { url: 'https://res.cloudinary.com/demo/image/upload/thermostat.jpg' },
    },
    {
      _id: 'prod-2',
      name: 'Yamaha Impeller Kit',
      partNumber: '6E5-W0078-01',
      price: 18500,
      isActive: true,
      category: { _id: 'cat-1', name: 'Cooling' },
    },
    {
      _id: 'prod-3',
      name: 'Inactive Legacy Part',
      partNumber: 'OLD-001',
      price: 9000,
      isActive: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading skeletons and renders active products with Part No, LKR price, and + button', async () => {
    productService.getAll.mockResolvedValueOnce({
      success: true,
      data: mockProducts,
    });

    render(<HotDealsSection />);

    expect(screen.getByRole('heading', { name: /This Week Hot Deals/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Loading hot deals')).toBeInTheDocument();

    await waitFor(() => {
      expect(productService.getAll).toHaveBeenCalledWith({ isActive: true });
      expect(screen.getByText('140 Degree Thermostat')).toBeInTheDocument();
      expect(screen.getByText('Yamaha Impeller Kit')).toBeInTheDocument();
    });

    expect(screen.queryByText('Inactive Legacy Part')).not.toBeInTheDocument();
    expect(screen.getByText('Part No: E3000020')).toBeInTheDocument();
    expect(screen.getByText('Part No: 6E5-W0078-01')).toBeInTheDocument();
    expect(screen.getByText('Rs. 4,400')).toBeInTheDocument();
    expect(screen.getByText('Rs. 18,500')).toBeInTheDocument();

    const prodImg = screen.getByAltText('140 Degree Thermostat');
    expect(prodImg).toHaveAttribute(
      'src',
      'https://res.cloudinary.com/demo/image/upload/thermostat.jpg'
    );

    expect(screen.getByRole('button', { name: 'Add 140 Degree Thermostat' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Yamaha Impeller Kit' })).toBeInTheDocument();
  });

  it('renders at most 5 unique products when more than 5 active products exist', async () => {
    const manyProducts = Array.from({ length: 8 }, (_, idx) => ({
      _id: `prod-${idx + 1}`,
      name: `Marine Part ${idx + 1}`,
      partNumber: `MP-00${idx + 1}`,
      price: 1000 * (idx + 1),
      isActive: true,
    }));

    productService.getAll.mockResolvedValueOnce({
      success: true,
      data: manyProducts,
    });

    render(<HotDealsSection />);

    await waitFor(() => {
      const addButtons = screen.getAllByRole('button', { name: /^Add Marine Part/i });
      expect(addButtons).toHaveLength(5);
    });
  });

  it('renders empty state when no active products are available', async () => {
    productService.getAll.mockResolvedValueOnce({
      success: true,
      data: [],
    });

    render(<HotDealsSection />);

    await waitFor(() => {
      expect(screen.getByText(/No active products available right now/i)).toBeInTheDocument();
    });
  });

  it('renders error state and retries fetching when Retry button is clicked', async () => {
    productService.getAll
      .mockRejectedValueOnce(new Error('Network failure'))
      .mockResolvedValueOnce({
        success: true,
        data: [mockProducts[0]],
      });

    render(<HotDealsSection />);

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

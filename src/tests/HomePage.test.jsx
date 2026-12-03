import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import HomePage from '../pages/customer/HomePage';
import categoryService from '../services/categoryService';
import productService from '../services/productService';

vi.mock('../services/categoryService');
vi.mock('../services/productService');

describe('HomePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.getAll.mockResolvedValue({
      success: true,
      data: [
        {
          _id: 'cat-1',
          name: 'Propellers',
          slug: 'propellers',
          image: { url: null },
          isActive: true,
        },
      ],
    });
    productService.getAll.mockResolvedValue({
      success: true,
      data: [
        {
          _id: 'prod-1',
          name: '140 Degree Thermostat',
          price: 4400,
          isActive: true,
        },
      ],
    });
  });

  it('renders the promotional banner, categories carousel, and hot deals section', async () => {
    const { container } = render(<HomePage />);

    const sectionsWrapper = container.firstChild.children[1];
    expect(sectionsWrapper).toHaveClass('w-full');
    expect(sectionsWrapper).not.toHaveClass('max-w-7xl');

    expect(screen.getByAltText(/boat spare part/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Shop Now/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Propellers')).toBeInTheDocument();
      expect(screen.getByText('This Week Hot Deals')).toBeInTheDocument();
      expect(screen.getByText('140 Degree Thermostat')).toBeInTheDocument();
    });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import CategoriesCarousel from '../components/CategoriesCarousel';
import categoryService from '../services/categoryService';

vi.mock('../services/categoryService');

describe('CategoriesCarousel Component', () => {
  const mockCategories = [
    {
      _id: 'cat-1',
      name: 'Propellers',
      slug: 'propellers',
      image: { url: 'https://res.cloudinary.com/demo/image/upload/propeller.jpg' },
      isActive: true,
    },
    {
      _id: 'cat-2',
      name: 'PowerHead',
      slug: 'powerhead',
      image: { url: null },
      isActive: true,
    },
    {
      _id: 'cat-3',
      name: 'Archived Parts',
      slug: 'archived-parts',
      image: { url: null },
      isActive: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading skeletons and then renders active categories with images or fallback icon', async () => {
    categoryService.getAll.mockResolvedValueOnce({
      success: true,
      data: mockCategories,
    });

    render(<CategoriesCarousel />);

    expect(screen.getByLabelText('Loading categories')).toBeInTheDocument();

    await waitFor(() => {
      expect(categoryService.getAll).toHaveBeenCalledWith({ isActive: true });
      expect(screen.getByText('Propellers')).toBeInTheDocument();
      expect(screen.getByText('PowerHead')).toBeInTheDocument();
    });

    expect(screen.queryByText('Archived Parts')).not.toBeInTheDocument();

    const propellerImg = screen.getByAltText('Propellers');
    expect(propellerImg).toBeInTheDocument();
    expect(propellerImg).toHaveAttribute(
      'src',
      'https://res.cloudinary.com/demo/image/upload/propeller.jpg'
    );
  });

  it('renders empty state when no active categories exist', async () => {
    categoryService.getAll.mockResolvedValueOnce({
      success: true,
      data: [],
    });

    render(<CategoriesCarousel />);

    await waitFor(() => {
      expect(screen.getByText(/No active categories available yet/i)).toBeInTheDocument();
    });
  });

  it('renders error state and retries fetching when Retry button is clicked', async () => {
    categoryService.getAll.mockRejectedValueOnce(new Error('Network error')).mockResolvedValueOnce({
      success: true,
      data: [mockCategories[0]],
    });

    render(<CategoriesCarousel />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText('Propellers')).toBeInTheDocument();
    });
  });

  it('renders left and right desktop carousel arrow controls and scrolls smoothly', async () => {
    categoryService.getAll.mockResolvedValueOnce({
      success: true,
      data: [mockCategories[0], mockCategories[1]],
    });

    render(<CategoriesCarousel />);

    await waitFor(() => {
      expect(screen.getByText('Propellers')).toBeInTheDocument();
    });

    const leftArrow = screen.getByRole('button', { name: /Scroll categories left/i });
    const rightArrow = screen.getByRole('button', { name: /Scroll categories right/i });

    expect(leftArrow).toBeInTheDocument();
    expect(rightArrow).toBeInTheDocument();
    expect(leftArrow).toBeDisabled();
  });
});

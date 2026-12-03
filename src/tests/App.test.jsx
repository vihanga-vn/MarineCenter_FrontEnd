import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import '../locales/i18n';

vi.mock('../services/categoryService', () => ({
  default: {
    getAll: vi.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

vi.mock('../services/productService', () => ({
  default: {
    getAll: vi.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

describe('App Root Render Test', () => {
  it('renders customer navigation bar, banner, categories, and hot deals sections', async () => {
    render(<App />);

    expect(screen.getByAltText('Marine Service Center')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Language selector/i })).toHaveTextContent('English');
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Shop Now/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/No active categories available yet/i)).toBeInTheDocument();
      expect(screen.getByText('This Week Hot Deals')).toBeInTheDocument();
    });
  });
});

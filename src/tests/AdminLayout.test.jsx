import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';

describe('AdminLayout Component', () => {
  it('renders admin branding and navigation links', () => {
    render(
      <MemoryRouter
        initialEntries={['/admin']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<div>Dashboard Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // Branding
    expect(screen.getAllByText(/MARINE CENTER/i)[0]).toBeInTheDocument();

    // Nav links
    expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Products/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Categories/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return to Storefront/i })).toBeInTheDocument();

    // Outlet content
    expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
  });
});

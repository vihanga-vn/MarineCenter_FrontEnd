import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';

describe('CustomerLayout Component', () => {
  it('renders Navbar and child route content', () => {
    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<div>Customer Outlet Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByAltText('Marine Service Center')).toBeInTheDocument();
    expect(screen.getByText('Customer Outlet Content')).toBeInTheDocument();
  });
});

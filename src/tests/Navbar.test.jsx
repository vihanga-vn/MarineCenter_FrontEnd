import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

const renderNavbar = () =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Navbar />
    </MemoryRouter>
  );

describe('Navbar Component', () => {
  it('renders Row One with logo, English language selector, History, Login, and Cart controls', () => {
    const { container } = renderNavbar();

    const innerWrapper = container.querySelector('header > div');
    expect(innerWrapper).toHaveClass('w-full');
    expect(innerWrapper).not.toHaveClass('max-w-7xl');

    const logo = screen.getByAltText('Marine Service Center');
    expect(logo).toBeInTheDocument();

    const langButton = screen.getByRole('button', { name: /Language selector/i });
    expect(langButton).toBeInTheDocument();
    expect(langButton).toHaveTextContent('English');

    expect(screen.getByRole('button', { name: 'History' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cart' })).toBeInTheDocument();
  });

  it('renders Row Two with Home, Shop, Brands, Support, About us links and Search input', () => {
    renderNavbar();

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Shop' })).toHaveAttribute('href', '/shop');
    expect(screen.getByRole('link', { name: 'Brands' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Support' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About us' })).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText('Search');
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveAttribute('type', 'search');
  });

  it('toggles mobile navigation menu when hamburger button is clicked', () => {
    renderNavbar();

    const toggleBtn = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument();
  });
});

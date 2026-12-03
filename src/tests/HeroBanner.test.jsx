import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeroBanner from '../components/HeroBanner';

describe('HeroBanner Component', () => {
  it('renders full-width edge-to-edge promotional banner image and Shop Now button', () => {
    render(<HeroBanner />);

    const section = screen.getByLabelText('Promotional Banner');
    expect(section).toHaveClass('w-full');
    expect(section.firstChild).not.toHaveClass('rounded-2xl');

    const bannerImage = screen.getByAltText(/boat spare part/i);
    expect(bannerImage).toBeInTheDocument();
    expect(bannerImage).toHaveClass('w-full', 'h-auto', 'block');

    const shopNowButton = screen.getByRole('button', { name: /Shop Now/i });
    expect(shopNowButton).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App smoke test', () => {
  it('renders the storefront brand, skip link, and cart action', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /saltar al menú/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /alon's bakery/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ver carrito/i })).toBeInTheDocument();
  });
});

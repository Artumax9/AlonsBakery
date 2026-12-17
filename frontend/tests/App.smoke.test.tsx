import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App smoke test', () => {
  it('renders the storefront title', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /alon's bakery/i })).toBeInTheDocument();
  });
});

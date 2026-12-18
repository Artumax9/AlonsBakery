import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import type { Category, Product } from '../src/types/storefront';

const mockCategories: Category[] = [
  { id: 'desserts', label: 'Postres', product_count: 1 },
  { id: 'combos', label: 'Combos', product_count: 1 },
];

const mockProducts: Product[] = [
  {
    id: 'quesillo-tradicional',
    name: 'Quesillo Tradicional',
    description: 'Clásico quesillo venezolano con caramelo.',
    category: 'desserts',
    price: 6500,
    currency: 'ARS',
    image_url: '/images/products/quesillo-tradicional.svg',
    is_available: true,
  },
  {
    id: 'combo-desayuno-cachitos',
    name: 'Combo 2 Cachitos + Papelón con Limón',
    description: 'Incluye 2 cachitos de jamón y 1 papelón con limón.',
    category: 'combos',
    price: 8900,
    currency: 'ARS',
    image_url: '/images/products/combo-desayuno-cachitos.svg',
    is_available: true,
  },
];

describe('Shopping cart management and persistence (US3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.includes('/categories')) {
          return { ok: true, status: 200, json: async () => mockCategories };
        }
        if (url.endsWith('/products/combo-desayuno-cachitos')) {
          return { ok: true, status: 200, json: async () => mockProducts[1] };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: mockProducts,
            total: mockProducts.length,
            page: 1,
            page_size: 20,
            total_pages: 1,
          }),
        };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds items, updates quantities, removes items, and persists across reloads', async () => {
    const { unmount } = render(<App />);
    await screen.findByText('Quesillo Tradicional');

    // Quick-add Quesillo (1)
    fireEvent.click(screen.getByRole('button', { name: /agregar quesillo tradicional/i }));
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('1');

    // Navigate to combo detail page, set qty to 2, add
    fireEvent.click(screen.getByRole('link', { name: /ver producto.*combo 2 cachitos/i }));
    expect(await screen.findByRole('link', { name: /volver al menú/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^aumentar cantidad$/i }));
    fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }));

    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('3');

    // Open cart drawer and verify total: 6500 + 2 * 8900 = 24300
    fireEvent.click(screen.getByRole('button', { name: /ver carrito/i }));
    const drawer = screen.getByRole('dialog', { name: /tu carrito/i });
    expect(within(drawer).getByText('Quesillo Tradicional')).toBeInTheDocument();
    expect(within(drawer).getByText('Combo 2 Cachitos + Papelón con Limón')).toBeInTheDocument();
    expect(within(drawer).getByTestId('cart-total')).toHaveTextContent('24.300,00');

    // Decrement Quesillo from 1 -> 0 removes it
    fireEvent.click(
      within(drawer).getByRole('button', { name: /disminuir cantidad de quesillo tradicional/i }),
    );
    expect(within(drawer).queryByText('Quesillo Tradicional')).not.toBeInTheDocument();
    expect(within(drawer).getByTestId('cart-total')).toHaveTextContent('17.800,00');

    // Simulate reload by unmounting and mounting fresh
    unmount();
    render(<App />);
    await screen.findByText('Quesillo Tradicional');
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('2');
  });

  it('shows empty state and disables checkout when cart is empty', async () => {
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    fireEvent.click(screen.getByRole('button', { name: /ver carrito/i }));
    const drawer = screen.getByRole('dialog', { name: /tu carrito/i });
    expect(within(drawer).getByText(/tu carrito está vacío/i)).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /continuar al pedido/i })).toBeDisabled();
  });
});

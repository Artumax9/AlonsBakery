import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import type { Category, Product } from '../src/types/storefront';

const mockCategories: Category[] = [
  { id: 'desserts', label: 'Postres', product_count: 2 },
  { id: 'savory', label: 'Salados', product_count: 1 },
  { id: 'drinks', label: 'Bebidas', product_count: 1 },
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
    id: 'torta-marquesa-chocolate',
    name: 'Marquesa de Chocolate',
    description: 'Capas de galleta y chocolate oscuro.',
    category: 'desserts',
    price: 6900,
    currency: 'ARS',
    image_url: '/images/products/torta-marquesa-chocolate.svg',
    is_available: false,
  },
  {
    id: 'tequenos-queso-6',
    name: 'Tequeños de Queso Blanco (6 uds)',
    description: 'Seis palitos crocantes rellenos con queso blanco.',
    category: 'savory',
    price: 7500,
    currency: 'ARS',
    image_url: '/images/products/tequenos-queso-6.svg',
    is_available: true,
  },
  {
    id: 'papelon-con-limon',
    name: 'Papelón con Limón (500 ml)',
    description: 'Bebida tradicional de papelón y limón.',
    category: 'drinks',
    price: 3500,
    currency: 'ARS',
    image_url: '/images/products/papelon-con-limon.svg',
    is_available: true,
  },
  {
    id: 'combo-desayuno-cachitos',
    name: 'Combo 2 Cachitos + Papelón con Limón',
    description: 'Incluye 2 cachitos de jamón y 1 papelón con limón de 500 ml.',
    category: 'combos',
    price: 8900,
    currency: 'ARS',
    image_url: '/images/products/combo-desayuno-cachitos.svg',
    is_available: true,
  },
];

function mockCatalogFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes('/categories')) {
        return { ok: true, status: 200, json: async () => mockCategories };
      }
      if (url.includes('/products')) {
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
      }
      return { ok: false, status: 404, json: async () => ({ detail: 'Not found' }) };
    }),
  );
}

describe('Catalog browsing, search, categories, and details (US1 & US2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockCatalogFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders products in Spanish with ARS prices and filters by Combos category', async () => {
    render(<App />);

    expect(await screen.findByText('Quesillo Tradicional')).toBeInTheDocument();
    expect(screen.getByText('Combo 2 Cachitos + Papelón con Limón')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /combos/i }));

    expect(screen.getByText('Combo 2 Cachitos + Papelón con Limón')).toBeInTheDocument();
    expect(screen.queryByText('Quesillo Tradicional')).not.toBeInTheDocument();
  });

  it('supports accent-insensitive search and shows empty-state reset', async () => {
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    const searchInput = screen.getByPlaceholderText(/buscar quesillo/i);
    fireEvent.change(searchInput, { target: { value: 'tequenos' } });

    expect(screen.getByText('Tequeños de Queso Blanco (6 uds)')).toBeInTheDocument();
    expect(screen.queryByText('Quesillo Tradicional')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'zzzzz' } });
    expect(screen.getByText(/no encontramos productos/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /ver todo el menú/i }));
    await waitFor(() => {
      expect(screen.getByText('Quesillo Tradicional')).toBeInTheDocument();
    });
  });

  it('opens product detail modal for a combo and disables adding unavailable items', async () => {
    render(<App />);
    await screen.findByText('Combo 2 Cachitos + Papelón con Limón');

    fireEvent.click(screen.getByRole('button', { name: /ver detalle.*combo 2 cachitos/i }));
    const comboDialog = screen.getByRole('dialog');
    expect(
      within(comboDialog).getByText(/incluye 2 cachitos de jamón y 1 papelón con limón/i),
    ).toBeInTheDocument();

    fireEvent.click(within(comboDialog).getByRole('button', { name: /cerrar detalle/i }));

    fireEvent.click(screen.getByRole('button', { name: /ver detalle.*marquesa de chocolate/i }));
    const soldOutDialog = screen.getByRole('dialog');
    expect(
      within(soldOutDialog).getByText(/este producto se encuentra agotado/i),
    ).toBeInTheDocument();
    expect(within(soldOutDialog).getByRole('button', { name: /agotado/i })).toBeDisabled();
  });

  it('places compact search and login icon button in the main header next to cart', async () => {
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('searchbox', { name: /buscar productos/i })).toBeInTheDocument();
    expect(within(header).getByRole('button', { name: /ver carrito/i })).toBeInTheDocument();

    const loginButton = within(header).getByRole('button', { name: /iniciar sesión/i });
    expect(loginButton).toBeInTheDocument();

    fireEvent.click(loginButton);
    const loginDialog = screen.getByRole('dialog', { name: /iniciar sesión/i });
    expect(within(loginDialog).getByLabelText(/correo electrónico/i)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /iniciar sesión/i })).not.toBeInTheDocument();
  });
});

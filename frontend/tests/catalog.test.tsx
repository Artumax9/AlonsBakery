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
      if (url.endsWith('/products/combo-desayuno-cachitos')) {
        return { ok: true, status: 200, json: async () => mockProducts[4] };
      }
      if (url.endsWith('/products/torta-marquesa-chocolate')) {
        return { ok: true, status: 200, json: async () => mockProducts[1] };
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

  it('expands card in-place (Netflix-style) on desktop hover, opens mobile quick preview sheet, and navigates on click', async () => {
    render(<App />);
    await screen.findByText('Combo 2 Cachitos + Papelón con Limón');

    // Desktop hover expands the card in-place showing full detail panel (no duplicate tooltip below)
    const imageLink = screen.getByRole('link', { name: /ver producto.*combo 2 cachitos/i });
    const card = imageLink.closest('article')!;
    fireEvent.mouseEnter(card);

    expect(
      await within(card).findByText(/hacé clic en la imagen para abrir la página completa/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.mouseLeave(card);
    await waitFor(() => {
      expect(
        within(card).queryByText(/hacé clic en la imagen para abrir la página completa/i),
      ).not.toBeInTheDocument();
    });

    // Mobile quick preview button opens dismissible sheet with link to full page
    fireEvent.click(
      screen.getByRole('button', { name: /vista rápida de combo 2 cachitos/i }),
    );
    const previewSheet = screen.getByRole('dialog', { name: /vista rápida/i });
    expect(
      within(previewSheet).getByRole('link', { name: /ver página completa/i }),
    ).toHaveAttribute('href', '/products/combo-desayuno-cachitos');

    fireEvent.click(within(previewSheet).getByRole('button', { name: /cerrar vista rápida/i }));
    expect(screen.queryByRole('dialog', { name: /vista rápida/i })).not.toBeInTheDocument();

    // Clicking the product link navigates to the dedicated product page (not a modal)
    fireEvent.click(imageLink);
    expect(await screen.findByRole('link', { name: /volver al menú/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Combo 2 Cachitos + Papelón con Limón' }),
    ).toBeInTheDocument();
  });

  it('cycles storefront hero showcase carousel slides with arrows and indicators', async () => {
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    const heroCarousel = screen.getByRole('region', { name: /destacados de alon's bakery/i });
    expect(within(heroCarousel).getByText('1 / 3')).toBeInTheDocument();
    expect(
      within(heroCarousel).getByRole('heading', {
        name: /repostería y sabores artesanales de venezuela y argentina/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(within(heroCarousel).getByRole('button', { name: /diapositiva siguiente/i }));
    expect(within(heroCarousel).getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(within(heroCarousel).getByRole('button', { name: /ir a la diapositiva 3/i }));
    expect(within(heroCarousel).getByText('3 / 3')).toBeInTheDocument();

    fireEvent.keyDown(heroCarousel, { key: 'ArrowLeft' });
    expect(within(heroCarousel).getByText('2 / 3')).toBeInTheDocument();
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

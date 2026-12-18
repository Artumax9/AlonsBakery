import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../src/App';
import type { Category, Product } from '../src/types/storefront';

const mockCategories: Category[] = [
  { id: 'desserts', label: 'Postres', product_count: 2 },
];

const multiImageProduct: Product = {
  id: 'quesillo-tradicional',
  name: 'Quesillo Tradicional',
  description: 'Clásico quesillo venezolano de leche condensada con caramelo artesanal.',
  category: 'desserts',
  price: 6500,
  currency: 'ARS',
  image_url: '/images/products/quesillo-tradicional.svg',
  images: [
    '/images/products/quesillo-tradicional.svg',
    '/images/products/torta-tres-leches.svg',
    '/images/products/golfeados-queso.svg',
  ],
  is_available: true,
};

const singleImageSoldOut: Product = {
  id: 'torta-marquesa-chocolate',
  name: 'Marquesa de Chocolate',
  description: 'Capas de galleta y chocolate oscuro.',
  category: 'desserts',
  price: 6900,
  currency: 'ARS',
  image_url: '/images/products/torta-marquesa-chocolate.svg',
  images: ['/images/products/torta-marquesa-chocolate.svg'],
  is_available: false,
};

function mockDetailFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes('/categories')) {
        return { ok: true, status: 200, json: async () => mockCategories };
      }
      if (url.endsWith('/products/quesillo-tradicional')) {
        return { ok: true, status: 200, json: async () => multiImageProduct };
      }
      if (url.endsWith('/products/torta-marquesa-chocolate')) {
        return { ok: true, status: 200, json: async () => singleImageSoldOut };
      }
      if (url.includes('/products/')) {
        return { ok: false, status: 404, json: async () => ({ detail: 'Producto no encontrado' }) };
      }
      if (url.includes('/products')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [multiImageProduct, singleImageSoldOut],
            total: 2,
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

describe('Dedicated Product Detail Page & Image Carousel (US3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockDetailFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('navigates from catalog card click to dedicated product page without opening a modal and controls carousel', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Quesillo Tradicional')).toBeInTheDocument();

    // Clicking the product image link navigates to dedicated page (no dialog modal)
    const productLink = screen.getByRole('link', { name: /ver producto.*quesillo tradicional/i });
    fireEvent.click(productLink);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /volver al menú/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Quesillo Tradicional' })).toBeInTheDocument();

    // Carousel shows 3 images with counter and next/prev/thumbnail/keyboard navigation
    const carousel = screen.getByRole('region', { name: /galería de fotos de quesillo tradicional/i });
    expect(within(carousel).getByText('1 / 3')).toBeInTheDocument();

    fireEvent.click(within(carousel).getByRole('button', { name: /imagen siguiente/i }));
    expect(within(carousel).getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(within(carousel).getByRole('button', { name: /ver foto 3 de 3/i }));
    expect(within(carousel).getByText('3 / 3')).toBeInTheDocument();

    fireEvent.keyDown(carousel, { key: 'ArrowLeft' });
    expect(within(carousel).getByText('2 / 3')).toBeInTheDocument();

    // Increment quantity and add to cart from detail page
    fireEvent.click(screen.getByRole('button', { name: /aumentar cantidad/i }));
    fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }));
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('2');

    // Back to menu preserves cart count
    fireEvent.click(screen.getByRole('link', { name: /volver al menú/i }));
    expect(await screen.findByText('Marquesa de Chocolate')).toBeInTheDocument();
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('2');
  });

  it('hides redundant carousel arrows for single-image products and disables adding when unavailable', async () => {
    render(
      <MemoryRouter initialEntries={['/products/torta-marquesa-chocolate']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Marquesa de Chocolate' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /imagen siguiente/i })).not.toBeInTheDocument();
    expect(screen.getByText(/este producto se encuentra agotado/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /agotado/i })).toBeDisabled();
  });

  it('shows Spanish not-found view for missing product URLs', async () => {
    render(
      <MemoryRouter initialEntries={['/products/no-existe']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/no encontramos este producto/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /volver al menú/i })).toBeInTheDocument();
  });
});

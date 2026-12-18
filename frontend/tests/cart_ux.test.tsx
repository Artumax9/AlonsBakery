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

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event('resize'));
}

describe('Interactive cart UX polish (inline stepper, max 30, responsive drawer/toast, overlays)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.style.overflow = '';
    setViewportWidth(1024);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.includes('/categories')) {
          return { ok: true, status: 200, json: async () => mockCategories };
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
    document.body.style.overflow = '';
  });

  it('supports inline card quantity stepper up to 30, shows in-cart badge, and displays bulk notice at 30', async () => {
    setViewportWidth(390);
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    const qtyInput = screen.getByRole('spinbutton', { name: /^cantidad para quesillo tradicional$/i });
    expect(qtyInput).toHaveValue(1);

    // Direct input of 5 units and add
    fireEvent.change(qtyInput, { target: { value: '5' } });
    expect(qtyInput).toHaveValue(5);

    fireEvent.click(screen.getByRole('button', { name: /agregar quesillo tradicional/i }));

    // Stepper resets to 1, header count is 5, and card displays "En carrito: 5"
    expect(qtyInput).toHaveValue(1);
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('5');
    expect(screen.getByText(/en carrito:\s*5/i)).toBeInTheDocument();

    // Typing > 30 clamps to 30 and shows friendly bulk WhatsApp notice
    fireEvent.change(qtyInput, { target: { value: '45' } });
    expect(qtyInput).toHaveValue(30);
    expect(screen.getByText(/máximo 30 unidades por producto/i)).toBeInTheDocument();
  });

  it('auto-opens side cart drawer on desktop and closes via backdrop click, Escape, and Seguir comprando', async () => {
    setViewportWidth(1024);
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    // Adding on desktop auto-opens cart drawer and locks body scroll
    fireEvent.click(screen.getByRole('button', { name: /agregar quesillo tradicional/i }));
    const drawer = screen.getByRole('dialog', { name: /tu carrito/i });
    expect(drawer).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    // Click outside on backdrop closes drawer and restores scroll
    fireEvent.mouseDown(drawer);
    fireEvent.click(drawer);
    expect(screen.queryByRole('dialog', { name: /tu carrito/i })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    // Re-open via adding combo, then close with Escape
    fireEvent.click(screen.getByRole('button', { name: /agregar combo 2 cachitos/i }));
    expect(screen.getByRole('dialog', { name: /tu carrito/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /tu carrito/i })).not.toBeInTheDocument();

    // Open cart manually and close via "Seguir comprando"
    fireEvent.click(screen.getByRole('button', { name: /ver carrito/i }));
    const reopened = screen.getByRole('dialog', { name: /tu carrito/i });
    fireEvent.click(within(reopened).getByRole('button', { name: /seguir comprando/i }));
    expect(screen.queryByRole('dialog', { name: /tu carrito/i })).not.toBeInTheDocument();
  });

  it('shows non-blocking toast with Ver carrito action on mobile instead of auto-opening drawer', async () => {
    setViewportWidth(390);
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    const incBtn = screen.getByRole('button', { name: /aumentar cantidad para quesillo tradicional/i });
    fireEvent.click(incBtn);
    fireEvent.click(screen.getByRole('button', { name: /agregar quesillo tradicional/i }));

    // Drawer stays closed on mobile; toast appears with quick action
    expect(screen.queryByRole('dialog', { name: /tu carrito/i })).not.toBeInTheDocument();
    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent(/agregaste 2x quesillo tradicional/i);

    fireEvent.click(within(toast).getByRole('button', { name: /ver carrito/i }));
    expect(screen.getByRole('dialog', { name: /tu carrito/i })).toBeInTheDocument();
  });

  it('closes quick preview sheet via backdrop click and Escape key', async () => {
    render(<App />);
    await screen.findByText('Quesillo Tradicional');

    fireEvent.click(
      screen.getByRole('button', { name: /vista rápida de quesillo tradicional/i }),
    );
    const modal = screen.getByRole('dialog', { name: /vista rápida/i });
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(modal);
    expect(screen.queryByRole('dialog', { name: /vista rápida/i })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    fireEvent.click(
      screen.getByRole('button', { name: /vista rápida de quesillo tradicional/i }),
    );
    expect(screen.getByRole('dialog', { name: /vista rápida/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /vista rápida/i })).not.toBeInTheDocument();
  });
});

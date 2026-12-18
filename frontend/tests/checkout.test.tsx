import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import type { Category, OrderResponse, Product } from '../src/types/storefront';

const mockCategories: Category[] = [
  { id: 'combos', label: 'Combos', product_count: 1 },
];

const mockProducts: Product[] = [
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

const mockOrderResponse: OrderResponse = {
  order_id: 'AB-20261217-0001',
  status: 'pending_whatsapp',
  customer_name: 'María González',
  customer_phone: '+54 9 11 5555-1234',
  notes: 'Sin hielo',
  currency: 'ARS',
  items: [
    {
      product_id: 'combo-desayuno-cachitos',
      product_name: 'Combo 2 Cachitos + Papelón con Limón',
      unit_price: 8900,
      quantity: 1,
      line_total: 8900,
    },
  ],
  subtotal: 8900,
  total: 8900,
  created_at: '2026-12-17T16:30:00Z',
  whatsapp_message: "¡Hola! Pedido #AB-20261217-0001\nTotal: $ 8.900,00",
  whatsapp_url: 'https://wa.me/5491155550000?text=Hola',
};

describe('Manual checkout and WhatsApp confirmation (US4)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates form, submits order, shows WhatsApp handoff + copy button, and clears cart', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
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
        if (url.includes('/orders') && init?.method === 'POST') {
          return { ok: true, status: 201, json: async () => mockOrderResponse };
        }
        return { ok: false, status: 404, json: async () => ({ detail: 'Not found' }) };
      }),
    );

    render(<App />);
    await screen.findByText('Combo 2 Cachitos + Papelón con Limón');

    // Add combo -> open cart -> proceed to checkout
    fireEvent.click(screen.getByRole('button', { name: /agregar combo 2 cachitos/i }));
    fireEvent.click(screen.getByRole('button', { name: /ver carrito/i }));
    fireEvent.click(screen.getByRole('button', { name: /continuar al pedido/i }));

    const checkoutDialog = screen.getByRole('dialog', { name: /confirmar pedido/i });

    // Submit empty form -> Spanish validation errors
    fireEvent.click(within(checkoutDialog).getByRole('button', { name: /generar pedido por whatsapp/i }));
    expect(within(checkoutDialog).getByText(/ingresá tu nombre/i)).toBeInTheDocument();

    // Fill valid inputs and submit
    fireEvent.change(within(checkoutDialog).getByLabelText(/nombre y apellido/i), {
      target: { value: 'María González' },
    });
    fireEvent.change(within(checkoutDialog).getByLabelText(/teléfono/i), {
      target: { value: '+54 9 11 5555-1234' },
    });
    fireEvent.change(within(checkoutDialog).getByLabelText(/notas/i), {
      target: { value: 'Sin hielo' },
    });
    fireEvent.click(within(checkoutDialog).getByRole('button', { name: /generar pedido por whatsapp/i }));

    // Confirmation screen appears with Order ID, wa.me link, copy button, and cart cleared
    const confirmationDialog = await screen.findByRole('dialog', { name: /pedido generado/i });
    expect(within(confirmationDialog).getByText('AB-20261217-0001')).toBeInTheDocument();
    const waLink = within(confirmationDialog).getByRole('link', {
      name: /enviar pedido por whatsapp/i,
    });
    expect(waLink).toHaveAttribute('href', mockOrderResponse.whatsapp_url);

    fireEvent.click(within(confirmationDialog).getByRole('button', { name: /copiar mensaje/i }));
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockOrderResponse.whatsapp_message);
    });
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('0');
  });

  it('shows server error message when checkout rejects an unavailable item', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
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
        if (url.includes('/orders') && init?.method === 'POST') {
          return {
            ok: false,
            status: 400,
            json: async () => ({
              detail: 'El producto no está disponible en este momento: Combo 2 Cachitos',
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({ detail: 'Not found' }) };
      }),
    );

    render(<App />);
    await screen.findByText('Combo 2 Cachitos + Papelón con Limón');

    fireEvent.click(screen.getByRole('button', { name: /agregar combo 2 cachitos/i }));
    fireEvent.click(screen.getByRole('button', { name: /ver carrito/i }));
    fireEvent.click(screen.getByRole('button', { name: /continuar al pedido/i }));

    const checkoutDialog = screen.getByRole('dialog', { name: /confirmar pedido/i });
    fireEvent.change(within(checkoutDialog).getByLabelText(/nombre y apellido/i), {
      target: { value: 'María González' },
    });
    fireEvent.change(within(checkoutDialog).getByLabelText(/teléfono/i), {
      target: { value: '+54 9 11 5555-1234' },
    });
    fireEvent.click(within(checkoutDialog).getByRole('button', { name: /generar pedido por whatsapp/i }));

    expect(
      await within(checkoutDialog).findByText(/el producto no está disponible en este momento/i),
    ).toBeInTheDocument();
  });
});

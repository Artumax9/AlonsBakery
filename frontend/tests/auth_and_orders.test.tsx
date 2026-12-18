import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import type { Category, OrderResponse, Product } from '../src/types/storefront';

const mockCategories: Category[] = [{ id: 'desserts', label: 'Postres', product_count: 25 }];

const page1Products: Product[] = [
  {
    id: 'quesillo-tradicional',
    name: 'Quesillo Tradicional',
    description: 'Clásico quesillo venezolano.',
    category: 'desserts',
    price: 6500,
    currency: 'ARS',
    image_url: '/images/products/quesillo-tradicional.svg',
    is_available: true,
  },
];

const page2Products: Product[] = [
  {
    id: 'torta-tres-leches',
    name: 'Torta Tres Leches',
    description: 'Bizcochuelo esponjoso tres leches.',
    category: 'desserts',
    price: 7200,
    currency: 'ARS',
    image_url: '/images/products/torta-tres-leches.svg',
    is_available: true,
  },
];

const mockOrder: OrderResponse = {
  order_id: 'AB-20261217-0005',
  user_id: 'user-1',
  status: 'completed',
  customer_name: 'Lucía Méndez',
  customer_phone: '+54 9 11 4444-5555',
  notes: null,
  currency: 'ARS',
  items: [
    {
      product_id: 'quesillo-tradicional',
      product_name: 'Quesillo Tradicional',
      unit_price: 6500,
      quantity: 1,
      line_total: 6500,
    },
  ],
  subtotal: 6500,
  total: 6500,
  created_at: '2026-12-17T18:00:00Z',
  whatsapp_message: 'Hola',
  whatsapp_url: 'https://wa.me/5491155550000?text=Hola',
};

describe('Customer Auth, Checkout Pre-fill, My Orders & Storefront Pagination (Phase 2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('registers customer, pre-fills checkout, shows Mis pedidos, and paginates storefront', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/categories')) {
          return { ok: true, status: 200, json: async () => mockCategories };
        }
        if (url.includes('/products') && url.includes('page=2')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: page2Products,
              total: 25,
              page: 2,
              page_size: 20,
              total_pages: 2,
            }),
          };
        }
        if (url.includes('/products')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: page1Products,
              total: 25,
              page: 1,
              page_size: 20,
              total_pages: 2,
            }),
          };
        }
        if (url.includes('/auth/register') && init?.method === 'POST') {
          return {
            ok: true,
            status: 201,
            json: async () => ({
              access_token: 'customer-jwt-token',
              token_type: 'bearer',
              user: {
                id: 'user-1',
                name: 'Lucía Méndez',
                email: 'lucia@example.com',
                phone: '+54 9 11 4444-5555',
                role: 'customer',
                created_at: '2026-12-17T18:00:00Z',
              },
            }),
          };
        }
        if (url.includes('/orders/me')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: [mockOrder],
              total: 1,
              page: 1,
              page_size: 20,
              total_pages: 1,
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({ detail: 'Not found' }) };
      }),
    );

    render(<App />);
    expect(await screen.findByText('Quesillo Tradicional')).toBeInTheDocument();

    // Storefront pagination works when total_pages > 1
    expect(screen.getByText(/página 1 de 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /siguiente/i }));
    expect(await screen.findByText('Torta Tres Leches')).toBeInTheDocument();

    // Register customer via header auth modal
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    const authDialog = screen.getByRole('dialog', { name: /iniciar sesión/i });
    fireEvent.click(within(authDialog).getByRole('button', { name: /crear cuenta/i }));

    fireEvent.change(within(authDialog).getByLabelText(/nombre y apellido/i), {
      target: { value: 'Lucía Méndez' },
    });
    fireEvent.change(within(authDialog).getByLabelText(/correo electrónico/i), {
      target: { value: 'lucia@example.com' },
    });
    fireEvent.change(within(authDialog).getByLabelText(/teléfono/i), {
      target: { value: '+54 9 11 4444-5555' },
    });
    fireEvent.change(within(authDialog).getByLabelText(/contraseña/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(within(authDialog).getByRole('button', { name: /registrarme/i }));

    // Customer sees Mis pedidos button, NOT Panel Admin
    const myOrdersBtn = await screen.findByRole('button', { name: /mis pedidos/i });
    expect(screen.queryByRole('button', { name: /panel admin/i })).not.toBeInTheDocument();

    // Checkout pre-fills logged-in customer's name and phone
    fireEvent.click(screen.getByRole('button', { name: /agregar torta tres leches/i }));
    fireEvent.click(screen.getByRole('button', { name: /continuar al pedido/i }));
    const checkoutDialog = screen.getByRole('dialog', { name: /confirmar pedido/i });
    expect(within(checkoutDialog).getByLabelText(/nombre y apellido/i)).toHaveValue('Lucía Méndez');
    expect(within(checkoutDialog).getByLabelText(/teléfono/i)).toHaveValue('+54 9 11 4444-5555');
    fireEvent.keyDown(document, { key: 'Escape' });

    // Open Mis pedidos drawer and see completed purchase
    fireEvent.click(myOrdersBtn);
    const ordersDrawer = await screen.findByRole('dialog', { name: /mis pedidos/i });
    expect(await within(ordersDrawer).findByText('AB-20261217-0005')).toBeInTheDocument();
    expect(within(ordersDrawer).getByText(/^completado$/i)).toBeInTheDocument();
  });
});

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import type { AdminProduct, Category, OrderResponse } from '../src/types/storefront';

const mockCategories: Category[] = [{ id: 'combos', label: 'Combos', product_count: 1 }];

const initialAdminProduct: AdminProduct = {
  id: 'combo-desayuno-cachitos',
  name: 'Combo 2 Cachitos + Papelón con Limón',
  description: 'Incluye 2 cachitos y 1 papelón.',
  category: 'combos',
  price: 8900,
  currency: 'ARS',
  image_url: '/images/products/combo-desayuno-cachitos.svg',
  images: ['/images/products/combo-desayuno-cachitos.svg'],
  is_available: true,
  deleted_at: null,
};

const initialOrder: OrderResponse = {
  order_id: 'AB-20261217-0001',
  user_id: null,
  status: 'pending_whatsapp',
  customer_name: 'Carlos Ruiz',
  customer_phone: '+54 9 11 5555-0001',
  notes: null,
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
  created_at: '2026-12-17T18:00:00Z',
  whatsapp_message: 'Hola',
  whatsapp_url: 'https://wa.me/5491155550000?text=Hola',
};

describe('Admin Dashboard (CRUD, soft delete/restore, order statuses)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('logs in as admin, toggles availability, soft-deletes & restores product, and updates order status', async () => {
    let adminProducts = [{ ...initialAdminProduct }];
    let adminOrders = [{ ...initialOrder }];

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.includes('/categories')) {
          return { ok: true, status: 200, json: async () => mockCategories };
        }
        if (url.includes('/auth/login') && method === 'POST') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              access_token: 'admin-jwt-token',
              token_type: 'bearer',
              user: {
                id: 'admin-1',
                name: 'Admin Alon',
                email: 'admin@alonsbakery.com',
                phone: null,
                role: 'admin',
                created_at: '2026-12-17T18:00:00Z',
              },
            }),
          };
        }
        if (url.includes('/admin/products') && url.endsWith('/restore') && method === 'POST') {
          adminProducts = adminProducts.map((p) => ({ ...p, deleted_at: null }));
          return { ok: true, status: 200, json: async () => adminProducts[0] };
        }
        if (url.includes('/admin/products/') && method === 'DELETE') {
          adminProducts = adminProducts.map((p) => ({
            ...p,
            deleted_at: '2026-12-17T19:00:00Z',
          }));
          return { ok: true, status: 200, json: async () => adminProducts[0] };
        }
        if (url.includes('/admin/uploads/product-image') && method === 'POST') {
          return {
            ok: true,
            status: 201,
            json: async () => ({ image_url: '/uploads/products/extra-photo.png' }),
          };
        }
        if (url.includes('/admin/products/') && method === 'PATCH') {
          const patch = JSON.parse(String(init?.body ?? '{}')) as Partial<AdminProduct>;
          adminProducts = adminProducts.map((p) => ({
            ...p,
            ...patch,
            image_url: patch.images?.[0] ?? patch.image_url ?? p.image_url,
          }));
          return { ok: true, status: 200, json: async () => adminProducts[0] };
        }
        if (url.includes('/admin/products') && method === 'GET') {
          const includeDeleted = url.includes('include_deleted=true');
          const visible = includeDeleted
            ? adminProducts
            : adminProducts.filter((p) => p.deleted_at === null);
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: visible,
              total: visible.length,
              page: 1,
              page_size: 20,
              total_pages: 1,
            }),
          };
        }
        if (url.includes('/admin/orders/') && url.endsWith('/status') && method === 'PATCH') {
          const body = JSON.parse(String(init?.body ?? '{}')) as { status: OrderResponse['status'] };
          adminOrders = adminOrders.map((o) => ({ ...o, status: body.status }));
          return { ok: true, status: 200, json: async () => adminOrders[0] };
        }
        if (url.includes('/admin/orders') && method === 'GET') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: adminOrders,
              total: adminOrders.length,
              page: 1,
              page_size: 20,
              total_pages: 1,
            }),
          };
        }
        if (url.includes('/products') && method === 'GET') {
          const visible = adminProducts.filter((p) => p.deleted_at === null);
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: visible,
              total: visible.length,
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
    await screen.findByText('Combo 2 Cachitos + Papelón con Limón');

    // Login as admin
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    const authDialog = screen.getByRole('dialog', { name: /iniciar sesión/i });
    fireEvent.change(within(authDialog).getByLabelText(/correo electrónico/i), {
      target: { value: 'admin@alonsbakery.com' },
    });
    fireEvent.change(within(authDialog).getByLabelText(/contraseña/i), {
      target: { value: 'admin-password-123' },
    });
    fireEvent.click(within(authDialog).getByRole('button', { name: /ingresar/i }));

    // Open Panel Admin via account submenu showing Admin Alon's name
    const accountTrigger = await screen.findByRole('button', {
      name: /menú de cuenta de admin alon/i,
    });
    expect(accountTrigger).toHaveTextContent('Admin Alon');
    fireEvent.click(accountTrigger);
    fireEvent.click(screen.getByRole('menuitem', { name: /panel admin/i }));
    const adminDialog = await screen.findByRole('dialog', { name: /panel de administración/i });
    expect(
      await within(adminDialog).findByText('Combo 2 Cachitos + Papelón con Limón'),
    ).toBeInTheDocument();

    // Edit product to add a second gallery image and promote it to primary cover
    fireEvent.click(within(adminDialog).getByRole('button', { name: /^editar$/i }));
    const editDialog = screen.getByRole('dialog', { name: /editar producto/i });
    const addUrlInput = within(editDialog).getByLabelText(/o agregar imagen por url/i);
    fireEvent.change(addUrlInput, {
      target: { value: '/images/products/torta-tres-leches.svg' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: /agregar url/i }));
    expect(within(editDialog).getByText(/2 de 8 imágenes/i)).toBeInTheDocument();

    fireEvent.click(within(editDialog).getByRole('button', { name: /usar como portada/i }));
    fireEvent.click(within(editDialog).getByRole('button', { name: /guardar cambios/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /editar producto/i })).not.toBeInTheDocument();
    });
    expect(adminProducts[0].images).toEqual([
      '/images/products/torta-tres-leches.svg',
      '/images/products/combo-desayuno-cachitos.svg',
    ]);

    // Soft-delete product
    fireEvent.click(within(adminDialog).getByRole('button', { name: /eliminar/i }));
    await waitFor(() => {
      expect(
        within(adminDialog).queryByText('Combo 2 Cachitos + Papelón con Limón'),
      ).not.toBeInTheDocument();
    });

    // Enable "Mostrar eliminados" and restore
    fireEvent.click(within(adminDialog).getByLabelText(/mostrar eliminados/i));
    expect(
      await within(adminDialog).findByText('Combo 2 Cachitos + Papelón con Limón'),
    ).toBeInTheDocument();
    fireEvent.click(within(adminDialog).getByRole('button', { name: /restaurar/i }));
    await waitFor(() => {
      expect(within(adminDialog).queryByText(/^eliminado$/i)).not.toBeInTheDocument();
    });

    // Switch to Pedidos tab, verify WhatsApp reply link, and mark order as Completado
    fireEvent.click(within(adminDialog).getByRole('button', { name: /pedidos/i }));
    expect(await within(adminDialog).findByText('AB-20261217-0001')).toBeInTheDocument();
    const replyLink = within(adminDialog).getByRole('link', { name: /responder por whatsapp/i });
    expect(replyLink).toHaveAttribute('href', expect.stringContaining('https://wa.me/5491155550001'));
    const statusSelect = within(adminDialog).getByLabelText(/estado del pedido ab-20261217-0001/i);
    fireEvent.change(statusSelect, { target: { value: 'completed' } });
    await waitFor(() => {
      expect(statusSelect).toBeDisabled();
    });
  });
});

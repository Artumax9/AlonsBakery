import { apiRequest } from './client';
import type {
  OrderCreatePayload,
  OrderResponse,
  OrderStatus,
  PaginatedResponse,
} from '../types/storefront';

export async function createOrder(payload: OrderCreatePayload): Promise<OrderResponse> {
  return apiRequest<OrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchOrderById(orderId: string): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/${encodeURIComponent(orderId)}`);
}

export async function fetchMyOrders(
  params: { status?: OrderStatus | null; page?: number; pageSize?: number } = {},
): Promise<PaginatedResponse<OrderResponse>> {
  const query = new URLSearchParams();
  if (params.status) {
    query.set('status', params.status);
  }
  if (params.page && params.page > 1) {
    query.set('page', String(params.page));
  }
  if (params.pageSize) {
    query.set('page_size', String(params.pageSize));
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<PaginatedResponse<OrderResponse>>(`/orders/me${suffix}`);
}

export async function cancelMyOrder(orderId: string): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
  });
}

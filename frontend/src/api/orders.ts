import { apiRequest } from './client';
import type { OrderCreatePayload, OrderResponse } from '../types/storefront';

export async function createOrder(payload: OrderCreatePayload): Promise<OrderResponse> {
  return apiRequest<OrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchOrderById(orderId: string): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/${encodeURIComponent(orderId)}`);
}

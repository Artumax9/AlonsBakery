import { apiRequest, apiUpload } from './client';
import type {
  AdminProduct,
  OrderResponse,
  OrderStatus,
  PaginatedResponse,
  ProductCategory,
  ProductFormPayload,
} from '../types/storefront';

export async function fetchAdminProducts(params: {
  includeDeleted?: boolean;
  category?: ProductCategory | null;
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<AdminProduct>> {
  const query = new URLSearchParams();
  if (params.includeDeleted) query.set('include_deleted', 'true');
  if (params.category) query.set('category', params.category);
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.page && params.page > 1) query.set('page', String(params.page));
  if (params.pageSize) query.set('page_size', String(params.pageSize));
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<PaginatedResponse<AdminProduct>>(`/admin/products${suffix}`);
}

export async function createAdminProduct(payload: ProductFormPayload): Promise<AdminProduct> {
  return apiRequest<AdminProduct>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(
  productId: string,
  payload: Partial<ProductFormPayload>,
): Promise<AdminProduct> {
  return apiRequest<AdminProduct>(`/admin/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function softDeleteAdminProduct(productId: string): Promise<AdminProduct> {
  return apiRequest<AdminProduct>(`/admin/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}

export async function restoreAdminProduct(productId: string): Promise<AdminProduct> {
  return apiRequest<AdminProduct>(`/admin/products/${encodeURIComponent(productId)}/restore`, {
    method: 'POST',
  });
}

export async function uploadProductImage(file: File): Promise<{ image_url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiUpload<{ image_url: string }>('/admin/uploads/product-image', formData);
}

export async function fetchAdminOrders(params: {
  status?: OrderStatus | null;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<OrderResponse>> {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.page && params.page > 1) query.set('page', String(params.page));
  if (params.pageSize) query.set('page_size', String(params.pageSize));
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<PaginatedResponse<OrderResponse>>(`/admin/orders${suffix}`);
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

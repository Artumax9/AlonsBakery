import { apiRequest } from './client';
import type {
  Category,
  PaginatedResponse,
  Product,
  ProductCategory,
} from '../types/storefront';

export async function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/categories');
}

export interface ProductQueryParams {
  category?: ProductCategory | null;
  search?: string;
  availableOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function fetchProducts(
  params: ProductQueryParams = {},
): Promise<PaginatedResponse<Product>> {
  const query = new URLSearchParams();
  if (params.category) {
    query.set('category', params.category);
  }
  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.availableOnly) {
    query.set('available_only', 'true');
  }
  if (params.page && params.page > 1) {
    query.set('page', String(params.page));
  }
  if (params.pageSize) {
    query.set('page_size', String(params.pageSize));
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<PaginatedResponse<Product>>(`/products${suffix}`);
}

export async function fetchProductById(productId: string): Promise<Product> {
  return apiRequest<Product>(`/products/${encodeURIComponent(productId)}`);
}

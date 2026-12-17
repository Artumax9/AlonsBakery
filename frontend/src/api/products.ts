import { apiRequest } from './client';
import type { Category, Product, ProductCategory } from '../types/storefront';

export async function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/categories');
}

export interface ProductQueryParams {
  category?: ProductCategory | null;
  search?: string;
  availableOnly?: boolean;
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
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
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<Product[]>(`/products${suffix}`);
}

export async function fetchProductById(productId: string): Promise<Product> {
  return apiRequest<Product>(`/products/${encodeURIComponent(productId)}`);
}

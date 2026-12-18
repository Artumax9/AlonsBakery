export type ProductCategory = 'desserts' | 'savory' | 'drinks' | 'combos';

export type ActiveCurrency = 'ARS';

export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'pending_whatsapp'
  | 'confirmed'
  | 'preparing'
  | 'completed'
  | 'cancelled';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
  user: UserProfile;
}

export interface Category {
  id: ProductCategory;
  label: string;
  product_count: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  currency: ActiveCurrency;
  image_url: string;
  images?: string[];
  is_available: boolean;
}

export interface AdminProduct extends Product {
  deleted_at: string | null;
}

export interface ProductFormPayload {
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  image_url: string;
  images?: string[];
  is_available: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItemPayload {
  product_id: string;
  quantity: number;
}

export interface OrderCreatePayload {
  customer_name: string;
  customer_phone: string;
  notes?: string | null;
  items: OrderItemPayload[];
}

export interface OrderItemResponse {
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface OrderResponse {
  order_id: string;
  user_id?: string | null;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  notes: string | null;
  currency: ActiveCurrency;
  items: OrderItemResponse[];
  subtotal: number;
  total: number;
  created_at: string;
  whatsapp_message: string;
  whatsapp_url: string;
}

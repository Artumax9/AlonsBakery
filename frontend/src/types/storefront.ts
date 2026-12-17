export type ProductCategory = 'desserts' | 'savory' | 'drinks' | 'combos';

export type ActiveCurrency = 'ARS';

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
  status: 'pending_whatsapp';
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

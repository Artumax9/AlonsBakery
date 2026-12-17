import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MAX_ITEM_QUANTITY } from '../../i18n/es';
import type { CartItem, Product } from '../../types/storefront';
import { CartContext } from './useCart';

const STORAGE_KEY = 'alons_bakery_cart_v1';
const MAX_ITEM_QTY = MAX_ITEM_QUANTITY;

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof (entry as CartItem).quantity === 'number' &&
        (entry as CartItem).quantity >= 1 &&
        Boolean((entry as CartItem).product?.id),
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (!product.is_available || quantity < 1) return;
    setItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? {
                ...entry,
                product,
                quantity: Math.min(MAX_ITEM_QTY, entry.quantity + quantity),
              }
            : entry,
        );
      }
      return [...prev, { product, quantity: Math.min(MAX_ITEM_QTY, quantity) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((entry) => entry.product.id !== productId);
      }
      return prev.map((entry) =>
        entry.product.id === productId
          ? { ...entry, quantity: Math.min(MAX_ITEM_QTY, quantity) }
          : entry,
      );
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items],
  );

  const total = useMemo(
    () => items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      total,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, itemCount, total, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ProductData } from "@/data/zeyraglow/products";

export interface CartItem {
  id: number;
  slug: string;
  cartKey?: string;
  variantId?: string;
  variantTitle?: string;
  name: string;
  price: number;
  size?: string;
  image: string;
  quantity: number;
}

export interface AddToCartVariant {
  variantId?: string;
  variantTitle?: string;
  price?: number;
  image?: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  itemCount: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: ProductData,
    quantity?: number,
    variant?: AddToCartVariant
  ) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  removeItem: (itemKey: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "zeyra_glow_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const lockedScrollY = useRef(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!isOpen) {
      if (document.body.dataset.zeyraScrollLocked === "true") {
        document.body.dataset.zeyraScrollLocked = "false";
        document.body.classList.remove("zeyra-cart-drawer-open");
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        window.scrollTo(0, lockedScrollY.current);
      }
      return;
    }

    lockedScrollY.current =
      window.scrollY || document.documentElement.scrollTop || 0;
    document.body.dataset.zeyraScrollLocked = "true";
    document.body.classList.add("zeyra-cart-drawer-open");
    document.body.style.position = "fixed";
    document.body.style.top = `-${lockedScrollY.current}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (
      product: ProductData,
      quantity = 1,
      variant?: AddToCartVariant
    ) => {
      const cartKey = variant?.variantId
        ? `${product.slug}::${variant.variantId}`
        : product.slug;
      const resolvedPrice =
        typeof variant?.price === "number" ? variant.price : product.price;
      const resolvedImage = variant?.image || product.primaryImage;
      const resolvedSize = variant?.variantTitle || product.size;

      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => (i.cartKey ?? i.slug) === cartKey
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + quantity,
          };
          return next;
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            cartKey,
            variantId: variant?.variantId,
            variantTitle: variant?.variantTitle,
            name: product.name,
            price: resolvedPrice,
            size: resolvedSize,
            image: resolvedImage,
            quantity,
          },
        ];
      });
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((itemKey: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => (i.cartKey ?? i.slug) !== itemKey);
      }
      return prev.map((i) =>
        (i.cartKey ?? i.slug) === itemKey ? { ...i, quantity } : i
      );
    });
  }, []);

  const removeItem = useCallback((itemKey: string) => {
    setItems((prev) => prev.filter((i) => (i.cartKey ?? i.slug) !== itemKey));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      itemCount,
      subtotal,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isOpen,
      itemCount,
      subtotal,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

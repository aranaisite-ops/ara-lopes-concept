"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Product } from "@/data/products";

export type CartLine = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
  maxQuantity?: number;
};

type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  hydrated: boolean;
  addItem: (product: Product, size: string, color: string) => boolean;
  updateQuantity: (line: CartLine, quantity: number) => void;
  removeItem: (line: CartLine) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "ara-lopes-concept-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);
const EMPTY_SNAPSHOT = { items: [] as CartLine[], hydrated: false };
let snapshot: { items: CartLine[]; hydrated: boolean } = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    typeof line.size === "string" &&
    typeof line.color === "string" &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0 &&
    (line.maxQuantity === undefined ||
      (typeof line.maxQuantity === "number" &&
        Number.isInteger(line.maxQuantity) &&
        line.maxQuantity >= 0))
  );
}

function matchesLine(a: CartLine, b: CartLine) {
  return a.productId === b.productId && a.size === b.size && a.color === b.color;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function readStoredItems(value: string | null) {
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  return Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
}

function hydrateCart() {
  if (snapshot.hydrated || typeof window === "undefined") return;
  let items: CartLine[] = [];
  try {
    items = readStoredItems(window.localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    console.error("Não foi possível restaurar a sacola salva.", error);
  }
  snapshot = { items, hydrated: true };
  notify();
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  try {
    snapshot = { items: readStoredItems(event.newValue), hydrated: true };
    notify();
  } catch (error) {
    console.error("Não foi possível sincronizar a sacola entre abas.", error);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    hydrateCart();
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return EMPTY_SNAPSHOT;
}

function saveItems(items: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Não foi possível salvar a sacola neste navegador.", error);
  }
  snapshot = { items, hydrated: true };
  notify();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const addItem = useCallback((product: Product, size: string, color: string) => {
    const maxQuantity = product.isDemo === false ? product.stock ?? 0 : undefined;
    if (maxQuantity !== undefined && maxQuantity < 1) return false;
    const incoming = { productId: product.id, size, color, quantity: 1, maxQuantity };
    const existing = snapshot.items.find((line) => matchesLine(line, incoming));
    if (
      existing &&
      maxQuantity !== undefined &&
      existing.quantity >= maxQuantity
    ) {
      return false;
    }
    const items = existing
      ? snapshot.items.map((line) =>
          matchesLine(line, incoming)
            ? { ...line, quantity: line.quantity + 1, maxQuantity }
            : line,
        )
      : [...snapshot.items, incoming];
    saveItems(items);
    return true;
  }, []);

  const updateQuantity = useCallback((line: CartLine, quantity: number) => {
    const allowedQuantity = line.maxQuantity === undefined
      ? quantity
      : Math.min(quantity, line.maxQuantity);
    const items = allowedQuantity < 1
      ? snapshot.items.filter((entry) => !matchesLine(entry, line))
      : snapshot.items.map((entry) =>
          matchesLine(entry, line) ? { ...entry, quantity: allowedQuantity } : entry,
        );
    saveItems(items);
  }, []);

  const removeItem = useCallback((line: CartLine) => {
    saveItems(snapshot.items.filter((entry) => !matchesLine(entry, line)));
  }, []);

  const clearCart = useCallback(() => saveItems([]), []);
  const itemCount = current.items.reduce((total, line) => total + line.quantity, 0);

  const value = useMemo(
    () => ({
      items: current.items,
      itemCount,
      hydrated: current.hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [current, itemCount, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart precisa ser usado dentro de CartProvider.");
  return context;
}

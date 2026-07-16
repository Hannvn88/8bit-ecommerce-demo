"use client";

// Central client-side store for the whole demo. Cart, inventory, the placed
// order, and the fulfillment status all live here so the checkout can hand an
// order to the automation section, which then decrements the very same
// inventory numbers on screen. React Context + useReducer keeps it dependency-
// free; everything that touches it is a Client Component.

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";
import type { ReactNode } from "react";
import { CATALOG, CATALOG_BY_ID } from "@/lib/catalog";

export type Customer = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type OrderLine = {
  id: string;
  name: string;
  qty: number;
  price: number;
  before: number; // inventory before this order
  after: number; // inventory after this order
};

export type Order = {
  code: string; // short human code, e.g. WF-9F2A
  lines: OrderLine[];
  total: number;
  customer: Customer;
  placedAt: number;
};

// shopping → submitting (POST in flight) → processing (order placed, automation
// runs) → fulfilled (inventory committed, email "sent").
export type Status = "shopping" | "submitting" | "processing" | "fulfilled";

export type CartLine = { id: string; qty: number };

type State = {
  cart: CartLine[];
  inventory: Record<string, number>;
  order: Order | null;
  status: Status;
  error: string | null;
};

const initialInventory: Record<string, number> = Object.fromEntries(
  CATALOG.map((p) => [p.id, p.stock]),
);

const initialState: State = {
  cart: [],
  inventory: initialInventory,
  order: null,
  status: "shopping",
  error: null,
};

type Action =
  | { type: "ADD"; id: string; qty: number }
  | { type: "SET_QTY"; id: string; qty: number }
  | { type: "REMOVE"; id: string }
  | { type: "CLEAR" }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_ERROR"; error: string }
  | { type: "ORDER_PLACED"; order: Order }
  | { type: "FULFILL" }
  | { type: "RESET" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD": {
      const stock = state.inventory[action.id] ?? 0;
      const existing = state.cart.find((l) => l.id === action.id);
      const nextQty = Math.min((existing?.qty ?? 0) + action.qty, stock);
      if (nextQty <= 0) return state;
      const cart = existing
        ? state.cart.map((l) =>
            l.id === action.id ? { ...l, qty: nextQty } : l,
          )
        : [...state.cart, { id: action.id, qty: nextQty }];
      return { ...state, cart };
    }
    case "SET_QTY": {
      const stock = state.inventory[action.id] ?? 0;
      const qty = Math.max(0, Math.min(action.qty, stock));
      const cart =
        qty === 0
          ? state.cart.filter((l) => l.id !== action.id)
          : state.cart.map((l) => (l.id === action.id ? { ...l, qty } : l));
      return { ...state, cart };
    }
    case "REMOVE":
      return { ...state, cart: state.cart.filter((l) => l.id !== action.id) };
    case "CLEAR":
      return { ...state, cart: [] };
    case "SUBMIT_START":
      return { ...state, status: "submitting", error: null };
    case "SUBMIT_ERROR":
      return { ...state, status: "shopping", error: action.error };
    case "ORDER_PLACED":
      // Order captured; cart empties and the automation takes over.
      return { ...state, order: action.order, status: "processing", cart: [] };
    case "FULFILL": {
      if (!state.order) return state;
      // Commit the decrements the DB terminal just animated.
      const inventory = { ...state.inventory };
      for (const line of state.order.lines) inventory[line.id] = line.after;
      return { ...state, inventory, status: "fulfilled" };
    }
    case "RESET":
      return { ...state, order: null, status: "shopping", error: null };
    default:
      return state;
  }
}

function makeOrderCode(): string {
  const s = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `WF-${s}`;
}

type ShopApi = {
  cart: CartLine[];
  inventory: Record<string, number>;
  order: Order | null;
  status: Status;
  error: string | null;
  cartCount: number;
  cartTotal: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  placeOrder: (customer: Customer) => Promise<boolean>;
  fulfill: () => void;
  reset: () => void;
};

const ShopContext = createContext<ShopApi | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const cartCount = useMemo(
    () => state.cart.reduce((n, l) => n + l.qty, 0),
    [state.cart],
  );
  const cartTotal = useMemo(
    () =>
      state.cart.reduce(
        (sum, l) => sum + (CATALOG_BY_ID[l.id]?.price ?? 0) * l.qty,
        0,
      ),
    [state.cart],
  );

  const add = useCallback((id: string, qty = 1) => {
    dispatch({ type: "ADD", id, qty });
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    dispatch({ type: "SET_QTY", id, qty });
  }, []);
  const remove = useCallback((id: string) => dispatch({ type: "REMOVE", id }), []);
  const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const fulfill = useCallback(() => dispatch({ type: "FULFILL" }), []);
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  const placeOrder = useCallback(
    async (customer: Customer): Promise<boolean> => {
      // Snapshot the cart into an order with before/after stock per line.
      const lines: OrderLine[] = state.cart.map((l) => {
        const p = CATALOG_BY_ID[l.id];
        const before = state.inventory[l.id] ?? 0;
        return {
          id: l.id,
          name: p.name,
          qty: l.qty,
          price: p.price,
          before,
          after: Math.max(0, before - l.qty),
        };
      });
      if (lines.length === 0) {
        dispatch({ type: "SUBMIT_ERROR", error: "Your satchel is empty." });
        return false;
      }
      const order: Order = {
        code: makeOrderCode(),
        lines,
        total: cartTotal,
        customer,
        placedAt: Date.now(),
      };

      dispatch({ type: "SUBMIT_START" });
      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: order.code,
            customer,
            items: lines.map((l) => ({
              id: l.id,
              name: l.name,
              qty: l.qty,
              price: l.price,
            })),
            total: order.total,
          }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          dispatch({
            type: "SUBMIT_ERROR",
            error: body?.error ?? `Checkout failed (${res.status}).`,
          });
          return false;
        }
        dispatch({ type: "ORDER_PLACED", order });
        return true;
      } catch {
        dispatch({
          type: "SUBMIT_ERROR",
          error: "Network error. The courier never left the gate.",
        });
        return false;
      }
    },
    [state.cart, state.inventory, cartTotal],
  );

  const api: ShopApi = {
    cart: state.cart,
    inventory: state.inventory,
    order: state.order,
    status: state.status,
    error: state.error,
    cartCount,
    cartTotal,
    add,
    setQty,
    remove,
    clear,
    placeOrder,
    fulfill,
    reset,
  };

  return <ShopContext.Provider value={api}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopApi {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within <ShopProvider>");
  return ctx;
}

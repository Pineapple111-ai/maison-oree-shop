"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * 장바구니 (비회원: localStorage). 로그인 연동 후에는 carts / cart_items 테이블과 동기화합니다.
 * 가격·상품명은 표시용 스냅샷이며, 주문 시 서버에서 다시 계산합니다.
 */
export interface CartLine {
  key: string; // variantId
  productId: string;
  variantId: string;
  slug: string;
  brand: string;
  name: string;
  thumbnail: string;
  color: string; // value
  colorLabel: string;
  size: string;
  unitPrice: number;
  listPrice: number;
  quantity: number;
  selected: boolean;
  addedAt: number;
}

export const MAX_QTY = 10;

interface CartState {
  lines: CartLine[];
  add: (line: Omit<CartLine, "key" | "selected" | "addedAt">) => void;
  setQuantity: (key: string, qty: number) => void;
  changeOption: (key: string, next: Pick<CartLine, "variantId" | "color" | "colorLabel" | "size">) => void;
  toggle: (key: string) => void;
  toggleAll: (selected: boolean) => void;
  remove: (keys: string[]) => void;
  clearSelected: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((s) => {
          const existing = s.lines.find((l) => l.key === line.variantId);
          if (existing) {
            return { lines: s.lines.map((l) => (l.key === line.variantId ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + line.quantity), selected: true } : l)) };
          }
          return { lines: [{ ...line, key: line.variantId, selected: true, addedAt: Date.now() }, ...s.lines] };
        }),
      setQuantity: (key, qty) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(MAX_QTY, qty)) } : l)) })),
      changeOption: (key, next) =>
        set((s) => {
          const dup = s.lines.find((l) => l.key === next.variantId && l.key !== key);
          if (dup) {
            const cur = s.lines.find((l) => l.key === key)!;
            return { lines: s.lines.filter((l) => l.key !== key).map((l) => (l.key === dup.key ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + cur.quantity) } : l)) };
          }
          return { lines: s.lines.map((l) => (l.key === key ? { ...l, ...next, key: next.variantId } : l)) };
        }),
      toggle: (key) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, selected: !l.selected } : l)) })),
      toggleAll: (selected) => set((s) => ({ lines: s.lines.map((l) => ({ ...l, selected })) })),
      remove: (keys) => set((s) => ({ lines: s.lines.filter((l) => !keys.includes(l.key)) })),
      clearSelected: () => set((s) => ({ lines: s.lines.filter((l) => !l.selected) })),
    }),
    { name: "mo-cart", version: 1 },
  ),
);

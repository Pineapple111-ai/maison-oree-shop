"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** 찜 목록 — 로그인 연동 후 wishlists 테이블과 동기화 */
interface WishlistState {
  ids: string[];
  toggle: (productId: string) => boolean; // 추가되면 true
  remove: (productIds: string[]) => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const has = get().ids.includes(id);
        set({ ids: has ? get().ids.filter((x) => x !== id) : [id, ...get().ids].slice(0, 300) });
        return !has;
      },
      remove: (ids) => set((s) => ({ ids: s.ids.filter((x) => !ids.includes(x)) })),
    }),
    { name: "mo-wishlist", version: 1 },
  ),
);

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** 최근 본 상품 · 최근 검색어 */
interface HistoryState {
  viewed: string[]; // product ids, 최신순
  searches: string[];
  addViewed: (id: string) => void;
  removeViewed: (id: string) => void;
  clearViewed: () => void;
  addSearch: (q: string) => void;
  removeSearch: (q: string) => void;
  clearSearches: () => void;
}

export const useHistory = create<HistoryState>()(
  persist(
    (set) => ({
      viewed: [],
      searches: [],
      addViewed: (id) => set((s) => ({ viewed: [id, ...s.viewed.filter((x) => x !== id)].slice(0, 30) })),
      removeViewed: (id) => set((s) => ({ viewed: s.viewed.filter((x) => x !== id) })),
      clearViewed: () => set({ viewed: [] }),
      addSearch: (q) => {
        const t = q.trim();
        if (!t) return;
        set((s) => ({ searches: [t, ...s.searches.filter((x) => x !== t)].slice(0, 10) }));
      },
      removeSearch: (q) => set((s) => ({ searches: s.searches.filter((x) => x !== q) })),
      clearSearches: () => set({ searches: [] }),
    }),
    { name: "mo-history", version: 1 },
  ),
);

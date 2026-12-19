"use client";

import { create } from "zustand";

/** 전역 UI 상태 (영속 X) */
interface UIState {
  searchOpen: boolean;
  menuOpen: boolean;
  toast: { id: number; message: string; action?: { label: string; href: string } } | null;
  setSearchOpen: (o: boolean) => void;
  setMenuOpen: (o: boolean) => void;
  showToast: (message: string, action?: { label: string; href: string }) => void;
  hideToast: () => void;
}

export const useUI = create<UIState>()((set) => ({
  searchOpen: false,
  menuOpen: false,
  toast: null,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  showToast: (message, action) => set({ toast: { id: Date.now(), message, action } }),
  hideToast: () => set({ toast: null }),
}));

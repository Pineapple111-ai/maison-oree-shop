"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** localStorage 기반 스토어를 SSR 불일치 없이 쓰기 위한 훅 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

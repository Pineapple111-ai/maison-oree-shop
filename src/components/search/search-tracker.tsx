"use client";

import { useEffect } from "react";
import { useHistory } from "@/stores/history";

/** 검색 결과 페이지 진입 시 최근 검색어에 기록 (URL 직접 진입 포함) */
export function SearchTracker({ q }: { q: string }) {
  const addSearch = useHistory((s) => s.addSearch);
  useEffect(() => addSearch(q), [q, addSearch]);
  return null;
}

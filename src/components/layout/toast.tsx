"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useUI } from "@/stores/ui";

export function Toast() {
  const { toast, hideToast } = useUI();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hideToast, 2600);
    return () => clearTimeout(t);
  }, [toast, hideToast]);
  if (!toast) return null;
  return (
    <div role="status" className="fixed inset-x-4 bottom-20 z-[60] mx-auto flex max-w-md animate-fade-in items-center justify-between gap-4 bg-ink px-5 py-3.5 text-sm text-white lg:bottom-8">
      <span>{toast.message}</span>
      {toast.action && (
        <Link href={toast.action.href} onClick={hideToast} className="shrink-0 text-champagne underline underline-offset-4">
          {toast.action.label}
        </Link>
      )}
    </div>
  );
}

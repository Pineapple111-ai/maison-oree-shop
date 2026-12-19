"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function NoticeBar({ items }: { items: { title: string; href: string | null }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  const item = items[i];
  return (
    <div className="border-b border-line bg-ivory-deep text-charcoal">
      <div className="container-x flex h-9 items-center justify-center text-center text-xs tracking-wide" aria-live="polite">
        {item.href ? <Link href={item.href} className="truncate hover:underline">{item.title}</Link> : <span className="truncate">{item.title}</span>}
      </div>
    </div>
  );
}

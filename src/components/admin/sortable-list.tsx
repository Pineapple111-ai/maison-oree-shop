"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SortItem {
  id: string;
  title: string;
  sub?: string;
  href?: string;
  muted?: boolean;
  tags?: string[];
}

/** 끌어서(또는 ↑↓ 버튼으로) 순서를 바꾸고 저장 */
export function SortableList({ items: initial, onSave, saveLabel = "순서 저장" }: { items: SortItem[]; onSave: (ids: string[]) => Promise<{ ok: boolean; message: string }>; saveLabel?: string }) {
  const [items, setItems] = useState(initial);
  const [drag, setDrag] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setItems(next);
    setDirty(true);
    setMsg(null);
  };

  return (
    <div>
      <div className="sticky top-14 z-10 mb-3 flex items-center justify-between gap-3 border border-line bg-white px-3 py-2 md:top-0">
        <span className="text-[12px] text-warmgrey">{dirty ? "순서가 바뀌었습니다. 저장을 눌러 주세요." : "≡ 를 끌거나 ↑↓ 로 순서를 바꿀 수 있습니다."}</span>
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() => start(async () => {
            const r = await onSave(items.map((i) => i.id));
            setMsg(r);
            if (r.ok) setDirty(false);
          })}
          className="h-9 bg-ink px-4 text-[13px] text-white disabled:opacity-40"
        >
          {pending ? "저장 중…" : saveLabel}
        </button>
      </div>
      {msg && <p className={cn("mb-2 text-[13px]", msg.ok ? "text-success" : "text-sale")}>{msg.message}</p>}
      <ol className="divide-y divide-line border border-line bg-white">
        {items.map((it, i) => (
          <li
            key={it.id}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => {
              e.preventDefault();
              if (drag !== null && drag !== i) {
                move(drag, i);
                setDrag(i);
              }
            }}
            onDragEnd={() => setDrag(null)}
            className={cn("flex items-center gap-2 px-2 py-2 md:px-3", drag === i && "bg-ivory", it.muted && "text-mute")}
          >
            <GripVertical className="size-4 shrink-0 cursor-grab text-mute" aria-hidden />
            <span className="w-7 shrink-0 text-right text-[12px] text-warmgrey tabular-nums">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {it.href ? <Link href={it.href} className="truncate text-[14px] font-medium hover:underline">{it.title}</Link> : <span className="truncate text-[14px] font-medium">{it.title}</span>}
                {it.tags?.map((t) => <span key={t} className="border border-line px-1.5 text-[11px] text-warmgrey">{t}</span>)}
              </div>
              {it.sub && <p className="truncate text-[12px] text-warmgrey">{it.sub}</p>}
            </div>
            <button type="button" aria-label="위로" onClick={() => move(i, i - 1)} disabled={i === 0} className="flex size-8 items-center justify-center border border-line disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="아래로" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="flex size-8 items-center justify-center border border-line disabled:opacity-30"><ArrowDown className="size-4" /></button>
          </li>
        ))}
      </ol>
    </div>
  );
}

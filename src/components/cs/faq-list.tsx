"use client";

import { useState } from "react";
import type { Faq } from "@/types/models";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const cats = ["전체", ...new Set(faqs.map((f) => f.category))];
  const [cat, setCat] = useState("전체");
  const list = cat === "전체" ? faqs : faqs.filter((f) => f.category === cat);
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={cn("h-9 border px-3.5 text-[13px]", cat === c ? "border-ink bg-ink text-white" : "border-line")}>{c}</button>)}
      </div>
      <Accordion type="single" collapsible className="border-t border-ink">
        {list.map((f) => (
          <AccordionItem key={f.id} value={f.id} title={<span id={f.id} className="scroll-mt-40"><span className="mr-2 font-display text-lg text-champagne">Q</span>{f.question}</span>}>
            <p className="bg-ivory p-4">{f.answer}</p>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}

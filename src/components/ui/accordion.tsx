"use client";

import * as React from "react";
import { Accordion as A } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Accordion = A.Root;

export function AccordionItem({ value, title, children, className }: { value: string; title: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <A.Item value={value} className={cn("border-b border-line", className)}>
      <A.Header>
        <A.Trigger className="group flex w-full items-center justify-between py-4 text-left text-[15px] font-medium">
          {title}
          <ChevronDown className="size-4 text-warmgrey transition-transform group-data-[state=open]:rotate-180" strokeWidth={1.5} />
        </A.Trigger>
      </A.Header>
      <A.Content className="pb-5 text-sm leading-relaxed text-charcoal">{children}</A.Content>
    </A.Item>
  );
}

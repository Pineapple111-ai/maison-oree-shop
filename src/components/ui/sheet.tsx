"use client";

import * as React from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

const sideClass = {
  left: "inset-y-0 left-0 h-full w-[88%] max-w-[400px] animate-slide-in-left",
  right: "inset-y-0 right-0 h-full w-[88%] max-w-[420px] animate-slide-in-right",
  bottom: "inset-x-0 bottom-0 max-h-[88dvh] w-full animate-slide-in-up",
} as const;

export function SheetContent({
  side = "right",
  title,
  className,
  children,
  hideClose,
}: {
  side?: keyof typeof sideClass;
  title: string;
  className?: string;
  children: React.ReactNode;
  hideClose?: boolean;
}) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/40" />
      <D.Content
        aria-describedby={undefined}
        className={cn("fixed z-50 flex flex-col bg-white focus:outline-none", sideClass[side], className)}
      >
        <D.Title className="sr-only">{title}</D.Title>
        {!hideClose && (
          <D.Close className="absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center" aria-label="닫기">
            <X className="size-5" strokeWidth={1.5} />
          </D.Close>
        )}
        {children}
      </D.Content>
    </D.Portal>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
  className,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/40" />
        <D.Content
          aria-describedby={undefined}
          className={cn("fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-white p-6 focus:outline-none", className)}
        >
          <div className="mb-5 flex items-center justify-between">
            <D.Title className="text-base font-semibold">{title}</D.Title>
            <D.Close className="-mr-2 inline-flex size-9 items-center justify-center" aria-label="닫기">
              <X className="size-5" strokeWidth={1.5} />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

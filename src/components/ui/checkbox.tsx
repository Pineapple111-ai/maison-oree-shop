import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** 네이티브 체크박스 기반 (접근성·폼 호환) */
export function Checkbox({ className, label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: React.ReactNode }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-sm select-none", props.disabled && "cursor-not-allowed opacity-40", className)}>
      <span className="relative inline-flex size-[18px] shrink-0">
        <input type="checkbox" className="peer absolute inset-0 appearance-none border border-line-strong bg-white checked:border-ink checked:bg-ink" {...props} />
        <Check className="pointer-events-none relative m-auto size-3 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      {label}
    </label>
  );
}

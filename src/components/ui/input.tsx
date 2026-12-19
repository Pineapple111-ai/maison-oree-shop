import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full border border-line bg-white px-3 text-[15px] text-ink placeholder:text-mute focus:border-ink focus:outline-none disabled:bg-ivory md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("min-h-32 w-full border border-line bg-white p-3 text-[15px] placeholder:text-mute focus:border-ink focus:outline-none md:text-sm", className)}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn("h-11 w-full appearance-none border border-line bg-white bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23111%22 stroke-width=%221.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_12px_center] bg-no-repeat pr-9 pl-3 text-[15px] focus:border-ink focus:outline-none md:text-sm", className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Field({ label, required, hint, children, className }: { label: string; required?: boolean; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="label">
        {label}
        {required && <span className="ml-0.5 text-champagne">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-warmgrey">{hint}</span>}
    </label>
  );
}

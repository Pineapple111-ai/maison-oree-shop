"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/admin/form";
import { cn } from "@/lib/utils";

/** 서버 액션 폼 + 결과 메시지 */
export function AdminForm({
  action,
  children,
  className,
  resetOnSuccess,
}: {
  action: (prev: ActionState, f: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      {state && (
        <p role="status" className={cn("mt-3 text-[13px]", state.ok ? "text-success" : "text-sale")}>
          {state.message}
        </p>
      )}
    </form>
  );
}

export function SubmitButton({ children = "저장", className, variant = "primary", confirm }: { children?: React.ReactNode; className?: string; variant?: "primary" | "outline" | "danger"; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className={cn(
        "inline-flex h-10 items-center justify-center px-5 text-[13px] font-medium whitespace-nowrap disabled:opacity-50",
        variant === "primary" && "bg-ink text-white hover:bg-charcoal",
        variant === "outline" && "border border-line-strong bg-white hover:border-ink",
        variant === "danger" && "border border-sale/50 bg-white text-sale hover:bg-sale/5",
        className,
      )}
    >
      {pending ? "처리 중…" : children}
    </button>
  );
}

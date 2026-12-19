import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ name, className }: { name: string; className?: string }) {
  return (
    <Link href="/" className={cn("font-display text-[22px] leading-none font-medium tracking-[0.22em] whitespace-nowrap md:text-[28px]", className)} aria-label={`${name} 홈`}>
      {name}
    </Link>
  );
}

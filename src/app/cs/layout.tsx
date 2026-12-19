import type { Metadata } from "next";
import { CsNav } from "@/components/cs/cs-nav";

export const metadata: Metadata = { title: { default: "고객센터", template: "%s | 고객센터" } };

export default function CsLayout({ children }: LayoutProps<"/cs">) {
  return (
    <div className="container-x py-8 md:py-12 lg:grid lg:grid-cols-[200px_1fr] lg:gap-16">
      <CsNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

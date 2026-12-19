import type { Metadata } from "next";
import { content } from "@/lib/data";
import { FaqList } from "@/components/cs/faq-list";

export const metadata: Metadata = { title: "자주 묻는 질문", alternates: { canonical: "/cs/faq" } };

export default async function FaqPage() {
  const faqs = await content.getFaqs();
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">자주 묻는 질문</h1>
      <FaqList faqs={faqs} />
    </>
  );
}

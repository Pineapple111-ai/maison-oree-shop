import type { Metadata } from "next";
import { InquiryForm } from "@/components/cs/inquiry-form";

export const metadata: Metadata = { title: "1:1 문의" };

export default function InquiryPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">1:1 문의</h1>
      <InquiryForm />
    </>
  );
}

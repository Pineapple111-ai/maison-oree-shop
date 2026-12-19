import { ProductGridSkeleton } from "@/components/product/product-grid";

export default function Loading() {
  return (
    <div className="container-x py-10">
      <div className="mx-auto mb-10 h-7 w-48 animate-pulse bg-ivory-deep" />
      <ProductGridSkeleton count={8} />
    </div>
  );
}

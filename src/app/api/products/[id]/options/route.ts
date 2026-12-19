import { NextResponse, type NextRequest } from "next/server";
import { catalog } from "@/lib/data";

/** 장바구니 옵션 변경용: 상품 옵션·재고 조회 (id 대신 slug 사용) */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/products/[id]/options">) {
  const { id } = await ctx.params;
  const p = await catalog.getProductBySlug(id);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ options: p.options, variants: p.variants.map((v) => ({ id: v.id, options: v.options, stock: v.stock })) });
}

import { NextResponse, type NextRequest } from "next/server";
import { catalog } from "@/lib/data";


/** 메인 '전체 상품' 더보기용 페이지 단위 조회 */
export async function GET(req: NextRequest) {
  const page = Math.max(1, Math.min(500, Number(req.nextUrl.searchParams.get("page")) || 1));
  const size = Math.max(4, Math.min(40, Number(req.nextUrl.searchParams.get("size")) || 16));
  const res = await catalog.listProducts({ page, pageSize: size, sort: "recommended" });
  return NextResponse.json({ items: res.items, page: res.page, totalPages: res.totalPages, total: res.total });
}

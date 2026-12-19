import { NextResponse, type NextRequest } from "next/server";
import { catalog } from "@/lib/data";

const PAGE_SIZE = 20;

/** 메인 '전체 상품' 더보기용 페이지 단위 조회 */
export async function GET(req: NextRequest) {
  const page = Math.max(1, Math.min(500, Number(req.nextUrl.searchParams.get("page")) || 1));
  const res = await catalog.listProducts({ page, pageSize: PAGE_SIZE, sort: "newest" });
  return NextResponse.json({ items: res.items, page: res.page, totalPages: res.totalPages, total: res.total });
}

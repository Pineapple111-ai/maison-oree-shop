import { NextResponse, type NextRequest } from "next/server";
import { catalog } from "@/lib/data";

/** 상품 요약 일괄 조회 (찜 목록·최근 본 상품 등 클라이언트 저장 ID → 카드 데이터) */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  const items = await catalog.getProductSummariesByIds(ids);
  return NextResponse.json({ items });
}

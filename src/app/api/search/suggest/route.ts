import { NextResponse, type NextRequest } from "next/server";
import { catalog } from "@/lib/data";

/** 검색어 자동완성 API — 추후 PostgreSQL FTS / 검색엔진으로 교체해도 응답 형식은 유지 */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").slice(0, 50);
  const data = await catalog.suggest(q);
  return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
}

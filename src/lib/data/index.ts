import "server-only";
/**
 * 데이터 소스 선택.
 * DATA_SOURCE=mock | supabase. 지정하지 않으면 Supabase 환경변수
 * (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY)가 있을 때 supabase, 없으면 mock 입니다.
 *
 * 화면 코드는 항상 여기서만 import 합니다:
 *   import { catalog, content, account, orders } from "@/lib/data";
 */
import type { AccountRepository, CatalogRepository, ContentRepository, OrderRepository } from "./repositories";
import { mockCatalogRepository } from "./mock/catalog";
import { mockAccountRepository, mockContentRepository, mockOrderRepository } from "./mock/others";
import {
  supabaseAccountRepository,
  supabaseCatalogRepository,
  supabaseContentRepository,
  supabaseOrderRepository,
} from "./supabase";
import { isSupabaseDataReady } from "@/lib/supabase/admin";

const requested = process.env.DATA_SOURCE;
export const DATA_SOURCE: "mock" | "supabase" =
  requested === "mock" ? "mock" : requested === "supabase" || isSupabaseDataReady ? "supabase" : "mock";

if (DATA_SOURCE === "supabase" && !isSupabaseDataReady) {
  throw new Error("[data] DATA_SOURCE=supabase 이지만 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY 가 없습니다.");
}

const useDb = DATA_SOURCE === "supabase";
export const catalog: CatalogRepository = useDb ? supabaseCatalogRepository : mockCatalogRepository;
export const content: ContentRepository = useDb ? supabaseContentRepository : mockContentRepository;
export const account: AccountRepository = useDb ? supabaseAccountRepository : mockAccountRepository;
export const orders: OrderRepository = useDb ? supabaseOrderRepository : mockOrderRepository;

export type * from "./repositories";

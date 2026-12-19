import "server-only";
/**
 * 데이터 소스 선택.
 * DATA_SOURCE=mock (기본) | supabase (추후 lib/data/supabase/* 구현 후 연결)
 *
 * 화면 코드는 항상 여기서만 import 합니다:
 *   import { catalog, content, account, orders } from "@/lib/data";
 */
import type { AccountRepository, CatalogRepository, ContentRepository, OrderRepository } from "./repositories";
import { mockCatalogRepository } from "./mock/catalog";
import { mockAccountRepository, mockContentRepository, mockOrderRepository } from "./mock/others";

const source = process.env.DATA_SOURCE ?? "mock";

if (source !== "mock") {
  // Supabase 구현체가 추가되기 전까지는 Mock 으로 동작합니다.
  console.warn(`[data] DATA_SOURCE=${source} 구현이 아직 없어 mock 으로 동작합니다.`);
}

export const catalog: CatalogRepository = mockCatalogRepository;
export const content: ContentRepository = mockContentRepository;
export const account: AccountRepository = mockAccountRepository;
export const orders: OrderRepository = mockOrderRepository;

export type * from "./repositories";

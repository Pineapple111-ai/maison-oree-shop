import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { SHOP_CACHE_TAG } from "@/lib/data/supabase/load";

/** 관리자에서 저장한 내용이 쇼핑몰 화면에 바로 반영되도록 캐시를 비웁니다 */
export function refreshShop() {
  revalidateTag(SHOP_CACHE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

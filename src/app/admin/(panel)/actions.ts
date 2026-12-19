"use server";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/admin/db";
import { seedSampleData } from "@/lib/admin/seed";
import { refreshShop } from "@/lib/admin/revalidate";
import type { ActionState } from "@/lib/admin/form";

export async function seedAction(_: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner"]);
  const r = await seedSampleData(db);
  if (!r.ok) return { ok: false, message: r.error };
  refreshShop();
  redirect("/admin?seeded=1");
}

export async function refreshShopAction(_: ActionState): Promise<ActionState> {
  await adminDb();
  refreshShop();
  return { ok: true, message: "쇼핑몰 화면을 새로 고쳤습니다." };
}

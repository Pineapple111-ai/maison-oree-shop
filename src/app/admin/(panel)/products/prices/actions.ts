"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { SALE_STATUS } from "@/lib/admin/labels";
import type { SaleStatus } from "@/types/models";

type DB = Awaited<ReturnType<typeof adminDb>>["db"];

/** 엑셀에 내려받는 한 줄 */
export interface PriceSheetRow { code: string; brand: string; name: string; list_price: number; sale_price: number; status: string }
/** 엑셀에서 읽어 올린 한 줄 (값은 셀 내용 그대로) */
export interface PriceUploadRow { line: number; code: string; list: string; sale: string }
export interface PriceChange { line: number; code: string; brand: string; name: string; oldList: number; newList: number; oldSale: number; newSale: number }
export interface PriceRowError { line: number; code: string; message: string }
export interface PricePreview { changes: PriceChange[]; errors: PriceRowError[]; unchanged: number }

const MAX_PRICE = 2_000_000_000;

type ProductRow = { id: string; code: string; name: string; list_price: number; sale_price: number; status: SaleStatus; brands: { name: string } | null };

/** Supabase는 한 번에 1,000개까지만 주므로 나눠서 모두 가져옵니다 */
async function loadAll(db: DB): Promise<ProductRow[]> {
  const out: ProductRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("products")
      .select("id, code, name, list_price, sale_price, status, brands(name)")
      .order("code")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as unknown as ProductRow[]));
    if (!data || data.length < 1000) return out;
  }
}

export async function exportPricesAction(): Promise<PriceSheetRow[]> {
  const { db } = await adminDb();
  const rows = await loadAll(db);
  return rows.map((p) => ({ code: p.code, brand: p.brands?.name ?? "", name: p.name, list_price: p.list_price, sale_price: p.sale_price, status: SALE_STATUS[p.status]?.label ?? p.status }));
}

/** "1,500,000원" → 1500000 · 빈 칸 → null(기존 값 유지) · 소수점은 반올림 */
function parsePrice(raw: string): number | null | "bad" {
  const s = String(raw ?? "").replace(/[,\s원₩]/g, "");
  if (s === "") return null;
  if (!/^\d+(\.\d+)?$/.test(s)) return "bad";
  const n = Math.round(Number(s));
  return n > MAX_PRICE ? "bad" : n;
}

/** 올린 내용을 DB와 비교해서 바뀌는 것·오류를 정리합니다 (적용 전에 서버에서 다시 검사) */
async function compare(db: DB, rows: PriceUploadRow[]): Promise<PricePreview & { ids: Map<string, string> }> {
  const all = await loadAll(db);
  const byCode = new Map(all.map((p) => [p.code.trim().toUpperCase(), p]));
  const seen = new Map<string, number>();
  const changes: PriceChange[] = [];
  const errors: PriceRowError[] = [];
  const ids = new Map<string, string>();
  let unchanged = 0;

  for (const r of rows) {
    const code = String(r.code ?? "").trim();
    const err = (message: string) => errors.push({ line: r.line, code, message });
    if (!code) { err("상품코드가 비어 있습니다."); continue; }
    const key = code.toUpperCase();
    if (seen.has(key)) { err(`같은 상품코드가 ${seen.get(key)}행에도 있습니다.`); continue; }
    seen.set(key, r.line);
    const p = byCode.get(key);
    if (!p) { err("쇼핑몰에 없는 상품코드입니다."); continue; }
    const list = parsePrice(r.list);
    const sale = parsePrice(r.sale);
    if (list === "bad") { err(`정가를 숫자로 읽을 수 없습니다: "${r.list}"`); continue; }
    if (sale === "bad") { err(`판매가를 숫자로 읽을 수 없습니다: "${r.sale}"`); continue; }
    const newList = list ?? p.list_price;
    const newSale = sale ?? p.sale_price;
    if (newSale > newList) { err(`판매가(${newSale.toLocaleString()}원)가 정가(${newList.toLocaleString()}원)보다 높습니다.`); continue; }
    if (newSale === 0) { err("판매가가 0원입니다. 확인해 주세요."); continue; }
    if (newList === p.list_price && newSale === p.sale_price) { unchanged++; continue; }
    changes.push({ line: r.line, code: p.code, brand: p.brands?.name ?? "", name: p.name, oldList: p.list_price, newList, oldSale: p.sale_price, newSale });
    ids.set(p.code, p.id);
  }
  return { changes, errors, unchanged, ids };
}

export async function previewPricesAction(rows: PriceUploadRow[]): Promise<PricePreview> {
  const { db } = await adminDb();
  const { changes, errors, unchanged } = await compare(db, rows);
  return { changes, errors, unchanged };
}

/** 오류 없는 줄만 반영합니다. 결과로 성공 개수와 실패 목록을 돌려줍니다 */
export async function applyPricesAction(rows: PriceUploadRow[]): Promise<{ updated: number; failed: PriceRowError[] }> {
  const { db } = await adminDb();
  const { changes, ids } = await compare(db, rows);
  const failed: PriceRowError[] = [];
  let updated = 0;
  for (let i = 0; i < changes.length; i += 20) {
    await Promise.all(
      changes.slice(i, i + 20).map(async (c) => {
        const { data, error } = await db.from("products").update({ list_price: c.newList, sale_price: c.newSale }).eq("id", ids.get(c.code)!).select("id");
        if (error || !data?.length) failed.push({ line: c.line, code: c.code, message: error?.message ?? "저장 권한이 없거나 상품을 찾을 수 없습니다." });
        else updated++;
      }),
    );
  }
  if (updated) refreshShop();
  failed.sort((a, b) => a.line - b.line);
  return { updated, failed };
}

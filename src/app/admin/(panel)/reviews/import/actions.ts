"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { syncReviewStats } from "@/lib/admin/review-stats";

type DB = Awaited<ReturnType<typeof adminDb>>["db"];
type Fit = "small" | "true" | "large";

/** 엑셀에서 읽어 올린 한 줄 (셀 내용 그대로) */
export interface ReviewUploadRow { line: number; code: string; author: string; rating: string; body: string; date: string; fit: string; option: string; visible: string }
export interface ReviewNew { line: number; code: string; productName: string; author: string; rating: number; body: string; date: string; fit: Fit | null; option: string; visible: boolean }
export interface ReviewRowError { line: number; code: string; message: string }
export interface ReviewPreview { items: ReviewNew[]; errors: ReviewRowError[] }
export interface ProductRef { code: string; brand: string; name: string }

const MAX_ROWS = 3000;
const MAX_BODY = 3000;

type ProductRow = { id: string; code: string; name: string; brands: { name: string } | null };

async function loadProducts(db: DB): Promise<ProductRow[]> {
  const out: ProductRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("products").select("id, code, name, brands(name)").order("code").range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as unknown as ProductRow[]));
    if (!data || data.length < 1000) return out;
  }
}

/** 양식의 '상품목록' 시트에 넣을 상품 목록 */
export async function productRefsAction(): Promise<ProductRef[]> {
  const { db } = await adminDb();
  return (await loadProducts(db)).map((p) => ({ code: p.code, brand: p.brands?.name ?? "", name: p.name }));
}

/** 김민지 → 김*지, 김민 → 김*, jason12 → jas**** · 이미 *가 있으면 그대로 */
function maskName(raw: string): string {
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s || s.includes("*")) return s;
  const ch = [...s];
  if (/^[\x21-\x7e]+$/.test(s)) return ch.length <= 3 ? ch[0] + "*".repeat(ch.length - 1) : ch.slice(0, 3).join("") + "*".repeat(ch.length - 3);
  if (ch.length === 1) return s;
  if (ch.length === 2) return ch[0] + "*";
  return ch[0] + "*".repeat(ch.length - 2) + ch[ch.length - 1];
}

/** "5", "4.0", "★★★★☆", "4점" → 1~5 */
function parseRating(raw: string): number | null {
  const s = raw.trim();
  if (/^[★☆]+$/.test(s)) {
    const n = [...s].filter((c) => c === "★").length;
    return n >= 1 && n <= 5 ? n : null;
  }
  const m = s.replace(/점$/, "").trim();
  if (!/^\d(\.0+)?$/.test(m)) return null;
  const n = Number(m);
  return n >= 1 && n <= 5 ? n : null;
}

function parseFit(raw: string): Fit | null | "bad" {
  const s = raw.replace(/\s/g, "");
  if (!s) return null;
  if (["작아요", "작음", "작다", "small"].includes(s)) return "small";
  if (["정사이즈", "딱맞아요", "보통", "정", "true"].includes(s)) return "true";
  if (["커요", "큼", "크다", "large"].includes(s)) return "large";
  return "bad";
}

function parseVisible(raw: string): boolean | "bad" {
  const s = raw.trim().toUpperCase();
  if (["", "Y", "O", "YES", "공개", "보임", "TRUE", "1"].includes(s)) return true;
  if (["N", "X", "NO", "숨김", "비공개", "FALSE", "0"].includes(s)) return false;
  return "bad";
}

const kstDay = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(d);

/**
 * "2026-12-01", "2026.12.01", "2026/12/1", "2026-12-01 14:30", 엑셀 날짜 숫자(46000 등) → ISO 시각.
 * 시간이 없으면 줄마다 낮 시간대(09~21시)로 흩어 넣어 같은 날 후기도 순서가 섞이지 않게 합니다. 빈 칸은 지금.
 */
function parseDate(raw: string, line: number, now: Date): string | "bad" | "future" {
  let s = raw.trim();
  if (!s) return new Date(now.getTime() - line * 1000).toISOString();
  if (/^\d{5}(\.\d+)?$/.test(s)) s = new Date(Math.round((Number(s) - 25569) * 86400000)).toISOString().slice(0, 10);
  const m = s.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})일?(?:[ T]+(\d{1,2}):(\d{2})(?::\d{2})?)?$/);
  if (!m) return "bad";
  const [, y, mo, d, hh, mm] = m;
  const day = `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
  const check = new Date(`${day}T00:00:00Z`);
  if (isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== day) return "bad";
  const h = hh != null ? Number(hh) : 9 + ((line * 7) % 13);
  const mi = mm != null ? Number(mm) : (line * 17) % 60;
  if (h > 23 || mi > 59) return "bad";
  const t = new Date(`${day}T${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}:00+09:00`);
  if (day > kstDay(now)) return "future";
  return (t > now ? now : t).toISOString();
}

const dupKey = (productId: string, author: string, body: string) => `${productId}\u0000${author}\u0000${body.replace(/\s+/g, " ").trim()}`;

/** 올린 내용을 검사합니다 (반영할 때 서버에서 다시 검사) */
async function check(db: DB, rows: ReviewUploadRow[]) {
  if (rows.length > MAX_ROWS) throw new Error(`한 번에 ${MAX_ROWS.toLocaleString()}줄까지 올릴 수 있습니다. 파일을 나눠 주세요.`);
  const products = await loadProducts(db);
  const byCode = new Map(products.map((p) => [p.code.trim().toUpperCase(), p]));
  const now = new Date();

  // 이미 등록된 후기(같은 상품·작성자·내용)는 다시 넣지 않습니다
  const touched = [...new Set(rows.map((r) => byCode.get(r.code.trim().toUpperCase())?.id).filter((x): x is string => !!x))];
  const existing = new Set<string>();
  for (let i = 0; i < touched.length; i += 100) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("reviews").select("product_id, author_masked, body").in("product_id", touched.slice(i, i + 100)).order("id").range(from, from + 999);
      if (error) throw new Error(error.message);
      for (const r of (data ?? []) as { product_id: string; author_masked: string; body: string }[]) existing.add(dupKey(r.product_id, r.author_masked, r.body));
      if (!data || data.length < 1000) break;
    }
  }

  const items: (ReviewNew & { productId: string; createdAt: string })[] = [];
  const errors: ReviewRowError[] = [];
  const inFile = new Map<string, number>();

  for (const r of rows) {
    const code = r.code.trim();
    const err = (message: string) => errors.push({ line: r.line, code, message });
    if (!code) { err("상품코드가 비어 있습니다."); continue; }
    const p = byCode.get(code.toUpperCase());
    if (!p) { err("쇼핑몰에 없는 상품코드입니다."); continue; }
    const author = maskName(r.author);
    if (!author) { err("작성자가 비어 있습니다."); continue; }
    if ([...author].length > 20) { err("작성자가 너무 깁니다 (20자까지)."); continue; }
    const rating = parseRating(r.rating);
    if (rating == null) { err(`별점은 1~5 숫자로 적어 주세요: "${r.rating}"`); continue; }
    const body = r.body.replace(/\r\n?/g, "\n").trim();
    if (!body) { err("후기 내용이 비어 있습니다."); continue; }
    if (body.length > MAX_BODY) { err(`후기 내용이 너무 깁니다 (${MAX_BODY.toLocaleString()}자까지).`); continue; }
    const createdAt = parseDate(r.date, r.line, now);
    if (createdAt === "bad") { err(`작성일을 읽을 수 없습니다: "${r.date}" (예: 2026-12-01)`); continue; }
    if (createdAt === "future") { err(`작성일이 미래 날짜입니다: "${r.date}"`); continue; }
    const fit = parseFit(r.fit);
    if (fit === "bad") { err(`사이즈감은 작아요 / 정사이즈 / 커요 중 하나로 적거나 비워 두세요: "${r.fit}"`); continue; }
    const visible = parseVisible(r.visible);
    if (visible === "bad") { err(`공개는 Y 또는 N으로 적어 주세요: "${r.visible}"`); continue; }
    const key = dupKey(p.id, author, body);
    if (existing.has(key)) { err("이미 등록된 후기입니다 (같은 상품·작성자·내용)."); continue; }
    if (inFile.has(key)) { err(`${inFile.get(key)}행과 같은 후기입니다.`); continue; }
    inFile.set(key, r.line);
    items.push({ line: r.line, code: p.code, productName: `${p.brands?.name ? `${p.brands.name} ` : ""}${p.name}`, author, rating, body, date: kstDay(new Date(createdAt)), fit, option: r.option.trim().slice(0, 100), visible, productId: p.id, createdAt });
  }
  return { items, errors };
}

export async function previewReviewsAction(rows: ReviewUploadRow[]): Promise<ReviewPreview> {
  const { db } = await adminDb();
  const { items, errors } = await check(db, rows);
  return { items: items.map(({ productId: _p, createdAt: _c, ...rest }) => rest), errors };
}

/** 오류 없는 줄만 등록하고, 해당 상품의 리뷰 수·평균 별점을 다시 계산합니다 */
export async function applyReviewsAction(rows: ReviewUploadRow[]): Promise<{ inserted: number; failed: ReviewRowError[] }> {
  const { db } = await adminDb();
  const { items } = await check(db, rows);
  const failed: ReviewRowError[] = [];
  let inserted = 0;
  for (let i = 0; i < items.length; i += 200) {
    const chunk = items.slice(i, i + 200);
    const { data, error } = await db
      .from("reviews")
      .insert(chunk.map((it) => ({ product_id: it.productId, user_id: null, author_masked: it.author, rating: it.rating, option_label: it.option, body: it.body, fit: it.fit, is_visible: it.visible, created_at: it.createdAt })))
      .select("id");
    if (error || !data?.length) for (const it of chunk) failed.push({ line: it.line, code: it.code, message: error?.message ?? "저장 권한이 없습니다." });
    else inserted += data.length;
  }
  if (inserted) {
    await syncReviewStats(db, items.map((it) => it.productId));
    refreshShop();
  }
  return { inserted, failed };
}

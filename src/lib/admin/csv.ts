/** 간단한 CSV 파서 (따옴표·줄바꿈 포함 셀 지원) */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cell += '"'; i++; } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

/** 엑셀 수식 삽입 방지 */
export function safeCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  const v = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export const PRODUCT_CSV_HEADERS = [
  "상품코드", "브랜드", "상품명", "영문상품명", "카테고리", "성별", "정상가", "판매가", "색상", "사이즈", "재고",
  "이미지", "상세이미지", "상품설명", "소재", "태그", "판매상태", "신상품", "베스트", "추천", "샘플",
] as const;
export type ProductCsvRow = Partial<Record<(typeof PRODUCT_CSV_HEADERS)[number], string>>;

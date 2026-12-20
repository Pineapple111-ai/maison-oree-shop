"use client";
import { useRef, useState } from "react";
import { parseCsv } from "@/lib/admin/csv";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  applyPricesAction,
  exportPricesAction,
  previewPricesAction,
  type PricePreview,
  type PriceRowError,
  type PriceUploadRow,
} from "./actions";

const HEADERS = ["상품코드", "브랜드", "상품명", "정가", "판매가", "판매상태"] as const;
const CODE_KEYS = ["상품코드", "코드"];
const LIST_KEYS = ["정가", "정상가"];
const SALE_KEYS = ["판매가"];

function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date()).replace(/-/g, "");
}

function saveBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** 엑셀 셀 값을 글자로 (수식이면 계산 결과) */
function cellText(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return v;
  if (v instanceof Date) return "";
  if (typeof v === "object") {
    const o = v as { result?: unknown; richText?: { text: string }[]; text?: string; formula?: string };
    if ("formula" in o || "sharedFormula" in o) return o.result == null ? "?수식" : cellText(o.result);
    if (o.richText) return o.richText.map((t) => t.text).join("");
    if (o.text != null) return String(o.text);
  }
  return String(v);
}

async function readTable(file: File): Promise<string[][]> {
  const buf = await file.arrayBuffer();
  if (/\.csv$/i.test(file.name)) {
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      text = new TextDecoder("euc-kr").decode(buf);
    }
    return parseCsv(text);
  }
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const out: string[][] = [];
  for (let r = 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const cells: string[] = [];
    for (let c = 1; c <= Math.max(ws.columnCount, row.cellCount); c++) cells.push(cellText(row.getCell(c).value));
    out.push(cells);
  }
  return out;
}

export function PriceClient() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"" | "export" | "read" | "apply">("");
  const [err, setErr] = useState("");
  const [rows, setRows] = useState<PriceUploadRow[]>([]);
  const [preview, setPreview] = useState<PricePreview | null>(null);
  const [done, setDone] = useState<{ updated: number; failed: PriceRowError[] } | null>(null);

  const reset = () => {
    setRows([]);
    setPreview(null);
    setErr("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const onExport = async () => {
    setBusy("export");
    setErr("");
    try {
      const data = await exportPricesAction();
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("가격수정", { views: [{ state: "frozen", ySplit: 1 }] });
      ws.columns = [
        { header: HEADERS[0], key: "code", width: 18 },
        { header: HEADERS[1], key: "brand", width: 18 },
        { header: HEADERS[2], key: "name", width: 44 },
        { header: HEADERS[3], key: "list_price", width: 14, style: { numFmt: "#,##0" } },
        { header: HEADERS[4], key: "sale_price", width: 14, style: { numFmt: "#,##0" } },
        { header: HEADERS[5], key: "status", width: 10 },
      ];
      ws.addRows(data);
      const head = ws.getRow(1);
      head.font = { bold: true };
      head.eachCell((cell, col) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: col === 4 || col === 5 ? "FFFFF2CC" : "FFEEEEEE" } };
      });
      ws.autoFilter = { from: "A1", to: "F1" };
      const buf = await wb.xlsx.writeBuffer();
      saveBlob(`가격수정_${today()}.xlsx`, new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    } catch (e) {
      setErr(`내려받기에 실패했습니다: ${(e as Error).message}`);
    }
    setBusy("");
  };

  const onFile = async (file: File) => {
    setPreview(null);
    setDone(null);
    setErr("");
    setBusy("read");
    try {
      const table = await readTable(file);
      const hIdx = table.findIndex((r) => r.some((c) => CODE_KEYS.includes(c.trim())));
      if (hIdx < 0) throw new Error("첫 줄에서 '상품코드' 열을 찾지 못했습니다. 이 화면에서 내려받은 파일을 고쳐서 올려 주세요.");
      const header = table[hIdx].map((h) => h.trim());
      const ci = header.findIndex((h) => CODE_KEYS.includes(h));
      const li = header.findIndex((h) => LIST_KEYS.includes(h));
      const si = header.findIndex((h) => SALE_KEYS.includes(h));
      if (li < 0 && si < 0) throw new Error("'정가' 또는 '판매가' 열이 없습니다.");
      const data: PriceUploadRow[] = table
        .slice(hIdx + 1)
        .map((cells, i) => ({ line: hIdx + i + 2, code: (cells[ci] ?? "").trim(), list: li < 0 ? "" : cells[li] ?? "", sale: si < 0 ? "" : cells[si] ?? "" }))
        .filter((r) => r.code || r.list.trim() || r.sale.trim());
      if (!data.length) throw new Error("가격이 들어 있는 줄이 없습니다.");
      setRows(data);
      setPreview(await previewPricesAction(data));
    } catch (e) {
      setErr((e as Error).message);
      setRows([]);
    }
    setBusy("");
  };

  const onApply = async () => {
    if (!preview?.changes.length) return;
    if (!window.confirm(`${preview.changes.length}개 상품의 가격을 바꿀까요?`)) return;
    setBusy("apply");
    try {
      setDone(await applyPricesAction(rows));
      reset();
    } catch (e) {
      setErr(`반영에 실패했습니다: ${(e as Error).message}`);
    }
    setBusy("");
  };

  return (
    <div className="space-y-6">
      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">1. 지금 가격 엑셀로 받기</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-warmgrey">
          모든 상품의 상품코드·브랜드·상품명·정가·판매가가 들어 있습니다. 노란색 열(<b>정가</b>, <b>판매가</b>)만 고치세요. 엑셀 수식(예: 정가×0.9)을 써도 되고, 소수점은 반올림됩니다.
          가격을 바꾸지 않을 상품은 줄을 지우거나 그대로 두면 됩니다.
        </p>
        <button type="button" disabled={!!busy} onClick={onExport} className="mt-3 h-10 bg-ink px-4 text-[13px] text-white disabled:opacity-50">
          {busy === "export" ? "만드는 중…" : "엑셀 내려받기"}
        </button>
      </section>

      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">2. 고친 파일 올리기</h2>
        <p className="mt-1 text-[13px] text-warmgrey">엑셀(.xlsx) 또는 CSV 파일. 올려도 바로 바뀌지 않고, 아래에서 바뀌는 내용을 먼저 보여드립니다.</p>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          disabled={!!busy}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          className="mt-3 block text-[13px]"
        />
        {busy === "read" && <p className="mt-2 text-[13px] text-warmgrey">파일을 읽고 비교하는 중…</p>}
        {err && <p className="mt-2 text-[13px] text-sale">{err}</p>}
      </section>

      {done && (
        <section className="border border-success/40 bg-success/5 p-4 md:p-6">
          <h2 className="text-[15px] font-semibold text-success">{done.updated}개 상품 가격을 바꿨습니다.</h2>
          {done.failed.length > 0 && (
            <ul className="mt-2 space-y-1 text-[13px] text-sale">
              {done.failed.map((f) => <li key={f.line}>{f.line}행 {f.code}: {f.message}</li>)}
            </ul>
          )}
        </section>
      )}

      {preview && (
        <section className="border border-line bg-white p-4 md:p-6">
          <h2 className="text-[15px] font-semibold">3. 바뀌는 내용 확인</h2>
          <p className="mt-1 text-[13px]">
            바뀜 <b>{preview.changes.length}</b>개 · 그대로 {preview.unchanged}개 ·{" "}
            <span className={cn(preview.errors.length && "font-semibold text-sale")}>오류 {preview.errors.length}개</span>
          </p>

          {preview.errors.length > 0 && (
            <div className="mt-3 border border-sale/40 bg-sale/5 p-3">
              <p className="text-[13px] font-medium text-sale">아래 줄은 반영하지 않습니다. 파일을 고쳐서 다시 올리거나, 나머지만 먼저 반영해도 됩니다.</p>
              <ul className="mt-2 max-h-48 space-y-1 overflow-auto text-[13px] text-sale">
                {preview.errors.map((e) => <li key={e.line}>{e.line}행{e.code && ` (${e.code})`}: {e.message}</li>)}
              </ul>
            </div>
          )}

          {preview.changes.length > 0 ? (
            <>
              <div className="mt-3 max-h-[28rem] overflow-auto border border-line">
                <table className="w-full text-[12px] [&_td]:border-t [&_td]:border-line [&_td]:px-2 [&_td]:py-1.5 [&_th]:sticky [&_th]:top-0 [&_th]:bg-ivory [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:whitespace-nowrap">
                  <thead>
                    <tr><th>행</th><th>상품코드</th><th>브랜드</th><th>상품명</th><th className="text-right">정가</th><th className="text-right">판매가</th></tr>
                  </thead>
                  <tbody>
                    {preview.changes.map((c) => (
                      <tr key={c.code}>
                        <td className="tabular-nums">{c.line}</td>
                        <td className="whitespace-nowrap">{c.code}</td>
                        <td className="whitespace-nowrap">{c.brand}</td>
                        <td className="max-w-64 truncate">{c.name}</td>
                        <PriceCell from={c.oldList} to={c.newList} />
                        <PriceCell from={c.oldSale} to={c.newSale} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={!!busy} onClick={onApply} className="h-10 bg-ink px-5 text-[13px] text-white disabled:opacity-50">
                  {busy === "apply" ? "반영 중…" : `${preview.changes.length}개 상품 가격 반영하기`}
                </button>
                <button type="button" disabled={!!busy} onClick={reset} className="h-10 border border-line-strong px-4 text-[13px] hover:border-ink">취소</button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-[13px] text-warmgrey">바뀌는 가격이 없습니다.</p>
          )}
        </section>
      )}
    </div>
  );
}

function PriceCell({ from, to }: { from: number; to: number }) {
  if (from === to) return <td className="text-right whitespace-nowrap tabular-nums text-warmgrey">{formatPrice(to)}</td>;
  const pct = from ? Math.round(((to - from) / from) * 1000) / 10 : 0;
  return (
    <td className="text-right whitespace-nowrap tabular-nums">
      <span className="text-mute line-through">{formatPrice(from)}</span>
      <span className="mx-1">→</span>
      <b>{formatPrice(to)}</b>
      {from > 0 && <span className={cn("ml-1 text-[11px]", to > from ? "text-sale" : "text-success")}>({pct > 0 ? "+" : ""}{pct}%)</span>}
    </td>
  );
}

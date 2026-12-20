"use client";
import { useRef, useState } from "react";
import { readTable, saveBlob, todayStamp, XLSX_MIME } from "@/lib/admin/sheet";
import { cn } from "@/lib/utils";
import {
  applyReviewsAction,
  previewReviewsAction,
  productRefsAction,
  type ReviewPreview,
  type ReviewRowError,
  type ReviewUploadRow,
} from "./actions";

/** 양식 열 (필수: 상품코드·작성자·별점·내용) */
const COLUMNS = [
  { key: "code", header: "상품코드", names: ["상품코드", "코드"], width: 18, required: true },
  { key: "author", header: "작성자", names: ["작성자", "이름", "아이디"], width: 12, required: true },
  { key: "rating", header: "별점", names: ["별점", "평점"], width: 8, required: true },
  { key: "body", header: "내용", names: ["내용", "후기", "후기내용", "리뷰"], width: 60, required: true },
  { key: "date", header: "작성일", names: ["작성일", "날짜", "등록일"], width: 14, required: false },
  { key: "fit", header: "사이즈감", names: ["사이즈감", "사이즈", "핏"], width: 10, required: false },
  { key: "option", header: "옵션", names: ["옵션", "구매옵션"], width: 16, required: false },
  { key: "visible", header: "공개", names: ["공개", "노출", "공개여부"], width: 8, required: false },
] as const;
type ColKey = (typeof COLUMNS)[number]["key"];

const GUIDE: [string, string][] = [
  ["상품코드 (필수)", "예: MO-26-BG0001 · '상품목록' 시트에서 복사하세요."],
  ["작성자 (필수)", "이름을 그대로 적으면 자동으로 가려집니다 (김민지 → 김*지, jason12 → jas****). 이미 김*지처럼 적으면 그대로 씁니다."],
  ["별점 (필수)", "1~5 숫자 (★★★★★ 도 됩니다)."],
  ["내용 (필수)", "후기 글. 셀 안 줄바꿈(Alt+Enter)도 그대로 들어갑니다."],
  ["작성일", "예: 2026-12-01 또는 2026.12.01 14:30 · 비우면 올린 시각. 시간을 안 적으면 그날 낮 시간대로 흩어 넣습니다."],
  ["사이즈감", "작아요 / 정사이즈 / 커요 중 하나 또는 비움."],
  ["옵션", "구매 옵션 글자 (예: 블랙 / FREE). 비워도 됩니다."],
  ["공개", "비우거나 Y = 쇼핑몰에 보임, N = 숨김으로 등록."],
  ["", ""],
  ["참고", "같은 상품·작성자·내용의 후기는 이미 있으면 건너뜁니다(두 번 올려도 중복 안 됨). 사진은 아직 쇼핑몰 화면에 나오지 않아 받지 않습니다."],
];

export function ReviewImportClient() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"" | "template" | "read" | "apply">("");
  const [err, setErr] = useState("");
  const [rows, setRows] = useState<ReviewUploadRow[]>([]);
  const [preview, setPreview] = useState<ReviewPreview | null>(null);
  const [done, setDone] = useState<{ inserted: number; failed: ReviewRowError[] } | null>(null);

  const reset = () => {
    setRows([]);
    setPreview(null);
    setErr("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const onTemplate = async () => {
    setBusy("template");
    setErr("");
    try {
      const products = await productRefsAction();
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("후기", { views: [{ state: "frozen", ySplit: 1 }] });
      ws.columns = COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width }));
      ws.getColumn("body").alignment = { wrapText: true, vertical: "top" };
      ws.getColumn("date").numFmt = "@";
      const head = ws.getRow(1);
      head.font = { bold: true };
      head.eachCell((cell, col) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLUMNS[col - 1].required ? "FFFFF2CC" : "FFEEEEEE" } };
      });
      for (let r = 2; r <= 3001; r++) {
        ws.getCell(r, 3).dataValidation = { type: "whole", operator: "between", formulae: [1, 5], allowBlank: true, showErrorMessage: true, error: "별점은 1~5 숫자" };
        ws.getCell(r, 6).dataValidation = { type: "list", formulae: ['"작아요,정사이즈,커요"'], allowBlank: true };
        ws.getCell(r, 8).dataValidation = { type: "list", formulae: ['"Y,N"'], allowBlank: true };
      }

      const guide = wb.addWorksheet("작성 방법");
      guide.columns = [{ width: 18 }, { width: 100 }];
      guide.addRow(["노란색 열은 필수입니다. '후기' 시트 2행부터 한 줄에 후기 하나씩 적으세요."]).font = { bold: true };
      guide.addRow([]);
      for (const g of GUIDE) guide.addRow(g).getCell(2).alignment = { wrapText: true };

      const list = wb.addWorksheet("상품목록", { views: [{ state: "frozen", ySplit: 1 }] });
      list.columns = [{ header: "상품코드", key: "code", width: 18 }, { header: "브랜드", key: "brand", width: 18 }, { header: "상품명", key: "name", width: 50 }];
      list.getRow(1).font = { bold: true };
      list.addRows(products);
      list.autoFilter = { from: "A1", to: "C1" };

      const buf = await wb.xlsx.writeBuffer();
      saveBlob(`후기등록양식_${todayStamp()}.xlsx`, new Blob([buf], { type: XLSX_MIME }));
    } catch (e) {
      setErr(`양식 만들기에 실패했습니다: ${(e as Error).message}`);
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
      const isCode = (c: string) => (COLUMNS[0].names as readonly string[]).includes(c.trim());
      const hIdx = table.findIndex((r) => r.some(isCode));
      if (hIdx < 0) throw new Error("첫 줄에서 '상품코드' 열을 찾지 못했습니다. 이 화면에서 받은 양식에 적어서 올려 주세요.");
      const header = table[hIdx].map((h) => h.replace(/\s|\(필수\)/g, ""));
      const idx = Object.fromEntries(COLUMNS.map((c) => [c.key, header.findIndex((h) => (c.names as readonly string[]).includes(h))])) as Record<ColKey, number>;
      const missing = COLUMNS.filter((c) => c.required && idx[c.key] < 0).map((c) => c.header);
      if (missing.length) throw new Error(`필수 열이 없습니다: ${missing.join(", ")}`);
      const get = (cells: string[], k: ColKey) => (idx[k] < 0 ? "" : cells[idx[k]] ?? "");
      const data: ReviewUploadRow[] = table
        .slice(hIdx + 1)
        .map((cells, i) => ({
          line: hIdx + i + 2,
          code: get(cells, "code").trim(),
          author: get(cells, "author"),
          rating: get(cells, "rating"),
          body: get(cells, "body"),
          date: get(cells, "date"),
          fit: get(cells, "fit"),
          option: get(cells, "option"),
          visible: get(cells, "visible"),
        }))
        .filter((r) => r.code || r.author.trim() || r.body.trim());
      if (!data.length) throw new Error("후기가 적힌 줄이 없습니다.");
      setRows(data);
      setPreview(await previewReviewsAction(data));
    } catch (e) {
      setErr((e as Error).message);
      setRows([]);
    }
    setBusy("");
  };

  const onApply = async () => {
    if (!preview?.items.length) return;
    if (!window.confirm(`후기 ${preview.items.length}개를 등록할까요?`)) return;
    setBusy("apply");
    try {
      setDone(await applyReviewsAction(rows));
      reset();
    } catch (e) {
      setErr(`등록에 실패했습니다: ${(e as Error).message}`);
    }
    setBusy("");
  };

  const fitLabel = { small: "작아요", true: "정사이즈", large: "커요" } as const;

  return (
    <div className="space-y-6">
      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">1. 양식 받기</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-warmgrey">
          &lsquo;후기&rsquo; 시트에 한 줄에 하나씩 적으세요. 노란색 열(<b>상품코드</b>, <b>작성자</b>, <b>별점</b>, <b>내용</b>)은 필수이고, 작성일·사이즈감·옵션·공개는 비워도 됩니다.
          상품코드는 같이 들어 있는 &lsquo;상품목록&rsquo; 시트에서 복사하면 되고, 자세한 규칙은 &lsquo;작성 방법&rsquo; 시트에 있습니다.
        </p>
        <button type="button" disabled={!!busy} onClick={onTemplate} className="mt-3 h-10 bg-ink px-4 text-[13px] text-white disabled:opacity-50">
          {busy === "template" ? "만드는 중…" : "엑셀 양식 내려받기"}
        </button>
      </section>

      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">2. 채운 파일 올리기</h2>
        <p className="mt-1 text-[13px] text-warmgrey">엑셀(.xlsx) 또는 CSV 파일. 올려도 바로 등록되지 않고, 아래에서 등록될 후기를 먼저 보여드립니다.</p>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          disabled={!!busy}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          className="mt-3 block text-[13px]"
        />
        {busy === "read" && <p className="mt-2 text-[13px] text-warmgrey">파일을 읽고 검사하는 중…</p>}
        {err && <p className="mt-2 text-[13px] text-sale">{err}</p>}
      </section>

      {done && (
        <section className="border border-success/40 bg-success/5 p-4 md:p-6">
          <h2 className="text-[15px] font-semibold text-success">후기 {done.inserted}개를 등록했습니다.</h2>
          <p className="mt-1 text-[13px] text-warmgrey">상품별 리뷰 수와 평균 별점도 다시 계산했습니다.</p>
          {done.failed.length > 0 && (
            <ul className="mt-2 space-y-1 text-[13px] text-sale">
              {done.failed.map((f) => <li key={f.line}>{f.line}행 {f.code}: {f.message}</li>)}
            </ul>
          )}
        </section>
      )}

      {preview && (
        <section className="border border-line bg-white p-4 md:p-6">
          <h2 className="text-[15px] font-semibold">3. 등록될 후기 확인</h2>
          <p className="mt-1 text-[13px]">
            등록 <b>{preview.items.length}</b>개 ·{" "}
            <span className={cn(preview.errors.length && "font-semibold text-sale")}>오류 {preview.errors.length}개</span>
          </p>

          {preview.errors.length > 0 && (
            <div className="mt-3 border border-sale/40 bg-sale/5 p-3">
              <p className="text-[13px] font-medium text-sale">아래 줄은 등록하지 않습니다. 파일을 고쳐서 다시 올리거나, 나머지만 먼저 등록해도 됩니다.</p>
              <ul className="mt-2 max-h-48 space-y-1 overflow-auto text-[13px] text-sale">
                {preview.errors.map((e) => <li key={e.line}>{e.line}행{e.code && ` (${e.code})`}: {e.message}</li>)}
              </ul>
            </div>
          )}

          {preview.items.length > 0 ? (
            <>
              <div className="mt-3 max-h-[28rem] overflow-auto border border-line">
                <table className="w-full text-[12px] [&_td]:border-t [&_td]:border-line [&_td]:px-2 [&_td]:py-1.5 [&_td]:align-top [&_th]:sticky [&_th]:top-0 [&_th]:bg-ivory [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:whitespace-nowrap">
                  <thead>
                    <tr><th>행</th><th>상품</th><th>별점</th><th>작성자</th><th>작성일</th><th>내용</th></tr>
                  </thead>
                  <tbody>
                    {preview.items.map((it) => (
                      <tr key={it.line} className={cn(!it.visible && "text-mute")}>
                        <td className="tabular-nums">{it.line}</td>
                        <td className="max-w-48"><span className="block whitespace-nowrap text-warmgrey">{it.code}</span><span className="block truncate">{it.productName}</span></td>
                        <td className="whitespace-nowrap text-champagne">{"★".repeat(it.rating)}{"☆".repeat(5 - it.rating)}</td>
                        <td className="whitespace-nowrap">{it.author}</td>
                        <td className="whitespace-nowrap tabular-nums">{it.date}</td>
                        <td className="min-w-64">
                          <p className="line-clamp-3 whitespace-pre-line">{it.body}</p>
                          {(it.fit || it.option || !it.visible) && (
                            <p className="mt-0.5 text-[11px] text-warmgrey">{[it.option, it.fit && `사이즈 ${fitLabel[it.fit]}`, !it.visible && "숨김으로 등록"].filter(Boolean).join(" · ")}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={!!busy} onClick={onApply} className="h-10 bg-ink px-5 text-[13px] text-white disabled:opacity-50">
                  {busy === "apply" ? "등록 중…" : `후기 ${preview.items.length}개 등록하기`}
                </button>
                <button type="button" disabled={!!busy} onClick={reset} className="h-10 border border-line-strong px-4 text-[13px] hover:border-ink">취소</button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-[13px] text-warmgrey">등록할 후기가 없습니다.</p>
          )}
        </section>
      )}
    </div>
  );
}

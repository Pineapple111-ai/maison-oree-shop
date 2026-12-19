"use client";
import { useState } from "react";
import { PRODUCT_CSV_HEADERS, parseCsv, safeCell, type ProductCsvRow } from "@/lib/admin/csv";
import { cn } from "@/lib/utils";
import { importProductsAction, type ImportResult } from "./actions";

const EXAMPLE: ProductCsvRow = {
  상품코드: "", 브랜드: "CHANEL", 상품명: "클래식 플랩 백 미디엄", 영문상품명: "Classic Flap Bag Medium", 카테고리: "women/bags/shoulder",
  성별: "여성", 정상가: "15000000", 판매가: "13900000", 색상: "블랙|베이지", 사이즈: "FREE", 재고: "1",
  이미지: "https://예시주소/1.jpg|https://예시주소/2.jpg", 상세이미지: "", 상품설명: "정품 병행수입 상품입니다.", 소재: "램스킨", 태그: "숄더백|체인백",
  판매상태: "판매중", 신상품: "Y", 베스트: "N", 추천: "N", 샘플: "N",
};

function download(name: string, rows: string[][]) {
  const csv = "\uFEFF" + rows.map((r) => r.map(safeCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** 엑셀에서 저장한 CSV(한글 EUC-KR)도 읽을 수 있게 처리 */
async function readText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder("euc-kr").decode(buf);
  }
}

export function ImportClient({ categories }: { categories: { path: string; label: string }[] }) {
  const [rows, setRows] = useState<{ line: number; row: ProductCsvRow }[]>([]);
  const [err, setErr] = useState("");
  const [results, setResults] = useState<ImportResult[]>([]);
  const [progress, setProgress] = useState<number | null>(null);

  const onFile = async (file: File) => {
    setErr("");
    setResults([]);
    const table = parseCsv(await readText(file));
    if (table.length < 2) return setErr("데이터 행이 없습니다.");
    const header = table[0].map((h) => h.trim());
    const missing = ["브랜드", "상품명", "카테고리", "판매가"].filter((h) => !header.includes(h) && !header.includes("상품코드"));
    if (missing.length) return setErr(`필수 열이 없습니다: ${missing.join(", ")} — 양식을 내려받아 사용해 주세요.`);
    setRows(table.slice(1).map((cells, i) => ({ line: i + 2, row: Object.fromEntries(header.map((h, k) => [h, cells[k] ?? ""])) as ProductCsvRow })));
  };

  const run = async () => {
    setResults([]);
    const all: ImportResult[] = [];
    for (let i = 0; i < rows.length; i += 20) {
      setProgress(i);
      all.push(...(await importProductsAction(rows.slice(i, i + 20))));
      setResults([...all]);
    }
    setProgress(null);
  };

  const okCount = results.filter((r) => r.ok).length;
  return (
    <div className="space-y-6">
      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">1. 양식 내려받기</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-warmgrey">
          엑셀에서 열어 한 줄에 상품 하나씩 입력하세요. 여러 값은 <b>|</b> 로 구분합니다 (예: 블랙|베이지). 상품코드가 이미 있으면 그 상품을 <b>수정</b>하고, 비어 있으면 새로 등록합니다. 수정할 때 빈 칸은 기존 값이 유지됩니다.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => download("상품등록_양식.csv", [[...PRODUCT_CSV_HEADERS], PRODUCT_CSV_HEADERS.map((h) => EXAMPLE[h] ?? "")])} className="h-10 bg-ink px-4 text-[13px] text-white">CSV 양식 받기</button>
          <button type="button" onClick={() => download("카테고리_목록.csv", [["카테고리(경로)", "이름"], ...categories.map((c) => [c.path, c.label])])} className="h-10 border border-line-strong px-4 text-[13px] hover:border-ink">카테고리 목록 받기</button>
        </div>
      </section>

      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">2. 파일 올리기</h2>
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} className="mt-3 block text-[13px]" />
        {err && <p className="mt-2 text-[13px] text-sale">{err}</p>}
        {rows.length > 0 && (
          <>
            <p className="mt-3 text-[13px]">{rows.length}개 행을 읽었습니다.</p>
            <div className="mt-2 max-h-64 overflow-auto border border-line">
              <table className="text-[12px] [&_td]:border-t [&_td]:border-line [&_td]:px-2 [&_td]:py-1 [&_th]:bg-ivory [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:whitespace-nowrap">
                <thead><tr><th>행</th><th>상품코드</th><th>브랜드</th><th>상품명</th><th>카테고리</th><th>판매가</th><th>색상</th><th>사이즈</th><th>재고</th></tr></thead>
                <tbody>
                  {rows.slice(0, 100).map(({ line, row }) => (
                    <tr key={line}><td>{line}</td><td>{row.상품코드}</td><td>{row.브랜드}</td><td className="max-w-60 truncate">{row.상품명}</td><td>{row.카테고리}</td><td>{row.판매가}</td><td>{row.색상}</td><td>{row.사이즈}</td><td>{row.재고}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" disabled={progress !== null} onClick={run} className="mt-3 h-10 bg-ink px-5 text-[13px] text-white disabled:opacity-50">
              {progress !== null ? `등록 중… (${progress}/${rows.length})` : `${rows.length}개 상품 등록하기`}
            </button>
          </>
        )}
      </section>

      {results.length > 0 && (
        <section className="border border-line bg-white p-4 md:p-6">
          <h2 className="text-[15px] font-semibold">결과: 성공 {okCount}개 · 실패 {results.length - okCount}개</h2>
          <ul className="mt-3 max-h-80 space-y-1 overflow-auto text-[13px]">
            {results.map((r) => (
              <li key={r.line} className={cn(r.ok ? "text-charcoal" : "text-sale")}>{r.line}행: {r.message}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

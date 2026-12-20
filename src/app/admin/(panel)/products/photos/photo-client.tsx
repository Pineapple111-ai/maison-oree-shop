"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { applyPhotosAction, loadPhotoTargetsAction, type PhotoApplyResult, type PhotoTarget } from "./actions";

/* ───────── 파일 이름 읽기 ─────────
 * "274_미우미우_완더 마테라쎄 호보백_1.jpg"     → 번호 274, 브랜드, 상품명, 1번 사진
 * "BAD_273_미우미우_아르카디 탑핸들 백_1.jpg"   → 앞에 BAD_가 붙은 사진은 올리지 않습니다
 * "MO-26-BG0274_..._1.jpg"처럼 상품코드로 시작해도 됩니다.
 */
const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif|heic|heif)$/i;
const MAX_SIDE = 1600;
const QUALITY = 0.85;
const CONCURRENCY = 4;
const BATCH = 10;

interface ParsedFile { file: File; key: string; bad: boolean; head: string; brand: string; name: string; index: number }
type Status = "ok" | "warn" | "error";
interface Group {
  code: string;
  target?: PhotoTarget;
  head: string;
  brand: string;
  name: string;
  files: ParsedFile[];
  status: Status;
  note: string;
}
interface Skipped { name: string; reason: string }

const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/[\s_/\\()[\]\-.,·'"&+]/g, "");

function parseName(file: File, path: string): ParsedFile | string {
  let base = file.name.normalize("NFC").replace(/\.[^.]+$/, "").trim();
  let bad = false;
  const b = /^bad[\s_-]+/i.exec(base);
  if (b) { bad = true; base = base.slice(b[0].length); }
  if (bad) return { file, key: path, bad, head: "", brand: "", name: "", index: 0 }; // BAD_ 사진은 올리지 않음
  const parts = base.split("_").map((p) => p.trim());
  if (parts.length < 2) return "파일 이름이 '번호_브랜드_상품명_순서' 형식이 아닙니다.";
  const index = Number(parts[parts.length - 1]);
  if (!/^\d+$/.test(parts[parts.length - 1]) || index < 1) return "맨 끝에 사진 순서 번호(_1, _2 …)가 없습니다.";
  const head = parts[0];
  const middle = parts.slice(1, -1);
  return { file, key: path, bad, head, brand: middle[0] ?? "", name: middle.slice(1).join("_"), index };
}

/** 번호(또는 상품코드)로 상품을 찾고, 브랜드·상품명이 맞는지 확인합니다 */
function match(targets: PhotoTarget[], f: ParsedFile): { target?: PhotoTarget; status: Status; note: string } {
  const byCode = targets.find((t) => t.code.toUpperCase() === f.head.toUpperCase());
  let cands = byCode ? [byCode] : [];
  if (!byCode && /^\d+$/.test(f.head)) {
    const n = Number(f.head);
    cands = targets.filter((t) => Number(/(\d+)$/.exec(t.code)?.[1] ?? NaN) === n);
  }
  if (!cands.length) return { status: "error", note: `번호 ${f.head}에 해당하는 상품이 없습니다.` };
  const brandOk = (t: PhotoTarget) => !f.brand || [t.brandKo, t.brand].some((x) => x && norm(x) === norm(f.brand));
  const nameOk = (t: PhotoTarget) => !f.name || norm(t.name) === norm(f.name);
  if (cands.length > 1) {
    const exact = cands.filter((t) => brandOk(t) && nameOk(t));
    if (exact.length !== 1) return { status: "error", note: `번호 ${f.head}가 여러 상품과 겹칩니다. 파일 이름 앞에 상품코드를 써 주세요.` };
    cands = exact;
  }
  const t = cands[0];
  if (!brandOk(t)) return { target: t, status: "error", note: `브랜드가 다릅니다. 쇼핑몰: ${t.brandKo || t.brand}` };
  if (!nameOk(t)) return { target: t, status: "warn", note: `상품명이 조금 다릅니다. 쇼핑몰: ${t.name}` };
  return { target: t, status: "ok", note: "" };
}

function buildGroups(targets: PhotoTarget[], files: ParsedFile[]): Group[] {
  const map = new Map<string, Group>();
  for (const f of files) {
    if (f.bad) continue;
    const m = match(targets, f);
    const code = m.target?.code ?? `?${f.head}`;
    let g = map.get(code);
    if (!g) {
      g = { code, target: m.target, head: f.head, brand: f.brand, name: f.name, files: [], status: m.status, note: m.note };
      map.set(code, g);
    } else if (m.status === "error" || (m.status === "warn" && g.status === "ok")) {
      g.status = m.status;
      g.note = m.note;
    }
    g.files.push(f);
  }
  for (const g of map.values()) {
    g.files.sort((a, b) => a.index - b.index || a.file.name.localeCompare(b.file.name, "ko", { numeric: true }));
    const idx = g.files.map((f) => f.index);
    if (g.status === "ok" && new Set(idx).size !== idx.length) { g.status = "warn"; g.note = "같은 순서 번호의 사진이 2장 있습니다. 파일 이름 순서대로 넣습니다."; }
  }
  return [...map.values()].sort((a, b) => a.code.localeCompare(b.code, "ko", { numeric: true }));
}

/** 긴 변 1600px · WebP로 줄여서 올립니다 (용량 ↓, 쇼핑몰 속도 ↑). 실패하면 원본 그대로 */
async function shrink(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", QUALITY));
    if (blob && blob.type === "image/webp") return { blob, ext: "webp", type: "image/webp" };
    throw new Error("webp");
  } catch {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    return { blob: file, ext, type: file.type || "image/jpeg" };
  }
}

async function uploadOne(code: string, file: File): Promise<string> {
  const { blob, ext, type } = await shrink(file);
  if (blob.size > 10 * 1024 * 1024) throw new Error(`${file.name}: 10MB가 넘어 올릴 수 없습니다.`);
  const supabase = createClient();
  const path = `products/${code}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("shop").upload(path, blob, { cacheControl: "31536000", contentType: type, upsert: false });
  if (error) throw new Error(`${file.name}: ${error.message}`);
  return supabase.storage.from("shop").getPublicUrl(path).data.publicUrl;
}

/** 순서를 지키면서 동시에 몇 개씩 처리합니다 */
async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

const STATUS_LABEL: Record<Status, { text: string; cls: string }> = {
  ok: { text: "확인됨", cls: "text-success" },
  warn: { text: "확인 필요", cls: "text-champagne-deep" },
  error: { text: "올릴 수 없음", cls: "text-sale" },
};

export function PhotoClient() {
  const folderRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<HTMLInputElement>(null);
  const stopRef = useRef(false);
  const [targets, setTargets] = useState<PhotoTarget[] | null>(null);
  const [parsed, setParsed] = useState<ParsedFile[]>([]);
  const [skipped, setSkipped] = useState<Skipped[]>([]);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<"" | "load" | "upload">("");
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState({ files: 0, totalFiles: 0, products: 0 });
  const [done, setDone] = useState<PhotoApplyResult | null>(null);
  const [dragging, setDragging] = useState(false);

  // 폴더 선택 버튼 (input에 webkitdirectory 속성을 붙입니다)
  useEffect(() => {
    folderRef.current?.setAttribute("webkitdirectory", "");
    folderRef.current?.setAttribute("directory", "");
  }, []);

  const groups = useMemo(() => (targets ? buildGroups(targets, parsed) : []), [targets, parsed]);
  const badCount = parsed.filter((f) => f.bad).length;
  const chosen = groups.filter((g) => g.status !== "error" && g.target && !off.has(g.code));
  const chosenFiles = chosen.reduce((n, g) => n + g.files.length, 0);
  const counts = { ok: 0, warn: 0, error: 0 } as Record<Status, number>;
  groups.forEach((g) => counts[g.status]++);

  // 미리보기 사진 주소 (대표 사진만)
  const thumbs = useMemo(() => new Map(groups.map((g) => [g.code, URL.createObjectURL(g.files[0].file)])), [groups]);
  useEffect(() => () => thumbs.forEach((u) => URL.revokeObjectURL(u)), [thumbs]);

  const reset = () => {
    setParsed([]);
    setSkipped([]);
    setOff(new Set());
    setErr("");
    if (folderRef.current) folderRef.current.value = "";
    if (filesRef.current) filesRef.current.value = "";
  };

  const onFiles = async (list: File[]) => {
    setDone(null);
    setErr("");
    setOff(new Set());
    const ps: ParsedFile[] = [];
    const sk: Skipped[] = [];
    for (const f of list) {
      const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      if (!IMAGE_EXT.test(f.name)) continue; // Thumbs.db, desktop.ini 같은 파일은 조용히 건너뜀
      const r = parseName(f, path);
      if (typeof r === "string") sk.push({ name: path, reason: r });
      else ps.push(r);
    }
    setParsed(ps);
    setSkipped(sk);
    if (!list.length) return;
    if (!ps.length && !sk.length) { setErr("사진 파일(jpg, png, webp)을 찾지 못했습니다."); return; }
    if (!targets) {
      setBusy("load");
      try {
        setTargets(await loadPhotoTargetsAction());
      } catch (e) {
        setErr(`상품 목록을 불러오지 못했습니다: ${(e as Error).message}`);
      }
      setBusy("");
    }
  };

  const onUpload = async () => {
    if (!chosen.length) return;
    const replacing = chosen.filter((g) => g.target?.hasPhoto).length;
    const msg = `${chosen.length}개 상품에 사진 ${chosenFiles}장을 올릴까요?` + (replacing ? `\n\n이 중 ${replacing}개 상품은 이미 올린 사진이 새 사진으로 바뀝니다.` : "");
    if (!window.confirm(msg)) return;
    stopRef.current = false;
    setBusy("upload");
    setErr("");
    setDone(null);
    setProgress({ files: 0, totalFiles: chosenFiles, products: 0 });
    const result: PhotoApplyResult = { updated: [], failed: [] };
    try {
      for (let i = 0; i < chosen.length && !stopRef.current; i += BATCH) {
        const batch = chosen.slice(i, i + BATCH);
        const items: { code: string; urls: string[] }[] = [];
        await pool(batch, 2, async (g) => {
          try {
            const urls = await pool(g.files, Math.ceil(CONCURRENCY / 2), async (f) => {
              const u = await uploadOne(g.code, f.file);
              setProgress((p) => ({ ...p, files: p.files + 1 }));
              return u;
            });
            items.push({ code: g.code, urls });
          } catch (e) {
            result.failed.push({ code: g.code, message: (e as Error).message });
          }
        });
        if (items.length) {
          const r = await applyPhotosAction(items);
          result.updated.push(...r.updated);
          result.failed.push(...r.failed);
        }
        setProgress((p) => ({ ...p, products: Math.min(chosen.length, i + batch.length) }));
      }
    } catch (e) {
      setErr(`중간에 멈췄습니다: ${(e as Error).message}. 이미 반영된 상품은 그대로 두고, 다시 올리면 나머지를 이어서 올릴 수 있습니다.`);
    }
    setDone(result);
    if (!result.failed.length) reset();
    setBusy("");
  };

  const toggle = (code: string) => setOff((s) => { const n = new Set(s); if (n.has(code)) n.delete(code); else n.add(code); return n; });

  return (
    <div className="space-y-6">
      <section className="border border-line bg-white p-4 md:p-6">
        <h2 className="text-[15px] font-semibold">1. 사진 폴더 선택</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-warmgrey">
          파일 이름을 <b>번호_브랜드_상품명_순서.jpg</b> 로 맞춰 두세요 (예: <code>274_미우미우_완더 마테라쎄 호보백_1.jpg</code>). 번호는 상품코드 끝 번호(MO-26-BG<b>0274</b>)와 같습니다.
          <b> _1</b>은 대표 사진, <b>_2</b>는 마우스를 올렸을 때 보이는 사진이고, 그 뒤 번호는 상세 화면 사진으로 순서대로 들어갑니다.
          브랜드별로 나눈 폴더가 있으면 <b>images 폴더 하나만 고르면</b> 안쪽 폴더까지 모두 읽습니다.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={!!busy} onClick={() => folderRef.current?.click()} className="h-10 bg-ink px-4 text-[13px] text-white disabled:opacity-50">폴더 선택</button>
          <button type="button" disabled={!!busy} onClick={() => filesRef.current?.click()} className="h-10 border border-line-strong px-4 text-[13px] hover:border-ink disabled:opacity-50">파일 여러 개 선택</button>
        </div>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) onFiles([...e.dataTransfer.files]); }}
          className={cn("mt-3 hidden border border-dashed px-4 py-6 text-center text-[13px] text-warmgrey md:block", dragging ? "border-ink bg-ivory" : "border-line-strong")}
        >
          또는 사진 파일을 여기로 끌어다 놓기
        </div>
        <input ref={folderRef} type="file" multiple hidden onChange={(e) => onFiles([...(e.target.files ?? [])])} />
        <input ref={filesRef} type="file" multiple accept="image/*" hidden onChange={(e) => onFiles([...(e.target.files ?? [])])} />
        {busy === "load" && <p className="mt-2 text-[13px] text-warmgrey">상품 목록과 비교하는 중…</p>}
        {err && <p className="mt-2 text-[13px] text-sale">{err}</p>}
      </section>

      {busy === "upload" && (
        <section className="border border-line bg-white p-4 md:p-6">
          <h2 className="text-[15px] font-semibold">올리는 중… 이 창을 닫지 마세요</h2>
          <div className="mt-3 h-2 w-full bg-ivory">
            <div className="h-full bg-ink transition-all" style={{ width: `${progress.totalFiles ? (progress.files / progress.totalFiles) * 100 : 0}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-warmgrey">사진 {progress.files} / {progress.totalFiles}장 · 상품 {progress.products} / {chosen.length}개 반영</p>
          <button type="button" onClick={() => { stopRef.current = true; }} className="mt-3 h-9 border border-line-strong px-3 text-[13px] hover:border-ink">지금 묶음까지만 하고 멈추기</button>
        </section>
      )}

      {done && (
        <section className={cn("border p-4 md:p-6", done.failed.length ? "border-sale/40 bg-sale/5" : "border-success/40 bg-success/5")}>
          <h2 className={cn("text-[15px] font-semibold", done.failed.length ? "text-sale" : "text-success")}>
            {done.updated.length}개 상품에 사진을 올렸습니다.{done.failed.length > 0 && ` ${done.failed.length}개는 실패했습니다.`}
          </h2>
          {done.failed.length > 0 && (
            <>
              <ul className="mt-2 max-h-48 space-y-1 overflow-auto text-[13px] text-sale">
                {done.failed.map((f) => <li key={f.code}>{f.code}: {f.message}</li>)}
              </ul>
              <p className="mt-2 text-[13px] text-warmgrey">아래 목록에서 성공한 상품을 빼고 다시 올리면 실패한 것만 다시 올라갑니다.</p>
              <button type="button" onClick={() => setOff(new Set(done.updated))} className="mt-2 h-9 border border-line-strong px-3 text-[13px] hover:border-ink">성공한 상품 빼기</button>
            </>
          )}
        </section>
      )}

      {(groups.length > 0 || skipped.length > 0) && busy !== "upload" && (
        <section className="border border-line bg-white p-4 md:p-6">
          <h2 className="text-[15px] font-semibold">2. 어느 상품에 들어갈지 확인</h2>
          <p className="mt-1 text-[13px]">
            상품 <b>{groups.length}</b>개 · <span className="text-success">확인됨 {counts.ok}</span> ·{" "}
            <span className={cn(counts.warn && "font-semibold text-champagne-deep")}>확인 필요 {counts.warn}</span> ·{" "}
            <span className={cn(counts.error && "font-semibold text-sale")}>올릴 수 없음 {counts.error}</span>
            {skipped.length > 0 && <> · <span className="font-semibold text-sale">이름 형식 다름 {skipped.length}장</span></>}
          </p>

          {badCount > 0 && (
            <p className="mt-3 border border-line bg-ivory p-3 text-[13px]">
              이름이 <b>BAD_</b>로 시작하는 사진 <b>{badCount}</b>장은 빼고 올립니다.
            </p>
          )}

          {skipped.length > 0 && (
            <div className="mt-3 border border-sale/40 bg-sale/5 p-3">
              <p className="text-[13px] font-medium text-sale">아래 파일은 이름 형식이 달라서 올리지 않습니다.</p>
              <ul className="mt-2 max-h-36 space-y-1 overflow-auto text-[12px] text-sale">
                {skipped.map((s) => <li key={s.name}>{s.name}: {s.reason}</li>)}
              </ul>
            </div>
          )}

          {groups.length > 0 && (
            <div className="mt-3 max-h-[32rem] overflow-auto border border-line">
              <table className="w-full text-[12px] [&_td]:border-t [&_td]:border-line [&_td]:px-2 [&_td]:py-1.5 [&_td]:align-middle [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-ivory [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:whitespace-nowrap">
                <thead>
                  <tr><th>올림</th><th>사진</th><th>상품</th><th>파일</th><th>상태</th></tr>
                </thead>
                <tbody>
                  {groups.map((g) => {
                    const can = g.status !== "error" && !!g.target;
                    return (
                      <tr key={g.code} className={cn(!can && "bg-sale/5", can && off.has(g.code) && "opacity-50")}>
                        <td><input type="checkbox" disabled={!can} checked={can && !off.has(g.code)} onChange={() => toggle(g.code)} aria-label={`${g.code} 올리기`} /></td>
                        <td>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={thumbs.get(g.code)} alt="" className="size-12 border border-line object-cover" />
                        </td>
                        <td className="min-w-40">
                          {g.target ? (
                            <>
                              <div className="whitespace-nowrap text-warmgrey">{g.target.code} · {g.target.brandKo || g.target.brand}</div>
                              <div>{g.target.name}</div>
                            </>
                          ) : (
                            <div className="text-warmgrey">{g.head}_{g.brand}_{g.name}</div>
                          )}
                        </td>
                        <td className="whitespace-nowrap tabular-nums">
                          {g.files.length}장
                          {g.target?.hasPhoto && <span className="ml-1 text-[11px] text-champagne-deep">기존 사진 교체</span>}
                        </td>
                        <td className="min-w-32">
                          <span className={STATUS_LABEL[g.status].cls}>{STATUS_LABEL[g.status].text}</span>
                          {g.note && <div className="text-[11px] text-warmgrey">{g.note}</div>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={!!busy || !chosen.length} onClick={onUpload} className="h-10 bg-ink px-5 text-[13px] text-white disabled:opacity-50">
              {chosen.length ? `${chosen.length}개 상품 · 사진 ${chosenFiles}장 올리기` : "올릴 사진이 없습니다"}
            </button>
            <button type="button" disabled={!!busy} onClick={reset} className="h-10 border border-line-strong px-4 text-[13px] hover:border-ink">취소</button>
          </div>
          <p className="mt-2 text-[12px] text-warmgrey">사진은 긴 변 1600px의 WebP로 줄여서 올립니다 (화질은 그대로, 용량은 작게). 사진 300장 기준 몇 분 걸립니다.</p>
        </section>
      )}
    </div>
  );
}

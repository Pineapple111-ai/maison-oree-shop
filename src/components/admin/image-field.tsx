"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** 업로드가 끝나기 전에 저장하면 이미지가 빠지므로, 업로드 중에는 폼 제출을 막습니다 */
function UploadGuard({ busy }: { busy: boolean }) {
  if (!busy) return null;
  return (
    <input
      required
      value=""
      onChange={() => {}}
      tabIndex={-1}
      aria-hidden
      className="pointer-events-none absolute h-px w-px opacity-0"
      onInvalid={(e) => e.currentTarget.setCustomValidity("이미지 업로드가 끝난 뒤 저장해 주세요.")}
    />
  );
}

async function upload(file: File, folder: string): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error("10MB 이하 이미지만 올릴 수 있습니다.");
  const supabase = createClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("shop").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
  if (error) throw new Error(`업로드 실패: ${error.message}`);
  return supabase.storage.from("shop").getPublicUrl(path).data.publicUrl;
}

/** 이미지 1장: 업로드하거나 주소를 직접 입력 */
export function ImageField({ name, defaultValue, folder, label }: { name: string; defaultValue?: string | null; folder: string; label?: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="relative space-y-2">
      <UploadGuard busy={busy} />
      {label && <span className="block text-[13px] font-medium text-charcoal">{label}</span>}
      <div className="flex items-start gap-3">
        <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden border border-line bg-ivory">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url ? <img src={url} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6 text-mute" />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="이미지 주소 (업로드하면 자동 입력)" className="h-10 w-full border border-line px-3 text-[13px] focus:border-ink focus:outline-none" />
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => input.current?.click()} className="h-9 border border-line-strong px-3 text-[13px] hover:border-ink disabled:opacity-50">
              {busy ? "업로드 중…" : "파일 선택"}
            </button>
            {url && <button type="button" onClick={() => setUrl("")} className="h-9 px-2 text-[13px] text-warmgrey hover:text-ink">지우기</button>}
          </div>
          {err && <p className="text-[12px] text-sale">{err}</p>}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setErr("");
          try {
            setUrl(await upload(f, folder));
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

/** 여러 장 이미지 (순서 변경 가능). 첫 장이 대표, 둘째 장이 마우스 올렸을 때 이미지 */
export function GalleryField({ name, defaultValue, folder }: { name: string; defaultValue: string[]; folder: string }) {
  const [urls, setUrls] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [manual, setManual] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= urls.length) return;
    const next = [...urls];
    [next[i], next[j]] = [next[j], next[i]];
    setUrls(next);
  };
  return (
    <div className="relative space-y-3">
      <UploadGuard busy={busy} />
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {urls.map((u, i) => (
          <li key={`${u}-${i}`} className="relative border border-line bg-ivory">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="aspect-[4/5] w-full object-cover" />
            <span className={cn("absolute top-1 left-1 px-1.5 text-[11px]", i === 0 ? "bg-ink text-white" : i === 1 ? "bg-white/90" : "hidden")}>{i === 0 ? "대표" : "오버"}</span>
            <div className="flex border-t border-line bg-white">
              <button type="button" aria-label="앞으로" onClick={() => move(i, -1)} className="flex h-8 flex-1 items-center justify-center hover:bg-ivory"><ArrowLeft className="size-3.5" /></button>
              <button type="button" aria-label="뒤로" onClick={() => move(i, 1)} className="flex h-8 flex-1 items-center justify-center hover:bg-ivory"><ArrowRight className="size-3.5" /></button>
              <button type="button" aria-label="삭제" onClick={() => setUrls(urls.filter((_, k) => k !== i))} className="flex h-8 flex-1 items-center justify-center text-sale hover:bg-ivory"><X className="size-3.5" /></button>
            </div>
          </li>
        ))}
        <li>
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 border border-dashed border-line-strong text-[12px] text-warmgrey hover:border-ink disabled:opacity-50">
            <ImagePlus className="size-5" />
            {busy ? "업로드 중…" : "이미지 추가"}
          </button>
        </li>
      </ul>
      <div className="flex gap-2">
        <input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="또는 이미지 주소 붙여넣기" className="h-9 min-w-0 flex-1 border border-line px-3 text-[13px] focus:border-ink focus:outline-none" />
        <button type="button" onClick={() => { if (manual.trim()) { setUrls([...urls, manual.trim()]); setManual(""); } }} className="h-9 border border-line-strong px-3 text-[13px] hover:border-ink">추가</button>
      </div>
      {err && <p className="text-[12px] text-sale">{err}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (!files.length) return;
          setBusy(true);
          setErr("");
          try {
            const added: string[] = [];
            for (const f of files) added.push(await upload(f, folder));
            setUrls((prev) => [...prev, ...added]);
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

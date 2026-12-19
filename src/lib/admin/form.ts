/** FormData 읽기 도우미 */
export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const strOrNull = (f: FormData, k: string) => str(f, k) || null;
export const int = (f: FormData, k: string, fallback = 0) => {
  const n = Number(str(f, k).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && str(f, k) !== "" ? Math.round(n) : fallback;
};
export const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
/** "a, b, c" 또는 줄바꿈 → 배열 */
export const list = (f: FormData, k: string) =>
  str(f, k).split(/[,\n|]/).map((s) => s.trim()).filter(Boolean);
/** datetime-local(한국시간) → ISO, 비어 있으면 null */
export const kstDateTime = (f: FormData, k: string) => {
  const v = str(f, k);
  if (!v) return null;
  const d = new Date(`${v}:00+09:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
/** ISO → datetime-local 입력값(한국시간) */
export function toKstInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(Date.parse(iso) + 9 * 3600_000);
  return d.toISOString().slice(0, 16);
}

export type ActionState = { ok: boolean; message: string } | null;

/** URL 에 쓰는 slug: 영문 소문자·숫자·하이픈 */
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

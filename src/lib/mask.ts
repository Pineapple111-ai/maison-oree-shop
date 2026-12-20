/** 후기 작성자 표시용 이름 가리기: 김민지 → 김*지, 김민 → 김*, jason12 → jas**** · 이미 *가 있으면 그대로 */
export function maskName(raw: string): string {
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s || s.includes("*")) return s;
  const ch = [...s];
  if (/^[\x21-\x7e]+$/.test(s)) return ch.length <= 3 ? ch[0] + "*".repeat(ch.length - 1) : ch.slice(0, 3).join("") + "*".repeat(ch.length - 3);
  if (ch.length === 1) return s;
  if (ch.length === 2) return ch[0] + "*";
  return ch[0] + "*".repeat(ch.length - 2) + ch[ch.length - 1];
}

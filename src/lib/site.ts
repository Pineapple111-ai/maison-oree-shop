/**
 * 사이트 기본 URL.
 * 우선순위: NEXT_PUBLIC_SITE_URL → Netlify 제공 URL(URL, DEPLOY_PRIME_URL) → localhost
 * 값이 비어 있거나 잘못된 형식이면 다음 후보로 넘어갑니다.
 */
function pickSiteUrl(): string {
  const candidates = [process.env.NEXT_PUBLIC_SITE_URL, process.env.URL, process.env.DEPLOY_PRIME_URL, "http://localhost:3000"];
  for (const raw of candidates) {
    const v = raw?.trim();
    if (!v) continue;
    try {
      const u = new URL(/^https?:\/\//.test(v) ? v : `https://${v}`);
      return u.origin;
    } catch {
      /* 다음 후보 */
    }
  }
  return "http://localhost:3000";
}

export const SITE_URL = pickSiteUrl();

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

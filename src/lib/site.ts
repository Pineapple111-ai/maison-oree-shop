/** 사이트 기본 URL — 도메인이 바뀌면 NEXT_PUBLIC_SITE_URL 만 수정 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

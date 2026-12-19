/**
 * 검색어 정규화.
 * - 대소문자/악센트(é→e)/공백/특수문자 차이를 무시합니다.
 * - 추후 PostgreSQL FTS(pg_trgm, unaccent) 또는 검색엔진으로 옮길 때도 같은 규칙을 씁니다.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/&/g, "and")
    .replace(/[^0-9a-z\uac00-\ud7a3\u3131-\u318e]+/g, "");
}

/** 공백 기준 토큰 (각 토큰이 모두 포함되어야 매칭) */
export function tokenize(q: string): string[] {
  return q
    .split(/\s+/)
    .map(normalize)
    .filter(Boolean);
}

/** 레벤슈타인 거리 — 유사 검색어 추천용 (짧은 문자열에만 사용) */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

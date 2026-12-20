/**
 * 사이트 설정 값이 아직 예시(가짜) 값인지 확인합니다.
 * 예시 값이면 화면에서 숨기고, 관리자 > 사이트 설정에 실제 값을 넣으면 자동으로 표시됩니다.
 */
const PLACEHOLDERS = [/개발용/, /예시/, /홍길동/, /example\.com/i, /^0{3}-0{2}-0{5}$/, /제0000-/, /테헤란로 000/, /^1600-0000$/];

export function isRealInfo(value: string | null | undefined): value is string {
  const v = (value ?? "").trim();
  return v.length > 0 && !PLACEHOLDERS.some((re) => re.test(v));
}

import { NAV_PATHS } from "./navPaths";

/**
 * 기업 진단(`/grant`)이 부르는 서버 주소. 없으면 null — 기능이 닫힌 상태다.
 *
 * 닫혀 있으면 헤더·모바일 메뉴·푸터·llms.txt 에서 빠지고, 페이지는 입력을
 * 받는 대신 준비 중이라고 안내한다. `VITE_WOORITEAM_API_URL` 을 넣고 다시
 * 빌드하면 코드 수정 없이 모두 돌아온다.
 *
 * **주소만 넣으면 안 된다.** 서버가 이 홈페이지의 호출을 허용하고
 * (`WOORITEAM_CORS_ORIGINS`) 공고 데이터가 채워져 있어야 한다. 데이터가 비면
 * 모든 매장에 "맞는 공고가 없다" 는 틀린 답이 나간다. 순서는 README 참고.
 */
export function grantApiBase(env: { DEV?: boolean; VITE_WOORITEAM_API_URL?: string }): string | null {
  const configured = (env.VITE_WOORITEAM_API_URL || "").trim();
  if (configured) return configured.replace(/\/$/, "");
  return env.DEV ? "http://localhost:8000" : null;
}

export const GRANT_API_BASE = grantApiBase({
  DEV: import.meta.env.DEV,
  VITE_WOORITEAM_API_URL: import.meta.env.VITE_WOORITEAM_API_URL,
});

export const GRANT_OPEN = GRANT_API_BASE !== null;

/** 화면 메뉴에 실제로 보이는 항목. 빵부스러기는 NAV_PATHS 전체를 그대로 쓴다. */
export function visibleNavPaths(grantOpen: boolean) {
  return NAV_PATHS.filter(([key]) => grantOpen || key !== "grant");
}

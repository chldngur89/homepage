import { describe, expect, it } from "vitest";
import { grantApiBase, visibleNavPaths } from "./grantService";
import { NAV_PATHS } from "./navPaths";

/**
 * 기업 진단은 서버가 있어야 도는 유일한 메뉴다. 주소 없이 배포했더니 메뉴와
 * 입력 양식은 그대로 보이고, 다 적고 누른 뒤에야 "연결되어 있지 않습니다" 가
 * 떴다(2026-12-15 운영에서 확인). 주소가 없으면 메뉴에서 빠져야 한다.
 */
describe("grantApiBase", () => {
  it("운영 빌드에 주소가 없으면 닫힌 상태다", () => {
    expect(grantApiBase({ DEV: false })).toBeNull();
    expect(grantApiBase({ DEV: false, VITE_WOORITEAM_API_URL: "  " })).toBeNull();
  });

  it("주소가 있으면 끝의 / 를 떼고 쓴다", () => {
    expect(grantApiBase({ DEV: false, VITE_WOORITEAM_API_URL: " https://api.example.com/ " })).toBe(
      "https://api.example.com",
    );
  });

  it("로컬 개발에서는 주소가 없어도 localhost 를 쓴다", () => {
    expect(grantApiBase({ DEV: true })).toBe("http://localhost:8000");
  });
});

describe("visibleNavPaths", () => {
  it("닫혀 있으면 기업 진단만 빠지고 나머지 순서는 그대로다", () => {
    expect(visibleNavPaths(false).map(([key]) => key)).toEqual(
      NAV_PATHS.map(([key]) => key).filter((key) => key !== "grant"),
    );
  });

  it("열리면 전체 메뉴가 나온다", () => {
    expect(visibleNavPaths(true)).toEqual(NAV_PATHS);
  });
});

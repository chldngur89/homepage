import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LocaleProvider } from "@/app/i18n/LocaleContext";
import type { Locale } from "@/content/locales";
import Home from "./Home";

/**
 * 홈(GRANA 시안 v2)을 실제 서버 렌더와 같은 경로로 문자열까지 그려서 본다.
 * useEffect(씨앗 움직임)는 서버 렌더에서 돌지 않으므로, 여기서 보는 것은
 * 크롤러와 JS 없는 브라우저가 받는 첫 HTML 과 같다.
 * (environment: "node" — jsdom 없이 blocks.test.tsx 와 같은 방식)
 */
function renderHome(locale: Locale) {
  const path = locale === "ko" ? "/" : "/en";
  const router = createMemoryRouter(
    [{ path, element: <LocaleProvider locale={locale}><Home /></LocaleProvider> }],
    { initialEntries: [path] },
  );
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

const ko = renderHome("ko");
const en = renderHome("en");

function labelledBy(html: string) {
  return [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
}

function headingTags(html: string, id: string) {
  return [...html.matchAll(new RegExp(`<(h[1-3])[^>]*\\bid="${id}"`, "g"))].map((m) => m[1]);
}

describe("Home — 섹션마다 aria-labelledby 가 가리키는 heading 이 실제로 존재한다", () => {
  const ids = labelledBy(ko);

  it("첫 화면·데모 카드·일하는 방식·누구·제품·비교·대시보드·현장·로드맵·CTA 열 곳이 이름을 가진다", () => {
    expect(ids.length).toBeGreaterThanOrEqual(10);
  });

  it.each(ids)("aria-labelledby=\"%s\" 를 만족하는 h1/h2 가 정확히 하나 있다", (id) => {
    const tags = headingTags(ko, id);
    expect(tags).toHaveLength(1);
    expect(["h1", "h2"]).toContain(tags[0]);
  });

  it("h1 은 하나뿐이다", () => {
    expect(ko.match(/<h1\b/g)).toHaveLength(1);
  });

  it("id 는 서로 겹치지 않는다", () => {
    const all = [...ko.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("Home — 문구와 링크", () => {
  it("첫 화면 제목과 두 버튼이 JS 없이도 첫 HTML 에 있다", () => {
    expect(ko).toContain("사장님은");
    expect(ko).toContain("OK만 누르세요.");
    expect(ko).toMatch(/<a [^>]*href="https:\/\/web-neon-nu-89\.vercel\.app\/"[^>]*>GRANA 시연하기/);
    expect(ko).toMatch(/<a [^>]*href="\/grant"[^>]*>무료 진단 받기<\/a>/);
  });

  it("'매출 씨앗' 문구가 일하는 방식·CTA 에 있다", () => {
    expect(ko).toContain("매출 씨앗이 됩니다.");
    expect(ko).toContain("매출 씨앗은 GRANA가 키웁니다.");
  });

  it("데모 화면에는 '데모'·'화면 예시' 표시가 붙고, 숫자는 ○ 로 둔다", () => {
    expect(ko).toContain("데모 화면");
    expect(ko).toContain("화면 예시");
    expect(ko).toContain("○○,○○○원");
  });

  it("현장 사진과 지명은 홈에 없다", () => {
    expect(ko).not.toContain("고양");
    expect(ko).not.toMatch(/persona\.jpg|footer-wide\.jpg/);
  });

  it("'무료로 시작하기' 버튼이 없다", () => {
    expect(ko).not.toContain("무료로 시작하기");
  });

  it("영문 홈에는 한글이 한 글자도 없다", () => {
    expect(/[가-힣]/.test(en)).toBe(false);
  });

  it("영문 홈의 한국어 전용 링크에는 hreflang=\"ko\" 가 붙는다", () => {
    const links = en.match(/<a [^>]*href="(?:https:\/\/web-neon-nu-89\.vercel\.app\/|\/grant)"[^>]*>/g) ?? [];
    expect(links).toHaveLength(4);
    for (const link of links) expect(link).toMatch(/hrefLang="ko"/i);
  });

  it("움직임 일시정지 버튼은 JS 가 붙기 전까지 숨겨져 있다", () => {
    expect(ko).toMatch(/<button class="g-pause"[^>]*hidden/);
  });
});

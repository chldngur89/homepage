import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LocaleProvider } from "@/app/i18n/LocaleContext";
import type { Locale } from "@/content/locales";
import { cycleAt } from "@/app/components/grana/cycle";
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

  it("데모 화면에는 '데모'·'화면 예시' 표시가 붙고, 기록에 없는 값은 ○ 로 둔다", () => {
    expect(ko).toContain("데모 화면");
    expect(ko).toContain("화면 예시");
    expect(ko).toContain("기록에 없는 값은 ○로 둡니다.");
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
    // 헤더·첫 화면·OK 뒤 다음 걸음(처음엔 숨김)·마지막 CTA 등 5곳.
    expect(links).toHaveLength(5);
    for (const link of links) expect(link).toMatch(/hrefLang="ko"/i);
  });

  it("움직임 일시정지 버튼은 JS 가 붙기 전까지 숨겨져 있다", () => {
    expect(ko).toMatch(/<button class="g-pause"[^>]*hidden/);
  });
});

describe("Home — 한 사이클 영상", () => {
  const video = ko.match(/<video\b[^>]*>/)?.[0] ?? "";

  it("첫 화면 바로 아래, 일하는 방식보다 먼저 나온다", () => {
    expect(ko.indexOf("g-hero")).toBeLessThan(ko.indexOf("<video"));
    expect(ko.indexOf("<video")).toBeLessThan(ko.indexOf('id="flow"'));
  });

  it("끝나면 처음부터 다시 돌고, iPhone 에서 전체 화면으로 튀지 않는다", () => {
    expect(video).toMatch(/\bloop\b/);
    expect(video).toMatch(/playsinline/i);
    expect(ko).toContain("/grana/cycle.mp4");
    expect(video).toContain('poster="/grana/cycle-poster.jpg"');
  });

  it("움직임 줄이기 설정을 지키려고 autoplay 속성은 쓰지 않는다 (화면에 들어오면 스크립트가 튼다)", () => {
    expect(video).not.toMatch(/autoplay/i);
  });

  it("무엇이 나오는 영상인지 이름이 있고, 예시이며 준비 중인 기능을 밝힌다", () => {
    expect(video).toMatch(/aria-label="[^"]+"/);
    expect(ko).toContain("휴대폰 알림과 자동 게시는 준비 중");
    expect(en).toMatch(/phone alerts and automatic posting are still being built/i);
    expect(en).toMatch(/screens are in Korean/i);
  });
});

describe("Home — 앱 화면 사진", () => {
  const shots = [...ko.matchAll(/<img src="\/grana\/app-[a-z]+\.webp"[^>]*>/g)].map((m) => m[0]);

  it("제품 화면 한 장과 대시보드 세 장이 있고, 모두 내용을 설명하는 대체 글이 있다", () => {
    expect(shots).toHaveLength(4);
    for (const shot of shots) expect(shot).toMatch(/alt="앱 화면: [^"]{20,}"/);
  });

  it("두 곳 모두 시연 화면·가상 매장·준비 중인 기능을 밝힌다", () => {
    expect(ko.match(/GRANA 앱 시연 화면입니다\. 매장과 손님은 가상이고/g)).toHaveLength(2);
    expect(en.match(/Demo screens of the GRANA app, in Korean/g)).toHaveLength(2);
  });

  it("매장 정보 카드는 화면 속 게시물과 같은 가게·상품·가격이다", () => {
    for (const value of ["골목김치찌개", "돼지고기 김치찌개", "9,000원"]) expect(ko).toContain(`<dd>${value}</dd>`);
  });
});

describe("cycleAt — 영상 시각에 맞는 단계", () => {
  it.each([
    [0, 0, 0],
    [4, 0, 0],
    [7, 0, 1],
    [10.3, 0, 2],
    [12, 0, 3],
    [18, 1, 0],
    [24, 1, 1],
    [26.9, 1, 2],
    [29, 1, 3],
    [36, 1, 3],
  ])("%s초 → %s번째 일, %s번째 단계", (t, round, step) => {
    expect(cycleAt(t)).toEqual({ round, step });
  });
});

describe("Home — 업종 선택(개인화)", () => {
  it("첫 HTML 에는 질문과 네 업종이 있고, 아무것도 골라져 있지 않다", () => {
    expect(ko).toContain('aria-label="어떤 가게세요?"');
    expect(en).toContain('aria-label="Your shop"');
    for (const html of [ko, en]) {
      expect(html.match(/class="g-shopc"/g)).toHaveLength(4);
      expect(html).not.toMatch(/class="g-shopc" aria-pressed="true"/);
    }
  });

  it("고르기 전 카드와 현장 문장은 지금 문구 그대로다", () => {
    expect(ko).toContain("연말 단체석 안내문");
    expect(ko).not.toContain("fn-you");
  });
});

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

  it("첫 화면·데모 카드·일하는 방식·누구·앱 화면·비교·현장·로드맵·CTA가 이름을 가진다", () => {
    expect(ids.length).toBeGreaterThanOrEqual(9);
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
    expect(ko).toContain("대표님은 결정하고,");
    expect(ko).toContain("GRANA는 실행합니다.");
    expect(ko).toMatch(/<a [^>]*href="https:\/\/web-neon-nu-89\.vercel\.app\/"[^>]*>GRANA 시연하기/);
    expect(ko).toMatch(/<a [^>]*href="\/grant"[^>]*>무료 진단 받기<\/a>/);
  });

  it("'매출 씨앗' 문구가 일하는 방식·CTA 에 있다", () => {
    expect(ko).toContain("매출 씨앗이 됩니다.");
    expect(ko).toContain("매출 씨앗은 GRANA가 키웁니다.");
  });

  it("데모 화면임을 밝히고, 기록에 없는 값은 ○ 로 둔다", () => {
    expect(ko).toContain("데모 화면");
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

describe("Home — 앱 화면 하나", () => {
  const shots = [...ko.matchAll(/<img src="\/grana\/app-[a-z]+\.webp"[^>]*>/g)].map((m) => m[0]);

  it("네 장을 한 휴대폰에 겹쳐 두고 첫 장만 켜 두며, 모두 내용을 설명하는 대체 글이 있다", () => {
    expect(shots).toHaveLength(4);
    for (const shot of shots) expect(shot).toMatch(/alt="앱 화면: [^"]{20,}"/);
    expect(ko.match(/class="g-phone"/g)).toHaveLength(1);
    expect(shots.map((shot) => shot.includes("data-on"))).toEqual([true, false, false, false]);
  });

  it("사진 속 OK 자리에 이름 있는 진짜 버튼이 하나 있다", () => {
    expect(ko.match(/class="g-tap"/g)).toHaveLength(1);
    expect(ko).toContain('aria-label="OK, 올려 주세요"');
    expect(en).toContain('aria-label="OK, post it"');
  });

  it("순서 넷을 버튼으로 고를 수 있고 지금 차례를 알린다", () => {
    const steps = ko.match(/<ol class="g-steps"[\s\S]*?<\/ol>/)?.[0] ?? "";
    expect(steps.match(/<button type="button"/g)).toHaveLength(4);
    expect(steps.match(/aria-current="step"/g)).toHaveLength(1);
  });

  it("시연 화면·가상 매장·준비 중인 기능을 한 번만 밝힌다", () => {
    expect(ko.match(/GRANA 앱 시연 화면입니다\. 매장과 손님은 가상이고/g)).toHaveLength(1);
    expect(en.match(/Demo screens of the GRANA app, in Korean/g)).toHaveLength(1);
  });
});

describe("Home — 되풀이하지 않는 것", () => {
  it("누르는 데모 OK 는 첫 화면에 하나뿐이다", () => {
    expect(ko.match(/data-ok=""/g)).toHaveLength(1);
  });

  it("씨앗과 마스코트는 첫 화면과 마지막 버튼 옆에만 있다", () => {
    const middle = ko.slice(ko.indexOf('id="flow"'), ko.indexOf('id="cta"'));
    expect(middle).not.toMatch(/seed_|mascot|fc-/);
  });

  it("제목 위 작은 이름표와 버튼 속 화살표가 없다", () => {
    for (const html of [ko, en]) {
      expect(html).not.toMatch(/class="(?:kick|g-eye|arr)"/);
      expect(html).not.toContain("→");
    }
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

import { describe, expect, it } from "vitest";
import { home as koHome } from "@/content/ko/home";
import { home as enHome } from "@/content/en/home";
import { pricing as koPricing } from "@/content/ko/pricing";
import { pricing as enPricing } from "@/content/en/pricing";
import { INDUSTRIES } from "@/app/components/grant/matchNotices";
import {
  SHOP_TYPES,
  appLinkFor,
  cardFor,
  grantIndustryFor,
  grantTitleFor,
  parseShop,
  splitShopParam,
} from "./shop";

/**
 * 홈에서 고른 업종(식당·꽃집·가구·기타)에 따라 바뀌는 문구.
 * 고르기 전에는 지금 사이트 문구 그대로다(검색엔진·첫 HTML 도 이것).
 */
describe("저장된 값 읽기", () => {
  it("아는 업종만 받는다", () => {
    expect(parseShop("flower")).toBe("flower");
    expect(parseShop(null)).toBeNull();
    expect(parseShop("")).toBeNull();
    expect(parseShop("cafe")).toBeNull();
    expect(parseShop("__proto__")).toBeNull();
  });
});

describe("홍보 링크의 업종 꼬리표(?for=)", () => {
  it("꼬리표가 없으면 아무것도 하지 않는다", () => {
    expect(splitShopParam("")).toBeNull();
    expect(splitShopParam("?utm_source=threads")).toBeNull();
  });

  it("업종을 읽고, 주소에서는 꼬리표만 뺀다", () => {
    expect(splitShopParam("?for=flower")).toEqual({ type: "flower", rest: "" });
    expect(splitShopParam("?utm_source=threads&for=furniture&utm_content=post-02")).toEqual({
      type: "furniture",
      rest: "?utm_source=threads&utm_content=post-02",
    });
  });

  it("대소문자와 앞뒤 공백은 봐준다", () => {
    expect(splitShopParam("?for=%20Flower%20")?.type).toBe("flower");
  });

  it("모르는 값은 업종으로 받지 않고 주소에서만 뺀다", () => {
    expect(splitShopParam("?for=cafe&utm_source=ig")).toEqual({ type: null, rest: "?utm_source=ig" });
    expect(splitShopParam("?for=")).toEqual({ type: null, rest: "" });
  });
});

describe("앱으로 가는 링크", () => {
  const app = "https://web-neon-nu-89.vercel.app/";

  it("고르기 전에는 지금 주소 그대로", () => {
    expect(appLinkFor(app, null)).toBe(app);
  });

  it("고른 업종을 앱과 같은 꼬리표로 넘긴다", () => {
    expect(appLinkFor(app, "flower")).toBe("https://web-neon-nu-89.vercel.app/?for=flower");
    expect(appLinkFor(`${app}?utm_source=home`, "furniture")).toBe(
      "https://web-neon-nu-89.vercel.app/?utm_source=home&for=furniture",
    );
  });
});

describe("데모 카드", () => {
  it("고르기 전과 식당은 지금 카드 그대로", () => {
    expect(cardFor(koHome, null)).toEqual(cardFor(koHome, "restaurant"));
    expect(cardFor(koHome, null).taskStrong).toBe(koHome.card.taskStrong);
    expect(cardFor(koHome, null).draftTitle).toBe(koHome.flow.draftTitle);
  });

  it("업종마다 다른 할 일을 보여 준다", () => {
    const strong = SHOP_TYPES.map((t) => cardFor(koHome, t).taskStrong);
    expect(new Set(strong).size).toBe(SHOP_TYPES.length);
  });

  it("한국어·영어 모두 모든 업종에 같은 칸이 다 있다", () => {
    for (const dict of [koHome, enHome]) {
      expect(dict.shop.options.map((o) => o.id)).toEqual([...SHOP_TYPES]);
      for (const t of SHOP_TYPES) {
        const c = cardFor(dict, t);
        for (const v of [c.taskBefore, c.taskStrong, c.taskAfter, c.draftTitle, c.thisWeekItem, c.lastWeekItem]) {
          expect(v.trim()).not.toBe("");
        }
        expect(c.art).toHaveLength(3);
        expect(c.draftArt).toHaveLength(2);
        expect(dict.shop.field[t].trim()).not.toBe("");
      }
    }
  });

  it("영어 문구에는 한글이 없다", () => {
    expect(JSON.stringify(enHome.shop)).not.toMatch(/[가-힣]/);
    expect(JSON.stringify(enPricing.shopExamples)).not.toMatch(/[가-힣]/);
  });

  it("금액·숫자를 지어내지 않는다", () => {
    for (const dict of [koHome.shop, enHome.shop, koPricing.shopExamples, enPricing.shopExamples]) {
      expect(JSON.stringify(dict)).not.toMatch(/[0-9₩%]/);
    }
  });
});

describe("요금 예시", () => {
  it("업종마다 입문형·주력형 두 개", () => {
    for (const p of [koPricing, enPricing]) {
      for (const t of SHOP_TYPES) expect(p.shopExamples[t]).toHaveLength(2);
    }
  });
});

describe("무료 진단", () => {
  it("진단 화면의 업종 칸에 있는 값으로 옮긴다", () => {
    const ids: string[] = INDUSTRIES.map((i) => i.id);
    for (const t of SHOP_TYPES) expect(ids).toContain(grantIndustryFor(t));
    expect(grantIndustryFor("restaurant")).toBe("food");
    expect(grantIndustryFor("flower")).toBe("retail");
    expect(grantIndustryFor("furniture")).toBe("retail");
    expect(grantIndustryFor("other")).toBe("other");
  });

  it("제목 첫 줄이 가게 이름으로 바뀐다", () => {
    expect(grantTitleFor(null)).toBe("내 매장이 볼 만한");
    expect(grantTitleFor("restaurant")).toBe("내 식당이 볼 만한");
    expect(grantTitleFor("flower")).toBe("내 꽃집이 볼 만한");
    expect(grantTitleFor("furniture")).toBe("내 가구점이 볼 만한");
    expect(grantTitleFor("other")).toBe("내 매장이 볼 만한");
  });
});

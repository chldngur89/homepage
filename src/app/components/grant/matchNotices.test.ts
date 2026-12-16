import { describe, expect, it } from "vitest";
import data from "../../../../public/data/grants.json";
import { tagsFor, toNotice, yearsFor } from "../../../../scripts/update-grants.mjs";
import { ageFits, ageLabel, daysBetween, matchNotices, regionFits, todayInKorea, type Notice } from "./matchNotices";

const notice = (over: Partial<Notice>): Notice => ({
  id: "1", title: "공고", org: "기관", url: "https://www.k-startup.go.kr/x", region: "전국",
  kind: "사업화", deadline: "2026-12-31", pre: true, maxYears: 7, tags: [], ...over,
});
const shop = { region: "경기", industry: "food", age: "y0" } as const;
const TODAY = "2026-12-16";

describe("공고 글에서 업종을 찾는 규칙", () => {
  const tags = (over: object) => tagsFor({ title: "", summary: "", target: "", kind: "사업화", ...over });

  it("기관 이름이나 다른 낱말에 섞인 글자는 업종으로 보지 않는다", () => {
    expect(tags({ summary: "경기도경제과학진흥원" })).toEqual([]);
    expect(tags({ summary: "소상공인시장진흥공단 주관" })).toEqual([]);
    expect(tags({ summary: "1층 카페테리아에서 진행" })).toEqual([]);
  });

  it("직접 적힌 말은 찾는다", () => {
    expect(tags({ title: "소상공인 홍보 지원" })).toEqual(["small"]);
    expect(tags({ target: "음식업, 도소매업" })).toEqual(["food", "retail"]);
  });

  it("입주 공고는 소개글이 아니라 제목·지원 대상에 있어야 인정한다", () => {
    const kind = "시설·공간·보육";
    expect(tags({ kind, summary: "소상공인 창업부터 기술창업까지" })).toEqual([]);
    expect(tags({ kind, target: "정착형 [소상공인]" })).toEqual(["small"]);
  });
});

describe("업력", () => {
  it("원문 표기를 상한으로 읽는다", () => {
    expect(yearsFor("예비창업자,1년미만,3년미만,7년미만")).toEqual({ pre: true, maxYears: 7 });
    expect(yearsFor("예비창업자")).toEqual({ pre: true, maxYears: 0 });
    expect(yearsFor("")).toEqual({ pre: true, maxYears: null });
  });

  it("준비 중인 사람에게는 예비창업자 공고만, 운영 중인 사람에게는 예비창업자 전용을 빼고 보여준다", () => {
    expect(ageFits("ready", { pre: false, maxYears: 7 })).toBe(false);
    expect(ageFits("y0", { pre: true, maxYears: 0 })).toBe(false);
    expect(ageFits("y3", { pre: false, maxYears: 3 })).toBe(false);
    expect(ageFits("y3", { pre: false, maxYears: 5 })).toBe(true);
    expect(ageFits("y10", { pre: true, maxYears: 10 })).toBe(false);
    expect(ageFits("y10", { pre: true, maxYears: null })).toBe(true);
  });

  it("조건을 카드에 그대로 적는다", () => {
    expect(ageLabel({ pre: true, maxYears: 7 })).toBe("예비창업자 또는 창업 7년 미만");
    expect(ageLabel({ pre: true, maxYears: 0 })).toBe("예비창업자만");
  });
});

describe("matchNotices", () => {
  it("지난 마감·다른 지역을 빼고 마감이 가까운 순으로 나눈다", () => {
    const result = matchNotices(shop, [
      notice({ id: "late", tags: ["food"], deadline: "2027-01-10" }),
      notice({ id: "soon", tags: ["small"], deadline: TODAY }),
      notice({ id: "past", tags: ["food"], deadline: "2026-12-15" }),
      notice({ id: "busan", tags: ["food"], region: "부산" }),
      notice({ id: "plain" }),
      notice({ id: "office", kind: "시설·공간·보육" }),
      notice({ id: "retail-only", tags: ["retail"] }),
    ], TODAY);
    expect(result.direct.map((n) => n.id)).toEqual(["soon", "late"]);
    expect(result.general.map((n) => n.id)).toEqual(["plain", "retail-only"]);
  });

  it("전국 공고는 어느 지역에나 나온다", () => {
    expect(regionFits("제주", "전국")).toBe(true);
    expect(regionFits("제주", "서울")).toBe(false);
  });
});

describe("날짜", () => {
  it("한국 시간으로 오늘을 정한다", () => {
    expect(todayInKorea(new Date("2026-12-15T15:30:00Z"))).toBe("2026-12-16");
    expect(daysBetween("2026-12-16", "2026-12-31")).toBe(15);
  });
});

describe("배포되는 공고 목록", () => {
  it("비어 있지 않고 모두 K-Startup 주소다", () => {
    expect(data.notices.length).toBeGreaterThan(10);
    expect(data.updatedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const n of data.notices) expect(n.url).toMatch(/^https:\/\/www\.k-startup\.go\.kr\//);
    expect(new Set(data.notices.map((n) => n.id)).size).toBe(data.notices.length);
  });

  it("K-Startup 이 아닌 주소와 마감된 공고는 받지 않는다", () => {
    const raw = { pbanc_sn: 1, biz_pbanc_nm: "제목 &amp; 부제", pbanc_rcpt_end_dt: "20261231", rcrt_prgs_yn: "Y", detl_pg_url: "https://www.k-startup.go.kr/a" };
    expect(toNotice(raw)?.title).toBe("제목 & 부제");
    expect(toNotice({ ...raw, detl_pg_url: "https://example.com/a" })).toBeNull();
    expect(toNotice({ ...raw, rcrt_prgs_yn: "N" })).toBeNull();
  });
});

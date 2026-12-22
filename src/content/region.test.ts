import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as koAbout from "./ko/about";
import * as koHome from "./ko/home";
import * as koIr from "./ko/ir";
import * as koMockups from "./ko/mockups";
import * as koPricing from "./ko/pricing";
import * as koSolution from "./ko/solution";
import * as enAbout from "./en/about";
import * as enHome from "./en/home";
import * as enIr from "./en/ir";
import * as enMockups from "./en/mockups";
import * as enPricing from "./en/pricing";
import * as enSolution from "./en/solution";

/** 특정 지역 이름은 홈페이지에 쓰지 않는다(2026-12-22 결정). 공고 목록의 기관 이름은 예외다. */
describe("지역 이름", () => {
  it("한국어·영어 문구에 고양/Goyang 이 없다", () => {
    const all = JSON.stringify([
      koAbout, koHome, koIr, koMockups, koPricing, koSolution,
      enAbout, enHome, enIr, enMockups, enPricing, enSolution,
    ]);
    expect(all).not.toMatch(/고양|goyang/i);
  });

  it("검색 결과에 보이는 설명에도 없다", () => {
    expect(readFileSync("ssg/seo.ts", "utf8")).not.toMatch(/고양|goyang/i);
  });
});

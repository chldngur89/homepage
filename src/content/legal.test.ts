import { describe, expect, it } from "vitest";
import { CONTACT_EMAIL } from "./ko/contact";
import { legal } from "./ko/legal";

/**
 * 개인정보처리방침·이용약관은 법적 효력이 있는 문서다. 아래 리터럴은
 * **전환 이전 `Privacy.tsx`/`Terms.tsx`(커밋 1090df0)에서 기계적으로 뽑은
 * 것**이다 — 추출 스크립트와 산출물은
 * `.superpowers/sdd/2026-08-20-redesign-03-remaining-pages/legal-baseline-*.json`에
 * 있지만 그 디렉터리는 gitignore 대상이라(`.superpowers/`) 커밋에 남지 않는다.
 * 그래서 이 테스트가 원문 값을 직접 들고 있어야 한다. 사전에서 옮겨 적은
 * 것이 아니므로, 사전이 틀리면 여기서 걸린다.
 *
 * 요금 페이지의 판매 조건 고정 테스트(`pricing.test.ts`)와 같은 종류의 가드다.
 * 이 테스트가 실패하면 "테스트를 고치는" 것이 아니라, 법무 검토를 거쳐 문구를
 * 정말 바꾸기로 한 결정이 있었는지부터 확인한다.
 *
 * 2026-12-15: 서비스 이름을 WooriTeam 에서 GRANA 로 바꾸기로 하면서 이름과
 * 그 조사만 고쳤다(개인정보 1번, 약관 제1조).
 *
 * 2026-12-22: 대표 결정으로 개인정보처리방침에 회원 가입·소셜 로그인 내용을
 * 넣었다. 이용약관은 원문 그대로다.
 */

const PRIVACY_HEADINGS = [
  "1. 수집하는 개인정보",
  "2. 이용 목적",
  "3. 보관 기간과 파기",
  "4. 소셜 로그인",
  "5. 제3자 제공",
  "6. 처리 위탁과 국외 보관",
  "7. 브라우저에 저장하는 정보",
  "8. 분석 도구",
  "9. 이용자의 권리",
  "10. 보호 조치와 문의",
];

/** 2026-12-22 개정 뒤에도 그대로 남긴 원문 문장. */
const PRIVACY_KEPT = [
  "GRANA는 서비스 이용·문의·IR 요청 시 아래 정보를 수집할 수 있습니다.",
  "문의 및 IR 목적 달성 후 필요한 기간 동안 보관하며, 관계 법령에 따라 파기합니다.",
  "원칙적으로 이용자의 동의 없이 제3자에게 제공하지 않습니다. 법령에 따른 경우에만 예외로 합니다.",
  "웹사이트 이용 통계 및 개선을 위해 Google Analytics 등 분석 도구를 사용할 수 있습니다. 수집 데이터는 익명화·집계에 활용될 수 있으며, 개인정보처리방침의 범위 내에서 운영됩니다.",
  "개인정보 처리에 관한 문의는 문의하기 페이지를 통해 남겨 주시면 됩니다.",
];

const TERMS_HEADINGS = [
  "제1조 (목적)",
  "제2조 (서비스 내용)",
  "제3조 (이용 계약)",
  "제4조 (금지 행위)",
  "제5조 (면책)",
  "제6조 (약관 변경)",
  "제7조 (문의)",
];

const TERMS_BODIES = [
  "본 약관은 GRANA(이하 “서비스”)가 제공하는 같이 성장하기 등 팀 서비스의 이용 조건 및 절차, 이용자와의 권리·의무 관계를 규정함을 목적으로 합니다.",
  "서비스는 성장 과제 제안, 승인, 실행, 반복 성장 등 같이 성장하기 관련 기능을 제공합니다. 구체적인 기능은 서비스 내 안내에 따릅니다.",
  "이용 계약은 이용자가 서비스 가입·결제·이용 동의 절차를 완료한 시점에 성립합니다. 서비스는 필요한 경우 가입 승인을 거부하거나 사전 고지 후 서비스 내용을 변경할 수 있습니다.",
  "이용자는 법령 및 약관을 위반하거나, 서비스 운영을 방해하거나, 타인의 정보를 부정 사용하는 행위를 하여서는 안 됩니다. 위반 시 서비스 이용 제한 및 법적 조치가 있을 수 있습니다.",
  "서비스는 이용자가 생성·업로드한 콘텐츠에 대한 책임은 이용자에게 있으며, 서비스는 관련 법령이 정하는 범위 내에서만 책임을 집니다.",
  "서비스는 필요한 경우 약관을 변경할 수 있으며, 변경 시 서비스 내 공지 또는 이메일 등으로 안내합니다. 변경 후에도 이용을 계속하면 변경 약관에 동의한 것으로 봅니다.",
  "약관 및 서비스 이용에 관한 문의는 홈페이지 문의하기를 이용해 주세요.",
];

describe("법무 문서 사전의 문구 고정", () => {
  it("개인정보처리방침 제목과 개정일이 맞다", () => {
    expect(legal.privacy.title).toBe("개인정보처리방침");
    expect(legal.privacy.updated).toBe("최종 업데이트: 2026년 12월 22일");
  });

  it("이용약관 제목과 업데이트 표기가 원문과 같다", () => {
    expect(legal.terms.title).toBe("이용약관");
    expect(legal.terms.updated).toBe("최종 업데이트: 2026년 3월");
  });

  it("개인정보처리방침 조항이 1~10 순서대로 있다", () => {
    expect(legal.privacy.sections.map((s) => s.heading)).toEqual(PRIVACY_HEADINGS);
  });

  it("이용약관 조항 제목의 순서가 원문(제1조~제7조)과 같다", () => {
    expect(legal.terms.sections.map((s) => s.heading)).toEqual(TERMS_HEADINGS);
  });

  it("이용약관 본문은 서비스 이름 말고는 전환 이전과 한 글자도 다르지 않다", () => {
    expect(legal.terms.sections.map((s) => s.body)).toEqual(TERMS_BODIES);
    for (const section of legal.terms.sections) {
      expect(section.bullets).toEqual([]);
    }
  });

  it("개인정보처리방침에 남기기로 한 원문 문장이 그대로 있다", () => {
    const bodies = legal.privacy.sections.map((s) => s.body).join("\n");
    for (const sentence of PRIVACY_KEPT) {
      expect(bodies).toContain(sentence);
    }
  });

  it("회원 가입과 소셜 로그인에서 받는 정보를 빠짐없이 적는다", () => {
    const collected = legal.privacy.sections[0].bullets.join("\n");
    for (const item of [
      "이메일", "비밀번호", "상호", "회원 식별 번호", "대표자명", "전화번호",
      "로그인 유지용 인증값", "접속 주소(IP)", "Google·Apple·카카오",
    ]) {
      expect(collected).toContain(item);
    }
  });

  it("맡기는 회사, 보관 국가, 거부 방법, 연락처를 적고 채우지 않은 칸이 없다", () => {
    const text = JSON.stringify(legal.privacy);
    for (const item of ["Railway Corporation", "Vercel Inc.", "보관 국가: ", "제28조의8", `개인정보 보호책임자: 최우혁(${CONTACT_EMAIL})`]) {
      expect(text).toContain(item);
    }
    expect(text).not.toMatch(/__|미정|TODO/);
  });

  it("맨 아래 홈 링크 라벨이 원문과 같다", () => {
    expect(legal.homeLink).toBe("← 홈으로");
  });
});

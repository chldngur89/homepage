export const common = {
  brand: {
    /**
     * 로고 락업의 주 표기. 필드 이름이 언어(nameKo/nameEn)가 아니라 역할인
     * 이유는, 로케일마다 "한국어 이름 + 라틴 워드마크" 라는 구성이 그대로
     * 성립하지 않기 때문이다. 영문판에는 주 표기 하나뿐이라 markLatin 이
     * 빈 문자열이고, 그때 Layout 은 두 번째 조각을 아예 그리지 않는다.
     * 언어로 이름 붙였을 때는 영문 사전이 nameKo 에도 "WooriTeam" 을 넣을
     * 수밖에 없었고, 그 결과 헤더·푸터가 "WooriTeam WOORITEAM" 을 찍었다.
     */
    mark: "GRANA",
    /** 주 표기 옆에 작게 붙는 라틴 워드마크. 없으면 빈 문자열. */
    markLatin: "",
    tagline: "소상공인을 위한 AI 운영팀",
  },
  cta: {
    primary: "내 상품 홍보물 만들어보기",
    secondary: "어떻게 일하는지 보기",
    demo: "데모 보기",
    /** 헤더의 주 버튼(시안 v2) — 내 매장 자료로 시연 신청 */
    request: "시연 신청",
  },
  nav: {
    solution: "솔루션",
    technology: "기술",
    pricing: "요금",
    grant: "기업 진단",
    demo: "데모",
    apps: "Apps",
    about: "회사",
    ir: "IR",
    contact: "문의",
  },
  a11y: {
    home: "GRANA 홈",
    mainNav: "주요 메뉴",
    mobileNav: "모바일 메뉴",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
    switchLang: "언어 전환 / Switch language",
  },
  footer: {
    groups: {
      product: "PRODUCT",
      company: "COMPANY",
      legal: "LEGAL",
    },
    links: {
      privacy: "개인정보처리방침",
      terms: "이용약관",
      about: "회사 소개",
      contact: "문의하기",
    },
    copyright: "© 2026 GRANA. All rights reserved.",
  },
  langLabel: "EN",
  /**
   * `NotFound.tsx` 는 프리렌더된 문서(404.html)가 하나뿐이라 로케일을
   * 빌드 시점에 정할 수 없다 — 실제 경로에서 브라우저가 판별한다. 문구
   * 자체는 전환 이전 하드코딩 리터럴과 문자 단위로 같다(옮기기만 했다).
   */
  notFound: {
    title: "페이지를 찾을 수 없습니다",
    description: "요청하신 주소가 잘못되었거나 페이지가 이동·삭제되었을 수 있습니다.",
    home: "홈으로",
    back: "이전 페이지",
  },
} as const;

export type CommonCopy = typeof common;

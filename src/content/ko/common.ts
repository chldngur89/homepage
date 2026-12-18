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
    /**
     * 행동 버튼은 사이트 전체에 둘뿐이다(2026-12-16). 시연은 실제 앱으로,
     * 진단은 `/grant` 로 간다. 새 이름의 버튼을 늘리지 않는다.
     */
    primary: "GRANA 시연하기",
    diagnosis: "무료 진단 받기",
    /** 헤더의 좁은 자리에 쓰는 짧은 이름. 목적지는 `primary` 와 같다. */
    request: "시연하기",
    /** 앱은 샘플까지 가입 없이 열리고, 시안을 만드는 단계부터 로그인을 요구한다. */
    note: "샘플 상품은 가입 없이 둘러보고, 직접 만들 때 가입합니다.",
  },
  nav: {
    solution: "솔루션",
    technology: "기술",
    pricing: "요금",
    grant: "무료 진단",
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
    skipToContent: "본문 바로가기",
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

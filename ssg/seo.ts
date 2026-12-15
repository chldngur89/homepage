import { SITE_URL, absoluteUrl } from "./site";
import { faqNode } from "./faq";
import { hasEnglish, localePath, stripLocale } from "../src/app/i18n/localePath";
import type { Locale } from "../src/content/locales";
import { CONTACT_EMAIL } from "../src/content/ko/contact";
import { dictionaries } from "../src/content";
import { GRANT_OPEN } from "../src/app/config/grantService";
import { NAV_PATHS } from "../src/app/config/navPaths";

type SeoConfig = {
  description: string;
  robots?: string;
  title: string;
};

const SEO_BY_LOCALE: Record<Locale, Record<string, SeoConfig>> = {
  ko: {
    "/": {
      title: "GRANA – 소상공인을 위한 AI 운영팀 | 사장님은 OK만 누르세요",
      description:
        "GRANA는 통화·공고·재료값 같은 가게 기록에서 이번 주 할 일을 찾아 초안까지 먼저 준비합니다. 사장님이 확인하지 않은 것은 아무것도 내보내지 않습니다.",
    },
    "/solution": {
      title: "솔루션 | GRANA",
      description:
        "정보 등록 → 업무 준비 → 사장님 승인 → 실행 관리로 일하는 AI 운영팀 GRANA의 방식과 대화형 AI와의 차이를 확인하세요.",
    },
    "/technology": {
      title: "기술 | GRANA",
      description:
        "매장 컨텍스트부터 업무 이력 학습까지 이어지는 GRANA의 AI 운영 구조와 특허 출원 기술을 소개합니다.",
    },
    "/pricing": {
      title: "요금제 | GRANA",
      description:
        "입문형 월 29,000원, 주력형 월 299,000원, 확장형 별도 견적. AI 운영팀 GRANA의 요금제와 자주 묻는 질문을 확인하세요.",
    },
    "/grant": {
      title: "기업 진단 | GRANA",
      description: GRANT_OPEN
        ? "매장 이름과 지역, 업종으로 모집 중인 지원사업 공고를 마감이 가까운 순으로 골라 드립니다. 대신 신청하지는 않습니다."
        : "매장 조건으로 모집 중인 지원사업 공고를 골라 드리는 기업 진단을 준비하고 있습니다. 지금은 K-Startup에서 공고를 확인해 주세요.",
    },
    "/demo": {
      title: "데모 | GRANA",
      description:
        "업무 준비 → 사장님 승인 → 실행 관리 한 사이클이 어떻게 도는지 데모로 확인하세요.",
    },
    "/try": {
      title: "무료 상품 홍보물 만들기 | GRANA",
      description: "상품 사진과 확인한 정보로 홍보 이미지와 게시글 한 세트를 만들고, 수정·확인 후 저장하세요. 가입·카드 등록 없는 기본 서식 체험입니다.",
    },
    "/first-use": {
      title: "첫 제작 사례와 매장 시연 신청 | GRANA",
      description:
        "실제 GRANA 앱에서 상품 정보로 홍보 문구·이미지·10초 영상을 준비한 자체 테스트를 확인하고, 내 매장 자료로 시연을 신청하세요.",
    },
    "/apps": {
      title: "앱 | GRANA",
      description:
        "AI 운영팀 GRANA와 CEO Rader, CFO Tool 등 GRANA 팀이 만든 제품을 확인하세요.",
    },
    "/about": {
      title: "회사소개 | GRANA",
      description:
        "대기업의 업무 시스템을 동네 가게로. 소상공인을 위한 AI 운영팀, GRANA의 미션과 로드맵을 소개합니다.",
    },
    "/contact": {
      title: "문의하기 | GRANA",
      description:
        "서비스 문의, IR 미팅 요청, 파트너십 상담 등 GRANA 연락 방법을 확인하세요.",
    },
    "/ir": {
      title: "투자자 개요(IR) | GRANA",
      description:
        "투자자 공유용 IR 요약. 소상공인의 운영 공백, AI 운영팀 GRANA의 업무 흐름과 구독 모델, 고양시 고객 검증 계획을 확인하세요.",
    },
    "/privacy": {
      title: "개인정보처리방침 | GRANA",
      description:
        "GRANA의 개인정보 수집 항목, 이용 목적, 보관 기간, 문의 방법을 안내합니다.",
    },
    "/terms": {
      title: "이용약관 | GRANA",
      description:
        "GRANA 서비스 이용 조건, 금지 행위, 면책과 약관 변경 기준을 안내합니다.",
    },
    "/404": {
      title: "페이지를 찾을 수 없습니다 | GRANA",
      description: "요청하신 페이지가 존재하지 않거나 이동되었습니다.",
      robots: "noindex, nofollow",
    },
  },
  en: {
    "/": {
      title: "GRANA – An AI operations team for small businesses | You just press OK",
      description:
        "GRANA reads your store's records, such as calls, grant notices and ingredient prices, finds this week's tasks and prepares drafts first. Nothing goes out until you have checked it.",
    },
    "/solution": {
      title: "Solution | GRANA",
      description:
        "How GRANA works — store info, task prep, owner approval, execution — and how that differs from a chat AI tool.",
    },
    "/technology": {
      title: "Technology | GRANA",
      description:
        "The AI operations structure behind GRANA, from store context to learning from task history, and our patent-pending technology.",
    },
    "/pricing": {
      title: "Pricing | GRANA",
      description:
        "Starter ₩29,000/mo, Core ₩299,000/mo, Expansion by quote. GRANA plans and common questions.",
    },
    "/about": {
      title: "About | GRANA",
      description:
        "Enterprise-grade operations for the shop down the street. GRANA's mission and roadmap as an AI operations team for small businesses.",
    },
    "/contact": {
      title: "Contact | GRANA",
      description:
        "Get in touch with GRANA about the product, investor meetings, or partnerships.",
    },
    "/ir": {
      title: "Investor Overview | GRANA",
      description:
        "Investor summary: the operations gap small business owners face, GRANA's workflow and subscription model, and our local validation plan.",
    },
  },
};

const KEYWORDS_BY_LOCALE: Record<Locale, string[]> = {
  ko: [
    "GRANA",
    "그라나",
    "AI 운영팀",
    "소상공인 마케팅",
    "소상공인 AI",
    "가게 홍보 자동화",
    "화훼 마케팅",
  ],
  en: [
    "GRANA",
    "AI operations team",
    "small business marketing",
    "small business AI",
    "local store promotion",
  ],
};

const HTML_LANG: Record<Locale, string> = { ko: "ko", en: "en" };
const OG_LOCALE: Record<Locale, string> = { ko: "ko_KR", en: "en_US" };
const IN_LANGUAGE: Record<Locale, string> = { ko: "ko-KR", en: "en-US" };

/**
 * 공유 카드 이미지의 경로. `public/` 아래에 있으므로 빌드가 그대로 복사한다.
 * `scripts/verify-assets.mjs` 가 존재와 크기(1200×630)를 확인한다 — 파일이
 * 사라지면 빌드가 멈춘다. 링크 미리보기는 산출 HTML 만 봐서는 깨진 걸 알 수
 * 없고, 남이 우리 링크를 공유할 때 비로소 드러나기 때문이다.
 */
const OG_IMAGE: Record<Locale, string> = {
  ko: "/og/default-ko.png",
  en: "/og/default-en.png",
};

/** 카드가 못 뜨는 환경에서 대신 읽히는 글. 각 카드에 실제로 적힌 문구다. */
const OG_IMAGE_ALT: Record<Locale, string> = {
  ko: "GRANA — 사장님은 OK만 누르세요. 소상공인을 위한 AI 운영팀.",
  en: "GRANA — You just press OK. An AI operations team for small businesses.",
};

type ResolvedSeo = SeoConfig & {
  basePath: string;
  canonicalUrl?: string;
  keywords: string[];
  locale: Locale;
  path: string;
  robots: string;
  structuredData?: Record<string, unknown>;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizePath(pathname: string) {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function htmlLangFor(pathname: string) {
  return HTML_LANG[stripLocale(normalizePath(pathname)).locale];
}

/**
 * `홈 > 페이지` 2단 `BreadcrumbList`. 두 번째 항목의 이름은 헤더 nav 가
 * 쓰는 문구 그대로다(`NAV_PATHS` 가 헤더와 공유하는 원본이므로, 헤더에
 * 없는 이름이 빵부스러기에 나올 수 없다). 홈 항목의 이름은 헤더 로고
 * 링크의 접근성 이름(`common.a11y.home`) — 화면(스크린리더 트리)에 실제로
 * 있는 문구를 그대로 쓴다.
 *
 * 홈 자신(`/`)이거나 `NAV_PATHS` 에 없는 경로(`/privacy`, `/terms`, `/404`
 * 등 헤더 nav 에 없는 페이지)에서는 undefined — nav 에 없는 이름을 지어
 * 붙이지 않는다.
 */
function breadcrumbNode(pathname: string, locale: Locale): Record<string, unknown> | undefined {
  const { path: basePath } = stripLocale(pathname);
  if (basePath === "/") {
    return undefined;
  }

  const navEntry = NAV_PATHS.find(([, path]) => path === basePath);
  if (!navEntry) {
    return undefined;
  }

  const [key] = navEntry;
  const copy = dictionaries[locale].common;

  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}${pathname}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: copy.a11y.home,
        item: absoluteUrl(localePath("/", locale)),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: copy.nav[key],
        item: absoluteUrl(pathname),
      },
    ],
  };
}

function buildStructuredData(pathname: string, seo: SeoConfig, locale: Locale) {
  if (pathname === "/404") {
    return undefined;
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      name: "GRANA",
      url: SITE_URL,
      logo: `${SITE_URL}/apple-touch-icon.png`,
      // 주소는 src/content/ko/contact.ts 의 CONTACT_EMAIL 하나가 원본이다.
      // 하드코딩해 두면 문의 페이지가 주소를 바꿔도 JSON-LD 는 옛 주소를 계속
      // 광고한다 — 검색엔진 쪽만 조용히 갈라지는, 눈에 띄지 않는 종류의 결함이다.
      email: `mailto:${CONTACT_EMAIL}`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      name: "GRANA",
      url: SITE_URL,
      inLanguage: IN_LANGUAGE[locale],
      description: SEO_BY_LOCALE[locale]["/"].description,
    },
    {
      "@type": pathname === "/" ? "SoftwareApplication" : "WebPage",
      "@id": `${SITE_URL}${pathname}#page`,
      name: seo.title,
      url: `${SITE_URL}${pathname}`,
      inLanguage: IN_LANGUAGE[locale],
      description: seo.description,
      isPartOf: { "@id": `${SITE_URL}#website` },
      publisher: { "@id": `${SITE_URL}#organization` },
      ...(pathname === "/"
        ? {
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              price: "29000",
              priceCurrency: "KRW",
              description: "입문형 · 월 구독",
            },
          }
        : {}),
    },
  ];

  const faq = faqNode(pathname, locale);
  if (faq) {
    graph.push(faq);
  }

  const breadcrumb = breadcrumbNode(pathname, locale);
  if (breadcrumb) {
    graph.push(breadcrumb);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function getSeoForPath(pathname: string): ResolvedSeo {
  const normalizedPath = normalizePath(pathname);
  const { locale, path } = stripLocale(normalizedPath);
  const table = SEO_BY_LOCALE[locale];
  const seo = table[path] ?? table["/"];
  const canonicalUrl =
    normalizedPath === "/404" ? undefined : absoluteUrl(normalizedPath);

  return {
    ...seo,
    locale,
    basePath: path,
    path: normalizedPath,
    canonicalUrl,
    keywords: KEYWORDS_BY_LOCALE[locale],
    robots: seo.robots ?? "index, follow",
    structuredData: buildStructuredData(normalizedPath, seo, locale),
  };
}

export function renderSeoTags(pathname: string) {
  const seo = getSeoForPath(pathname);
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(seo.keywords.join(", "))}" />`,
    `<meta name="author" content="GRANA" />`,
    `<meta name="robots" content="${seo.robots}" />`,
    ...(seo.canonicalUrl
      ? [`<link rel="canonical" href="${seo.canonicalUrl}" />`]
      : []),
    ...(hasEnglish(seo.basePath) && seo.path !== "/404"
      ? [
          `<link rel="alternate" hreflang="ko" href="${absoluteUrl(seo.basePath)}" />`,
          `<link rel="alternate" hreflang="en" href="${absoluteUrl(
            localePath(seo.basePath, "en"),
          )}" />`,
          `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(seo.basePath)}" />`,
        ]
      : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    ...(seo.canonicalUrl
      ? [`<meta property="og:url" content="${seo.canonicalUrl}" />`]
      : []),
    `<meta property="og:locale" content="${OG_LOCALE[seo.locale]}" />`,
    `<meta property="og:site_name" content="GRANA" />`,
    /**
     * 공유 카드 이미지. `twitter:card` 가 `summary_large_image` 를 선언하는데
     * 이미지가 없으면 카카오톡·슬랙·메일이 **빈 카드**를 그린다 — 링크를 받은
     * 사람이 가장 먼저 보는 화면이 그것이다.
     *
     * 절대 URL 이어야 한다. 크롤러는 상대 경로를 해석해 주지 않는다.
     *
     * 로케일별로 카드가 다르다 — 한국어 카드는 "사장님은 OK만 누르세요.", 영문은
     * "You just press OK.". 영문 링크에 한글 카드가 붙으면 안 된다.
     *
     * 원본 HTML 은 `assets/og/` 에 있다. 문구가 바뀌면 그 파일을 고쳐 다시
     * 렌더한다(README 의 "공유 카드" 절 참고) — PNG 를 직접 손보지 않는다.
     */
    `<meta property="og:image" content="${absoluteUrl(OG_IMAGE[seo.locale])}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(OG_IMAGE_ALT[seo.locale])}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${absoluteUrl(OG_IMAGE[seo.locale])}" />`,
    ...(seo.structuredData
      ? [
          `<script type="application/ld+json">${JSON.stringify(
            seo.structuredData,
          )}</script>`,
        ]
      : []),
  ];

  return tags.join("\n  ");
}

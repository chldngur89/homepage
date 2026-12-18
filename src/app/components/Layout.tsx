import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useCopy } from "@/app/i18n/useCopy";
import { useLocale } from "@/app/i18n/LocaleContext";
import {
  hasEnglish,
  localePath,
  pathHreflang,
  stripLocale,
} from "@/app/i18n/localePath";
import { useProductCta } from "./page";
import { GRANA_WORDMARK } from "./grana/assets";
import { NAV_PATHS } from "@/app/config/navPaths";
import type { Locale } from "@/content/locales";

export { NAV_PATHS };

/** LEGAL 푸터 그룹처럼 nav 에는 없지만 영문판이 없는 경로. */
export const FOOTER_ONLY_PATHS = ["/privacy", "/terms"] as const;

/**
 * 언어 전환 버튼이 향할 경로를 계산한다. 현재 경로의 반대 로케일로
 * 이동하되, 영문판이 없는 경로(예: /demo)에서는 영문 홈으로 보낸다.
 * 순수 함수로 뽑아둔 이유는 로케일 트랩(hasEnglish/stripLocale 조합)을
 * 컴포넌트 렌더 없이 직접 테스트하기 위해서다.
 */
export function getLangSwitchTarget(pathname: string, locale: Locale): string {
  const other: Locale = locale === "ko" ? "en" : "ko";
  const { path: basePath } = stripLocale(pathname);
  return hasEnglish(basePath) ? localePath(basePath, other) : localePath("/", other);
}

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const locale = useLocale();
  const copy = useCopy().common;
  const productCta = useProductCta();

  // 스크롤 위치는 ScrollRoot 하나가 정한다. 여기서 또 맨 위로 올리면
  // /first-use#demo-request 로 바로 들어온 방문자가 양식이 아니라 첫 화면에 선다.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // 모바일 메뉴: Esc 나 바깥을 누르면 닫고, 포커스는 메뉴 버튼으로 돌려준다.
  const menuButton = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (focusButton: boolean) => {
      setMenuOpen(false);
      if (focusButton) menuButton.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close(false);
    };
    // 탭으로 메뉴 밖으로 나가면 열린 채로 남기지 않는다.
    const onFocus = (e: FocusEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [menuOpen]);

  // 내려가면 머리말 아래에 옅은 그림자를 깔아 본문과 떨어져 보이게 한다.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const to = (path: string) => localePath(path, locale);
  const switchTo = getLangSwitchTarget(location.pathname, locale);

  const navItems = NAV_PATHS.map(([key, path]) => ({
    key,
    path,
    label: copy.nav[key],
    hrefLang: pathHreflang(path, locale),
  }));

  return (
    // overflow-x: hidden 은 머리말의 sticky 를 끊는다. clip 은 가로 넘침만 자른다.
    <div className="min-h-screen overflow-x-clip bg-ground text-ink">
      <a href="#main-content" className="skip-link">
        {copy.a11y.skipToContent}
      </a>
      <header
        ref={headerRef}
        data-scrolled={scrolled || undefined}
        className="site-header sticky top-0 z-50 border-b border-line/70 bg-ground/[.92] backdrop-blur-[8px] backdrop-saturate-[1.2]"
      >
        <div className="mx-auto flex h-16 max-w-[1560px] items-center gap-4 px-[clamp(20px,3.4vw,48px)] md:h-[76px] min-[1181px]:gap-10">
          {/* 로고는 공식 워드마크 PNG 원본을 그대로 쓴다 — 글자로 다시 쓰지 않는다. */}
          <Link to={to("/")} aria-label={copy.a11y.home} className="flex shrink-0 items-center">
            <img
              src={GRANA_WORDMARK}
              alt=""
              width={1080}
              height={290}
              className="h-[26px] w-auto md:h-[30px]"
            />
          </Link>

          <nav aria-label={copy.a11y.mainNav} className="hidden items-center gap-[26px] min-[1181px]:flex">
            {navItems
              .filter((item) => item.key !== "contact")
              .map((item) => (
                <NavLink
                  key={item.key}
                  to={to(item.path)}
                  end
                  hrefLang={item.hrefLang}
                  className="nav-link py-1.5 text-[15px] font-medium text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-ink"
                >
                  {item.label}
                </NavLink>
              ))}
          </nav>

          <div className="ml-auto hidden items-center gap-[22px] text-[15px] font-medium text-ink-2 md:flex">
            <Link
              to={switchTo}
              aria-label={`${copy.langLabel} · ${copy.a11y.switchLang}`}
              className="hidden py-1.5 tracking-[0.02em] transition-colors hover:text-ink min-[1181px]:inline"
            >
              {copy.langLabel}
            </Link>
            <NavLink
              to={to("/contact")}
              end
              hrefLang={pathHreflang("/contact", locale)}
              className="nav-link hidden py-1.5 transition-colors hover:text-ink aria-[current=page]:text-ink min-[1181px]:inline"
            >
              {copy.nav.contact}
            </NavLink>
            <a
              {...productCta}
              className="press inline-flex h-10 items-center whitespace-nowrap rounded-full bg-ink px-[18px] text-[15px] font-semibold text-white transition-colors hover:bg-black"
            >
              {copy.cta.request}
            </a>
          </div>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? copy.a11y.closeMenu : copy.a11y.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="press ml-auto flex h-11 w-11 items-center justify-center rounded-xl md:ml-0 min-[1181px]:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="mobile-menu border-t border-line bg-surface min-[1181px]:hidden">
            <nav aria-label={copy.a11y.mobileNav} className="mx-auto grid max-w-[1560px] gap-0.5 px-5 pb-5 pt-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.key}
                  to={to(item.path)}
                  end
                  hrefLang={item.hrefLang}
                  className="border-b border-line-2 px-1 py-3.5 text-[16px] font-semibold aria-[current=page]:text-brand"
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={switchTo}
                aria-label={`${copy.langLabel} · ${copy.a11y.switchLang}`}
                className="border-b border-line-2 px-1 py-3.5 text-[16px] font-semibold"
              >
                {copy.langLabel}
              </Link>
              <a
                {...productCta}
                className="press mt-3.5 flex h-[50px] items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white"
              >
                {copy.cta.request}
              </a>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-ground">
        <div className="mx-auto max-w-[1180px] px-[clamp(20px,4vw,40px)] pb-7 pt-[clamp(52px,6vw,80px)]">
          <div className="grid gap-[clamp(36px,5vw,56px)] md:grid-cols-[40fr_60fr]">
            <div>
              <img src={GRANA_WORDMARK} alt={copy.brand.mark} width={1080} height={290} className="h-[30px] w-auto" loading="lazy" decoding="async" />
              <p className="mt-2.5 text-[16px] text-ink-2">{copy.brand.tagline}</p>
            </div>

            <div className="grid gap-7 sm:grid-cols-3">
              <FooterGroup title={copy.footer.groups.product}>
                <FooterLink path="/solution" locale={locale}>{copy.nav.solution}</FooterLink>
                <FooterLink path="/technology" locale={locale}>{copy.nav.technology}</FooterLink>
                <FooterLink path="/pricing" locale={locale}>{copy.nav.pricing}</FooterLink>
                <FooterLink path="/grant" locale={locale}>{copy.nav.grant}</FooterLink>
              </FooterGroup>
              <FooterGroup title={copy.footer.groups.company}>
                <FooterLink path="/about" locale={locale}>{copy.footer.links.about}</FooterLink>
                <FooterLink path="/ir" locale={locale}>{copy.nav.ir}</FooterLink>
                <FooterLink path="/contact" locale={locale}>{copy.footer.links.contact}</FooterLink>
              </FooterGroup>
              <FooterGroup title={copy.footer.groups.legal}>
                <FooterLink path="/privacy" locale={locale}>{copy.footer.links.privacy}</FooterLink>
                <FooterLink path="/terms" locale={locale}>{copy.footer.links.terms}</FooterLink>
              </FooterGroup>
            </div>
          </div>

          <p className="mt-[clamp(40px,5vw,64px)] border-t border-line pt-5.5 text-[13px] text-ink-3">
            {copy.footer.copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="mb-3.5 text-[12px] font-semibold tracking-[0.1em] text-ink-3">{title}</p>
      <ul className="grid gap-2.5 text-[15px]">{children}</ul>
    </nav>
  );
}

/**
 * 한국어 기준 경로(path)와 locale 만 받아 실제 이동 경로(to)와 hreflang 표시를
 * 내부에서 계산한다. 호출부가 표시를 직접 넘기지 않게 만든 이유는, 링크마다
 * 손으로 조건을 적다 보면 하나쯤 빠뜨리기 쉽기 때문이다(리뷰 Finding:
 * 푸터 PRODUCT 그룹의 /demo, /apps 가 그렇게 빠졌었다). pathHreflang 하나로
 * 통일하면 이 컴포넌트를 쓰는 한 그런 누락이 날 수 없다.
 */
function FooterLink({
  path,
  locale,
  children,
}: {
  path: string;
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        to={localePath(path, locale)}
        hrefLang={pathHreflang(path, locale)}
        className="text-ink transition-colors hover:text-brand"
      >
        {children}
      </Link>
    </li>
  );
}

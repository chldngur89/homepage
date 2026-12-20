import { useLocale } from "@/app/i18n/LocaleContext";
import { foreignHreflang } from "@/app/i18n/localePath";
import { APP_HAS_ENGLISH, APP_URLS } from "@/app/config/apps";
import { appLinkFor, useShop } from "@/app/components/shop/shop";

/**
 * 시연·데모·시작 버튼이 모두 쓰는 단 하나의 목적지 — 실제 GRANA 앱.
 *
 * 예전에는 같은 뜻의 버튼이 `/try`·`/demo`·`/first-use` 양식으로 흩어져, 앱에
 * 닿기까지 두세 화면을 거쳐야 했다(2026-12-16 정리). 홈페이지는 설명과 무료
 * 진단만 맡고 써 보는 일은 앱이 맡는다. 같은 탭에서 열어 뒤로 가기로 돌아온다.
 *
 * 방문자가 업종을 골랐으면(칩이나 홍보 링크) 앱 주소에 `?for=` 로 넘긴다.
 * 고르기 전과 서버 HTML 은 지금 주소 그대로다.
 */
export function useProductCta() {
  const locale = useLocale();
  const [shop] = useShop();
  return {
    href: appLinkFor(APP_URLS.cmo, shop),
    hrefLang: foreignHreflang(APP_HAS_ENGLISH, locale),
  } as const;
}

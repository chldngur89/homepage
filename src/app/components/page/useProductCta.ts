import { useLocale } from "@/app/i18n/LocaleContext";
import { foreignHreflang } from "@/app/i18n/localePath";
import { APP_HAS_ENGLISH, APP_URLS } from "@/app/config/apps";

/**
 * 시연·데모·시작 버튼이 모두 쓰는 단 하나의 목적지 — 실제 GRANA 앱.
 *
 * 예전에는 같은 뜻의 버튼이 `/try`·`/demo`·`/first-use` 양식으로 흩어져, 앱에
 * 닿기까지 두세 화면을 거쳐야 했다(2026-12-16 정리). 홈페이지는 설명과 무료
 * 진단만 맡고 써 보는 일은 앱이 맡는다. 같은 탭에서 열어 뒤로 가기로 돌아온다.
 */
export function useProductCta() {
  const locale = useLocale();
  return { href: APP_URLS.cmo, hrefLang: foreignHreflang(APP_HAS_ENGLISH, locale) } as const;
}

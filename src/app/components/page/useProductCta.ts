import { useLocale } from "@/app/i18n/LocaleContext";
import { pathHreflang } from "@/app/i18n/localePath";
/** 모든 시작 버튼은 가입 없이 결과를 얻는 체험으로 연결한다. */
export function useProductCta() {
  const locale = useLocale();
  return { href: "/try", hrefLang: pathHreflang("/try", locale) } as const;
}

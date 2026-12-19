import { useCallback, useEffect, useState } from "react";
import type { IndustryId } from "@/app/components/grant/matchNotices";
import type { Dictionary } from "@/content";

/**
 * 방문자가 고른 업종(개인화, 2026-12-18 사장님 선택).
 *
 * 원칙
 * - 고르기 전에는 지금 사이트 문구 그대로다. 서버에서 미리 그린 HTML,
 *   검색엔진이 보는 문구도 이것이다. 고른 값은 화면이 뜬 뒤에만 반영한다.
 * - 고른 값은 이 브라우저(localStorage)에만 둔다. 어디로도 보내지 않는다.
 * - 업종에 맞는 **예시**만 바꾼다. 금액·숫자·기능 약속은 바꾸지 않는다.
 */
export const SHOP_TYPES = ["restaurant", "flower", "furniture", "other"] as const;
export type ShopType = (typeof SHOP_TYPES)[number];

export const SHOP_KEY = "grana-shop";
/** 같은 화면 안의 다른 부분(첫 화면 카드·일하는 방식·현장 문장)에 알린다. */
export const SHOP_EVENT = "grana:shop";

export function parseShop(raw: string | null | undefined): ShopType | null {
  return (SHOP_TYPES as readonly string[]).includes(raw ?? "") ? (raw as ShopType) : null;
}

function readStored(): ShopType | null {
  try {
    return parseShop(window.localStorage.getItem(SHOP_KEY));
  } catch {
    return null;
  }
}

export function saveShop(type: ShopType | null) {
  try {
    if (type) window.localStorage.setItem(SHOP_KEY, type);
    else window.localStorage.removeItem(SHOP_KEY);
  } catch {
    // 저장이 막힌 브라우저에서도 이번 화면에서는 바뀐다.
  }
  window.dispatchEvent(new CustomEvent<ShopType | null>(SHOP_EVENT, { detail: type }));
}

/**
 * 고른 업종. 첫 그림(서버 HTML 과 같음)은 늘 null 이고, 화면이 뜬 뒤 저장된
 * 값을 읽는다. 다른 탭에서 바꿔도 따라간다.
 */
export function useShop(): [ShopType | null, (type: ShopType | null) => void] {
  const [shop, setShop] = useState<ShopType | null>(null);
  useEffect(() => {
    setShop(readStored());
    const onShop = (e: Event) => setShop(parseShop((e as CustomEvent<string | null>).detail));
    const onStorage = (e: StorageEvent) => {
      if (e.key === SHOP_KEY || e.key === null) setShop(readStored());
    };
    window.addEventListener(SHOP_EVENT, onShop);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SHOP_EVENT, onShop);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  const choose = useCallback((type: ShopType | null) => saveShop(type), []);
  return [shop, choose];
}

type HomeCopy = Dictionary["home"];

/** 데모 카드와 '일하는 방식'의 초안이 함께 쓰는 할 일. 식당은 지금 문구 그대로다. */
export function cardFor(t: HomeCopy, type: ShopType | null) {
  const base = {
    taskBefore: t.card.taskBefore as string,
    taskStrong: t.card.taskStrong as string,
    taskAfter: t.card.taskAfter as string,
    art: t.card.art as readonly string[],
    draftTitle: t.flow.draftTitle as string,
    draftArt: t.flow.draftArt as readonly string[],
    thisWeekItem: t.flow.thisWeekItem as string,
    lastWeekItem: t.flow.lastWeekItem as string,
  };
  if (!type || type === "restaurant") return base;
  return { ...base, ...t.shop.cards[type] };
}

/** 무료 진단 화면의 업종 칸. 꽃집·가구점은 '소매·온라인 판매'에 든다. */
export function grantIndustryFor(type: ShopType): IndustryId {
  switch (type) {
    case "restaurant":
      return "food";
    case "flower":
    case "furniture":
      return "retail";
    default:
      return "other";
  }
}

/** 무료 진단 제목 첫 줄. 무료 진단 화면은 한국어만 있다. */
export function grantTitleFor(type: ShopType | null): string {
  const name = { restaurant: "식당", flower: "꽃집", furniture: "가구점" } as Record<string, string>;
  return `내 ${type && name[type] ? name[type] : "매장"}이 볼 만한`;
}

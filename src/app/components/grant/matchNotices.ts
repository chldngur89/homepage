/**
 * 무료 진단의 추천 규칙. 입력은 지역·업종·업력 셋뿐이고 모두 브라우저 안에서
 * 끝난다 — 아무것도 보내거나 저장하지 않는다.
 *
 * **대상이라고 판정하지 않는다.** K-Startup 공고는 업종 조건을 칸으로 주지
 * 않으므로, 공고에 실제로 적힌 말로 두 묶음을 나누고 이유를 함께 보여준다.
 */
export type Notice = {
  id: string;
  title: string;
  org: string;
  url: string;
  region: string;
  kind: string;
  deadline: string;
  /** 예비창업자도 되는가 */
  pre: boolean;
  /** 업력 상한(년 미만). null 은 제한이 적혀 있지 않음, 0 은 예비창업자만 */
  maxYears: number | null;
  tags: string[];
};

export const REGIONS = [
  "서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
  "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
] as const;

export const INDUSTRIES = [
  { id: "food", label: "음식점·카페" },
  { id: "retail", label: "소매·온라인 판매" },
  { id: "beauty", label: "미용·뷰티" },
  { id: "other", label: "그 밖의 업종" },
] as const;

/** `from` 은 그 구간의 가장 짧은 업력이다. 경계에 걸리면 빼지 않고 카드에 조건을 적는다. */
export const AGES = [
  { id: "ready", label: "창업 준비 중", from: 0 },
  { id: "y0", label: "3년 미만", from: 0 },
  { id: "y3", label: "3~7년", from: 3 },
  { id: "y7", label: "7~10년", from: 7 },
  { id: "y10", label: "10년 이상", from: 10 },
] as const;

export type IndustryId = (typeof INDUSTRIES)[number]["id"];
export type AgeId = (typeof AGES)[number]["id"];
export type Shop = { region: string; industry: IndustryId; age: AgeId };

const PLACE_OR_EVENT = ["시설·공간·보육", "행사·네트워크"];
const TAG_LABEL: Record<string, string> = {
  small: "소상공인",
  food: "음식·외식",
  retail: "도소매·전자상거래",
  beauty: "미용·뷰티",
};

export function regionFits(shop: string, notice: string) {
  return notice.includes("전국") || notice.includes(shop);
}

export function ageFits(age: AgeId, notice: Pick<Notice, "pre" | "maxYears">) {
  if (age === "ready") return notice.pre;
  if (notice.maxYears === null) return true;
  return (AGES.find((item) => item.id === age)?.from ?? 0) < notice.maxYears;
}

export function ageLabel({ pre, maxYears }: Pick<Notice, "pre" | "maxYears">) {
  if (maxYears === null) return "업력 제한 표기 없음";
  if (maxYears === 0) return "예비창업자만";
  return `${pre ? "예비창업자 또는 " : ""}창업 ${maxYears}년 미만`;
}

/** 공고 글에 직접 적힌 말만 이유로 든다. */
export function mentioned(shop: Shop, notice: Notice) {
  return [shop.industry, "small"].filter((tag) => notice.tags.includes(tag)).map((tag) => TAG_LABEL[tag]);
}

export function matchNotices(shop: Shop, notices: Notice[], today: string) {
  const open = notices
    .filter((n) => n.deadline >= today && regionFits(shop.region, n.region) && ageFits(shop.age, n))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const direct = open.filter((n) => mentioned(shop, n).length > 0);
  const general = open.filter((n) => !direct.includes(n) && !PLACE_OR_EVENT.includes(n.kind));
  return { direct, general };
}

/** 한국 날짜(YYYY-MM-DD). 새벽에도 마감일이 하루 밀리지 않게 한다. */
export function todayInKorea(now = new Date()) {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export const FIRST_CAMPAIGN = "wooriteam_first_use";

export const INDUSTRY_OPTIONS = [
  { value: "cafe-dessert", label: "카페·디저트" },
  { value: "food", label: "음식점" },
  { value: "beauty", label: "뷰티·미용" },
  { value: "retail", label: "소매·상품 판매" },
  { value: "other", label: "기타" },
] as const;

export type DemoRequestFields = {
  name: string;
  email: string;
  industry: string;
  storeName: string;
  region: string;
  help: string;
  consent: boolean;
};

export type CampaignAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
};

/** Store only short campaign slugs, never arbitrary query strings or referrer URLs. */
function campaignSlug(value: string | null, fallback: string): string {
  return value && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value) ? value : fallback;
}

export function readCampaignAttribution(search: string): CampaignAttribution {
  const query = new URLSearchParams(search);
  return {
    utm_source: campaignSlug(query.get("utm_source"), "direct"),
    utm_medium: campaignSlug(query.get("utm_medium"), "none"),
    utm_campaign: campaignSlug(query.get("utm_campaign"), FIRST_CAMPAIGN),
    utm_content: campaignSlug(query.get("utm_content"), "unspecified"),
  };
}

export function industryLabel(value: string): string {
  return INDUSTRY_OPTIONS.find((option) => option.value === value)?.label ?? "미선택";
}

export function buildDemoRequestText(fields: DemoRequestFields, source: CampaignAttribution): string {
  return [
    "GRANA 매장 자료 시연 신청",
    "",
    `이름: ${fields.name.trim()}`,
    `이메일: ${fields.email.trim()}`,
    `업종: ${industryLabel(fields.industry)}`,
    `매장명: ${fields.storeName.trim() || "미입력"}`,
    `지역: ${fields.region.trim() || "미입력"}`,
    "",
    "도움받고 싶은 홍보 업무:",
    fields.help.trim(),
    "",
    `시연 안내를 위한 정보 전달 동의: ${fields.consent ? "동의" : "미동의"}`,
    "",
    "유입 경로",
    `채널: ${source.utm_source}`,
    `유입 방식: ${source.utm_medium}`,
    `캠페인: ${source.utm_campaign}`,
    `게시물: ${source.utm_content}`,
  ].join("\n");
}

export function buildDemoRequestPayload(fields: DemoRequestFields, source: CampaignAttribution) {
  return {
    name: fields.name.trim(),
    email: fields.email.trim(),
    industry: industryLabel(fields.industry),
    store_name: fields.storeName.trim(),
    region: fields.region.trim(),
    message: buildDemoRequestText(fields, source),
    consent: fields.consent,
    ...source,
    _subject: "[GRANA] 내 매장 자료로 시연 신청",
  };
}

export function demoRequestMailto(recipient: string, text: string): string {
  return `mailto:${recipient}?subject=${encodeURIComponent("[GRANA] 내 매장 자료로 시연 신청")}&body=${encodeURIComponent(text)}`;
}

export function usableFormId(value: string | undefined): string | null {
  const id = value?.trim();
  return id && /^[a-z0-9_-]{4,80}$/i.test(id) ? id : null;
}

/** A network error and a rejected request must never be rendered as a received inquiry. */
export async function sendDemoRequest(
  formId: string,
  payload: ReturnType<typeof buildDemoRequestPayload>,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const response = await fetcher(`https://formspree.io/f/${formId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("demo_request_rejected");
}

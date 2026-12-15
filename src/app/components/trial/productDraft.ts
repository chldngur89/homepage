export type ProductFacts = { name: string; description: string; price: string; store: string; link: string };
export type PromotionDraft = { headline: string; description: string; price: string; store: string; caption: string };
export const EMPTY_FACTS: ProductFacts = { name: "", description: "", price: "", store: "", link: "" };
export const EXAMPLE_FACTS: ProductFacts = { name: "제주 감귤 3kg", description: "가족과 나누는 겨울 간식", price: "19,000원", store: "우리농장", link: "" };
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

export function safeProductLink(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const url = new URL(trimmed);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) throw new Error("상품 링크는 https:// 또는 http://로 시작하는 주소를 넣어주세요.");
  return url.href;
}
export function validateFacts(facts: ProductFacts): string | null {
  if (!facts.name.trim()) return "어떤 상품인지 상품명을 적어주세요.";
  if (!facts.description.trim()) return "손님에게 알려주고 싶은 상품 특징을 한 줄 적어주세요.";
  if (facts.name.trim().length > 40 || facts.description.trim().length > 120 || facts.price.trim().length > 40 || facts.store.trim().length > 40) return "상품명·매장명·가격은 40자, 상품 특징은 120자 안으로 적어주세요.";
  try { safeProductLink(facts.link); } catch { return "상품 링크를 확인해주세요. https:// 또는 http://로 시작하는 주소가 필요해요."; }
  return null;
}
/** No model call or fact inference: only confirmed inputs and neutral formatting. */
export function createProductDraft(facts: ProductFacts, isExample = false): PromotionDraft {
  const error = validateFacts(facts);
  if (error) throw new Error(error);
  const name = facts.name.trim(), description = facts.description.trim(), price = facts.price.trim(), store = facts.store.trim();
  const link = safeProductLink(facts.link);
  const caption = [isExample ? "[체험 예시 · 실제 판매 정보가 아닙니다]" : "", store, name, description, price ? `가격: ${price}` : "", link ? `상품 확인: ${link}` : ""].filter(Boolean).join("\n\n");
  return { headline: name, description, price, store, caption };
}
export function validatePhoto(file: Pick<File, "size" | "type">): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "JPG, PNG, WEBP 사진을 골라주세요. HEIC 사진은 JPG로 저장한 뒤 다시 넣을 수 있어요.";
  if (file.size > MAX_PHOTO_BYTES) return "8MB 이하 사진을 골라주세요. 사진 크기를 줄인 뒤 다시 시도할 수 있어요.";
  if (file.size === 0) return "사진 파일이 비어 있어요. 다른 사진을 골라주세요.";
  return null;
}
export function draftFileName(name: string, extension: "png" | "txt") {
  const safe = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "").trim().slice(0, 40) || "내상품";
  return `GRANA_${safe}_홍보물.${extension}`;
}

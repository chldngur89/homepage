import type { PromotionDraft } from "./productDraft";

export async function loadPhoto(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => image.naturalWidth && image.naturalHeight ? resolve(image) : reject(new Error("사진을 읽지 못했어요. 다른 사진을 골라주세요."));
    image.onerror = () => reject(new Error("사진을 읽지 못했어요. JPG 또는 PNG 사진으로 다시 시도해주세요."));
    image.src = source;
  });
}

/** Wrap by measured characters so Korean and unbroken product names both fit. */
export function wrapLines(text: string, maxWidth: number, measure: (value: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const char of Array.from(paragraph)) {
      if (line && measure(line + char) > maxWidth) { lines.push(line); line = char; }
      else line += char;
    }
    lines.push(line);
  }
  return lines;
}
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, height: number, baseSize: number, weight = 400) {
  let size = baseSize, lines: string[] = [];
  do {
    ctx.font = `${weight} ${size}px "Wanted Sans Variable", Pretendard, "Apple SD Gothic Neo", sans-serif`;
    lines = wrapLines(text, width, (value) => ctx.measureText(value).width);
    if (lines.length * size * 1.4 <= height) break;
    size -= 2;
  } while (size > 14);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * size * 1.4));
}

export async function renderPromotionCard(draft: PromotionDraft, photoUrl: string | null, isExample: boolean): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이 브라우저에서 이미지를 만들지 못했어요. 문구를 저장하거나 다른 브라우저에서 다시 시도해주세요.");
  await document.fonts?.ready;
  ctx.fillStyle = "#F6F1EC"; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(44, 44, 992, 1262);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#A3122F";
  fitText(ctx, isExample ? "체험 예시 · 실제 판매 정보가 아닙니다" : (draft.store || "상품 소개"), 90, 96, 900, 72, 30, 600);
  if (photoUrl) {
    const image = await loadPhoto(photoUrl);
    ctx.fillStyle = "#F1E7DF"; ctx.fillRect(90, 194, 900, 530);
    const ratio = Math.min(900 / image.naturalWidth, 530 / image.naturalHeight);
    const width = image.naturalWidth * ratio, height = image.naturalHeight * ratio;
    ctx.drawImage(image, 90 + (900 - width) / 2, 194 + (530 - height) / 2, width, height);
  } else {
    ctx.fillStyle = "#A3122F"; ctx.fillRect(90, 194, 900, 340);
    ctx.fillStyle = "#FFFFFF"; fitText(ctx, draft.headline, 140, 250, 800, 230, 68, 700);
  }
  const textTop = photoUrl ? 772 : 590;
  ctx.fillStyle = "#2A1A1D";
  fitText(ctx, draft.headline, 90, textTop, 900, 165, 60, 700);
  ctx.fillStyle = "#4A3A3E";
  fitText(ctx, draft.description, 90, textTop + 186, 900, photoUrl ? 134 : 284, 34);
  ctx.fillStyle = "#A3122F";
  fitText(ctx, draft.price, 90, 1150, 900, 76, 42, 600);
  ctx.fillStyle = "#6B5A5E"; ctx.font = '22px "Wanted Sans Variable", Pretendard, "Apple SD Gothic Neo", sans-serif';
  ctx.fillText("GRANA로 준비한 상품 홍보", 90, 1254);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("이미지 저장을 준비하지 못했어요. 다시 만들기를 누르거나 문구부터 저장해주세요.")), "image/png"));
}
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = fileName;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  // Safari can consume the URL after the click handler has returned.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

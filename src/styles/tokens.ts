/**
 * theme.css 의 브랜드 토큰과 같은 값을 TypeScript 에서도 참조하기 위한 사본.
 * theme.css 를 고치면 이 파일도 함께 고쳐야 하며, tokens.test.ts 가 대비를 검증한다.
 */
export const BRAND_TOKENS = {
  ground: "#F6F1EC",
  surface: "#FFFFFF",
  panel: "#F1E7DF",
  ink: "#2A1A1D",
  ink2: "#4A3A3E",
  // GRANA 시안 v2 의 보조 글자색. 세 표면 모두 4.5:1 이상(ground 5.76 / panel 5.30 / surface 6.46)
  ink3: "#6B5A5E",
  line: "#E6DDD5",
  line2: "#EDE5DE",
  brand: "#A3122F",
  invert: "#2A1A1D",
  invertInk2: "#CDBFC2",
  // 반전 CTA 면 위의 헤어라인. 본문이 아니라 장식용 경계선이라 4.5:1 대비 대상이 아니다
  invertLine: "#4D3A3F",
  // IR 차트(IRCharts.tsx) 시리즈 색. surface 위 3:1, 서로 1.6:1 — tokens.test.ts "차트 색" 참고
  chart1: "#AE793C",
  chart2: "#954E41",
  chart3: "#35445E",
  chart4: "#420c18",
} as const satisfies Record<string, string>;

function channelToLinear(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string) {
  const normalized = hex.replace("#", "");
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);

  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function contrastRatio(hexA: string, hexB: string) {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);

  return (lighter + 0.05) / (darker + 0.05);
}

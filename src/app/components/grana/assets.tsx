import { Fragment } from "react";

/** public/grana/ 의 공식 PNG 원본(캐릭터·워드마크). 다시 그리거나 가공하지 않는다. */
export const GRANA_ICON = "/grana/logoicon.png";
export const GRANA_MASCOT = "/grana/mascot.png";
export const GRANA_WORDMARK = "/grana/wordmark.png";

export type SeedColor = "red" | "deep" | "coral" | "pink" | "light";

export function seedSrc(color: SeedColor, face: "base" | "happy" = "base") {
  return `/grana/seed_${color}_${face}.png`;
}

/** 사전의 줄 배열을 <br> 로 잇는다. 줄바꿈 위치가 디자인의 일부다. */
export function BrLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}

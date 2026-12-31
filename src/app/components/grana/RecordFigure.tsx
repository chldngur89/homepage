import { useEffect, useRef } from "react";
import type { RecordFigureName } from "./recordFigures";

/**
 * 기록 하나의 선 그림. 옆에 이름과 설명이 있으므로 장식이다.
 * 가까이 왔을 때만 그림 코드를 받아 첫 화면을 무겁게 하지 않는다. 자리는 미리
 * 잡아 두어 글이 밀리지 않고, 저절로 움직이지 않는다(가리키면 그때만 반응한다).
 */
export function RecordFigure({ name }: { name: RecordFigureName }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let alive = true;
    let figure: { destroy(): void } | undefined;
    const draw = () => {
      import("./recordFigures")
        .then(({ recordFigures }) => {
          if (alive) figure = recordFigures[name](el, { theme: "light", intensity: 0.4 });
        })
        .catch(() => undefined); // 그림을 못 받아도 글은 그대로 읽힌다.
    };
    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          io?.disconnect();
          draw();
        },
        { rootMargin: "600px 0px" },
      );
      io.observe(el);
    } else {
      draw();
    }
    return () => {
      alive = false;
      io?.disconnect();
      figure?.destroy();
    };
  }, [name]);

  return (
    <div className="g-fig" aria-hidden="true">
      <div ref={box} />
    </div>
  );
}

import { useEffect, useRef } from "react";
import { useCopy } from "@/app/i18n/useCopy";
import { GranaHero } from "@/app/components/grana/GranaHero";
import { GranaCycle } from "@/app/components/grana/GranaCycle";
import { GranaFlow } from "@/app/components/grana/GranaFlow";
import { GranaSections } from "@/app/components/grana/GranaSections";
import { startGranaHome } from "@/app/components/grana/granaMotion";
import "@/app/components/grana/grana-home.css";

/**
 * GRANA 홈 (시안 v2, 2026-12-15). 마크업과 문구는 React 가, 씨앗 무대·데모 OK·
 * 스크롤 연결 움직임은 granaMotion.ts 가 맡는다. 스타일은 .gh 아래에서만 걸린다.
 */
export default function Home() {
  const { home: t } = useCopy();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    return startGranaHome(root.current, {
      pause: t.motion.pause,
      play: t.motion.play,
      status: t.card.status,
      statusDone: t.card.statusDone,
      flowStatus: t.flow.status,
      flowStatusDone: t.flow.statusDone,
      waiting: t.flow.waiting,
      approved: t.flow.approved,
    });
  }, [t]);

  return (
    <div className="gh" ref={root}>
      <GranaHero t={t} />
      <GranaCycle t={t} />
      <GranaFlow t={t} />
      <GranaSections t={t} />
    </div>
  );
}

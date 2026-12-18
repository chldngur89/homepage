import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { cycleAt } from "./cycle";
import { MOTION_EVENT, motionPaused } from "./granaMotion";

type HomeCopy = Dictionary["home"];

/**
 * 한 사이클 영상. 화면에 들어오면 소리 없이 저절로 시작해 계속 반복하고,
 * 화면 밖으로 나가면 멈춘다. 움직임 줄이기 설정(html.mo 없음)이면 저절로
 * 시작하지 않고 재생 버튼만 보인다.
 */
export function GranaCycle({ t }: { t: HomeCopy }) {
  const c = t.cycle;
  const video = useRef<HTMLVideoElement>(null);
  /** 사용자가 직접 멈췄으면 스크롤로 돌아와도 다시 틀지 않는다. */
  const held = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState({ round: 0, step: 0 });

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // React 는 muted 를 HTML 속성으로 내보내지 않는다. 자동 재생 허용 조건이라 직접 건다.
    v.muted = true;
    v.defaultMuted = true;
    held.current = !document.documentElement.classList.contains("mo") || motionPaused();
    setReady(true);

    // 첫 화면의 '움직임 멈추기'를 누르면 영상도 같이 멈춘다.
    const onMotion = (e: Event) => {
      const paused = (e as CustomEvent<{ paused: boolean }>).detail?.paused;
      if (paused) {
        held.current = true;
        v.pause();
      } else {
        held.current = false;
      }
    };
    window.addEventListener(MOTION_EVENT, onMotion);

    const onTime = () => {
      const next = cycleAt(v.currentTime);
      setNow((prev) => (prev.round === next.round && prev.step === next.step ? prev : next));
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) v.pause();
          // 저전력 모드 등으로 막히면 재생 버튼이 남는다.
          else if (!held.current) v.play().catch(() => setPlaying(false));
        },
        { threshold: 0.3 },
      );
      io.observe(v);
    }
    return () => {
      io?.disconnect();
      window.removeEventListener(MOTION_EVENT, onMotion);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.pause();
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    held.current = !v.paused;
    if (v.paused) v.play().catch(() => setPlaying(false));
    else v.pause();
  };

  return (
    <section className="g-cyc" id="cycle" aria-labelledby="cycle-h">
      <div className="g-cyc-in">
        <div className="g-cyc-head">
          <p className="kick">{c.label}</p>
          <h2 id="cycle-h">
            {c.titleLine1}
            <br />
            {c.titleLine2}
          </h2>
          <p className="g-lead">{c.body}</p>
        </div>

        <div className="g-cyc-guide">
          <ul className="g-cyc-rounds">
            {c.rounds.map((round, i) => (
              <li key={round.name} className={ready && now.round === i ? "on" : undefined}>
                <span className="tnum">{round.time}</span> {round.name}
              </li>
            ))}
          </ul>
          <ol className="g-cyc-steps" data-ready={ready ? "" : undefined}>
            {c.steps.map((step, i) => (
              <li key={step} className={ready ? (now.step === i ? "on" : now.step > i ? "done" : undefined) : undefined}>
                <i aria-hidden="true">{i + 1}</i>
                <span>{step}</span>
                {i === 0 && <em className="soon">{c.soon}</em>}
              </li>
            ))}
          </ol>
        </div>

        <div className="g-cyc-phone">
          <video
            ref={video}
            loop
            muted
            playsInline
            preload="metadata"
            poster="/grana/cycle-poster.jpg"
            width={720}
            height={1566}
            aria-label={c.videoLabel}
          >
            <source src="/grana/cycle.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="g-cyc-foot">
          <button className="g-cyc-btn" type="button" onClick={toggle} hidden={!ready}>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              {playing ? (
                <>
                  <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
                  <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
                </>
              ) : (
                <path d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5z" fill="currentColor" />
              )}
            </svg>
            {playing ? c.pause : c.play}
          </button>
          <p className="g-cyc-note">{c.note}</p>
        </div>
      </div>
    </section>
  );
}

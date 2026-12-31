import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { AppShot, type AppShotName } from "./AppShot";
import { BrLines } from "./assets";

type HomeCopy = Dictionary["home"];

const SHOTS: AppShotName[] = ["post", "booking", "working", "done"];
/** 사진 속 OK 버튼의 위쪽 자리(사진 높이에 대한 %). 세 번째부터는 누를 버튼이 없다. */
const OK_TOP = [66, 46.4];
/** 처리 화면을 보여 주고 결과로 넘어가기까지. 사용자가 OK 를 눌렀을 때만 쓴다. */
const WORK_MS = 1700;

/**
 * 앱 화면 하나로 가게의 하루를 잇는다. 사진 속 OK 를 누르면 홍보 → 예약 →
 * 처리 → 결과로 넘어간다. 왼쪽 순서를 눌러 바로 볼 수도 있다.
 * 화면 안에서만 바뀌고 아무것도 보내지 않는다.
 */
export function GranaApp({ t }: { t: HomeCopy }) {
  const a = t.app;
  const [step, setStep] = useState(0);
  /** 처음 그릴 때는 읽어 주지 않고, 눌러서 바뀐 뒤부터 알린다. */
  const [touched, setTouched] = useState(false);
  const timer = useRef(0);
  const phone = useRef<HTMLDivElement>(null);
  const last = SHOTS.length - 1;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (next: number) => {
    window.clearTimeout(timer.current);
    setTouched(true);
    setStep(next);
  };
  const pressOk = () => {
    const next = step + 1;
    go(next);
    if (next === 2) {
      // 버튼이 사라지므로 초점을 휴대폰 화면에 남긴다.
      phone.current?.focus({ preventScroll: true });
      timer.current = window.setTimeout(() => setStep(3), WORK_MS);
    }
  };

  const restart = () => {
    go(0);
    phone.current?.focus({ preventScroll: true });
  };

  const okTop = OK_TOP[step];

  return (
    <section className="g-app" id="app" aria-labelledby="app-h">
      <div className="g-ain">
        <div className="g-ahead">
          <h2 id="app-h" className="sx-title">
            <BrLines lines={a.title} />
          </h2>
          <p className="d">{a.body}</p>
        </div>

        <div className="g-aside">
          <ol className="g-steps" aria-label={a.listLabel}>
            {a.steps.map((s, i) => (
              <li key={s.name}>
                <button type="button" aria-current={step === i ? "step" : undefined} onClick={() => go(i)}>
                  <span className="tm tnum">{s.time}</span>
                  <span className="nm">{s.name}</span>
                  <span className="bd">{s.body}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="g-now" aria-live={touched ? "polite" : "off"}>
            {a.steps[step]?.body}
          </p>
          <div className="g-hint">
            {step === last ? (
              <button type="button" className="g-again" onClick={restart}>
                {a.again}
              </button>
            ) : (
              okTop !== undefined && <p>{a.hint}</p>
            )}
          </div>
          <p className="shot-note">{t.screenNote}</p>
        </div>

        <div className="g-phone" ref={phone} tabIndex={-1}>
          <div className="g-screen">
            {SHOTS.map((name, i) => (
              <AppShot key={name} name={name} alt={a.steps[i]?.alt ?? ""} on={step === i} />
            ))}
            {okTop !== undefined && (
              <div className="g-tapbox">
                <button
                  type="button"
                  className="g-tap"
                  style={{ top: `${okTop}%` }}
                  aria-label={a.ok[step]}
                  onClick={pressOk}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

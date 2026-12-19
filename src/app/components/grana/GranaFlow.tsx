import type { CSSProperties } from "react";
import type { Dictionary } from "@/content";
import { cardFor, useShop } from "@/app/components/shop/shop";
import { BrLines, type SeedColor } from "./assets";

type HomeCopy = Dictionary["home"];

/** 기록 줄마다 다른 씨앗 색과 들여쓰기 — 시안 v2 그대로. */
const RECORD_LOOK: { color: SeedColor; indent: string }[] = [
  { color: "red", indent: "0px" },
  { color: "pink", indent: "28px" },
  { color: "coral", indent: "8px" },
  { color: "deep", indent: "36px" },
  { color: "light", indent: "14px" },
];

/**
 * 기록 → 준비 → 확인과 승인. 화면을 붙잡는 고정 구간 없이 스크롤 값에 맞춰
 * 기록 씨앗이 내려앉고 선이 그어진다(granaMotion.ts). 이 섹션의 OK 는
 * 첫 화면 데모 카드의 OK 와 같은 상태를 나눈다.
 */
export function GranaFlow({ t }: { t: HomeCopy }) {
  const f = t.flow;
  // 첫 화면에서 고른 업종의 초안. 고르기 전에는 지금 문구 그대로다.
  const [shop] = useShop();
  const k = cardFor(t, shop);

  return (
    <section className="g-flow" id="flow" aria-labelledby="flow-h">
      <div className="g-fin">
        <p className="kick">{f.label}</p>
        <h2 id="flow-h">
          {f.titleLine1}
          <br />
          {f.titleLine2}
          <br className="mbr" /> {f.titleLine3}
        </h2>
        <p className="g-lead">{f.body}</p>
        <div className="g-row">
          <svg className="g-wire" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="gWire" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#F0657A" />
                <stop offset=".55" stopColor="#C7253E" />
                <stop offset="1" stopColor="#2A8448" />
              </linearGradient>
            </defs>
            <g className="bgs" />
            <g className="fgs" />
          </svg>

          <div className="g-col c1">
            <p className="g-st">
              <i>1</i>
              {f.steps[0]}
            </p>
            <ul className="g-recs">
              {f.records.map((rec, i) => (
                <li key={rec.title} className="g-rec" style={{ "--ix": RECORD_LOOK[i]?.indent ?? "0px" } as CSSProperties}>
                  <span className="sd" aria-hidden="true">
                    <span className={`fc-${RECORD_LOOK[i]?.color ?? "red"}-b`} />
                  </span>
                  <span>
                    <b>{rec.title}</b>
                    <small>{rec.body}</small>
                  </span>
                </li>
              ))}
            </ul>
            <p className="g-rule">
              <b>{f.rule}</b>
              {f.ruleAfter}
            </p>
          </div>

          <div className="g-col c2">
            <p className="g-st">
              <i>2</i>
              {f.steps[1]}
            </p>
            <div className="g-pc">
              <h3>{k.draftTitle}</h3>
              <div className="g-art g-swap" aria-hidden="true" key={`d-${shop ?? "base"}`}>
                <b>
                  <BrLines lines={k.draftArt} />
                </b>
                <span className="fc-pink-h" />
              </div>
              <div className="g-chips">
                {t.card.chips.map((chip) => (
                  <span key={chip} className="g-chip">
                    {chip}
                  </span>
                ))}
              </div>
              <p>{f.draftBody}</p>
            </div>
          </div>

          <div className="g-col c3">
            <p className="g-st">
              <i>3</i>
              {f.steps[2]}
            </p>
            <div className="g-pc">
              <h3>{f.approveTitle}</h3>
              <ul className="g-log">
                <li className="now">
                  <span className="w">{f.thisWeek}</span>
                  {k.thisWeekItem}
                  <span className="g-chip" data-logst="">
                    {f.waiting}
                  </span>
                </li>
                <li>
                  <span className="w">{f.lastWeek}</span>
                  {k.lastWeekItem}
                  <span className="g-chip okc">{f.lastWeekStatus}</span>
                </li>
              </ul>
              <div className="g-act">
                <button className="g-ok" type="button" aria-pressed="false" data-ok="">
                  <span className="b">{t.card.ok}</span>
                  <span className="a">{t.card.okDone}</span>
                </button>
                <p className="g-status" aria-live="polite" data-st2="">
                  {f.status}
                </p>
              </div>
              <p className="g-loop">
                <span className="sd fc-light-h" aria-hidden="true" />
                {f.loop}
              </p>
            </div>
          </div>
        </div>
        <p className="g-fnote">{f.note}</p>
      </div>
    </section>
  );
}

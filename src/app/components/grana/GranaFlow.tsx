import type { Dictionary } from "@/content";
import { cardFor, useShop } from "@/app/components/shop/shop";
import { BrLines } from "./assets";
import { RecordFigure } from "./RecordFigure";
import type { RecordFigureName } from "./recordFigures";

type HomeCopy = Dictionary["home"];

/** 기록 순서(통화·공고·재료값·매장 정보·매출)와 같은 순서의 선 그림. */
const FIGURES: RecordFigureName[] = ["phone", "riffle", "basket", "drawer", "plot"];

/**
 * 기록 다섯 가지가 초안 한 장으로 모이고, 사장님이 OK한 것만 넘어간다.
 * 넓은 화면에서는 스크롤에 맞춰 선이 그어진다(granaMotion.ts). 승인 칸은
 * 첫 화면 데모 카드의 OK 를 따라 바뀐다. 누르는 버튼은 첫 화면에 하나만 둔다.
 */
export function GranaFlow({ t }: { t: HomeCopy }) {
  const f = t.flow;
  // 첫 화면에서 고른 업종의 초안. 고르기 전에는 지금 문구 그대로다.
  const [shop] = useShop();
  const k = cardFor(t, shop);

  return (
    <section className="g-flow" id="flow" aria-labelledby="flow-h">
      <div className="g-fin">
        <div className="g-fhead">
          <h2 id="flow-h">
            {f.titleLine1}
            <br />
            {f.titleLine2} {f.titleLine3}
          </h2>
          <p className="g-lead">{f.body}</p>
        </div>
        <div className="g-row">
          <svg className="g-wire" aria-hidden="true" focusable="false">
            <g className="bgs" />
            <g className="fgs" />
          </svg>

          <ul className="g-recs">
            {f.records.map((rec, i) => (
              <li key={rec.title} className="g-rec">
                <RecordFigure name={FIGURES[i] ?? "drawer"} />
                <div>
                  <h3>{rec.title}</h3>
                  <p>{rec.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="g-pair">
            <div className="g-pc g-draft">
              <h3>{k.draftTitle}</h3>
              <p className="g-poster g-swap" aria-hidden="true" key={`d-${shop ?? "base"}`}>
                <BrLines lines={k.draftArt} />
              </p>
              <p>{f.draftBody}</p>
            </div>
            <div className="g-pc g-appr">
              <h3>{f.approveTitle}</h3>
              <ul className="g-log">
                <li>
                  <span className="w">{f.thisWeek}</span>
                  {k.thisWeekItem}
                  <span className="st" data-logst="" aria-live="polite">
                    {f.waiting}
                  </span>
                </li>
                <li>
                  <span className="w">{f.lastWeek}</span>
                  {k.lastWeekItem}
                  <span className="st ok">{f.lastWeekStatus}</span>
                </li>
              </ul>
              <p>{f.loop}</p>
            </div>
          </div>
        </div>
        <p className="g-fnote">
          <b>{f.rule}</b>
          {f.ruleAfter} {f.note}
        </p>
      </div>
    </section>
  );
}

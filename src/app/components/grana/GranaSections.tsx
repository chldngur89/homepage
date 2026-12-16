import type { CSSProperties } from "react";
import { LocaleLink } from "@/app/components/LocaleLink";
import { useCopy } from "@/app/i18n/useCopy";
import { useProductCta } from "@/app/components/page";
import type { Dictionary } from "@/content";
import { BrLines, GRANA_ICON, GRANA_MASCOT, seedSrc, type SeedColor } from "./assets";

type HomeCopy = Dictionary["home"];

const vars = (v: Record<string, string>) => v as CSSProperties;

/** 작은 씨앗 그림. 공식 PNG 원본을 CSS 로 줄여 쓴다. */
function SeedImg({ color, face = "base" }: { color: SeedColor; face?: "base" | "happy" }) {
  return <img className="ic" src={seedSrc(color, face)} alt="" width={284} height={324} loading="lazy" decoding="async" />;
}

const WHO_SEEDS: SeedColor[] = ["coral", "pink", "deep"];
const TASK_SEEDS: SeedColor[] = ["coral", "pink", "deep"];
const TASK_CHIP = ["chip wait", "chip warn", "chip"];
const FIELD_SEEDS: SeedColor[] = ["coral", "pink"];

export function GranaSections({ t }: { t: HomeCopy }) {
  const productCta = useProductCta();
  const { common } = useCopy();
  const p = t.product;
  const r = t.results;

  return (
    <>
      {/* 누구를 위한가 */}
      <section className="sx" id="who" aria-labelledby="who-h">
        <div className="sx-in who">
          <div>
            <p className="kick">{t.who.label}</p>
            <h2 id="who-h" className="sx-title">
              <BrLines lines={t.who.title} />
            </h2>
          </div>
          <dl className="who-list">
            {t.who.items.map((item, i) => (
              <div key={item.term} data-rv="">
                <dt>
                  <SeedImg color={WHO_SEEDS[i] ?? "red"} />
                  {item.term}
                </dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 제품 화면 */}
      <section className="sx" id="product" aria-labelledby="product-h">
        <div className="sx-in prod">
          <div>
            <p className="kick">{p.label}</p>
            <h2 id="product-h" className="sx-title">
              <BrLines lines={p.title} />
            </h2>
            <p className="d">{p.body}</p>
            <ul className="ticks">
              {p.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <figure className="win" data-rv="" aria-label={p.windowLabel}>
              <span className="peek" aria-hidden="true">
                <img src={GRANA_MASCOT} alt="" width={484} height={544} loading="lazy" decoding="async" />
              </span>
              <div aria-hidden="true">
                <div className="win-bar">
                  <img src={GRANA_ICON} alt="" width={232} height={242} />
                  GRANA
                  <div className="win-tabs">
                    {p.tabs.map((tab, i) => (
                      <span key={tab} className={i === 1 ? "on" : undefined}>
                        {tab}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="win-body">
                  <div className="chat">
                    <p className="from" style={vars({ "--i": "0" })}>
                      <img src={GRANA_ICON} alt="" width={232} height={242} />
                      GRANA
                    </p>
                    <p className="m2" style={vars({ "--i": "0" })}>
                      {p.message1}
                    </p>
                    <div className="m2 plan" style={vars({ "--i": "1" })}>
                      {p.plan.map((row) => (
                        <div key={row.key} className="plan-row">
                          <span>{row.key}</span>
                          {row.value}
                        </div>
                      ))}
                      <div className="plan-act">
                        <span className="pill line">{p.edit}</span>
                        <span className="pill ok">{p.ok}</span>
                      </div>
                    </div>
                    <p className="m2 me" style={vars({ "--i": "2" })}>
                      {p.reply}
                    </p>
                    <p className="m2" style={vars({ "--i": "3" })}>
                      {p.message2}
                    </p>
                  </div>
                  <div className="mem">
                    <h3>{p.memoryTitle}</h3>
                    <dl>
                      {p.memory.map((row) => (
                        <div key={row.key}>
                          <dt>{row.key}</dt>
                          <dd>{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="cap">{p.memoryNote}</p>
                  </div>
                </div>
              </div>
            </figure>
            <div className="win-foot cap">
              <span>{p.caption}</span>
              <span>{p.captionNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 비교 */}
      <section className="sx" id="compare" aria-labelledby="compare-h">
        <div className="sx-in">
          <p className="kick">{t.compare.label}</p>
          <h2 id="compare-h" className="sx-title">
            <BrLines lines={t.compare.title} />
          </h2>
          <p className="sx-sub">{t.compare.subtitle}</p>
          <div className="cmp-wrap" data-rv="">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr">{t.compare.headKey}</span>
                  </th>
                  <th scope="col">{t.compare.headTool}</th>
                  <th scope="col" className="us">
                    <span>
                      <img src={GRANA_ICON} alt="" width={232} height={242} />
                      GRANA
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {t.compare.rows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row">{row.key}</th>
                    <td data-l={t.compare.headToolShort}>{row.tool}</td>
                    <td className="us" data-l="GRANA">
                      {row.us}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 사장님 대시보드 */}
      <section className="sx" id="dash" aria-labelledby="dash-h">
        <div className="sx-in">
          <p className="kick">{r.label}</p>
          <h2 id="dash-h" className="sx-title">
            <BrLines lines={r.title} />
          </h2>
          <div className="dstage">
            <div className="grain" aria-hidden="true" />
            <span className="dseed s1" aria-hidden="true">
              <SeedImg color="coral" face="happy" />
            </span>
            <span className="dseed s2" aria-hidden="true">
              <SeedImg color="light" />
            </span>
            <figure className="dash" data-rv="" aria-label={r.figureLabel}>
              <div aria-hidden="true">
                <div className="dash-head">
                  <img src={GRANA_ICON} alt="" width={232} height={242} />
                  <b>{r.head}</b>
                  <span className="time">{r.day}</span>
                </div>
                <ul className="stats">
                  {r.stats.map((label, i) => (
                    <li key={label} className={i === 0 || i === 3 ? "stat hl" : "stat"}>
                      {label}
                      <b>
                        ○{r.unit ? <small>{r.unit}</small> : null}
                      </b>
                    </li>
                  ))}
                </ul>
                <ul className="dlist">
                  {r.tasks.map((task, i) => (
                    <li key={task.title}>
                      <SeedImg color={TASK_SEEDS[i] ?? "red"} />
                      {task.title}
                      <span className={TASK_CHIP[i] ?? "chip"}>{task.status}</span>
                    </li>
                  ))}
                </ul>
                <p className="dnext">
                  <span>{r.nextLabel}</span>
                  {r.next}
                </p>
              </div>
              <figcaption className="dash-foot cap">
                <span>{r.caption}</span>
                <span>{r.captionNote}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 현장에서 확인한 것 */}
      <section className="sx" id="field" aria-labelledby="field-h">
        <div className="sx-in">
          <p className="kick">{t.field.label}</p>
          <h2 id="field-h" className="sx-title">
            <BrLines lines={t.field.title} />
          </h2>
          <div className="obs">
            {t.field.items.map((item, i) => (
              <article key={item.where} className="ob" data-rv="" style={i ? vars({ "--d": `${i * 120}ms` }) : undefined}>
                <p className="where">
                  <SeedImg color={FIELD_SEEDS[i] ?? "red"} face="happy" />
                  {item.where}
                </p>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
          <p className="field-note">{t.field.note}</p>
        </div>
      </section>

      {/* 개발 현황과 로드맵 */}
      <section className="sx" id="roadmap" aria-labelledby="roadmap-h">
        <div className="sx-in">
          <p className="kick">{t.scope.label}</p>
          <h2 id="roadmap-h" className="sx-title">
            <BrLines lines={t.scope.title} />
          </h2>
          <ol className="road" data-rv="">
            {t.scope.stages.map((stage, i) => (
              <li key={stage.title} className={i === 0 ? "now" : undefined}>
                <span className="nd" aria-hidden="true">
                  {i === 0 ? <SeedImg color="red" face="happy" /> : null}
                </span>
                <span className="when">{stage.when}</span>
                <h3>{stage.title}</h3>
                <p>{stage.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 마지막 CTA */}
      <section className="cta" id="cta" aria-labelledby="cta-h">
        <div className="cta-st" data-rv="">
          <div className="grain" aria-hidden="true" />
          <div className="cta-copy">
            <h2 id="cta-h">
              {t.cta.titleLine1}
              <br className="mbr" /> {t.cta.titleLine2}
              <br />
              {t.cta.titleLine3}
            </h2>
            <p className="d">{t.cta.body}</p>
            <div className="ctas">
              <a className="btn btn-white" {...productCta}>
                {`${common.cta.primary} `}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </a>
              <LocaleLink className="btn btn-line" to="/grant">
                {common.cta.diagnosis}
              </LocaleLink>
            </div>
            <p className="cta-line">
              <img src={seedSrc("light", "happy")} alt="" width={16} height={18} />
              {t.cta.line}
            </p>
          </div>
          <div className="cta-art" aria-hidden="true">
            <span className="pl" />
            <span className="ms">
              <img src={GRANA_MASCOT} alt="" width={484} height={544} loading="lazy" decoding="async" />
            </span>
            <span className="cs" style={vars({ "--w": "46px", "--x": "10%", "--y": "22%", "--d2": "0ms" })}>
              <SeedImg color="light" face="happy" />
            </span>
            <span className="cs" style={vars({ "--w": "34px", "--x": "80%", "--y": "14%", "--d2": "120ms" })}>
              <SeedImg color="pink" />
            </span>
            <span className="cs" style={vars({ "--w": "52px", "--x": "84%", "--y": "52%", "--d2": "240ms" })}>
              <SeedImg color="coral" face="happy" />
            </span>
            <span className="cs" style={vars({ "--w": "30px", "--x": "4%", "--y": "58%", "--d2": "360ms" })}>
              <SeedImg color="deep" />
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

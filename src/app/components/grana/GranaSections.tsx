import type { CSSProperties } from "react";
import { LocaleLink } from "@/app/components/LocaleLink";
import { useCopy } from "@/app/i18n/useCopy";
import { useProductCta } from "@/app/components/page";
import type { Dictionary } from "@/content";
import { useShop } from "@/app/components/shop/shop";
import { AppShot } from "./AppShot";
import { BrLines, GRANA_ICON, GRANA_MASCOT, seedSrc, type SeedColor } from "./assets";

type HomeCopy = Dictionary["home"];

const vars = (v: Record<string, string>) => v as CSSProperties;

/** 작은 씨앗 그림. 공식 PNG 원본을 CSS 로 줄여 쓴다. */
function SeedImg({ color, face = "base" }: { color: SeedColor; face?: "base" | "happy" }) {
  return <img className="ic" src={seedSrc(color, face)} alt="" width={284} height={324} loading="lazy" decoding="async" />;
}

const WHO_SEEDS: SeedColor[] = ["coral", "pink", "deep"];
const DASH_SHOTS = ["booking", "working", "done"] as const;
const FIELD_SEEDS: SeedColor[] = ["coral", "pink"];

export function GranaSections({ t }: { t: HomeCopy }) {
  const productCta = useProductCta();
  const { common } = useCopy();
  const p = t.product;
  const r = t.results;
  const [shop] = useShop();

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
            <div className="pstage">
              <div className="grain" aria-hidden="true" />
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
              <AppShot name="post" alt={p.screenAlt} />
            </div>
            <p className="shot-note cap">{t.screenNote}</p>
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
            {/* 좁은 화면에서는 옆으로 넘겨 본다. 키보드로도 넘길 수 있게 초점을 받는다. */}
            <ul className="dshots" tabIndex={0} aria-label={r.listLabel}>
              {r.screens.map((screen, i) => (
                <li key={screen.name}>
                  <h3>{screen.name}</h3>
                  <p>{screen.body}</p>
                  <AppShot name={DASH_SHOTS[i] ?? "done"} alt={screen.alt} />
                </li>
              ))}
            </ul>
          </div>
          <p className="shot-note cap">{t.screenNote}</p>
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
          <p className="field-note">
            {t.field.note}
            {/* 첫 화면에서 업종을 골랐으면 그 가게에 맞춘 한 줄을 붙인다. */}
            {shop && (
              <strong className="fn-you g-swap" key={shop}>
                {` ${t.shop.field[shop]}`}
              </strong>
            )}
          </p>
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
            {t.scope.stages.map((stage) => (
              <li key={stage.title} className={stage.when === t.scope.stages[0].when ? "now" : undefined}>
                <span className="nd" aria-hidden="true">
                  {stage.when === t.scope.stages[0].when ? <SeedImg color="red" face="happy" /> : null}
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

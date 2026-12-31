import type { CSSProperties } from "react";
import { LocaleLink } from "@/app/components/LocaleLink";
import { useCopy } from "@/app/i18n/useCopy";
import { useProductCta } from "@/app/components/page";
import type { Dictionary } from "@/content";
import { useShop } from "@/app/components/shop/shop";
import { GranaApp } from "./GranaApp";
import { BrLines, GRANA_MASCOT, seedSrc, type SeedColor } from "./assets";

type HomeCopy = Dictionary["home"];

/** 마지막 버튼 옆의 씨앗. 공식 PNG 원본을 CSS 로 줄여 쓴다. */
function CtaSeed({ color, face, at }: { color: SeedColor; face: "base" | "happy"; at: Record<string, string> }) {
  return (
    <span className="cs" style={at as CSSProperties}>
      <img src={seedSrc(color, face)} alt="" width={284} height={324} loading="lazy" decoding="async" />
    </span>
  );
}

export function GranaSections({ t }: { t: HomeCopy }) {
  const productCta = useProductCta();
  const { common } = useCopy();
  const [shop] = useShop();
  // 같은 상태끼리 묶어 상태 이름을 한 번만 적는다.
  const states = [...new Set(t.scope.stages.map((s) => s.when))];

  return (
    <>
      {/* 누구를 위한가 */}
      <section className="sx" id="who" aria-labelledby="who-h">
        <div className="sx-in who">
          <h2 id="who-h" className="sx-title">
            <BrLines lines={t.who.title} />
          </h2>
          <dl className="who-list">
            {t.who.items.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 앱 화면 하나로 보는 가게의 하루 */}
      <GranaApp t={t} />

      {/* 비교 */}
      <section className="sx" id="compare" aria-labelledby="compare-h">
        <div className="sx-in">
          <h2 id="compare-h" className="sx-title">
            <BrLines lines={t.compare.title} />
          </h2>
          <p className="sx-sub">{t.compare.subtitle}</p>
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr">{t.compare.headKey}</span>
                </th>
                <th scope="col">{t.compare.headTool}</th>
                <th scope="col" className="us">
                  GRANA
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
      </section>

      {/* 현장에서 확인한 것 */}
      <section className="sx" id="field" aria-labelledby="field-h">
        <div className="sx-in">
          <h2 id="field-h" className="sx-title">
            <BrLines lines={t.field.title} />
          </h2>
          <div className="obs">
            {t.field.items.map((item) => (
              <article key={item.where} className="ob">
                <p>{item.body}</p>
                <p className="where">{item.where}</p>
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

      {/* 개발 현황과 로드맵: 있는 것은 실선, 시험 중은 점선, 다음은 옅은 선 */}
      <section className="sx" id="roadmap" aria-labelledby="roadmap-h">
        <div className="sx-in">
          <h2 id="roadmap-h" className="sx-title">
            <BrLines lines={t.scope.title} />
          </h2>
          <ol className="road">
            {states.map((when) => (
              <li key={when}>
                <h3>{when}</h3>
                {t.scope.stages
                  .filter((stage) => stage.when === when)
                  .map((stage) => (
                    <div key={stage.title}>
                      <h4>{stage.title}</h4>
                      <p>{stage.body}</p>
                    </div>
                  ))}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 마지막 CTA */}
      <section className="cta" id="cta" aria-labelledby="cta-h">
        <div className="cta-st" data-rv="">
          <div className="cta-copy">
            <h2 id="cta-h">
              {t.cta.titleLine1}
              <br className="mbr" /> {t.cta.titleLine2}
              <br />
              {t.cta.titleLine3}
            </h2>
            <p className="d">{t.cta.body}</p>
            <div className="ctas">
              <a className="g-b btn-white" {...productCta}>
                {common.cta.primary}
              </a>
              <LocaleLink className="g-b btn-line" to="/grant">
                {common.cta.diagnosis}
              </LocaleLink>
            </div>
            <p className="cta-line">{t.cta.line}</p>
          </div>
          <div className="cta-art" aria-hidden="true">
            <span className="ms">
              <img src={GRANA_MASCOT} alt="" width={484} height={544} loading="lazy" decoding="async" />
            </span>
            <CtaSeed color="light" face="happy" at={{ "--w": "64px", "--x": "14%", "--d2": "0ms" }} />
            <CtaSeed color="coral" face="happy" at={{ "--w": "78px", "--x": "76%", "--d2": "120ms" }} />
          </div>
        </div>
      </section>
    </>
  );
}

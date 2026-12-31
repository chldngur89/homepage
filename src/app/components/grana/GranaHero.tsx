import { LocaleLink } from "@/app/components/LocaleLink";
import { useCopy } from "@/app/i18n/useCopy";
import { useLocale } from "@/app/i18n/LocaleContext";
import { useProductCta } from "@/app/components/page";
import type { Dictionary } from "@/content";
import { cardFor, useShop, type ShopType } from "@/app/components/shop/shop";
import { BrLines, type SeedColor } from "./assets";

type HomeCopy = Dictionary["home"];

/**
 * 무대의 씨앗 하나. 위치·크기는 CSS(.s-a 등)가, 움직임은 granaMotion.ts 의
 * 루프 하나가 맡는다. data-* 는 그 루프가 읽는 출발 위치·깊이·등장 시각이다.
 */
function StageSeed({
  cls,
  color,
  depth,
  from,
  at,
  late,
}: {
  cls: string;
  color: SeedColor | "mascot";
  depth: number;
  from: string;
  at: number;
  late?: boolean;
}) {
  const mascot = color === "mascot";
  return (
    <div
      className={`g-seed ${cls}`}
      aria-hidden="true"
      data-d={depth}
      data-from={from}
      data-t={at}
      data-late={late ? "1" : undefined}
      data-mas={mascot ? "1" : undefined}
    >
      <span className="g-sh" />
      <span className="g-body">
        {mascot ? (
          <span className="g-face b fc-mascot" />
        ) : (
          <>
            <span className={`g-face b fc-${color}-b`} />
            <span className={`g-face h fc-${color}-h`} />
          </>
        )}
      </span>
    </div>
  );
}

/**
 * 첫 화면. 왼쪽은 한마디와 두 버튼, 오른쪽은 바로 눌러 볼 수 있는 데모 카드다.
 * 어느 화면 크기에서도 스크롤 전에 OK 가 보이게 한다(2026-12-31 사장님 선택).
 */
export function GranaHero({ t }: { t: HomeCopy }) {
  const productCta = useProductCta();
  const { common } = useCopy();
  const c = t.card;
  const locale = useLocale();
  // 고른 업종의 예시. 첫 그림(서버 HTML)은 늘 고르기 전 문구다.
  const [shop, choose] = useShop();
  const k = cardFor(t, shop);
  const swap = shop ?? "base";

  return (
    <section className="g-hero" aria-labelledby="hero-h">
      <div className="g-hin">
        <div className="g-copy">
          <h1 id="hero-h">
            <span className="ln">{t.hero.titleLine1}</span>
            <span className="ln">{t.hero.titleLine2}</span>
          </h1>
          <p className="g-lede">{t.hero.bodyLine1}</p>
          <div className="g-ctas">
            <a className="g-b g-b1" {...productCta}>
              {common.cta.primary}
            </a>
            <LocaleLink className="g-b g-b2" to="/grant">
              {common.cta.diagnosis}
            </LocaleLink>
          </div>
        </div>

        <div className="g-floor">
          <StageSeed cls="mas s-m" color="mascot" depth={0.7} from="0,90,0" at={0.22} />
          <StageSeed cls="s-d near" color="deep" depth={0.9} from="-160,60,-22" at={0.34} />
          <section className="g-card" aria-labelledby="gct" aria-describedby="gcs">
            <StageSeed cls="s-e" color="light" depth={0.6} from="30,-320,30" at={0.9} late />
            <div className="g-ctop">
              <span className="g-ttl">{c.title}</span>
              <span className="g-when tnum">{c.when}</span>
              <span className="g-demo">{c.badge}</span>
            </div>
            {/* 어떤 가게인지 고르면 아래 할 일이 그 업종 예시로 바뀐다. 다시 누르면 처음으로. */}
            <div className="g-shop" role="group" aria-label={t.shop.question} data-lang={locale}>
              <span className="q" aria-hidden="true">
                {t.shop.question}
              </span>
              {t.shop.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="g-shopc"
                  aria-pressed={shop === o.id}
                  onClick={() => choose(shop === o.id ? null : (o.id as ShopType))}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <h2 className="g-task g-swap" id="gct" key={`t-${swap}`}>
              {k.taskBefore}
              <b>{k.taskStrong}</b>
              {k.taskAfter}
            </h2>
            <p className="g-poster g-swap" aria-hidden="true" key={`a-${swap}`}>
              <BrLines lines={k.art} />
            </p>
            <p className="g-state">
              {c.chips.map((chip) => (
                <span key={chip}>{chip}</span>
              ))}
              <span className="ok" hidden data-okst="">
                {c.approvedChip}
              </span>
            </p>
            <div className="g-act">
              <button className="g-ok" type="button" aria-pressed="false" data-ok="">
                <span className="b">{c.ok}</span>
                <span className="a">{c.okDone}</span>
              </button>
              <div className="g-stw">
                <p className="g-status" id="gcs" aria-live="polite">
                  {c.status}
                </p>
                {/* OK 다음에 할 일. 사이트의 행동 버튼 이름(시연하기)을 그대로 쓴다. */}
                <a className="g-next" {...productCta} hidden data-next="">
                  {common.cta.primary}
                </a>
              </div>
              <button className="g-again" type="button" hidden data-again="">
                {c.again}
              </button>
            </div>
          </section>
        </div>

        <div className="g-note">
          <p>{t.hero.bodyLine2}</p>
          <p>{common.cta.note}</p>
        </div>

        <button className="g-pause" type="button" aria-pressed="false" hidden>
          <svg className="pa" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
            <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
          </svg>
          <svg className="pl" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5z" fill="currentColor" />
          </svg>
          <span className="t">{t.motion.pause}</span>
        </button>
      </div>
    </section>
  );
}

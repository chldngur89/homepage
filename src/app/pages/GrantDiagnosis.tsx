import { useEffect, useRef, useState, type FormEvent } from "react";
import { PageHero, SHELL, useProductCta } from "@/app/components/page";
import {
  AGES,
  INDUSTRIES,
  REGIONS,
  ageLabel,
  daysBetween,
  matchNotices,
  mentioned,
  todayInKorea,
  type AgeId,
  type IndustryId,
  type Notice,
  type Shop,
} from "@/app/components/grant/matchNotices";
import { useCopy } from "@/app/i18n/useCopy";
import { grantIndustryFor, grantTitleFor, useShop } from "@/app/components/shop/shop";

const KSTARTUP_LIST = "https://www.k-startup.go.kr/web/contents/bizpbanc-ongoing.do";
const MAX_CARDS = 5;
/** 목록을 받은 지 이만큼 지나면 새 공고가 빠졌을 수 있다고 알린다. */
const STALE_DAYS = 14;

const BUTTON = "flex min-h-12 items-center justify-center rounded-[10px] px-5 py-2.5 text-[15.5px] font-semibold";
const LEGEND = "text-[16px] font-semibold text-ink";

type GrantData = { updatedOn: string; notices: Notice[] };
type Result = { shop: Shop; today: string; updatedOn: string; direct: Notice[]; general: Notice[] };

function Choice<T extends string>({ name, legend, options, value, onChange }: {
  name: string;
  legend: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className={LEGEND}>{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.id}
            className="press flex min-h-11 cursor-pointer items-center rounded-[10px] border border-line-2 bg-surface px-4 text-[15px] font-semibold text-ink transition-[background-color,border-color,color,transform] duration-150 has-[:checked]:border-ink has-[:checked]:bg-invert has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand"
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function NoticeCard({ notice, shop, today }: { notice: Notice; shop: Shop; today: string }) {
  const left = daysBetween(today, notice.deadline);
  const words = mentioned(shop, notice);
  const [, month, day] = notice.deadline.split("-").map(Number);
  return (
    <li className="rounded-[14px] border border-line-2 bg-surface p-5">
      <p className="text-[13.5px] font-semibold text-brand">
        {left === 0 ? "오늘 마감" : `${month}월 ${day}일 마감 · ${left}일 남음`}
      </p>
      <h3 className="mt-1.5 text-[17.5px] font-semibold leading-[1.5]">{notice.title}</h3>
      <p className="mt-2 text-[14.5px] leading-[1.7] text-ink-2">
        {[notice.region, notice.kind, ageLabel(notice)].filter(Boolean).join(" · ")}
        {words.length > 0 ? (
          <>
            <br />
            공고 글에 {words.join(", ")} 관련 문구가 있습니다.
          </>
        ) : null}
      </p>
      <a
        href={notice.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${notice.title} 공고 원문 보기 (새 창)`}
        className="mt-3 inline-flex min-h-8 items-center text-[15px] font-semibold text-brand underline underline-offset-4"
      >
        공고 원문 보기
      </a>
    </li>
  );
}

/**
 * 무료 진단. 지역·업종·업력만 고르면 모집 중인 공고를 바로 골라 준다.
 *
 * 공고 목록은 `public/data/grants.json`(`scripts/update-grants.mjs` 가 만든다)
 * 이고 고르는 일은 브라우저 안에서 끝난다. 매장명·전화번호를 받지 않으므로
 * 저장하거나 보내는 정보가 없다.
 */
export default function GrantDiagnosis() {
  const productCta = useProductCta();
  const { common } = useCopy();
  const [ready, setReady] = useState(false);
  const [region, setRegion] = useState("");
  const [industry, setIndustry] = useState<IndustryId>("food");
  const [age, setAge] = useState<AgeId>("y0");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => setReady(true), []);
  // 홈에서 업종을 골랐으면 업종 칸을 그 값으로 채워 둔다. 고른 뒤에도 바꿀 수 있다.
  const [shop] = useShop();
  useEffect(() => {
    if (shop) setIndustry(grantIndustryFor(shop));
  }, [shop]);
  useEffect(() => {
    if (!result) return;
    resultHeading.current?.scrollIntoView({
      block: "start",
      // 움직임 줄이기 설정이면 바로 이동한다.
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    resultHeading.current?.focus({ preventScroll: true });
  }, [result]);

  // 답을 바꾸면 이전 결과를 치운다. 고른 조건과 다른 목록이 남지 않게 한다.
  const change = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setResult(null);
    setError("");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!region) {
      setError("매장이 있는 지역을 골라 주세요.");
      document.getElementById("grant-region")?.focus();
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/data/grants.json");
      if (!response.ok) throw new Error("grants_unavailable");
      const data = (await response.json()) as GrantData;
      const shop = { region, industry, age };
      const today = todayInKorea();
      setResult({ shop, today, updatedOn: data.updatedOn, ...matchNotices(shop, data.notices, today) });
    } catch {
      setError("공고 목록을 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="bg-ground">
      <PageHero
        eyebrow="무료 진단"
        titleLine1={grantTitleFor(shop)}
        titleLine2="지원사업 공고 찾기"
        body="지역, 업종, 업력만 고르면 지금 모집 중인 공고를 바로 골라 드립니다. 가입하지 않아도 되고, 매장 이름이나 전화번호를 묻지 않습니다."
      />

      <section aria-labelledby="grant-form-h" className="border-b border-line">
        <div className={`${SHELL} py-[clamp(40px,6vw,72px)]`}>
          <h2 id="grant-form-h" className="text-[clamp(23px,2.6vw,28px)] font-bold tracking-[-0.03em]">
            세 가지만 골라 주세요
          </h2>
          <noscript>
            <p className="mt-4 text-[16px] leading-[1.7] text-ink-2">
              진단에는 브라우저의 자바스크립트가 필요합니다. 모집 중인 공고는{" "}
              <a href={KSTARTUP_LIST} className="font-semibold text-brand underline underline-offset-4">K-Startup</a>
              에서 바로 볼 수 있습니다.
            </p>
          </noscript>
          <form onSubmit={submit} noValidate className="mt-8 max-w-[640px]">
            <fieldset disabled={!ready} className="grid gap-8">
              <legend className="sr-only">무료 진단 조건</legend>
              <div>
                <label htmlFor="grant-region" className={LEGEND}>매장이 있는 지역</label>
                <span className="relative mt-3 block max-w-[280px]">
                  <select
                    id="grant-region"
                    value={region}
                    onChange={(event) => change(setRegion)(event.target.value)}
                    aria-invalid={error && !region ? true : undefined}
                    aria-describedby={error ? "grant-error" : undefined}
                    className="h-12 w-full appearance-none rounded-[10px] border border-line-2 bg-surface px-4 pr-11 text-[16px] text-ink"
                  >
                    <option value="" disabled>지역을 골라 주세요</option>
                    {REGIONS.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                  <svg className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
              <Choice name="industry" legend="업종" options={INDUSTRIES} value={industry} onChange={change(setIndustry)} />
              <Choice name="age" legend="매장을 연 지" options={AGES} value={age} onChange={change(setAge)} />
              <div>
                {error ? <p id="grant-error" role="alert" className="mb-3 text-[15px] font-semibold text-brand">{error}</p> : null}
                <button type="submit" disabled={pending} className={`${BUTTON} w-full bg-invert text-white disabled:opacity-60 sm:w-auto sm:px-10`}>
                  {pending ? "찾는 중" : "맞는 공고 보기"}
                </button>
                <p className="mt-3 text-[13.5px] leading-[1.6] text-ink-3">고른 내용은 이 화면에서만 쓰고 저장하거나 보내지 않습니다.</p>
              </div>
            </fieldset>
          </form>
        </div>
      </section>

      {result ? <Results result={result} headingRef={resultHeading} /> : null}

      <section aria-labelledby="grant-next-h" className="border-b border-line bg-invert text-white">
        <div className={`${SHELL} py-[clamp(56px,7vw,88px)]`}>
          <h2 id="grant-next-h" className="max-w-[20em] text-[clamp(26px,3.6vw,40px)] font-bold leading-[1.25] tracking-[-0.035em]">
            공고는 사장님이, 홍보 준비는 GRANA가.
          </h2>
          <p className="mt-4 max-w-[34em] text-[16.5px] leading-[1.7] text-white/80">{common.cta.note}</p>
          <a {...productCta} className="press mt-8 inline-flex h-[52px] items-center rounded-[10px] bg-white px-6 text-[16px] font-semibold text-ink">
            {common.cta.primary}
          </a>
        </div>
      </section>
    </div>
  );
}

function Results({ result, headingRef }: { result: Result; headingRef: React.RefObject<HTMLHeadingElement> }) {
  const { shop, today, updatedOn, direct, general } = result;
  const total = direct.length + general.length;
  const [, month, day] = updatedOn.split("-").map(Number);
  const stale = daysBetween(updatedOn, today) > STALE_DAYS;
  const directCards = direct.slice(0, MAX_CARDS);
  const generalCards = general.slice(0, Math.max(3, MAX_CARDS - directCards.length));
  const title = direct.length > 0
    ? `먼저 볼 만한 공고 ${direct.length}건`
    : total > 0
      ? "업종을 직접 언급한 공고는 지금 없습니다"
      : "조건에 맞는 모집 중 공고가 지금은 없습니다";

  return (
    <section aria-labelledby="grant-result-h" className="border-b border-line bg-panel">
      <div className={`${SHELL} py-[clamp(40px,6vw,72px)]`}>
        <h2
          id="grant-result-h"
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-28 text-[clamp(24px,2.9vw,32px)] font-bold tracking-[-0.03em] outline-none"
        >
          {title}
        </h2>
        <p className="mt-3 max-w-[40em] text-[15.5px] leading-[1.7] text-ink-2">
          K-Startup 모집 중 공고를 {month}월 {day}일에 받은 목록입니다. 지원 대상인지는 공고 원문에서 꼭 확인해 주세요. GRANA가 대신 신청하지는 않습니다.
          {stale ? " 목록을 받은 지 시간이 지나 새 공고가 빠져 있을 수 있습니다." : ""}
        </p>

        {directCards.length > 0 ? (
          <ul className="mt-7 grid max-w-[760px] gap-3">
            {directCards.map((notice) => <NoticeCard key={notice.id} notice={notice} shop={shop} today={today} />)}
          </ul>
        ) : null}

        {generalCards.length > 0 ? (
          <div className="mt-10">
            <h3 className="text-[19px] font-semibold tracking-[-0.02em]">지역과 업력만 맞는 공고</h3>
            <p className="mt-2 max-w-[40em] text-[15px] leading-[1.7] text-ink-2">
              {general.length > generalCards.length ? `${general.length}건 중 마감이 가까운 ${generalCards.length}건입니다. ` : ""}
              업종 조건은 원문에서 확인해 주세요.
            </p>
            <ul className="mt-5 grid max-w-[760px] gap-3">
              {generalCards.map((notice) => <NoticeCard key={notice.id} notice={notice} shop={shop} today={today} />)}
            </ul>
          </div>
        ) : null}

        <div className="mt-10 max-w-[760px] border-t border-line pt-6">
          <h3 className="text-[17px] font-semibold">더 찾아보려면</h3>
          <p className="mt-2 text-[15px] leading-[1.7] text-ink-2">
            K-Startup은 창업 기업 공고가 중심입니다. 소상공인 정책자금과 지원사업은 아래에서도 확인해 주세요.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {[
              ["소상공인24", "https://www.sbiz24.kr/"],
              ["기업마당", "https://www.bizinfo.go.kr/"],
              ["K-Startup 전체 공고", KSTARTUP_LIST],
            ].map(([label, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center text-[15px] font-semibold text-brand underline underline-offset-4">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

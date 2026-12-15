import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { PageHero, SHELL } from "@/app/components/page";
import { LocaleLink } from "@/app/components/LocaleLink";
import { APP_URLS } from "@/app/config/apps";
import { GRANT_API_BASE, GRANT_OPEN } from "@/app/config/grantService";

const INDUSTRIES = ["일반음식점", "휴게음식점", "제과점", "기타"] as const;
const REGIONS = ["고양시", "은평구"] as const;
const TENURE = [
  { id: "ready", label: "지금 준비 중", yearsAgo: 0 },
  { id: "under3", label: "3년 미만", yearsAgo: 1 },
  { id: "mid", label: "3~7년", yearsAgo: 4 },
  { id: "over", label: "7년 넘음", yearsAgo: 8 },
] as const;

const FIELD =
  "mt-2 w-full rounded-[10px] border border-line-2 bg-surface px-4 py-3 text-[16px] leading-[1.5] text-ink";
const LABEL = "block text-[14px] font-semibold text-ink";

type Industry = (typeof INDUSTRIES)[number];
type TenureId = (typeof TENURE)[number]["id"];
type Notice = { title: string; url: string; deadline_on: string; why: string };
type Verdict = "apply" | "check" | "none";
type Preview = {
  notices: Notice[];
  headcount_note: string;
  verdict: Verdict;
  source: string;
};

function openYear(tenure: TenureId) {
  const yearsAgo = TENURE.find((item) => item.id === tenure)?.yearsAgo ?? 0;
  return new Date().getFullYear() - yearsAgo;
}

function appStartUrl(leadId: string) {
  const base = APP_URLS.cmo.replace(/\/$/, "");
  return `${base}/?start=1&lead=${encodeURIComponent(leadId)}`;
}

function verdictCopy(verdict: Verdict) {
  if (verdict === "none") return "이번 조건에는 맞는 모집 중 공고가 없습니다.";
  if (verdict === "check") return "확인이 필요합니다. 이 목록만으로 대상이라고 보지 않습니다.";
  return "신청 페이지를 확인하세요.";
}

function chipClass(on: boolean) {
  return on
    ? "rounded-[10px] bg-invert px-4 py-2 text-[15px] font-semibold text-white"
    : "rounded-[10px] border border-line-2 bg-surface px-4 py-2 text-[15px] font-semibold text-ink";
}

/**
 * 서버가 연결되지 않은 동안의 화면. 입력을 다 받은 뒤에 안 된다고 말하지
 * 않도록, 양식을 아예 보여주지 않고 지금 공고를 볼 수 있는 곳을 알려준다.
 */
export function GrantClosed() {
  return (
    <div className="bg-ground">
      <PageHero
        eyebrow="기업 진단"
        titleLine1="매장에 맞는 공고 찾기를"
        titleLine2="준비하고 있습니다"
        body="업종, 시·군·구, 업력, 직원 수로 모집 중인 지원사업 공고를 골라 드리는 기능입니다. 아직 열지 않아 매장 정보를 받지 않습니다."
      />
      <section aria-labelledby="grant-now-h" className="border-b border-line">
        <div className={`${SHELL} py-[clamp(40px,6vw,72px)]`}>
          <h2 id="grant-now-h" className="text-[clamp(23px,2.6vw,28px)] font-bold tracking-[-0.03em]">
            지금 공고를 찾고 계신가요?
          </h2>
          <p className="mt-3 max-w-[34em] text-[16px] leading-[1.7] text-ink-2">
            모집 중인 공고는 창업지원포털 K-Startup에서 바로 확인할 수 있습니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://www.k-startup.go.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center rounded-[10px] bg-invert px-5 text-[15.5px] font-semibold text-white"
            >
              K-Startup에서 공고 보기
            </a>
            <LocaleLink
              to="/contact"
              className="flex h-12 items-center justify-center rounded-[10px] border border-line-2 px-5 text-[15.5px] font-semibold"
            >
              GRANA에 문의하기
            </LocaleLink>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function GrantDiagnosis() {
  return GRANT_OPEN ? <GrantForm /> : <GrantClosed />;
}

function GrantForm() {
  const [params] = useSearchParams();
  const src = useMemo(() => params.get("src") || "", [params]);
  const [step, setStep] = useState<"shop" | "result" | "alert">("shop");
  const [storeName, setStoreName] = useState("");
  const [region, setRegion] = useState("고양시");
  const [industry, setIndustry] = useState<Industry>("일반음식점");
  const [keyword, setKeyword] = useState("");
  const [tenure, setTenure] = useState<TenureId>("under3");
  const [underFive, setUnderFive] = useState(true);
  const [phone, setPhone] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [ad, setAd] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [leadId, setLeadId] = useState("");
  const [sendNote, setSendNote] = useState("");

  const shopBody = () => ({
    region,
    industry,
    industry_keyword: industry === "기타" ? keyword.trim() : "",
    open_year: openYear(tenure),
    employees: underFive ? 3 : 5,
  });

  const findNotices = async () => {
    setError("");
    if (industry === "기타" && keyword.trim().length < 2) {
      setError("기타 업종은 공고에서 찾을 단어를 두 글자 이상 적어 주세요.");
      return;
    }
    const base = GRANT_API_BASE;
    if (!base) {
      setError("진단 서버 주소가 아직 연결되어 있지 않습니다.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`${base}/api/v1/public/diagnosis/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shopBody()),
      });
      if (!response.ok) {
        setError("지역과 업종을 다시 확인해 주세요.");
        return;
      }
      setPreview((await response.json()) as Preview);
      setStep("result");
    } catch {
      setError("진단 서버에 연결하지 못했습니다.");
    } finally {
      setPending(false);
    }
  };

  const openApp = async () => {
    setError("");
    if (!storeName.trim()) {
      setError("매장명을 적어 주세요.");
      return;
    }
    if (!privacy) {
      setError("앱으로 넘기려면 개인정보 수집·이용 동의가 필요합니다.");
      return;
    }
    const base = GRANT_API_BASE;
    if (!base) {
      setError("진단 서버 주소가 아직 연결되어 있지 않습니다.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`${base}/api/v1/public/diagnosis/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...shopBody(), store_name: storeName.trim(), privacy_consent: true, src }),
      });
      if (!response.ok) {
        setError("매장명을 다시 확인해 주세요.");
        return;
      }
      const saved = (await response.json()) as { lead_id: string };
      window.location.assign(appStartUrl(saved.lead_id));
    } catch {
      setError("진단 서버에 연결하지 못했습니다.");
    } finally {
      setPending(false);
    }
  };

  const saveAlert = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const base = GRANT_API_BASE;
    if (!base) {
      setError("진단 서버 주소가 아직 연결되어 있지 않습니다.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`${base}/api/v1/public/diagnosis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...shopBody(),
          store_name: storeName.trim(),
          phone,
          privacy_consent: privacy,
          ad_consent: ad,
          src,
        }),
      });
      if (!response.ok) {
        setError("매장명, 휴대폰 번호, 필수 동의를 다시 확인해 주세요.");
        return;
      }
      const saved = (await response.json()) as {
        lead_id: string;
        notification: { status: string; send_at: string };
      };
      const when = saved.notification.send_at.slice(0, 16).replace("T", " ");
      setLeadId(saved.lead_id);
      setSendNote(
        saved.notification.status === "held"
          ? `결과 알림은 ${when} 이후에 나갑니다. 밤 10시부터 아침 6시에는 보내지 않습니다.`
          : "결과 알림은 지금 보낼 수 있는 시간입니다. 밤 10시부터 아침 6시에는 나가지 않습니다.",
      );
    } catch {
      setError("진단 서버에 연결하지 못했습니다.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="bg-ground">
      <PageHero
        eyebrow="기업 진단"
        titleLine1="매장이 볼 수 있는"
        titleLine2="모집 중 공고를 고릅니다"
        body="업종, 시·군·구, 업력, 직원 수 네 가지로 고릅니다. 신청은 공고 페이지에서 하고, 홍보 초안은 결과를 본 뒤에 앱에서 시작합니다."
      />
      <section className="border-b border-line">
        <div className={`${SHELL} py-[clamp(40px,6vw,72px)]`}>
          {step === "shop" ? (
            <div className="grid max-w-[640px] gap-6">
              <label className={LABEL}>
                매장명
                <input className={FIELD} required value={storeName} onChange={(event) => setStoreName(event.target.value)} />
              </label>
              <div>
                <p className={LABEL}>업종</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {INDUSTRIES.map((item) => (
                    <button key={item} type="button" aria-pressed={industry === item} className={chipClass(industry === item)} onClick={() => setIndustry(item)}>
                      {item}
                    </button>
                  ))}
                </div>
                {industry === "기타" ? (
                  <label className={`${LABEL} mt-3`}>
                    공고에서 찾을 단어
                    <input className={FIELD} value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="예: 소프트웨어" />
                  </label>
                ) : null}
              </div>
              <div>
                <p className={LABEL}>시·군·구</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {REGIONS.map((item) => (
                    <button key={item} type="button" aria-pressed={region === item} className={chipClass(region === item)} onClick={() => setRegion(item)}>
                      {item}
                    </button>
                  ))}
                </div>
                <input className={FIELD} aria-label="시·군·구 직접 입력" value={region} onChange={(event) => setRegion(event.target.value)} placeholder="고양시, 은평구, 서울 강남구" />
              </div>
              <div>
                <p className={LABEL}>업력</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TENURE.map((item) => (
                    <button key={item.id} type="button" aria-pressed={tenure === item.id} className={chipClass(tenure === item.id)} onClick={() => setTenure(item.id)}>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className={LABEL}>상시 직원이 5명 미만입니다</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" aria-pressed={underFive} className={chipClass(underFive)} onClick={() => setUnderFive(true)}>예</button>
                  <button type="button" aria-pressed={!underFive} className={chipClass(!underFive)} onClick={() => setUnderFive(false)}>아니오</button>
                </div>
              </div>
              {error ? <p className="text-[15px] text-ink">{error}</p> : null}
              <button
                type="button"
                disabled={pending || !storeName.trim() || !region.trim()}
                onClick={findNotices}
                className="flex h-12 items-center justify-center rounded-[10px] bg-invert text-[15.5px] font-semibold text-white disabled:opacity-60"
              >
                {pending ? "찾는 중" : "공고 보기"}
              </button>
            </div>
          ) : null}

          {step === "result" && preview ? (
            <div className="max-w-[640px]">
              <h2 className="text-[28px] font-bold tracking-[-0.03em]">{verdictCopy(preview.verdict)}</h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-ink-2">출처는 {preview.source} 모집 중 공고입니다. 최대 5개, 마감이 가까운 순입니다.</p>
              {preview.headcount_note ? <p className="mt-3 text-[16px] leading-[1.6] text-ink-2">{preview.headcount_note}</p> : null}
              {preview.notices.length > 0 ? (
                <ul className="mt-6 grid gap-3">
                  {preview.notices.map((notice) => (
                    <li key={notice.url} className="rounded-[14px] border border-line-2 bg-surface p-5">
                      <p className="text-[18px] font-semibold">{notice.title}</p>
                      <p className="mt-2 text-[15px] leading-[1.6] text-ink-2">{notice.why}</p>
                      <a href={notice.url} className="mt-3 inline-flex text-[15px] font-semibold text-brand">
                        {preview.verdict === "apply" ? "신청 페이지 보기" : "공고 원문 보기"}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <label className="mt-6 flex items-start gap-3 text-[15px] leading-[1.55]">
                <input type="checkbox" className="mt-1" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} />
                <span>[필수] 앱으로 넘기거나 알림을 받으려면 개인정보 수집·이용에 동의합니다. 매장명, 지역, 업종, 업력, 직원 수를 1년 보관합니다.</span>
              </label>
              {error ? <p className="mt-3 text-[15px] text-ink">{error}</p> : null}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" disabled={pending} onClick={openApp} className="flex h-12 items-center justify-center rounded-[10px] bg-invert px-5 text-[15.5px] font-semibold text-white disabled:opacity-60">
                  이 매장으로 홍보 초안 만들기
                </button>
                <button type="button" onClick={() => { setError(""); setStep("alert"); }} className="flex h-12 items-center justify-center rounded-[10px] border border-line-2 px-5 text-[15.5px] font-semibold">
                  결과 알림 받기
                </button>
              </div>
              <p className="mt-4 text-[13px] leading-[1.6] text-ink-3">상품명과 가격은 앱에서 직접 적습니다. 게시는 앱에서 승인한 뒤에만 합니다. 전화번호는 앱 주소에 넣지 않습니다.</p>
              <button type="button" className="mt-4 text-[14px] font-semibold text-ink-2" onClick={() => setStep("shop")}>조건을 다시 고르기</button>
            </div>
          ) : null}

          {step === "alert" ? (
            <form onSubmit={saveAlert} className="grid max-w-[640px] gap-4">
              {sendNote ? (
                <div>
                  <p className="text-[16px] leading-[1.6]">{sendNote}</p>
                  {leadId ? (
                    <a href={appStartUrl(leadId)} className="mt-4 inline-flex h-12 items-center rounded-[10px] bg-invert px-5 text-[15.5px] font-semibold text-white">
                      이 매장으로 홍보 초안 만들기
                    </a>
                  ) : null}
                </div>
              ) : (
                <>
                  <label className={LABEL}>
                    휴대폰 번호
                    <input className={FIELD} required inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={phone} onChange={(event) => setPhone(event.target.value)} />
                  </label>
                  <label className="flex items-start gap-3 text-[15px] leading-[1.55]">
                    <input type="checkbox" className="mt-1" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} required />
                    <span>[필수] 개인정보 수집·이용에 동의합니다. 결과 안내를 위해 휴대폰 번호를 함께 1년 보관합니다.</span>
                  </label>
                  <label className="flex items-start gap-3 text-[15px] leading-[1.55]">
                    <input type="checkbox" className="mt-1" checked={ad} onChange={(event) => setAd(event.target.checked)} />
                    <span>[선택] 광고성 정보 수신에 동의합니다. 동의하지 않아도 진단 결과는 받을 수 있습니다. 광고는 오후 9시부터 다음 날 오전 8시 전에 보내지 않습니다.</span>
                  </label>
                  {error ? <p className="text-[15px] text-ink">{error}</p> : null}
                  <button type="submit" disabled={pending || !privacy} className="flex h-12 items-center justify-center rounded-[10px] bg-invert text-[15.5px] font-semibold text-white disabled:opacity-60">
                    {pending ? "저장 중" : "알림 신청"}
                  </button>
                </>
              )}
            </form>
          ) : null}
        </div>
      </section>
    </div>
  );
}

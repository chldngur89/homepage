import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "@/content/ko/contact";
import {
  INDUSTRY_OPTIONS,
  buildDemoRequestPayload,
  buildDemoRequestText,
  demoRequestMailto,
  readCampaignAttribution,
  sendDemoRequest,
  usableFormId,
  type DemoRequestFields,
} from "./demoRequest";

const FIELD =
  "mt-2 w-full rounded-xl border border-line-2 bg-surface px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-3";
const LABEL = "block text-sm font-semibold text-ink";
const BUTTON =
  "inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-base font-semibold disabled:cursor-wait disabled:opacity-60";

const INITIAL_FIELDS: DemoRequestFields = {
  name: "",
  email: "",
  industry: "",
  storeName: "",
  region: "",
  help: "",
  consent: false,
};

export default function DemoRequestForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const pendingRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [status, setStatus] = useState<"idle" | "sending" | "received" | "email" | "error">("idle");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [copyText, setCopyText] = useState("");
  const formId = usableFormId(import.meta.env.VITE_FORMSPREE_FORM_ID);
  const disabled = !ready || status === "sending";

  // Prerendered fields stay inert until the submit handler is attached. A plain
  // email link below remains available when JavaScript is disabled.
  useEffect(() => setReady(true), []);

  const update = (key: keyof DemoRequestFields, value: string | boolean) => {
    setFields((current) => ({ ...current, [key]: value }));
    setCopyStatus("idle");
    if (status === "email" || status === "error") setStatus("idle");
  };

  // Read only the four campaign parameters at the moment of submission. No personal
  // details are persisted to browser storage, and this path is never run during SSR.
  const attribution = () => readCampaignAttribution(window.location.search);
  const applicationText = () => buildDemoRequestText(fields, attribution());

  const openEmail = () => {
    if (!ready || pendingRef.current || !formRef.current?.reportValidity()) return;
    window.location.href = demoRequestMailto(CONTACT_EMAIL, applicationText());
    setStatus("email");
  };

  const copyApplication = async () => {
    if (!ready || pendingRef.current || !formRef.current?.reportValidity()) return;
    const text = applicationText();
    setCopyText(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready || pendingRef.current || !event.currentTarget.reportValidity()) return;
    if (!formId) {
      openEmail();
      return;
    }
    pendingRef.current = true;
    setStatus("sending");
    try {
      await sendDemoRequest(formId, buildDemoRequestPayload(fields, attribution()));
      setStatus("received");
    } catch {
      setStatus("error");
    } finally {
      pendingRef.current = false;
    }
  };

  if (status === "received") {
    return (
      <div role="status" className="rounded-2xl border border-line bg-surface p-7 sm:p-9">
        <p className="text-sm font-semibold text-brand">시연 신청 접수</p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">신청 내용을 받았습니다.</h3>
        <p className="mt-4 text-base leading-relaxed text-ink-2">
          남겨주신 이메일로 매장 상황과 필요한 자료를 확인하겠습니다. 자료를 확인한 뒤 시연 방법과 일정을 함께 정합니다.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-ink-2">
          실제 매장 사진은 안내를 받은 뒤 공유해 주세요. 별도 이용 제안은 제공 범위를 확인한 다음 안내합니다.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={submit} className="rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-label="내 매장 자료로 시연 신청" aria-busy={status === "sending"}>
      <noscript>
        <div className="mb-5 rounded-xl border border-line bg-panel p-4 text-base leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">이메일로 시연을 신청해 주세요.</p>
          <p className="mt-2">현재 이 양식을 이용할 수 없습니다. 매장 업종과 도움받고 싶은 홍보 업무를 <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-semibold text-brand underline underline-offset-4">{CONTACT_EMAIL}</a>로 보내주세요. 메일 앱에서 직접 전송해야 신청이 전달됩니다.</p>
        </div>
      </noscript>
      <p className="text-sm leading-relaxed text-ink-2">필수 항목을 남겨주시면 매장 상황과 시연에 필요한 자료를 이메일로 확인합니다.</p>
      <fieldset disabled={disabled} className="mt-6 grid min-w-0 gap-5 disabled:opacity-70">
        <legend className="sr-only">시연 신청 정보</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={LABEL} htmlFor="demo-name">
            이름 <span className="font-normal text-ink-3">(필수)</span>
            <input id="demo-name" name="name" autoComplete="name" required pattern=".*\S.*" title="공백 외에 이름을 입력해 주세요." maxLength={80} value={fields.name} onChange={(event) => update("name", event.target.value)} className={FIELD} />
          </label>
          <label className={LABEL} htmlFor="demo-email">
            이메일 <span className="font-normal text-ink-3">(필수)</span>
            <input id="demo-email" name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={(event) => update("email", event.target.value)} className={FIELD} />
          </label>
        </div>

        <label className={LABEL} htmlFor="demo-industry">
          업종 <span className="font-normal text-ink-3">(필수)</span>
          <span className="relative block">
            <select id="demo-industry" name="industry" required value={fields.industry} onChange={(event) => update("industry", event.target.value)} className={`${FIELD} appearance-none pr-11`}>
              <option value="" disabled>업종을 선택해 주세요</option>
              {INDUSTRY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <svg className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 text-ink-2" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={LABEL} htmlFor="demo-store">
            매장명 <span className="font-normal text-ink-3">(선택)</span>
            <input id="demo-store" name="storeName" autoComplete="organization" maxLength={100} value={fields.storeName} onChange={(event) => update("storeName", event.target.value)} className={FIELD} />
          </label>
          <label className={LABEL} htmlFor="demo-region">
            지역 <span className="font-normal text-ink-3">(선택)</span>
            <input id="demo-region" name="region" maxLength={80} placeholder="예: 시·군·구까지" value={fields.region} onChange={(event) => update("region", event.target.value)} className={FIELD} />
          </label>
        </div>

        <label className={LABEL} htmlFor="demo-help">
          도움받고 싶은 홍보 업무 <span className="font-normal text-ink-3">(필수)</span>
          <textarea id="demo-help" name="help" required maxLength={1200} rows={4} placeholder="예: 신메뉴 사진은 있는데, 인스타그램 글과 영상을 준비하는 일이 부담이에요." value={fields.help} onChange={(event) => {
            event.target.setCustomValidity(event.target.value.trim() ? "" : "도움받고 싶은 업무를 입력해 주세요.");
            update("help", event.target.value);
          }} className={`${FIELD} resize-y`} aria-describedby="demo-material-note" />
        </label>
        <p id="demo-material-note" className="-mt-2 text-sm leading-relaxed text-ink-2">사진은 지금 첨부하지 않아도 됩니다. 고객 연락처나 민감한 정보는 적지 말아 주세요.</p>

        <label htmlFor="demo-consent" className="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
          <input id="demo-consent" name="consent" type="checkbox" required checked={fields.consent} onChange={(event) => update("consent", event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brand" />
          <span>시연 안내를 위해 이름·이메일·매장 정보·요청 내용을 전달하는 데 동의합니다. (필수) <a href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-4">개인정보처리방침</a></span>
        </label>
      </fieldset>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="submit" disabled={disabled} className={`${BUTTON} bg-invert text-white`}>
          {status === "sending" ? "신청 내용 보내는 중…" : formId ? "시연 신청 보내기" : "이메일로 시연 신청하기"}
        </button>
        <button type="button" onClick={copyApplication} disabled={disabled} className={`${BUTTON} border border-line bg-surface text-ink`}>신청 내용 복사하기</button>
      </div>

      {!formId && <p className="mt-4 text-sm leading-relaxed text-ink-2">메일 앱에 신청 초안이 열립니다. 메일 앱에서 직접 전송해야 신청이 전달됩니다.</p>}

      {status === "email" && (
        <div role="status" className="mt-5 rounded-xl border border-line bg-panel p-4 text-sm leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">메일 앱에서 전송을 마쳐 주세요.</p>
          <p className="mt-2">아직 신청 접수가 확인된 상태는 아닙니다. 메일 앱이 열리지 않으면 신청 내용을 복사해 <a className="break-all font-semibold underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>로 보내주세요.</p>
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="mt-5 rounded-xl border border-line bg-panel p-4 text-sm leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">접수를 확인하지 못했습니다.</p>
          <p className="mt-2">입력한 내용은 그대로 남아 있습니다. 다시 시도하거나 이메일로 신청해 주세요.</p>
          <button type="button" onClick={openEmail} className="mt-3 font-semibold text-brand underline underline-offset-4">이메일로 신청하기</button>
        </div>
      )}

      {copyStatus === "copied" && <p role="status" className="mt-4 text-sm leading-relaxed text-ink-2">신청 내용을 복사했습니다. <span className="break-all">{CONTACT_EMAIL}</span>로 이메일을 보내주세요. 복사만으로 신청이 접수되지는 않습니다.</p>}
      {copyStatus === "manual" && (
        <div className="mt-5">
          <p role="status" id="demo-copy-note" className="text-sm leading-relaxed text-ink-2">자동 복사를 사용할 수 없습니다. 아래 내용을 선택해 복사한 뒤 <span className="break-all">{CONTACT_EMAIL}</span>로 이메일을 보내주세요.</p>
          <label htmlFor="demo-copy" className="sr-only">직접 복사할 시연 신청 내용</label>
          <textarea id="demo-copy" readOnly value={copyText} rows={8} onFocus={(event) => event.target.select()} aria-describedby="demo-copy-note" className={`${FIELD} resize-y`} />
        </div>
      )}
    </form>
  );
}

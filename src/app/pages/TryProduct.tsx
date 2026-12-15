import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router";
import { SHELL } from "@/app/components/page";
import { APP_URLS } from "@/app/config/apps";
import { EMPTY_FACTS, EXAMPLE_FACTS, createProductDraft, draftFileName, validateFacts, validatePhoto, type ProductFacts, type PromotionDraft } from "@/app/components/trial/productDraft";
import { downloadBlob, loadPhoto, renderPromotionCard } from "@/app/components/trial/cardRenderer";

const inputClass = "mt-2 block w-full min-w-0 rounded-[10px] border border-line bg-surface px-3.5 py-3 text-base leading-relaxed text-ink focus:border-brand focus:outline-2 focus:outline-brand";
const primary = "inline-flex min-h-12 items-center justify-center rounded-[10px] bg-invert px-6 py-3 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40";
const secondary = "inline-flex min-h-11 items-center justify-center rounded-[10px] border border-line bg-surface px-4 py-2.5 text-base font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40";

export default function TryProduct() {
  const [hydrated, setHydrated] = useState(false);
  const [facts, setFacts] = useState<ProductFacts>({ ...EMPTY_FACTS });
  const [isExample, setIsExample] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [formError, setFormError] = useState("");
  const [draft, setDraft] = useState<PromotionDraft | null>(null);
  const [step, setStep] = useState<"input" | "review" | "save">("input");
  const [approved, setApproved] = useState(false);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardError, setCardError] = useState("");
  const [retry, setRetry] = useState(0);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState({ image: false, text: false });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const photoRequest = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => { setHydrated(true); }, []);
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);
  useEffect(() => {
    if (!draft || step === "input") return;
    let stale = false, resultUrl: string | null = null;
    setCardBusy(true); setCardError(""); setCardBlob(null); setCardUrl(null);
    renderPromotionCard(draft, photoUrl, isExample).then((blob) => {
      if (stale) return;
      resultUrl = URL.createObjectURL(blob); setCardUrl(resultUrl); setCardBlob(blob);
    }).catch((error: unknown) => {
      if (!stale) setCardError(error instanceof Error ? error.message : "이미지를 만들지 못했어요. 다시 시도해주세요.");
    }).finally(() => { if (!stale) setCardBusy(false); });
    return () => { stale = true; if (resultUrl) URL.revokeObjectURL(resultUrl); };
  }, [draft, photoUrl, isExample, retry, step === "input"]);
  useEffect(() => { if (hydrated) headingRef.current?.focus(); }, [step]);
  useEffect(() => () => { photoRequest.current += 1; }, []);

  function updateFact(key: keyof ProductFacts, value: string) {
    setFacts((current) => ({ ...current, [key]: value })); setFormError("");
  }
  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++photoRequest.current;
    setPhotoError("");
    const invalid = validatePhoto(file);
    if (invalid) { setPhotoError(invalid); event.target.value = ""; return; }
    setPhotoBusy(true);
    const url = URL.createObjectURL(file);
    try {
      await loadPhoto(url);
      if (request !== photoRequest.current) { URL.revokeObjectURL(url); return; }
      setPhotoUrl(url);
    } catch (error) {
      URL.revokeObjectURL(url);
      if (request === photoRequest.current) setPhotoError(error instanceof Error ? error.message : "사진을 읽지 못했어요. 다른 사진을 골라주세요.");
    } finally { if (request === photoRequest.current) setPhotoBusy(false); }
    if (fileInput.current) fileInput.current.value = "";
  }
  function useExample() {
    photoRequest.current += 1; setPhotoBusy(false); setPhotoUrl(null); setPhotoError("");
    setFacts({ ...EXAMPLE_FACTS }); setIsExample(true); setFormError("");
  }
  function startOver() {
    photoRequest.current += 1; setPhotoBusy(false); setPhotoUrl(null); setPhotoError("");
    setFacts({ ...EMPTY_FACTS }); setIsExample(false); setFormError(""); setDraft(null);
    setApproved(false); setStep("input"); setNotice(""); setSaved({ image: false, text: false });
  }
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || photoBusy) return;
    const error = validateFacts(facts); if (error) { setFormError(error); return; }
    setDraft(createProductDraft(facts, isExample)); setApproved(false); setSaved({ image: false, text: false }); setNotice(""); setStep("review");
  }
  function edit(key: keyof PromotionDraft, value: string) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    setApproved(false); setSaved({ image: false, text: false }); setNotice("");
  }
  function saveImage() {
    if (!draft || !approved || !cardBlob || cardBusy) return;
    try { downloadBlob(cardBlob, draftFileName(draft.headline, "png")); setSaved((old) => ({ ...old, image: true })); setNotice("이미지 다운로드를 요청했어요. 기기의 다운로드 폴더를 확인해주세요."); }
    catch { setNotice("다운로드를 시작하지 못했어요. 아래 이미지 원본을 열어 기기에 저장해주세요."); }
  }
  function saveText() {
    if (!draft || !approved) return;
    try { downloadBlob(new Blob([draft.caption], { type: "text/plain;charset=utf-8" }), draftFileName(draft.headline, "txt")); setSaved((old) => ({ ...old, text: true })); setNotice("게시글 파일 다운로드를 요청했어요. 기기의 다운로드 폴더를 확인해주세요."); }
    catch { setNotice("파일을 저장하지 못했어요. 게시글을 길게 눌러 직접 복사해주세요."); }
  }
  async function copyText() {
    if (!draft || !approved) return;
    try { await navigator.clipboard.writeText(draft.caption); setSaved((old) => ({ ...old, text: true })); setNotice("게시글을 복사했어요. 게시할 앱에서 붙여넣을 수 있어요."); }
    catch { setNotice("자동 복사를 사용할 수 없어요. 게시글을 직접 선택해 복사하거나 글 파일 저장을 눌러주세요."); }
  }
  const readyToApprove = !!draft?.headline.trim() && !!draft?.description.trim() && !!draft?.caption.trim();

  return <div className={`${SHELL} py-10 sm:py-14`}>
    <p className="text-sm font-semibold text-brand">가입 없이 무료 체험 · 기본 서식</p>
    <h1 className="mt-3 text-[clamp(30px,4vw,44px)] font-bold leading-tight tracking-tight">내 상품 홍보물 한 세트 만들기</h1>
    <p className="mt-4 max-w-[48em] text-base leading-[1.8] text-ink-2">상품명과 특징을 알려주시면 이미지 1장과 게시글 1개로 정리해 드려요. 내 사진과 입력한 내용으로 기본 서식을 채우며, 사진 속 내용이나 링크의 정보를 자동으로 읽지는 않아요.</p>
    <ol aria-label="체험 진행 단계" className="my-8 grid grid-cols-3 gap-2 text-center text-sm sm:text-base">
      {([['input', '상품 정보'], ['review', '수정·확인'], ['save', '저장·사용']] as const).map(([value, label], index) => <li key={value} aria-current={step === value ? "step" : undefined} className={`rounded-lg border px-2 py-3 ${step === value ? "border-brand bg-brand font-semibold text-white" : "border-line bg-surface text-ink-2"}`}>{index + 1}. {label}</li>)}
    </ol>
    <noscript><p className="rounded-xl border border-line p-5">체험에는 브라우저의 자바스크립트가 필요해요. 설정에서 켠 뒤 새로고침하거나 <Link to="/first-use" className="underline">이미 만들어진 결과</Link>를 먼저 확인해주세요.</p></noscript>
    {step === "input" ? <section aria-labelledby="trial-step-heading" className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <form method="post" onSubmit={create} className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
        <h2 id="trial-step-heading" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">어떤 상품을 홍보할까요?</h2>
        <p className="mt-2 text-base leading-relaxed text-ink-2">필수 입력은 상품명과 특징 두 가지예요.</p>
        <fieldset disabled={!hydrated} className="mt-6 space-y-5">
          <legend className="sr-only">홍보할 상품 정보</legend>
          <div><label htmlFor="trial-photo" className="font-semibold">상품 사진 <span className="font-normal text-ink-2">선택</span></label><input id="trial-photo" ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} aria-describedby="photo-help" className="mt-2 block w-full min-w-0 rounded-lg border border-line p-3 text-base file:mr-3 file:rounded-lg file:border-0 file:bg-panel file:px-3 file:py-2" /><p id="photo-help" className="mt-2 text-sm leading-relaxed text-ink-2">JPG·PNG·WEBP, 8MB 이하. 사진이 없어도 글 중심 카드로 만들 수 있어요. 사진은 서버에 전송하지 않아요.</p>
            {photoBusy && <p role="status" className="mt-2 text-sm text-brand">사진을 확인하고 있어요…</p>}
            {photoError && <p role="alert" className="mt-2 text-sm text-red-700">{photoError}</p>}
            {photoUrl && <div className="mt-3 flex items-center gap-4"><img src={photoUrl} alt="선택한 상품 사진" className="h-24 w-24 rounded-lg border border-line object-contain" /><button type="button" className={secondary} onClick={() => setPhotoUrl(null)}>사진 빼기</button></div>}
          </div>
          <div><label htmlFor="trial-link" className="font-semibold">상품 링크 <span className="font-normal text-ink-2">선택</span></label><input id="trial-link" type="url" value={facts.link} onChange={(e) => updateFact('link', e.target.value)} maxLength={1500} placeholder="https://내상품주소" className={inputClass} aria-describedby="link-help" /><p id="link-help" className="mt-2 text-sm leading-relaxed text-ink-2">게시글에 넣을 주소예요. 상품명·가격은 아래에서 직접 확인해주세요.</p></div>
          <div><label htmlFor="trial-name" className="font-semibold">상품명 <span className="text-brand">필수</span></label><input id="trial-name" required value={facts.name} onChange={(e) => updateFact('name', e.target.value)} maxLength={40} placeholder="예: 제주 감귤 3kg" className={inputClass} /></div>
          <div><label htmlFor="trial-description" className="font-semibold">알리고 싶은 특징 <span className="text-brand">필수</span></label><textarea id="trial-description" required value={facts.description} onChange={(e) => updateFact('description', e.target.value)} maxLength={120} rows={3} placeholder="예: 가족과 나누는 겨울 간식" className={inputClass} /><p className="mt-2 text-sm text-ink-2">직접 확인한 내용만 적어주세요. 원산지·할인·재고를 추측해서 넣지 않아요.</p></div>
          <details className="rounded-lg border border-line p-4" open={isExample || undefined}><summary className="cursor-pointer font-semibold">가격·매장명도 넣고 싶어요 <span className="font-normal text-ink-2">선택</span></summary><div className="mt-4 space-y-4"><div><label htmlFor="trial-price">확인한 가격과 조건</label><input id="trial-price" value={facts.price} onChange={(e) => updateFact('price', e.target.value)} maxLength={40} placeholder="예: 19,000원 · 배송비 별도" className={inputClass} /></div><div><label htmlFor="trial-store">매장·브랜드명</label><input id="trial-store" value={facts.store} onChange={(e) => updateFact('store', e.target.value)} maxLength={40} placeholder="예: 우리농장" className={inputClass} /></div></div></details>
          {isExample && <div className="rounded-lg bg-panel p-4 text-sm leading-relaxed"><strong>지금은 예시 상품입니다.</strong> 예시 문구는 결과에도 표시됩니다. 내 상품으로 만들려면 <button type="button" onClick={startOver} className="font-semibold underline">예시 지우고 시작하기</button>를 눌러주세요.</div>}
          {formError && <p role="alert" className="text-base text-red-700">{formError}</p>}
          <button disabled={!hydrated || photoBusy} type="submit" className={`${primary} w-full`}>{photoBusy ? "사진 확인 중…" : "홍보물 한 세트 만들기"}</button>
        </fieldset>
      </form>
      <aside className="min-w-0 rounded-2xl bg-panel p-5 sm:p-8">
        <h2 className="text-xl font-semibold">아직 준비된 자료가 없어도 괜찮아요.</h2>
        <p className="mt-3 text-base leading-[1.8] text-ink-2">감귤 예시로 만들어보고, 어떤 결과를 받는지 먼저 확인해보세요.</p>
        <button type="button" disabled={!hydrated} onClick={useExample} className={`${secondary} mt-5`}>예시 상품 넣어보기</button>
        <h3 className="mt-9 text-lg font-semibold">완료하면 받는 것</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-2"><li>상품 홍보 이미지 1장 · PNG</li><li>수정 가능한 게시글 1개 · 복사 또는 TXT</li></ul>
        <p className="mt-6 text-sm leading-[1.8] text-ink-2">계정 연결이나 결제는 필요 없어요. 자료는 이 화면을 닫으면 사라지므로, 완성한 결과를 기기에 저장해주세요.</p>
        <p className="mt-4 text-sm leading-[1.8] text-ink-2">이 체험에서는 영상 제작이나 자동 게시를 하지 않아요. 결과를 확인한 뒤 직접 사용할 수 있습니다.</p>
      </aside>
    </section> : draft && <section aria-labelledby="trial-step-heading">
      <h2 id="trial-step-heading" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">{step === 'review' ? '상품 정보가 맞는지 확인해주세요.' : '완성한 홍보물을 저장하세요.'}</h2>
      <p className="mt-2 text-base leading-relaxed text-ink-2">{step === 'review' ? '이미지와 게시글은 각각 수정할 수 있어요. 고친 내용은 바로 미리보기에 반영됩니다.' : '외부에 게시되지 않았어요. 저장한 이미지와 게시글을 원하는 채널에서 직접 사용할 수 있어요.'}</p>
      {isExample && <p className="mt-4 rounded-lg bg-panel p-4 text-sm font-semibold">체험 예시입니다. 이 상품·가격은 실제 판매 정보가 아닙니다.</p>}
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-7">
          <h3 className="text-lg font-semibold">홍보 이미지</h3>
          <div aria-busy={cardBusy} className="relative mt-4 min-h-32 rounded-lg border border-line bg-panel">
            {cardUrl ? <img src={cardUrl} alt={`${draft.headline} 홍보 카드 미리보기`} width={1080} height={1350} className="h-auto w-full rounded-lg" /> : <p role="status" className="p-8 text-center text-base text-ink-2">{cardBusy ? '이미지를 준비하고 있어요…' : '아래 안내를 확인해주세요.'}</p>}
          </div>
          {cardError && <div role="alert" className="mt-4 text-base leading-relaxed text-red-700"><p>{cardError}</p><button type="button" onClick={() => setRetry((n) => n + 1)} className={`${secondary} mt-3`}>이미지 다시 만들기</button></div>}
          <p className="mt-3 text-sm text-ink-2">1080 × 1350px · 사진 전체가 보이도록 배치해요.</p>
          {step === 'review' && <fieldset className="mt-5 space-y-4"><legend className="text-lg font-semibold">이미지 문구 수정</legend><div><label htmlFor="draft-headline">상품 제목</label><input id="draft-headline" value={draft.headline} onChange={(e) => edit('headline', e.target.value)} maxLength={40} className={inputClass} /></div><div><label htmlFor="draft-description">이미지 설명</label><textarea id="draft-description" value={draft.description} onChange={(e) => edit('description', e.target.value)} maxLength={120} rows={3} className={inputClass} /></div><div><label htmlFor="draft-price">가격과 조건</label><input id="draft-price" value={draft.price} onChange={(e) => edit('price', e.target.value)} maxLength={40} className={inputClass} /></div><div><label htmlFor="draft-store">매장·브랜드명</label><input id="draft-store" value={draft.store} onChange={(e) => edit('store', e.target.value)} maxLength={40} className={inputClass} /></div></fieldset>}
        </div>
        <div className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-7">
          <h3 className="text-lg font-semibold">게시글</h3><label htmlFor="draft-caption" className="mt-3 block text-sm text-ink-2">{step === 'review' ? '아래 문구를 직접 고칠 수 있어요.' : '복사가 안 되면 아래 글을 직접 선택해주세요.'}</label><textarea id="draft-caption" value={draft.caption} readOnly={step === 'save'} onChange={(e) => edit('caption', e.target.value)} maxLength={2200} rows={12} className={inputClass} />
          <p className="mt-2 text-sm text-ink-2">이미지와 게시글을 각각 확인해주세요. 이미지 문구를 수정해도 게시글은 자동으로 바뀌지 않아요.</p>
          {step === 'review' ? <div className="mt-7 border-t border-line pt-6"><label className="flex items-start gap-3 text-base leading-relaxed"><input type="checkbox" checked={approved} disabled={!readyToApprove || cardBusy} onChange={(e) => setApproved(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#4F6B5B]" /><span>이미지와 게시글의 상품명·가격·조건을 확인했어요.</span></label>{!readyToApprove && <p className="mt-3 text-sm text-red-700">상품 제목, 이미지 설명, 게시글을 비워두지 말아주세요.</p>}<button type="button" disabled={!approved || !readyToApprove || cardBusy} onClick={() => { setStep('save'); setNotice(''); }} className={`${primary} mt-5 w-full`}>확인했어요 · 저장하기</button><button type="button" onClick={() => { setStep('input'); setApproved(false); }} className={`${secondary} mt-3 w-full`}>상품 정보·사진 다시 고치기</button><p className="mt-3 text-sm leading-relaxed text-ink-2">앞 단계로 돌아가도 처음 입력한 정보와 사진은 유지돼요. 다시 만들면 현재 결과 수정 내용은 새 초안으로 바뀝니다.</p></div> : <div className="mt-7 border-t border-line pt-6">
            <button type="button" disabled={!cardBlob || cardBusy} onClick={saveImage} className={`${primary} w-full`}>이미지 PNG 저장</button>
            {cardUrl && <a href={cardUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block text-center text-sm text-brand underline underline-offset-4">저장이 안 되나요? 이미지 원본 열기</a>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2"><button type="button" onClick={copyText} className={secondary}>게시글 복사</button><button type="button" onClick={saveText} className={secondary}>글 파일 TXT 저장</button></div>
            <button type="button" onClick={() => { setStep('review'); setApproved(false); setNotice(''); }} className="mt-5 min-h-11 text-base font-semibold text-brand underline underline-offset-4">문구 더 수정하기</button>
            <p role="status" aria-live="polite" className="mt-3 min-h-12 text-sm leading-relaxed text-brand">{notice}</p>
            <h3 className="mt-5 text-lg font-semibold">이번에 확인한 결과</h3><ul className="mt-3 space-y-2 text-base text-ink-2"><li>이미지: {saved.image ? '다운로드 요청함 · 기기에서 확인해주세요' : cardBlob ? '미리보기 준비됨 · 저장할 수 있어요' : '준비되지 않음 · 다시 만들기를 눌러주세요'}</li><li>게시글: {saved.text ? '복사 또는 다운로드 요청함' : '문구 준비됨 · 복사하거나 저장하세요'}</li><li>게시: 직접 게시하기 전입니다</li></ul>
          </div>}
        </div>
      </div>
      {step === 'save' && <div className="mt-8 grid gap-8 rounded-2xl bg-panel p-5 sm:p-8 md:grid-cols-2"><div><h2 className="text-xl font-semibold">다음에는 직접 올려보세요.</h2><p className="mt-3 text-base leading-[1.8] text-ink-2">게시할 채널에 이미지를 첨부하고 게시글을 붙여넣으면 됩니다. 게시 전 줄바꿈과 상품 정보를 한 번 더 확인해주세요.</p><p className="mt-3 text-sm leading-relaxed text-ink-2">조회·클릭·문의·주문·매출은 아직 연결되지 않았어요. 다운로드가 판매 성과를 뜻하지는 않습니다.</p><button type="button" onClick={startOver} className={`${secondary} mt-5`}>다른 상품으로 다시 만들기</button></div><div><h2 className="text-xl font-semibold">내 매장에 맞춘 도움이 필요하다면</h2><p className="mt-3 text-base leading-[1.8] text-ink-2">영상 등 추가 제작이 필요하면 저장한 자료로 시연을 신청하세요. 추가 제작과 이용 범위는 별도로 안내합니다.</p><Link to="/first-use#demo-request" className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">내 매장 자료로 시연 신청</Link><p className="mt-3 text-sm text-ink-2"><a href={APP_URLS.cmo} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">기존 우리팀 앱 열기</a> · 저장한 자료를 준비해주세요.</p></div></div>}
    </section>}
    <p className="mt-8 text-sm leading-relaxed text-ink-3">이 체험은 기본 서식으로 홍보물을 만드는 무료 도구입니다. 외부 제작 서비스 호출·자동 게시·결제가 발생하지 않습니다. 입력 정보와 사진은 이 화면을 닫으면 사라집니다.</p>
  </div>;
}

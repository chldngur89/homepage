import { useCopy } from "@/app/i18n/useCopy";
import { LocaleLink } from "@/app/components/LocaleLink";
import { SHELL, Section, useProductCta } from "@/app/components/page";
import { firstCampaign } from "@/content/firstCampaign";
const heading = "text-[clamp(28px,3.6vw,40px)] font-semibold leading-[1.3] tracking-[-0.03em]";
const primary = "inline-flex min-h-12 items-center justify-center rounded-[10px] bg-invert px-6 py-3 text-base font-semibold text-white";
export default function Home() {
  const { home: t, common } = useCopy();
  const productCta = useProductCta();
  return <div className="bg-ground">
    <section aria-labelledby="hero-h" className="border-b border-line">
      <div className={`${SHELL} grid items-center gap-12 py-[clamp(48px,7vw,96px)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-16`}>
        <div>
          <p className="text-sm font-semibold leading-relaxed text-brand">{t.hero.eyebrow}</p>
          <h1 id="hero-h" className="mt-6 text-[clamp(36px,5vw,58px)] font-bold leading-[1.18] tracking-[-0.035em]">{t.hero.titleLine1}<br />{t.hero.titleLine2}</h1>
          <p className="mt-6 max-w-[32em] text-lg leading-[1.75] text-ink-2">{t.hero.body}</p>
          <a {...productCta} className={`${primary} mt-8`}>{common.cta.primary}</a>
          <p className="mt-4 text-sm leading-[1.75] text-ink-3">{t.hero.note}</p>
        </div>
        <figure className="mx-auto w-full max-w-[420px]">
          <div className="rounded-[18px] border border-line bg-surface p-7 shadow-[0_16px_48px_rgba(22,22,22,0.06)] sm:p-9">
            <p className="text-sm font-semibold text-brand">{t.hero.exampleLabel}</p>
            <div aria-hidden="true" className="my-6 flex aspect-[2/1] items-center justify-center rounded-xl bg-panel text-6xl">🍊</div>
            <p className="text-sm text-ink-2">{t.hero.exampleBrand}</p>
            <h2 className="mt-2 text-[28px] font-semibold tracking-tight">{t.hero.exampleName}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink-2">{t.hero.exampleBody}</p>
            <p className="mt-5 text-[24px] font-semibold text-brand">{t.hero.examplePrice}</p>
            <p className="mt-6 border-t border-line pt-4 text-sm leading-relaxed text-ink-3">{t.hero.exampleNote}</p>
          </div>
          <figcaption className="mt-4 text-sm leading-relaxed text-ink-3">{t.hero.caption}</figcaption>
        </figure>
      </div>
    </section>
    <Section id="steps-h">
      <p className="text-sm font-semibold text-brand">{t.steps.label}</p>
      <h2 id="steps-h" className={`${heading} mt-4`}>{t.steps.title}</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3">{t.steps.items.map((step) => <li key={step.title} className="border-t-2 border-brand pt-6"><h3 className="text-xl font-semibold">{step.title}</h3><p className="mt-3 text-base leading-[1.8] text-ink-2">{step.body}</p></li>)}</ol>
    </Section>
    <Section id="sample-h" tone="panel">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div><p className="text-sm font-semibold text-brand">{t.sample.label}</p><h2 id="sample-h" className={`${heading} mt-4`}>{t.sample.title}</h2><p className="mt-5 text-base leading-[1.8] text-ink-2">{t.sample.body}</p><LocaleLink to="/first-use" className="mt-6 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">{t.sample.link}</LocaleLink></div>
        <figure><img src={firstCampaign.assets.image} alt={t.sample.alt} width={1376} height={768} loading="lazy" className="h-auto w-full rounded-[14px] border border-line" /><figcaption className="mt-3 text-sm leading-relaxed text-ink-3">{t.sample.note}</figcaption></figure>
      </div>
    </Section>
    <Section id="scope-h"><div className="grid gap-10 md:grid-cols-2 md:gap-16">
      <div><h2 id="scope-h" className="text-2xl font-semibold">{t.scope.title}</h2><p className="mt-4 text-base leading-[1.8] text-ink-2">{t.scope.body}</p></div>
      <div><h3 className="text-2xl font-semibold">{t.scope.nextTitle}</h3><p className="mt-4 text-base leading-[1.8] text-ink-2">{t.scope.nextBody}</p><LocaleLink to="/first-use#demo-request" className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">{t.scope.link}</LocaleLink></div>
    </div></Section>
    <Section id="cta-h" tone="panel"><h2 id="cta-h" className={heading}>{t.cta.title}</h2><p className="mt-4 text-base leading-relaxed text-ink-2">{t.cta.body}</p><a {...productCta} className={`${primary} mt-7`}>{common.cta.primary}</a></Section>
  </div>;
}

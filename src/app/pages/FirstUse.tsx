import { SHELL, Section } from "@/app/components/page";
import DemoRequestForm from "@/app/components/campaign/DemoRequestForm";
import { firstCampaign as campaign } from "@/content/firstCampaign";

const heading = "text-[clamp(28px,3.5vw,40px)] font-semibold leading-[1.3] tracking-[-0.035em]";
const eyebrow = "text-sm font-semibold tracking-[0.08em] text-brand";

export default function FirstUse() {
  return (
    <div className="bg-ground">
      <section aria-labelledby="first-use-title" className="border-b border-line">
        <div className={`${SHELL} grid items-center gap-12 py-[clamp(48px,6vw,88px)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-20`}>
          <div>
            <p className={eyebrow}>GRANA의 첫 홍보 실험</p>
            <h1 id="first-use-title" className="mt-6 text-[clamp(36px,4.8vw,58px)] font-bold leading-[1.2] tracking-[-0.045em]">
              상품 정보에서<br />게시 전 미리보기까지.
            </h1>
            <p className="mt-7 max-w-[31em] text-lg leading-[1.8] text-ink-2">
              GRANA가 만든 결과로 GRANA를 소개합니다. 실제 앱에 감귤 상품 정보를 넣고,
              홍보 문구·이미지·10초 영상을 준비한 과정을 확인해 보세요.
            </p>
            <a href="#demo-request" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-[10px] bg-invert px-6 py-3 text-base font-semibold text-white">
              {campaign.cta}
            </a>
            <p className="mt-4 text-sm leading-[1.7] text-ink-3">카페·디저트 매장을 비롯해, 꾸준히 홍보할 상품이 있는 사장님과 함께합니다.</p>
            <div className="mt-9 border-t border-line pt-5 text-sm leading-[1.8] text-ink-2">
              <p className="font-semibold text-ink">GRANA 자체 제작 테스트</p>
              <p>아래 브랜드·상품·가격은 테스트 입력값입니다. 실제 고객의 판매나 매출 성과를 소개하는 사례는 아닙니다.</p>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-[340px]">
            <div className="overflow-hidden rounded-[20px] border border-line bg-invert p-2 shadow-[0_16px_48px_rgba(22,22,22,0.08)]">
              <video
                className="aspect-[9/16] w-full rounded-[14px] bg-invert object-contain"
                controls muted playsInline preload="metadata"
                aria-label="GRANA 앱에서 만든 감귤 홍보 영상"
                aria-describedby="first-use-video-description"
              >
                <source src={campaign.assets.video} type="video/mp4" />
                동영상 재생이 지원되지 않습니다. <a href={campaign.assets.video}>영상 파일 보기</a>
              </video>
            </div>
            <figcaption id="first-use-video-description" className="mt-4 text-sm leading-[1.7] text-ink-3">
              AI로 만든 가족 배경과 감귤 바구니를 보여주는 10초 세로 영상입니다. 앱에서 생성한 실제 결과 파일입니다.
            </figcaption>
          </figure>
        </div>
      </section>

      <Section id="first-use-process">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className={eyebrow}>어떤 정보를 넣었나요</p>
            <h2 id="first-use-process" className={`${heading} mt-4`}>시작은 네 가지<br />상품 정보였습니다.</h2>
            <dl className="mt-8 border-t-2 border-ink">
              {campaign.input.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[5rem_1fr] gap-4 border-b border-line py-4 text-base leading-[1.7]">
                  <dt className="text-ink-2">{label}</dt><dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-ink-3">자체 테스트 진행일 · {campaign.testedOn}</p>
          </div>
          <ol className="divide-y divide-line border-t border-line">
            {campaign.steps.map((step) => (
              <li key={step.title} className="py-6">
                <h3 className="text-xl font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-base leading-[1.8] text-ink-2">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="first-use-results" tone="panel">
        <p className={eyebrow}>앱에서 나온 결과</p>
        <h2 id="first-use-results" className={`${heading} mt-4`}>만든 뒤에는,<br />사장님이 확인합니다.</h2>
        <p className="mt-5 max-w-[42em] text-base leading-[1.8] text-ink-2">
          생성한 광고 이미지와 실제 앱의 게시 전 미리보기입니다. 상품 정보가 맞는지,
          이미지와 문구를 그대로 사용해도 되는지 확인하고 수정할 부분을 정합니다.
        </p>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:gap-12">
          <figure>
            <img src={campaign.assets.image} alt="제주 감귤과 가족을 함께 표현한 GRANA의 AI 생성 광고 이미지" width={1376} height={768} loading="lazy" className="h-auto w-full rounded-[14px] border border-line-2" />
            <figcaption className="mt-4 text-sm leading-[1.7] text-ink-3">생성 이미지 1장 · 감귤과 가족 장면은 AI가 만든 광고 표현입니다.</figcaption>
            <div className="mt-8 rounded-[14px] border border-line bg-surface p-6">
              <h3 className="text-lg font-semibold">이번에 확인한 범위</h3>
              <p className="mt-3 text-base leading-[1.8] text-ink-2">
                상품 입력부터 문구·이미지·영상 생성, 네이버용 초안 확인까지 진행했습니다.
                실제 채널 게시와 고객 반응은 다음 단계에서 확인합니다.
              </p>
              <p className="mt-3 text-base leading-[1.8] text-ink-2">
                AI가 만든 내용은 게시 전에 검토합니다. 네이버 블로그는 준비한 자료를 확인한 뒤 직접 게시하는 방식입니다.
              </p>
            </div>
          </figure>
          <figure className="mx-auto w-full max-w-[280px]">
            <a href={campaign.assets.appPreview} target="_blank" rel="noopener noreferrer" aria-label="실제 앱 미리보기 화면 크게 보기">
              <img src={campaign.assets.appPreview} alt="GRANA 앱 안에서 감귤 홍보 제목과 문구, 10초 영상을 확인하는 실제 네이버 미리보기 화면" width={419} height={859} loading="lazy" className="h-auto w-full rounded-[14px] border border-line bg-surface shadow-sm" />
            </a>
            <figcaption className="mt-4 text-sm leading-[1.7] text-ink-3">실제 앱 화면 · 이미지를 누르면 크게 볼 수 있습니다. 네이버에 게시된 화면은 아닙니다.</figcaption>
          </figure>
        </div>
      </Section>

      <section id="demo-request" aria-labelledby="demo-request-title" className="scroll-mt-24 border-b border-line">
        <div className={`${SHELL} grid gap-12 py-[clamp(64px,7vw,96px)] lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
          <div>
            <p className={eyebrow}>다음 시연은 사장님 매장으로</p>
            <h2 id="demo-request-title" className={`${heading} mt-4`}>내 상품으로는<br />어떻게 나올까요?</h2>
            <p className="mt-6 text-base leading-[1.8] text-ink-2">
              매장에서 어떤 홍보를 준비하고 싶은지 알려주세요. 신청 내용을 확인하고,
              시연에 필요한 상품 정보와 사용할 자료를 함께 정합니다.
            </p>
            <ol className="mt-8 space-y-6">
              {[
                ["신청 내용 확인", "이메일로 필요한 자료와 시연 범위를 안내합니다."],
                ["자료 확인 후 시연", "사용해도 되는 상품 정보와 자료로 결과를 준비하고 함께 검토합니다."],
                ["이용 범위 상담", "계속 이용하고 싶으시면 필요한 작업과 비용을 별도로 안내합니다."],
              ].map(([title, body]) => (
                <li key={title} className="border-l-2 border-line pl-5">
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="mt-1 text-base leading-[1.7] text-ink-2">{body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm leading-[1.8] text-ink-3">신청만으로 결제나 채널 게시가 진행되지는 않습니다. 사진과 계정 비밀번호는 이 양식에서 받지 않습니다.</p>
          </div>
          <DemoRequestForm />
        </div>
      </section>
    </div>
  );
}

import type { IrContent } from "@/content/ko/ir";

/**
 * `/en/ir` 의 본문. 한국어 사전(`ko/ir.ts`)이 구조의 원본이다.
 *
 * **다른 영문 사전과 달리 `DeepWiden` 을 쓰지 않는다.** `ko/ir.ts` 는
 * `as const` 가 아니라 `export const ir: IrContent` 로 타입을 명시하므로
 * 문자열이 이미 `string` 이다 — `DeepWiden` 을 씌워도 넓힐 것이 없고,
 * 대신 `tone`(`"estimate"|"goal"|"planned"|"under_review"`),
 * `segment`(`"manual"|"strategic"`), `stage`(`"TAM"|"SAM"|"SOM"`) 같은
 * **판별자만 `string` 으로 뭉갠다**. 그 셋은 카피가 아니라 `StatusPill` 과
 * 차트가 색을 고르는 데 쓰는 태그다. `IrContent` 를 그대로 쓰는 편이 오탈자
 * 하나를 컴파일 에러로 잡아 준다(`src/content/index.ts` 의 `ir` 멤버 주석).
 *
 * **직역이 아니라 영어로 쓴 투자자 문서다.** 다만 사이트 전체가 이미 정해
 * 둔 표현은 그대로 따른다 — 루프는 `propose → approve → execute → repeat`
 * (`en/solution.ts`·`en/technology.ts`), `같이 성장하기` 는
 * `growing together`(`en/about.ts`), `마케터 공백` 은 `the marketer gap`
 * (`ssg/seo.ts` 의 영문 `/ir` description). 같은 개념이 페이지마다 다른
 * 영어로 나오면 안 된다.
 *
 * **지켜야 하는 세 가지.**
 *
 * 1. **숫자는 한 자리도 바꾸지 않는다.** `number` 로 든 차트 값뿐 아니라
 *    문자열 안의 값(TAM `"55~80조 원"` → `"KRW 55–80 trillion"`)도 같다.
 *    바뀌는 것은 단위어와 범위 기호뿐이다. `src/content/ir.test.ts` 가
 *    두 로케일의 숫자를 순서까지 비교한다.
 * 2. **원화는 원화로 둔다.** 달러 환산이나 환율 괄호를 붙이지 않는다 —
 *    환율은 이 문서가 정할 일이 아니고, 낡은 환산이 붙은 투자자 자료는
 *    아예 없는 것만 못하다.
 * 3. **키 순서를 `ko/ir.ts` 와 똑같이 맞춘다.** 위 테스트는 객체를
 *    재귀 순회해 숫자를 뽑으므로 순서가 곧 `Object.values` 순서다.
 *    키를 재배열하면 카피가 옳아도 테스트가 깨진다.
 *
 * 정부 지원사업 이름은 일반명사로 뭉개지 않는다 — 해외 투자자가 실사에서
 * 그 이름으로 찾을 수 있어야 한다. TIPS·LIPS 는 이미 라틴 문자 고유명사라
 * 그대로 두고, 공식 영문 명칭을 확인하지 못한 사업은 로마자 표기를 쓰고
 * 무엇인지는 `note` 로 푼다. 없는 영어 이름을 지어내지 않는다.
 */
export const ir: IrContent = {
  shell: {
    eyebrow: "Investor Overview",
    backToSite: "Back to site",
    requestIr: "Request IR",
    homeLink: "Site home",
    nav: [
      { href: "#problem", label: "Problem" },
      { href: "#market", label: "Market" },
      { href: "#solution", label: "Solution" },
      { href: "#economics", label: "Economics" },
      { href: "#cta", label: "Contact" },
    ],
    navLabel: "Contents",
  },
  hero: {
    badge: "Investor Overview",
    title: "The owner decides,\nGRANA executes.",
    description:
      "GRANA is a subscription AI operations team that takes on the repetitive promotion and sales work of small business owners. It prepares work from store and product data, executes after the owner approves, and improves the next proposal from accumulated task history.",
    note:
      "A summary for investors. Programs, timelines and metrics are labelled as in progress, planned, target or internal estimate.",
    workflow: [
      { title: "Store info", body: "Set owner preferences and store and product details." },
      { title: "Task prep", body: "The AI prepares today's promotion tasks." },
      { title: "Owner approval", body: "The owner reviews and approves." },
      { title: "Execution", body: "Runs on channels and records results." },
    ],
    workflowCaption: "Task history improves the next proposal",
    signals: [
      {
        label: "Startup for All, cohort 2",
        value: "Round 1 finalist",
        note: "Preparing for the Round 2 evaluation",
        tone: "planned",
      },
      {
        label: "Patents",
        value: "2 filed",
        note: "AI marketing content and ad image generation",
        tone: "planned",
      },
      {
        label: "MVP",
        value: "In development",
        note: "Content prep, approval, task history",
        tone: "planned",
      },
    ],
  },
  executionGap: {
    title: "Problem: the owner runs the shop alone",
    description:
      "They're great at the craft, but promotion, finding customers and customer service are all on them. The more non-core work piles up, the harder it is to focus on the business.",
    paragraphs: [
      "Companies manage customers and sales in systems, with specialists splitting the work. A local shop owner sells, promotes and answers customers alone.",
      "Chat AI gives a draft, but deciding what to post where and when — and remembering what was done last time — is still on the owner. GRANA fills that operations gap with an AI operations team.",
    ],
    points: [
      { title: "Promotion and marketing", body: "Managing social, delivery apps and reviews, rewriting the same post every day." },
      { title: "Finding customers", body: "New customers are hard to find, and repeat visits live only in memory." },
      { title: "Service and follow-up", body: "Orders, questions and bookings tie the owner down all day." },
    ],
    chart: [
      { segment: "manual", label: "Non-core operations", value: 85 },
      { segment: "strategic", label: "Core work and decisions", value: 15 },
    ],
    chartCaption: "Illustrative comparison assuming operating time is tied up in non-core work",
    chartFootnote:
      "Generation tools alone don't give owners time back. The point is handing over the full flow — prep, approval, execution and records.",
  },
  market: {
    title: "Our first customers are 5+ staff restaurants.",
    description:
      "Starting with restaurants of 5 or more staff that take group and event inquiries directly, we validate closely and expand across nationwide 5+ staff dining and Asian small businesses.",
    note:
      "Market ranges are estimates derived from the KOSIS Census on Establishments (2024), Gyeonggi Census (2024) and our internal target definitions (IR Round 5 v2).",
    funnel: [
      {
        stage: "TAM",
        value: "KRW 3,208 hundred million",
        description: "Annual subscription market of Korean restaurants with 5+ staff (561,637 restaurants at 15.9%, VAT-inclusive)",
        note: "Nationwide first-market estimate",
        tone: "estimate",
      },
      {
        stage: "SAM",
        value: "KRW 49 hundred million",
        description: "First validation area: 5+ staff restaurants totaling 1,377 stores (8,652 local restaurants at 15.9%)",
        note: "Initial validation hub estimate",
        tone: "estimate",
      },
      {
        stage: "SOM",
        value: "KRW 3,260 million",
        description: "3-year target net subscription revenue across 1,000 paying stores (5+ staff first-market share of roughly 1.1%)",
        note: "3-year net revenue target",
        tone: "planned",
      },
    ],
    segmentBody:
      "Following field observations (including 2026.11 flower and local-district research), we chose group-dining venues where 24 guests in just 1 extra booking more than covers the fee — specifically 5+ staff restaurants — as our first paying segment.",
    lockIn: {
      title: "Lock-in comes from accumulated task history, not generation count.",
      body:
        "The more store data and approval, edit and execution history builds up, the sharper the next proposal. It becomes an operating habit that's harder to replace than a one-off generator.",
    },
  },
  solution: {
    title: "GRANA, an AI operations team for small businesses",
    description:
      "Not a text or image generator, but an operations structure that starts from store data and runs through prep, approval, execution and accumulated history — backed by research and patents.",
    pipeline: [
      { title: "Store info", body: "Set owner preferences and store, product and menu details." },
      { title: "Task prep", body: "Prepares promotion plans and content from product info." },
      { title: "Owner approval", body: "The owner approves work that reflects the store." },
      { title: "Execution", body: "Runs on promotion channels and records results." },
      { title: "Learning", body: "Approval, edit and execution history feeds the next proposal." },
    ],
    pillars: [
      {
        title: "2 patents filed",
        body: "AI-based automatic generation of integrated marketing content; AI-based automatic ad image generation using graphic template recommendation.",
      },
      {
        title: "Enterprise systems experience",
        body: "About 10 years of enterprise CRM/ERP integration and automation, plus master's research on interoperability, applied to small business work.",
      },
      {
        title: "An honest roadmap",
        body: "Features in development (content prep, approval, history) are labelled separately from planned ones (local analysis, AEO/GEO, multi-channel, unified results).",
      },
    ],
  },
  advantage: {
    title: "Existing tools stop at drafts. GRANA runs the operations.",
    description:
      "The investment case isn't more generation features — it's handing the operations flow owners used to carry alone to a team.",
    chart: [
      { subject: "Proposes work first", wooriteam: 90, aiTool: 35, designTool: 15 },
      { subject: "Approval and decisions", wooriteam: 85, aiTool: 85, designTool: 70 },
      { subject: "Execution and records", wooriteam: 90, aiTool: 25, designTool: 15 },
      { subject: "Ease for owners", wooriteam: 90, aiTool: 45, designTool: 40 },
      { subject: "History-based improvement", wooriteam: 88, aiTool: 25, designTool: 10 },
    ],
    chartLegend: {
      wooriteam: "GRANA",
      aiTool: "Single AI tool",
      designTool: "Design template tool",
    },
    chartNote:
      "Qualitative scores to help compare by capability. The point is less the generation itself than how much of the post-generation operations gap is closed.",
    points: [
      { title: "No prompts needed", body: "Owners don't have to figure out what to ask — GRANA prepares the work first." },
      { title: "Approve, execute, record", body: "It doesn't stop at a draft; it carries through to approval, execution and results." },
      { title: "A team, no AI skills required", body: "The 'AI operations team' concept lowers the barrier compared with a complex tool chain." },
    ],
  },
  economics: {
    title: "A subscription that starts small and grows with you",
    description:
      "Try it lightly, hand over daily work, bring in experts when needed. We acquire customers through merchant associations → hands-on AI sessions → individual work assessments → use and validation.",
    metrics: [
      { label: "Basic (Taster)", value: "₩29,000/mo", note: "Quota-limited via consultation · promotion support 1x a week", tone: "under_review" },
      { label: "Business (Core)", value: "₩299,000/mo", note: "Breaks even at 13 group diners · full refund if 30-day connected payments are 0", tone: "planned" },
      { label: "Expansion", value: "By quote", note: "Expert matching and custom setup · planned", tone: "under_review" },
    ],
  },
  vision: {
    title: "3-year growth scenario",
    description:
      "An internal target scenario starting from 33 validated stores, in Year 2 scaling to 300 stores and in Year 3 to 1,000 stores (annual subscription revenue KRW 3,260 million).",
    trajectory: [
      { month: "M6", subscribers: 15, mrr: 4.1 },
      { month: "Y1", subscribers: 33, mrr: 8.97 },
      { month: "M18", subscribers: 120, mrr: 32.6 },
      { month: "Y2", subscribers: 300, mrr: 81.5 },
      { month: "M30", subscribers: 600, mrr: 163.1 },
      { month: "Y3", subscribers: 1000, mrr: 271.8 },
    ],
    chartLegend: {
      subscribers: "Paid stores",
      mrr: "MRR",
    },
    trajectoryFallback: {
      subscriberLabel: "Paid stores ",
      subscriberUnit: "",
      mrrLabel: "MRR ",
      mrrUnit: "M KRW",
    },
    roadmap: [
      {
        phase: "Phase 1",
        title: "Validation with 5+ staff restaurants (target 33 stores)",
        body: "Measure connected revenue via dedicated inquiry links, Morning Reports, 95-point creative gates and 7-way booking cascades, backed by a 30-day 0-payment refund guarantee",
        statusLabel: "In progress",
        tone: "planned",
      },
      {
        phase: "Phase 2",
        title: "Metro restaurant expansion and A2A gateway (target 300 stores)",
        body: "Expand paying stores on the Business plan while validating official A2A agent connections and reduced owner intervention",
        statusLabel: "Planned",
        tone: "planned",
      },
      {
        phase: "Phase 3",
        title: "Nationwide restaurant standard and Japan/Taiwan entry (target 1,000 stores)",
        body: "Advance margin-aware set recommendations, recipe inventory and lightweight ERP across Korean, Japanese and Taiwanese small businesses",
        statusLabel: "Under review",
        tone: "under_review",
      },
    ],
    statuses: [
      {
        label: "Startup for All, cohort 2",
        value: "Round 1 finalist",
        note: "Preparing for the Round 2 evaluation",
        tone: "planned",
      },
      {
        label: "TIPS and LIPS",
        value: "Hoping to apply",
        note: "Planned for a later stage",
        tone: "under_review",
      },
    ],
  },
  cta: {
    title: "We welcome IR material and meeting requests.",
    description:
      "For investment, partnership or media inquiries, email us or use the contact page and we'll reply with what we can share.",
    primaryLabel: "Request IR material",
    secondaryLabel: "Contact / book a meeting",
    emailSubject: "[GRANA] IR material request",
    disclosure:
      "Programs, timelines and target metrics on this page are not confirmed disclosures; they are an investor summary labelled as in progress, planned, target or internal estimate.",
  },
};

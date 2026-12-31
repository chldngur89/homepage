/**
 * GRANA 홈의 움직임 (시안 v2 의 스크립트를 옮긴 것, 라이브러리 없음).
 *
 * - 씨앗 transform 은 이 requestAnimationFrame 루프 하나만 다룬다.
 * - 화면 밖이거나 탭이 숨겨지면 루프가 멈추고, 일시정지 버튼으로도 멈춘다.
 * - `html.mo`(index.html 머리 스크립트가 붙임)가 없으면 — 줄임 모션 설정이거나
 *   IntersectionObserver 가 없으면 — 움직임 없이 최종 상태만 보인다.
 * - 데모 OK 는 화면 안의 상태만 바꾼다. 아무것도 보내지 않는다.
 *
 * React 는 마크업만 그리고, 이 함수가 돌려주는 정리 함수가 붙인 모든
 * 리스너·관찰자·타이머·DOM 조각을 걷어 낸다.
 */

import { SHOP_EVENT } from "@/app/components/shop/shop";

export type GranaMotionText = {
  pause: string;
  play: string;
  status: string;
  statusDone: string;
  waiting: string;
  approved: string;
};

type Seed = {
  el: HTMLElement;
  body: HTMLElement;
  sh: HTMLElement;
  d: number;
  from: number[];
  t0: number;
  late: boolean;
  mas: boolean;
  par: number;
  p1: number;
  p2: number;
  p3: number;
  ph: number;
  ph2: number;
  ph3: number;
  amp: number;
  rotA: number;
  tx: number;
  ty: number;
  tr: number;
  px: number;
  py: number;
  pr: number;
  ry: number;
  vy: number;
  rr: number;
  vr: number;
  sq: number;
  vsq: number;
  landed: number;
  next: number;
  joyUntil: number;
  joy?: boolean;
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** 감쇠 스프링(닫힌 해): 0→1, 약간 넘쳤다 자리 잡음 */
function sp(t: number, z: number, w: number) {
  if (t <= 0) return 0;
  if (t >= 3) return 1;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}

/** 홈의 '움직임 멈추기' 상태. 영상(GranaCycle)도 이 신호를 듣는다. */
export const MOTION_EVENT = "grana:motion";
const PAUSE_KEY = "grana-motion-paused";

/** 이 탭에서 움직임을 멈춰 두었는지. */
export function motionPaused(): boolean {
  return document.documentElement.dataset.motion === "paused";
}

export function startGranaHome(root: HTMLElement, text: GranaMotionText): () => void {
  const cleanups: (() => void)[] = [];
  const on = <K extends keyof WindowEventMap>(
    target: Window | Document | HTMLElement,
    type: K | string,
    fn: (ev: never) => void,
    opts?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn as EventListener, opts);
    cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const MO = document.documentElement.classList.contains("mo");
  const FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const hero = root.querySelector<HTMLElement>(".g-hero");
  const card = hero?.querySelector<HTMLElement>(".g-card");
  if (!hero || !card) return () => undefined;

  /* ── 씨앗 무대 ── */
  const S: Seed[] = Array.from(hero.querySelectorAll<HTMLElement>(".g-seed")).map((el) => {
    const from = (el.getAttribute("data-from") || "0,0,0").split(",").map(Number);
    const late = el.hasAttribute("data-late");
    const mas = el.hasAttribute("data-mas");
    const d = Number(el.getAttribute("data-d")) || 0.5;
    return {
      el,
      body: el.querySelector<HTMLElement>(".g-body")!,
      sh: el.querySelector<HTMLElement>(".g-sh")!,
      d,
      from,
      t0: (Number(el.getAttribute("data-t")) || 0) * 1000,
      late,
      mas,
      par: late ? 0 : mas ? 0.05 : 0.04 + 0.2 * d,
      p1: rnd(3.2, 5.4),
      p2: rnd(6.5, 9.5),
      p3: rnd(4.6, 7.8),
      ph: rnd(0, 6.3),
      ph2: rnd(0, 6.3),
      ph3: rnd(0, 6.3),
      amp: late ? 2.5 : mas ? 3.5 : rnd(6, 11) * (0.6 + 0.4 * d),
      rotA: late ? 1.2 : mas ? 1.4 : rnd(2, 3.6),
      tx: 0,
      ty: 0,
      tr: 0,
      px: 0,
      py: 0,
      pr: 0,
      ry: 0,
      vy: 0,
      rr: 0,
      vr: 0,
      sq: 0,
      vsq: 0,
      landed: 0,
      next: performance.now() + rnd(3500, 9000),
      joyUntil: 0,
    };
  });

  const T0 = performance.now();
  let last = T0;
  let raf = 0;
  let running = false;
  let paused = false;
  let inView = true;

  function apply(now: number, dt: number) {
    const t = (now - T0) / 1000;
    const sY = window.scrollY;
    for (const s of S) {
      if (!s.el.offsetWidth) continue;
      const te = (now - T0 - s.t0) / 1000;
      const op = clamp(te / 0.22, 0, 1);
      let e: number;
      let hop = 0;
      if (s.late) {
        // 떨어져서 카드 모서리에 앉음: 가속 낙하 → 한 번 작게 튐. 자리보다 아래로는 내려가지 않음
        const FT = 0.44;
        const u = clamp(te / FT, 0, 1);
        e = u * u;
        if (te > FT && te < FT + 0.3) hop = -16 * Math.sin((Math.PI * (te - FT)) / 0.3);
        if (!s.landed && te >= FT) {
          s.landed = 1;
          s.vsq -= 3.2;
        }
        if (s.landed === 1 && te >= FT + 0.3) {
          s.landed = 2;
          s.vsq -= 1.6;
        }
      } else {
        e = s.mas ? sp(te, 0.5, 10) : sp(te, 0.6, 9.5);
        if (!s.landed && s.mas && te > 0.15 && e > 0.97) {
          s.landed = 1;
          s.vsq -= 2.4;
        }
      }
      // 반응: 점프는 바닥 아래로 내려가지 않게(포물선 + 착지 때 찌그러짐)
      if (s.ry < 0 || s.vy < 0) {
        s.vy += 2600 * dt;
        s.ry += s.vy * dt;
        if (s.ry >= 0) {
          s.ry = 0;
          if (s.vy > 260) s.vsq -= Math.min(3, s.vy / 260);
          s.vy = 0;
        }
      }
      s.vr += (-150 * s.rr - 11 * s.vr) * dt;
      s.rr += s.vr * dt;
      s.vsq += (-320 * s.sq - 13 * s.vsq) * dt;
      s.sq += s.vsq * dt;
      // 포인터: 작은 지연으로 따라가고 부드럽게 돌아옴
      const a = 1 - Math.exp(-dt * 5.5);
      s.px += (s.tx - s.px) * a;
      s.py += (s.ty - s.py) * a;
      s.pr += (s.tr - s.pr) * a;
      // 대기: 씨앗마다 다른 두 주기를 섞은 상하 움직임 + 따로 도는 기울기
      const k = clamp((te - 0.5) / 0.9, 0, 1);
      const bob = s.amp * (0.72 * Math.sin((6.2832 * t) / s.p1 + s.ph) + 0.28 * Math.sin((6.2832 * t) / s.p2 + s.ph2)) * k;
      const rot = s.rotA * Math.sin((6.2832 * t) / s.p3 + s.ph3) * k;
      const par = -sY * s.par;
      const x = s.from[0] * (1 - e) + s.px;
      const y = s.from[1] * (1 - e) + hop + bob + s.ry + s.py + par;
      const r = s.from[2] * (1 - e) + rot + s.rr + s.pr;
      const q = clamp(s.sq, -1.4, 1.4);
      const sx = 1 - q * 0.11;
      const sy = 1 + q * 0.11;
      s.body.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      s.body.style.opacity = String(op);
      // 그림자: 바닥에 남고, 씨앗이 높을수록 작고 옅어짐
      const h =
        (s.amp ? (-bob / s.amp) * 0.5 + 0.5 : 0.5) +
        clamp(-(s.ry + hop) / 40, 0, 1.2) +
        clamp((-s.from[1] * (1 - e)) / 220, 0, 1.5);
      s.sh.style.transform = `translate3d(${(x * 0.9).toFixed(1)}px,${par.toFixed(1)}px,0) scale(${Math.max(0.4, 1.06 - 0.24 * h).toFixed(3)})`;
      s.sh.style.opacity = (Math.max(0, 1 - 0.42 * h) * op).toFixed(3);
      // 표정: 가끔, 씨앗마다 다른 때에 웃음. 마스코트는 가끔 숨 쉬듯 한 번
      if (!s.mas && now > s.next) {
        s.joyUntil = now + rnd(700, 1300);
        s.next = now + rnd(6000, 13000);
      }
      if (s.mas && now > s.next) {
        s.vsq -= 0.9;
        s.next = now + rnd(7000, 12000);
      }
      const joy = now < s.joyUntil;
      if (joy !== s.joy) {
        s.joy = joy;
        s.el.classList.toggle("joy", joy);
      }
    }
  }
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    apply(now, dt);
    raf = requestAnimationFrame(frame);
  }
  const want = () => MO && !paused && inView && !document.hidden;
  function start() {
    if (running || !want()) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  const pauseBtn = hero.querySelector<HTMLButtonElement>(".g-pause");
  const pauseText = pauseBtn?.querySelector<HTMLElement>(".t");
  if (MO) {
    apply(T0, 0); // 첫 그림 전에 출발 위치로
    hero.classList.add("live");
    start();
    const io = new IntersectionObserver(
      (es) => {
        inView = es[0]?.isIntersecting ?? true;
        if (inView) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(hero);
    cleanups.push(() => io.disconnect());
    on(document, "visibilitychange", () => (document.hidden ? stop() : start()));
    if (pauseBtn) {
      pauseBtn.hidden = false;
      // 멈춤은 씨앗, 영상, 반복 애니메이션을 함께 멈추고 이 탭에서 기억한다.
      const setPaused = (next: boolean) => {
        paused = next;
        pauseBtn.setAttribute("aria-pressed", String(paused));
        if (pauseText) pauseText.textContent = paused ? text.play : text.pause;
        if (paused) document.documentElement.dataset.motion = "paused";
        else delete document.documentElement.dataset.motion;
        try {
          if (paused) sessionStorage.setItem(PAUSE_KEY, "1");
          else sessionStorage.removeItem(PAUSE_KEY);
        } catch {
          /* 저장이 막혀도 이번 화면에서는 멈춘다. */
        }
        window.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: { paused } }));
        if (paused) stop();
        else start();
      };
      let stored = false;
      try {
        stored = sessionStorage.getItem(PAUSE_KEY) === "1";
      } catch {
        stored = false;
      }
      if (stored) setPaused(true);
      on(pauseBtn, "click", () => setPaused(!paused));
      cleanups.push(() => delete document.documentElement.dataset.motion);
    }
    if (FINE) {
      on(
        window,
        "pointermove",
        (ev: PointerEvent) => {
          if (!running) return;
          const W = window.innerWidth;
          const H = window.innerHeight;
          for (const s of S) {
            if (!s.el.offsetWidth) continue;
            const rc = s.el.getBoundingClientRect();
            const dx = (ev.clientX - rc.left - rc.width / 2) / W;
            const dy = (ev.clientY - rc.top - rc.height / 2) / H;
            const d = s.d;
            s.tr = clamp(dx * 16 * d, -7 * d, 7 * d);
            s.tx = clamp(dx * 22 * d, -12 * d, 12 * d);
            s.ty = clamp(dy * 12 * d, -7 * d, 7 * d);
          }
        },
        { passive: true },
      );
      on(document, "mouseout", (ev: MouseEvent) => {
        if (!ev.relatedTarget) S.forEach((s) => (s.tx = s.ty = s.tr = 0));
      });
    }
  } else {
    hero.classList.add("live");
  }
  cleanups.push(() => {
    stop();
    hero.classList.remove("live");
  });

  /* ── OK 데모 (첫 화면 버튼 하나. 다음 섹션의 승인 칸이 따라 바뀐다) ── */
  const okBtn = hero.querySelector<HTMLButtonElement>("[data-ok]");
  const heroStatus = hero.querySelector<HTMLElement>("#gcs");
  const again = hero.querySelector<HTMLButtonElement>("[data-again]");
  const next = hero.querySelector<HTMLElement>("[data-next]");
  const okChip = hero.querySelector<HTMLElement>("[data-okst]");
  const logSt = root.querySelector<HTMLElement>("[data-logst]");
  const blooms = new Set<HTMLElement>();

  // 보상: 마스코트 왕관 위에 로고의 여섯 잎 꽃이 잠깐 피었다 짐 (버튼·글자는 가리지 않음)
  function bloomAt(host: HTMLElement, x: number, y: number, size: number) {
    const f = document.createElement("span");
    f.className = "g-bloom";
    f.setAttribute("aria-hidden", "true");
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    f.style.setProperty("--s", String(size / 84));
    for (let i = 0; i < 6; i++) f.appendChild(document.createElement("i"));
    f.appendChild(document.createElement("b"));
    host.appendChild(f);
    blooms.add(f);
    if (typeof f.animate === "function") {
      Array.from(f.querySelectorAll("i")).forEach((p, i) => {
        const a = i * 60;
        p.animate(
          [
            { opacity: 0, transform: `rotate(${a}deg) translateY(6px) scale(.15)` },
            { opacity: 1, transform: `rotate(${a + 10}deg) translateY(-2px) scale(1.06)`, offset: 0.32 },
            { opacity: 1, transform: `rotate(${a + 16}deg) translateY(-3px) scale(1)`, offset: 0.72 },
            { opacity: 0, transform: `rotate(${a + 24}deg) translateY(-12px) scale(.92)` },
          ],
          { duration: 1500, delay: 60 + i * 40, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" },
        );
      });
      f.querySelector("b")?.animate(
        [
          { opacity: 0, transform: "scale(.2)" },
          { opacity: 1, transform: "scale(1)", offset: 0.3 },
          { opacity: 1, offset: 0.72 },
          { opacity: 0, transform: "scale(.85)" },
        ],
        { duration: 1500, delay: 160, easing: "ease-out", fill: "both" },
      );
    }
    later(() => {
      f.remove();
      blooms.delete(f);
    }, 1900);
  }
  function bloom() {
    if (!MO) return;
    const mas = S.find((s) => s.mas);
    const floor = hero!.querySelector<HTMLElement>(".g-floor");
    if (!mas || !mas.el.offsetWidth || !floor) return;
    const m = mas.el.getBoundingClientRect();
    const fl = floor.getBoundingClientRect();
    bloomAt(floor, m.left - fl.left + m.width * 0.5, m.top - fl.top - m.width * 0.08, Math.max(56, m.width * 0.42));
  }
  function react() {
    if (!MO) return;
    const cr = card!.getBoundingClientRect();
    const cx = cr.left + cr.width / 2;
    const now = performance.now();
    S.forEach((s, i) => {
      if (!s.el.offsetWidth) return;
      const r = s.el.getBoundingClientRect();
      const dir = cx > r.left + r.width / 2 ? 1 : -1;
      later(
        () => {
          s.vy = -(s.late ? 520 : s.mas ? 380 : 330 + 170 * s.d);
          s.vr += dir * (s.late ? 90 : 60 * s.d + 40);
          s.vsq += 1.1; // 뛰기 전 살짝 늘어남
        },
        (s.late ? 0 : 90) + i * 70,
      );
      s.joyUntil = now + 1900;
      s.next = now + rnd(5000, 9000);
    });
  }
  function setOK(okOn: boolean, pressed = false) {
    okBtn?.setAttribute("aria-pressed", String(okOn));
    if (heroStatus) heroStatus.textContent = okOn ? text.statusDone : text.status;
    if (okChip) okChip.hidden = !okOn;
    if (again) again.hidden = !okOn;
    if (next) next.hidden = !okOn;
    if (logSt) {
      logSt.textContent = okOn ? text.approved : text.waiting;
      logSt.className = okOn ? "st ok" : "st";
    }
    if (okOn && pressed) {
      bloom();
      react();
    }
  }
  if (okBtn) on(okBtn, "click", () => setOK(okBtn.getAttribute("aria-pressed") !== "true", true));
  // 업종을 바꾸면 카드의 할 일이 바뀐다. 승인 표시는 처음으로 돌린다.
  on(window, SHOP_EVENT, () => setOK(false));
  if (again)
    on(again, "click", () => {
      setOK(false);
      okBtn?.focus();
    });
  cleanups.push(() => {
    blooms.forEach((b) => b.remove());
    blooms.clear();
  });

  /* ── 다음 섹션: 스크롤에 맞춰 기록 다섯 → 초안 → 승인으로 선이 이어진다 (넓은 화면만) ── */
  const row = root.querySelector<HTMLElement>(".g-row");
  const wire = row?.querySelector<SVGSVGElement>(".g-wire");
  if (row && wire) {
    const recs = Array.from(row.querySelectorAll<HTMLElement>(".g-rec"));
    const draft = row.querySelector<HTMLElement>(".g-draft");
    const appr = row.querySelector<HTMLElement>(".g-appr");
    const NS = "http://www.w3.org/2000/svg";
    type Strand = { f: SVGPathElement; b: SVGPathElement; kind: "in" | "out"; dot: HTMLElement };
    let strands: Strand[] = [];

    const build = () => {
      const bg = wire.querySelector(".bgs");
      const fg = wire.querySelector(".fgs");
      if (!bg || !fg || !draft || !appr) return;
      bg.replaceChildren();
      fg.replaceChildren();
      strands.forEach((s) => s.dot.remove());
      strands = [];
      if (!wire.getBoundingClientRect().width) return;
      const R = row.getBoundingClientRect();
      wire.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
      const d = draft.getBoundingClientRect();
      const a = appr.getBoundingClientRect();
      const add = (path: string, kind: "in" | "out") => {
        const make = (cls: string, host: Element) => {
          const el = document.createElementNS(NS, "path");
          el.setAttribute("d", path);
          el.setAttribute("class", cls);
          host.appendChild(el);
          return el;
        };
        const b = make("bg", bg);
        const f = make(`fg ${kind}`, fg);
        f.setAttribute("pathLength", "1");
        f.style.strokeDasharray = "1";
        f.style.strokeDashoffset = "1";
        const dot = document.createElement("span");
        dot.className = `g-dot ${kind}`;
        row.appendChild(dot);
        strands.push({ f, b, kind, dot });
      };
      // 기록마다 글 아래 가운데에서 내려와 초안 위쪽 가운데로 모인다.
      const y0 = Math.max(...recs.map((r) => r.getBoundingClientRect().bottom)) - R.top + 14;
      const x1 = d.left - R.left + d.width / 2;
      const y1 = d.top - R.top - 6;
      const mid = (y0 + y1) / 2;
      recs.forEach((rc) => {
        const s = rc.getBoundingClientRect();
        const x0 = s.left - R.left + s.width / 2;
        add(`M${x0} ${y0} C${x0} ${mid}, ${x1} ${mid}, ${x1} ${y1}`, "in");
      });
      const y2 = Math.max(d.top, a.top) - R.top + Math.min(d.height, a.height) / 2;
      add(`M${d.right - R.left + 6} ${y2} L${a.left - R.left - 6} ${y2}`, "out");
    };

    let ticking = false;
    let scrollRaf = 0;
    const prog = () => {
      ticking = false;
      const vh = window.innerHeight;
      const R = row.getBoundingClientRect();
      const p = MO ? clamp((vh * 0.92 - R.top) / (R.height * 0.95 + vh * 0.1), 0, 1) : 1;
      strands.forEach((s, i) => {
        const l = s.kind === "in" ? clamp((p - 0.42 - i * 0.02) / 0.22, 0, 1) : clamp((p - 0.74) / 0.16, 0, 1);
        s.f.style.strokeDashoffset = (1 - l).toFixed(4);
        const visible = MO && l > 0 && l < 1;
        s.dot.style.opacity = visible ? "1" : "0";
        if (visible) {
          const pt = s.b.getPointAtLength(s.b.getTotalLength() * l);
          s.dot.style.transform = `translate(${pt.x}px,${pt.y}px)`;
        }
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        scrollRaf = requestAnimationFrame(prog);
      }
    };
    build();
    prog();
    on(window, "scroll", onScroll, { passive: true });
    let rz = 0;
    on(window, "resize", () => {
      window.clearTimeout(rz);
      rz = window.setTimeout(() => {
        build();
        prog();
      }, 150);
    });
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      build();
      prog();
    });
    cleanups.push(() => {
      alive = false;
      window.clearTimeout(rz);
      cancelAnimationFrame(scrollRaf);
      strands.forEach((s) => s.dot.remove());
      wire.querySelector(".bgs")?.replaceChildren();
      wire.querySelector(".fgs")?.replaceChildren();
    });
  }

  /* ── 마지막 버튼 옆 씨앗: 보일 때 한 번 내려앉는다. 글은 처음부터 보인다. ── */
  const cta = root.querySelector<HTMLElement>("[data-rv]");
  if (cta && !MO) cta.classList.add("in");
  if (cta && MO) {
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        cta.classList.add("in");
        io.disconnect();
      },
      { threshold: 0.18 },
    );
    io.observe(cta);
    cleanups.push(() => io.disconnect());
  }

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    cleanups.reverse().forEach((fn) => fn());
  };
}

/**
 * 무료 진단(/grant)이 쓰는 공고 목록을 새로 받는다.
 *
 *   DATA_GO_KR_SERVICE_KEY=... node scripts/update-grants.mjs
 *
 * 출처는 창업진흥원 K-Startup 공고 API(공공데이터포털)다. 키는 환경변수로만
 * 받고 어디에도 남기지 않는다. 결과는 `public/data/grants.json` 한 파일이고,
 * 화면에는 받은 날짜가 함께 나온다. 마감이 지난 공고는 화면이 스스로 뺀다.
 *
 * 공고 원문 전체를 브라우저로 보내지 않으려고, 추천에 쓰는 말(소상공인·업종)은
 * 여기서 미리 찾아 `tags` 로 남긴다.
 */
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const API = "https://apis.data.go.kr/B552735/kisedKstartupService02/getAnnouncementInformation02";
const PAGE_SIZE = 100;
const MAX_PAGES = 5;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·" };
export function clean(value) {
  return String(value ?? "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

const TAG_WORDS = {
  small: ["소상공인", "자영업"],
  food: ["외식", "음식업", "음식점", "요식업", "일반음식", "휴게음식", "제과점", "제과제빵", "F&B", "카페"],
  retail: ["도소매", "소매업", "전자상거래", "온라인 판매", "유통업"],
  beauty: ["미용", "뷰티"],
};
/** 업종이 아니라 기관·시설 이름에 들어 있는 말. 먼저 지우고 찾는다. */
const NOT_A_TRADE = /소상공인시장진흥공단|소상공인연합회|소상공인진흥|카페테리아|네이버 ?카페|다음 ?카페/g;

/** 사무실 입주·행사 공고는 제목이나 지원 대상에 직접 적혀 있을 때만 인정한다. */
export const PLACE_OR_EVENT = ["시설·공간·보육", "행사·네트워크"];

export function tagsFor({ title, summary, target, kind }) {
  const text = (PLACE_OR_EVENT.includes(kind) ? [title, target] : [title, summary, target])
    .join(" ")
    .replace(NOT_A_TRADE, " ");
  return Object.entries(TAG_WORDS)
    .filter(([, words]) => words.some((word) => text.includes(word)))
    .map(([tag]) => tag);
}

/** "예비창업자,1년미만,…,7년미만" → { pre, maxYears }. 적혀 있지 않으면 제한 없음. */
export function yearsFor(value) {
  const text = clean(value);
  const limits = [...text.matchAll(/(\d+)\s*년\s*미만/g)].map((m) => Number(m[1]));
  const pre = text.includes("예비");
  if (!text) return { pre: true, maxYears: null };
  return { pre, maxYears: limits.length ? Math.max(...limits) : pre ? 0 : null };
}

const day = (value) => {
  const m = String(value ?? "").replace(/\D/g, "").match(/^(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
};

export function toNotice(raw) {
  const title = clean(raw.biz_pbanc_nm || raw.intg_pbanc_biz_nm);
  const deadline = day(raw.pbanc_rcpt_end_dt);
  const id = clean(raw.pbanc_sn);
  if (!id || !title || !deadline || !clean(raw.rcrt_prgs_yn || "Y").startsWith("Y")) return null;
  const url = clean(raw.detl_pg_url).replace(/^(?!https?:)\/*/, "https://");
  // 외부 값으로 링크를 만들므로 K-Startup 주소만 받는다.
  if (!/^https:\/\/www\.k-startup\.go\.kr\//.test(url)) return null;
  const kind = clean(raw.supt_biz_clsfc).replace(/ㆍ/g, "·");
  return {
    id,
    title,
    org: clean(raw.pbanc_ntrp_nm),
    url,
    region: clean(raw.supt_regin) || "전국",
    kind,
    deadline,
    ...yearsFor(raw.biz_enyy),
    tags: tagsFor({ title, summary: clean(raw.pbanc_ctnt), target: clean(raw.aply_trgt_ctnt), kind }),
  };
}

async function fetchAll(key) {
  const rows = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = new URLSearchParams({
      ServiceKey: key,
      page: String(page),
      perPage: String(PAGE_SIZE),
      returnType: "json",
      "cond[rcrt_prgs_yn::EQ]": "Y",
    });
    const response = await fetch(`${API}?${query}`);
    // 주소에 키가 들어 있으므로 오류에는 상태 코드만 남긴다.
    if (!response.ok) throw new Error(`공고 API 응답 ${response.status}`);
    const { data } = await response.json();
    if (!Array.isArray(data)) throw new Error("공고 API 응답이 목록이 아니다");
    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }
  return rows;
}

async function main() {
  const key = (process.env.DATA_GO_KR_SERVICE_KEY || "").trim();
  if (!key) throw new Error("DATA_GO_KR_SERVICE_KEY 가 없다");
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const notices = (await fetchAll(key))
    .map(toNotice)
    .filter((notice) => notice && notice.deadline >= today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id));
  // 빈 목록으로 덮으면 모든 매장에 "없다" 는 틀린 답이 나간다.
  if (notices.length < 10) throw new Error(`공고가 ${notices.length}건뿐이라 저장하지 않는다`);
  const file = path.join(process.cwd(), "public/data/grants.json");
  const body = notices.map((notice) => `    ${JSON.stringify(notice)}`).join(",\n");
  await writeFile(file, `{\n  "updatedOn": "${today}",\n  "source": "K-Startup",\n  "notices": [\n${body}\n  ]\n}\n`);
  console.log(`[update-grants] ${today} 기준 ${notices.length}건 저장`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`[update-grants] 실패: ${error.message}`);
    process.exitCode = 1;
  });
}

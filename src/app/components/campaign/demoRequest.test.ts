import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import DemoRequestForm from "./DemoRequestForm";
import { CONTACT_EMAIL } from "@/content/ko/contact";
import {
  FIRST_CAMPAIGN,
  buildDemoRequestPayload,
  buildDemoRequestText,
  demoRequestMailto,
  readCampaignAttribution,
  sendDemoRequest,
  usableFormId,
  type DemoRequestFields,
} from "./demoRequest";

const fields: DemoRequestFields = {
  name: " 김사장 ",
  email: "owner@example.com",
  industry: "cafe-dessert",
  storeName: "동네 카페",
  region: "서울시",
  help: "신메뉴 글과 영상이 필요해요.\n가격: 5,000원 & 6,000원",
  consent: true,
};

afterEach(() => vi.unstubAllEnvs());

describe("campaign attribution", () => {
  it("preserves the distinct social post attribution", () => {
    expect(readCampaignAttribution("?utm_source=threads&utm_medium=organic_social&utm_campaign=wooriteam_first_use&utm_content=post_02")).toEqual({
      utm_source: "threads", utm_medium: "organic_social", utm_campaign: FIRST_CAMPAIGN, utm_content: "post_02",
    });
  });

  it("does not retain email addresses, URLs, control characters, or overlong query values", () => {
    const query = new URLSearchParams({
      utm_source: "owner@example.com",
      utm_medium: "https://example.com/private",
      utm_campaign: "safe\nunsafe",
      utm_content: "x".repeat(65),
      email: "secret@example.com",
    });
    expect(readCampaignAttribution(query.toString())).toEqual(readCampaignAttribution(""));
    expect(JSON.stringify(readCampaignAttribution(query.toString()))).not.toContain("secret");
  });

  it("labels untagged visits honestly without inventing a social source", () => {
    expect(readCampaignAttribution("")).toEqual({ utm_source: "direct", utm_medium: "none", utm_campaign: FIRST_CAMPAIGN, utm_content: "unspecified" });
  });
});

describe("demo request delivery", () => {
  it.each(["", "abcdefgh"])("prevents native GET submission before hydration for form configuration %j", (formId) => {
    vi.stubEnv("VITE_FORMSPREE_FORM_ID", formId);
    const html = renderToStaticMarkup(createElement(DemoRequestForm));
    expect(html.match(/<form\b[^>]*>/)?.[0]).toContain('method="post"');
    const fieldset = html.match(/<fieldset\b[^>]*>[\s\S]*?<\/fieldset>/)?.[0] ?? "";
    expect(fieldset).toMatch(/^<fieldset\b[^>]*\bdisabled=""/);
    for (const name of ["name", "email", "industry", "storeName", "region", "help", "consent"]) {
      expect(fieldset).toContain(`name="${name}"`);
    }
    const buttons = html.match(/<button\b[^>]*>/g) ?? [];
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((button) => button.includes('disabled=""'))).toBe(true);
    const fallback = html.match(/<noscript>[\s\S]*?<\/noscript>/)?.[0] ?? "";
    expect(fallback).toContain(`href="mailto:${CONTACT_EMAIL}"`);
    expect(fallback).toContain("메일 앱에서 직접 전송해야 신청이 전달됩니다");
  });

  it("renders safely without a browser and names the real email delivery step", () => {
    vi.stubEnv("VITE_FORMSPREE_FORM_ID", "");
    const html = renderToStaticMarkup(createElement(DemoRequestForm));
    expect(html).toContain("이메일로 시연 신청하기");
    expect(html).toContain("메일 앱에서 직접 전송해야 신청이 전달됩니다");
    expect(html).not.toContain("신청 내용을 받았습니다");
  });

  it("offers direct submission only when the form endpoint is configured", () => {
    vi.stubEnv("VITE_FORMSPREE_FORM_ID", "abcdefgh");
    const html = renderToStaticMarkup(createElement(DemoRequestForm));
    expect(html).toContain("시연 신청 보내기");
    expect(html).not.toContain("신청 내용을 받았습니다");
  });

  it("keeps the business request and its source in both email and form payloads", () => {
    const source = readCampaignAttribution("?utm_source=instagram&utm_content=post_01");
    const payload = buildDemoRequestPayload(fields, source);
    expect(payload.name).toBe("김사장");
    expect(payload.industry).toBe("카페·디저트");
    expect(payload.utm_content).toBe("post_01");
    expect(payload.consent).toBe(true);
    expect(payload.message).toBe(buildDemoRequestText(fields, source));
    expect(payload.message).toContain(fields.help);
    expect(payload.message).toContain("시연 안내를 위한 정보 전달 동의: 동의");
  });

  it("encodes Korean text, newlines and ampersands as a single email body", () => {
    const text = buildDemoRequestText(fields, readCampaignAttribution(""));
    const mail = demoRequestMailto("team@example.com", text);
    const params = new URLSearchParams(mail.split("?")[1]);
    expect(mail.startsWith("mailto:team@example.com?")).toBe(true);
    expect([...params.keys()]).toEqual(["subject", "body"]);
    expect(params.get("body")).toBe(text);
  });

  it("uses only a form ID, never an injected path or arbitrary endpoint", () => {
    expect(usableFormId(undefined)).toBeNull();
    expect(usableFormId("../other")).toBeNull();
    expect(usableFormId("https://example.com")).toBeNull();
    expect(usableFormId(" abcdefgh ")).toBe("abcdefgh");
  });

  it("resolves only after the endpoint accepts the submission", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
    const payload = buildDemoRequestPayload(fields, readCampaignAttribution(""));
    await expect(sendDemoRequest("abcdefgh", payload, fetcher)).resolves.toBeUndefined();
    expect(fetcher).toHaveBeenCalledWith("https://formspree.io/f/abcdefgh", expect.objectContaining({ method: "POST", body: JSON.stringify(payload) }));
  });

  it("rejects endpoint failures and network errors without treating them as receipt", async () => {
    const payload = buildDemoRequestPayload(fields, readCampaignAttribution(""));
    const rejected = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 422 }));
    await expect(sendDemoRequest("abcdefgh", payload, rejected)).rejects.toThrow("demo_request_rejected");
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("offline"));
    await expect(sendDemoRequest("abcdefgh", payload, offline)).rejects.toThrow("offline");
  });
});

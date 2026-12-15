import type { HomeCopy } from "../ko/home";
import type { DeepWiden } from "../widen";
export const home: DeepWiden<HomeCopy> = {
  hero: {
    eyebrow: "For owners with products to sell and little time to promote them",
    titleLine1: "One product.", titleLine2: "A promotion ready to save.",
    body: "WooriTeam turns your product photo and a short description into a promotional image and post. Start with a basic template, edit the result, and save your set.",
    note: "Free, no sign-up or card · Photos stay in this browser · Trial in Korean",
    caption: "Basic template example · One image and one post", exampleLabel: "Example product", exampleName: "Jeju tangerines, 3 kg", exampleBody: "A winter snack to share with family", examplePrice: "KRW 19,000", exampleBrand: "Woori Farm", exampleNote: "The product and price are internal test inputs.",
  },
  steps: { label: "How it works", title: "Add a product, review the draft, and save.", items: [
    { title: "Tell us about one product", body: "Add a photo or product link, then its name and a short description. Check and enter details from the link yourself." },
    { title: "Edit the image and post", body: "Your details fill a basic template. Prices, discounts and stock claims are never invented." },
    { title: "Confirm and save", body: "Save one image and the post to publish yourself. No social account connection needed." },
  ] },
  sample: { label: "See a real creation result", title: "We tried it with a product first.", body: "An internal app test produced copy, an image and a ten-second video from tangerine product details. This is not a customer sales case or evidence of increased revenue.", link: "See the actual app output", alt: "Tangerine promotional image produced in an internal WooriTeam test", note: "App output · Internal test on November 28, 2026 · Separate from the free basic template trial." },
  scope: { title: "What you can try free today", body: "Create a promotional card and post from your photo and confirmed facts using a basic template. Video creation, automatic posting and performance collection are not included.", nextTitle: "Need more help?", nextBody: "After the trial, request a demonstration using your store's materials. Additional creation and service fees depend on the scope agreed with you.", link: "Request a store demonstration" },
  cta: { title: "Start with your first product promotion.", body: "All you need is a product name and a short description." },
};

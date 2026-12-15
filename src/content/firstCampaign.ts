/** 공개해도 되는 실제 자체 테스트 정보. 출처는 docs/marketing/first-campaign-assets.txt. */
export const firstCampaign = {
  id: "wooriteam_first_use",
  path: "/first-use",
  cta: "내 매장 자료로 시연 신청하기",
  testedOn: "2026년 11월 28일",
  assets: {
    image: "/campaigns/first-use/citrus-image.png",
    video: "/campaigns/first-use/citrus-demo.mp4",
    appPreview: "/campaigns/first-use/app-preview.jpg",
  },
  input: [
    { label: "브랜드", value: "우리농장" },
    { label: "상품", value: "제주 감귤 3kg" },
    { label: "가격", value: "19,000원" },
    { label: "컨셉", value: "가족과 나누는 겨울 간식" },
  ],
  steps: [
    { title: "상품 정보 입력", body: "상품·가격·브랜드·컨셉을 앱에 입력했습니다." },
    { title: "문구와 이미지 준비", body: "입력한 정보로 시나리오와 광고 이미지 1장을 만들었습니다." },
    { title: "세로 영상 제작", body: "생성한 이미지를 바탕으로 10초 세로 영상을 만들었습니다." },
    { title: "게시 전 미리보기", body: "문구·가격·영상이 들어간 네이버용 초안을 앱에서 확인했습니다." },
  ],
} as const;

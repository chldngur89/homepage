/** 앱 시연 화면을 그대로 찍은 사진을 휴대폰 테두리에 넣는다 (public/grana/app-*.webp). */
export function AppShot({ name, alt }: { name: "post" | "booking" | "working" | "done"; alt: string }) {
  return (
    <div className="shot">
      <img src={`/grana/app-${name}.webp`} alt={alt} width={804} height={1748} loading="lazy" decoding="async" />
    </div>
  );
}

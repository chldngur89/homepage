export type AppShotName = "post" | "booking" | "working" | "done";

/** 앱 시연 화면을 그대로 찍은 사진 한 장 (public/grana/app-*.webp). 겹쳐 두고 지금 화면만 보인다. */
export function AppShot({ name, alt, on }: { name: AppShotName; alt: string; on: boolean }) {
  return (
    <img
      src={`/grana/app-${name}.webp`}
      alt={alt}
      width={804}
      height={1748}
      loading="lazy"
      decoding="async"
      data-on={on ? "" : undefined}
    />
  );
}

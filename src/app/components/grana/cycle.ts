/**
 * public/grana/cycle.mp4 의 장면이 바뀌는 시각(초).
 * 두 가지 일(홍보 올리기 → 예약 받기)이 각각 네 단계를 지난다.
 * 영상을 다시 만들면 이 표도 같이 고친다.
 */
const MARKS: readonly { from: number; round: 0 | 1; step: 0 | 1 | 2 | 3 }[] = [
  { from: 0, round: 0, step: 0 },
  { from: 5.2, round: 0, step: 1 },
  { from: 10, round: 0, step: 2 },
  { from: 10.8, round: 0, step: 3 },
  { from: 16.1, round: 1, step: 0 },
  { from: 21.7, round: 1, step: 1 },
  { from: 26.5, round: 1, step: 2 },
  { from: 27.3, round: 1, step: 3 },
];

export function cycleAt(seconds: number): { round: number; step: number } {
  let hit = MARKS[0];
  for (const mark of MARKS) if (seconds >= mark.from) hit = mark;
  return { round: hit.round, step: hit.step };
}

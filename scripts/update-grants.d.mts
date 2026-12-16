type Raw = Record<string, unknown>;
export const PLACE_OR_EVENT: string[];
export function clean(value: unknown): string;
export function tagsFor(input: { title: string; summary: string; target: string; kind: string } | object): string[];
export function yearsFor(value: unknown): { pre: boolean; maxYears: number | null };
export function toNotice(raw: Raw): import("../src/app/components/grant/matchNotices").Notice | null;

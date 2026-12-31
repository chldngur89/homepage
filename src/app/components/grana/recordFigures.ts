/**
 * '일하는 방식' 기록 다섯 가지의 선 그림 (Hairline, MIT).
 * 쓰는 다섯 개만 가져와 나머지는 묶음에 들어가지 않게 한다.
 */
import { basket, drawer, phone, plot, riffle } from "@lucasmarkes/hairline";

export const recordFigures = { phone, riffle, basket, drawer, plot };
export type RecordFigureName = keyof typeof recordFigures;

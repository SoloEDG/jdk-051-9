import { HEIGHTS, tideHeight } from '../model/cycle';

export interface TideRow {
  offset: number;
  height: number;
  label: string;
}

export function upcoming(tick: number, count = 8): TideRow[] {
  const rows: TideRow[] = [];
  for (let offset = 0; offset < count; offset += 1) {
    const height = tideHeight(tick + offset);
    const next = tideHeight(tick + offset + 1);
    const label = next > height ? '涨' : next < height ? '退' : '停';
    rows.push({ offset, height, label });
  }
  return rows;
}

export function cycleLength(): number {
  return HEIGHTS.length;
}

export function gaugeFill(height: number): number {
  return height / 3;
}

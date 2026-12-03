import type { Expedition } from '../../../shared/types';

export const HEIGHTS = [0, 1, 2, 3, 3, 2, 1, 0] as const;

export function heightOf(doc: Expedition): number {
  return tideHeight(doc.tick);
}

export function tideHeight(tick: number): number {
  return HEIGHTS[((tick % HEIGHTS.length) + HEIGHTS.length) % HEIGHTS.length];
}

export function nextTick(tick: number): number {
  return tick + 1;
}

export function phaseName(tick: number): string {
  const height = tideHeight(tick);
  const rising = tideHeight(tick + 1) > height;
  const falling = tideHeight(tick + 1) < height;
  if (height === 0) return '最大干出';
  if (height >= 3 && !rising) return '高潮停积';
  if (rising) return '涨潮';
  if (falling) return '退潮';
  return '平潮';
}

export function hoursLeftToHigh(tick: number): number {
  let step = 0;
  while (tideHeight(tick + step) < 3 && step < HEIGHTS.length) step += 1;
  return step;
}

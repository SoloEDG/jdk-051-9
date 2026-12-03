import { cellAt, keyOf, neighbors } from '../../../shared/geometry';
import type { Cell, Expedition, Point } from '../../../shared/types';
import { isSpringSinkDune } from '../model/grid';

/** 大潮（停积潮）潮高：达到这一格水时西沙丘先沉一格。 */
export const SPRING_TIDE = 3;

/**
 * 某格在给定潮高下的有效高程。
 * 西沙丘本身在大潮里会沉一格，有效高程比静态高程低 1；
 * 东沙丘及其它格子不受影响。这只用于过水/上水判断，不改写档案里的静态高程。
 */
export function effectiveElevation(cell: Cell, height: number): number {
  const point: Point = { x: cell.x, y: cell.y };
  if (height >= SPRING_TIDE && isSpringSinkDune(point)) {
    return Math.max(0, cell.elevation - 1);
  }
  return cell.elevation;
}

export function transmits(cell: Cell, height: number): boolean {
  if (cell.trueKind === 'sea' || cell.trueKind === 'channel') return true;
  if (cell.trueKind === 'silt' || cell.trueKind === 'masonry' || cell.trueKind === 'camp') return false;
  return effectiveElevation(cell, height) < height;
}

export function wetSet(doc: Expedition, height: number): Set<string> {
  const seen = new Set<string>();
  const queue: { x: number; y: number }[] = [];
  for (const cell of doc.cells) {
    if (cell.trueKind !== 'sea') continue;
    seen.add(keyOf(cell.x, cell.y));
    queue.push({ x: cell.x, y: cell.y });
  }
  while (queue.length) {
    const here = queue.pop();
    if (!here) break;
    for (const next of neighbors(here.x, here.y)) {
      const cell = cellAt(doc, next.x, next.y);
      if (!cell || seen.has(keyOf(cell.x, cell.y))) continue;
      if (!transmits(cell, height)) continue;
      seen.add(keyOf(cell.x, cell.y));
      queue.push(next);
    }
  }
  return seen;
}

export function isWet(doc: Expedition, x: number, y: number, height: number, wet?: Set<string>): boolean {
  const cell = cellAt(doc, x, y);
  if (!cell || cell.trueKind === 'camp') return false;
  if (cell.trueKind === 'sea') return true;
  return (wet ?? wetSet(doc, height)).has(keyOf(x, y))
    && (effectiveElevation(cell, height) < height || cell.trueKind === 'channel');
}

export function wouldFloodPlayer(doc: Expedition, height: number): boolean {
  return isWet(doc, doc.player.x, doc.player.y, height);
}

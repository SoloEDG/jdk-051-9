import { cellAt, keyOf, neighbors } from '../../../shared/geometry';
import type { Cell, Expedition } from '../../../shared/types';

export function transmits(cell: Cell, height: number): boolean {
  if (cell.trueKind === 'sea' || cell.trueKind === 'channel') return true;
  if (cell.trueKind === 'silt' || cell.trueKind === 'masonry' || cell.trueKind === 'camp') return false;
  return cell.elevation < height;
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
  return (wet ?? wetSet(doc, height)).has(keyOf(x, y)) && (cell.elevation < height || cell.trueKind === 'channel');
}

export function wouldFloodPlayer(doc: Expedition, height: number): boolean {
  return isWet(doc, doc.player.x, doc.player.y, height);
}

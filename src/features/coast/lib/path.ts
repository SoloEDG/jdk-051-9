import { adjacent, cellAt } from '../../../shared/geometry';
import type { Expedition, Point } from '../../../shared/types';
import { walkableKind } from '../model/grid';
import { isWet } from './flood';

export function canStand(doc: Expedition, point: Point, height: number): boolean {
  const cell = cellAt(doc, point.x, point.y);
  if (!cell || !cell.revealed) return false;
  if (!walkableKind(cell.trueKind)) return false;
  return !isWet(doc, point.x, point.y, height);
}

export function canStep(doc: Expedition, to: Point, height: number): boolean {
  if (!adjacent(doc.player, to)) return false;
  return canStand(doc, to, height);
}

export function stepTo(doc: Expedition, to: Point, height: number): Expedition | null {
  if (!canStep(doc, to, height)) return null;
  return { ...doc, player: { x: to.x, y: to.y } };
}

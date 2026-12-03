import { adjacent, cellAt, same } from '../../../shared/geometry';
import type { Expedition, Point } from '../../../shared/types';
import { isWet } from '../../coast';
import { walkableKind } from '../../coast';

export function focusCell(doc: Expedition): Point {
  return doc.player;
}

export function canWork(doc: Expedition, at: Point, height: number): boolean {
  const cell = cellAt(doc, at.x, at.y);
  if (!cell || !cell.revealed) return false;
  if (!adjacent(doc.player, at) && !same(doc.player, at)) return false;
  if (isWet(doc, at.x, at.y, height)) return false;
  return walkableKind(cell.trueKind) || cell.trueKind === 'silt';
}

export function holding(doc: Expedition, role: 'probe' | 'pick' | 'crate'): boolean {
  const tool = doc.tools.find(item => item.id === doc.equipped);
  return Boolean(tool && tool.role === role && tool.durability > 0 && (tool.place === 'pack' || samePlace(tool.place, doc.player)));
}

function samePlace(place: Point | 'pack' | 'camp', player: Point): boolean {
  return typeof place !== 'string' && place.x === player.x && place.y === player.y;
}

export function wear(doc: Expedition, role: 'probe' | 'pick'): Expedition {
  return {
    ...doc,
    tools: doc.tools.map(tool => {
      if (tool.id !== doc.equipped || tool.role !== role) return tool;
      return { ...tool, durability: Math.max(0, tool.durability - 1) };
    }),
  };
}

import type { Find, Point, Relic } from '../../../shared/types';

export function makeFind(relic: Relic, tick: number, at: Point): Find {
  return {
    id: `find-${relic.id}-${tick}`,
    relicId: relic.id,
    name: relic.name,
    tick,
    at,
    clue: relic.clue,
  };
}

export function nextUnlock(relic: Relic): Point | null {
  return relic.unlock;
}

export function wallFixes(relic: Relic): Point[] {
  return relic.correct;
}

import { isPoint, same } from '../../../shared/geometry';
import type { Expedition, Relic, Tool } from '../../../shared/types';

export function packedRelics(doc: Expedition): Relic[] {
  return doc.relics.filter(relic => relic.place === 'pack');
}

export function packedTools(doc: Expedition): Tool[] {
  return doc.tools.filter(tool => tool.place === 'pack');
}

export function packCount(doc: Expedition): number {
  return packedRelics(doc).length + packedTools(doc).length;
}

export function crateBonus(doc: Expedition): number {
  const crate = doc.tools.find(tool => tool.role === 'crate' && tool.place === 'pack');
  return crate ? 3 : 0;
}

export function carriedWeight(doc: Expedition): number {
  return packedRelics(doc).reduce((sum, relic) => sum + relic.weight, 0);
}

export function weightCap(doc: Expedition): number {
  return doc.weightLimit + crateBonus(doc);
}

export function onGroundRelic(doc: Expedition): Relic[] {
  const here = doc.relics.filter(relic => isPoint(relic.place) && same(relic.place, doc.player));
  if (!atCamp(doc)) return here;
  return [...here, ...doc.relics.filter(relic => relic.place === 'camp')];
}

export function onGroundTool(doc: Expedition): Tool[] {
  const here = doc.tools.filter(tool => isPoint(tool.place) && same(tool.place, doc.player));
  if (!atCamp(doc)) return here;
  return [...here, ...doc.tools.filter(tool => tool.place === 'camp')];
}

export function atCamp(doc: Expedition): boolean {
  const cell = doc.cells.find(item => item.x === doc.player.x && item.y === doc.player.y);
  return cell?.trueKind === 'camp';
}

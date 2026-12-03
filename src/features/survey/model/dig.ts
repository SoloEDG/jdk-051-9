import { cellAt, isPoint } from '../../../shared/geometry';
import type { Expedition, Relic } from '../../../shared/types';
import { canWork, holding, wear } from '../lib/access';

export function relicHere(doc: Expedition, x: number, y: number): Relic | undefined {
  return doc.relics.find(relic => isPoint(relic.place) && relic.place.x === x && relic.place.y === y);
}

export function probeAt(doc: Expedition, height: number): { doc: Expedition; relic: Relic | null; error: string } {
  const at = doc.player;
  if (!canWork(doc, at, height)) return { doc, relic: null, error: '脚下既未出露，也站不稳。' };
  if (!holding(doc, 'probe')) return { doc, relic: null, error: '细探要装备还有刃口的探针。' };
  const cell = cellAt(doc, at.x, at.y);
  if (!cell || (cell.trueKind !== 'sand' && cell.trueKind !== 'chamber' && cell.trueKind !== 'dune')) {
    return { doc, relic: null, error: '这里没有可探的文化层。' };
  }
  const next = wear(doc, 'probe');
  const relic = relicHere(next, at.x, at.y);
  return { doc: next, relic: relic ?? null, error: '' };
}

export function cutSilt(doc: Expedition, height: number): { doc: Expedition; error: string } {
  const at = doc.player;
  if (!canWork(doc, at, height)) return { doc, error: '必须站在仍然干燥的淤塞上开坝。' };
  if (!holding(doc, 'pick')) return { doc, error: '开坝要装备镐。' };
  const cell = cellAt(doc, at.x, at.y);
  if (!cell || cell.trueKind !== 'silt') return { doc, error: '脚下不是淤塞坝。' };
  const worn = wear(doc, 'pick');
  return {
    doc: {
      ...worn,
      cells: worn.cells.map(item =>
        item.x === at.x && item.y === at.y
          ? { ...item, trueKind: 'channel', shownKind: 'channel', elevation: 0 }
          : item,
      ),
    },
    error: '',
  };
}

export function fillChannel(doc: Expedition, height: number): { doc: Expedition; error: string } {
  const at = doc.player;
  if (!canWork(doc, at, height)) return { doc, error: '回填也要站在干槽里。' };
  if (!holding(doc, 'pick')) return { doc, error: '回填要装备镐。' };
  const cell = cellAt(doc, at.x, at.y);
  if (!cell || cell.trueKind !== 'channel') return { doc, error: '脚下不是新开的槽。' };
  const worn = wear(doc, 'pick');
  return {
    doc: {
      ...worn,
      cells: worn.cells.map(item =>
        item.x === at.x && item.y === at.y
          ? { ...item, trueKind: 'sand', shownKind: 'sand', elevation: 1 }
          : item,
      ),
    },
    error: '',
  };
}

import type { Expedition, Relic } from '../../../shared/types';
import { makeFind } from '../lib/clues';

export function startingRelics(): Relic[] {
  return [
    {
      id: 'choir',
      name: '唱诗班花砖',
      weight: 2,
      place: { x: 3, y: 3 },
      clue: '北墙并不是滩沙，两格砌体被淤泥盖住。下一处看东厢。',
      unlock: { x: 8, y: 3 },
      correct: [{ x: 5, y: 2 }, { x: 6, y: 2 }],
    },
    {
      id: 'bronze',
      name: '青铜别针',
      weight: 3,
      place: { x: 8, y: 3 },
      clue: '东坝是后来封上的。潮坪上还有一门楣。',
      unlock: { x: 5, y: 6 },
      correct: [],
    },
    {
      id: 'bowl',
      name: '还愿陶碗',
      weight: 2,
      place: { x: 4, y: 3 },
      clue: '西厢与东厢曾是同一进院落。',
      unlock: null,
      correct: [],
    },
    {
      id: 'lintel',
      name: '石门楣',
      weight: 4,
      place: { x: 5, y: 6 },
      clue: '门楣只在低潮干出。它不属于后来的淤塞。',
      unlock: null,
      correct: [],
    },
  ];
}

export function recordFind(doc: Expedition, relic: Relic): Expedition {
  if (doc.finds.some(find => find.relicId === relic.id)) return doc;
  const find = makeFind(relic, doc.tick, doc.player);
  return { ...doc, finds: [find, ...doc.finds] };
}

export function lostNames(doc: Expedition): string[] {
  return doc.relics.filter(relic => relic.place === 'lost').map(relic => relic.name);
}

export function campNames(doc: Expedition): string[] {
  return doc.relics.filter(relic => relic.place === 'camp').map(relic => relic.name);
}

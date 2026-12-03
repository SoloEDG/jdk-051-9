import type { Cell, Expedition, Kind } from '../../../shared/types';

const LAYOUT = [
  '^^CC^^^^^^^^',
  '^..........^',
  '^.##....##.^',
  '^.sRR..RRs.^',
  '^.=.......=^',
  '^..........^',
  '.....L......',
  '..~~~~~~~~..',
  '~~~~~~~~~~~~',
];

const SHOWN: Record<string, Kind | undefined> = {
  '5,2': 'sand',
  '6,2': 'sand',
};

function kindOf(glyph: string): Kind {
  if (glyph === '~') return 'sea';
  if (glyph === 'C') return 'camp';
  if (glyph === '^') return 'dune';
  if (glyph === '#') return 'masonry';
  if (glyph === 'R') return 'chamber';
  if (glyph === 's') return 'silt';
  if (glyph === '=') return 'channel';
  return 'sand';
}

function elevationOf(kind: Kind, y: number): number {
  if (kind === 'camp') return 4;
  if (kind === 'dune') return 3;
  if (kind === 'masonry' || kind === 'chamber') return 2;
  if (kind === 'silt') return 1;
  if (kind === 'channel' || kind === 'sea') return 0;
  return y >= 6 ? 1 : 2;
}

export function createGrid(): { width: number; height: number; cells: Cell[] } {
  const height = LAYOUT.length;
  const width = LAYOUT[0].length;
  const cells: Cell[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const trueKind = kindOf(LAYOUT[y][x]);
      const shownKind = SHOWN[`${x},${y}`] ?? trueKind;
      const nearCamp = y <= 1 || trueKind === 'sea' || y >= 6;
      cells.push({
        x,
        y,
        elevation: elevationOf(trueKind, y),
        trueKind,
        shownKind,
        revealed: nearCamp,
        target: x === 3 && y === 3,
      });
    }
  }
  return { width, height, cells };
}

export function lintelSpot(): { x: number; y: number } {
  for (let y = 0; y < LAYOUT.length; y += 1) {
    const x = LAYOUT[y].indexOf('L');
    if (x >= 0) return { x, y };
  }
  return { x: 5, y: 6 };
}

export function walkableKind(kind: Kind): boolean {
  return kind !== 'sea' && kind !== 'masonry';
}

export function markTarget(doc: Expedition, x: number, y: number): Expedition {
  return {
    ...doc,
    cells: doc.cells.map(cell => ({ ...cell, target: cell.x === x && cell.y === y })),
  };
}

export function revealAround(doc: Expedition, x: number, y: number): Expedition {
  return {
    ...doc,
    cells: doc.cells.map(cell => {
      const near = Math.abs(cell.x - x) + Math.abs(cell.y - y) <= 1;
      return near ? { ...cell, revealed: true } : cell;
    }),
  };
}

export function paintShown(doc: Expedition, x: number, y: number, kind: Kind): Expedition {
  return {
    ...doc,
    cells: doc.cells.map(cell => (cell.x === x && cell.y === y ? { ...cell, shownKind: kind, revealed: true } : cell)),
  };
}

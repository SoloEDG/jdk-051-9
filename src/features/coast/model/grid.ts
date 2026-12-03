import type { Cell, Expedition, Kind, Point } from '../../../shared/types';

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

/**
 * 原始海图上的东坝坝肩（最东边的淤塞坝格子）。坐标来自初始布局，不随开坝/回填改变，
 * 因此坝肩被切成水道或回填成滩后仍然指得回同一个格子。
 * 同一排可能有东西两座淤塞坝，东坝取最靠右（x 最大）的一座。
 */
export function eastDamShoulder(): Point {
  for (let y = 0; y < LAYOUT.length; y += 1) {
    const x = LAYOUT[y].lastIndexOf('s');
    if (x >= 0) return { x, y };
  }
  return { x: 9, y: 3 };
}

/**
 * 叠标所用的两座沙丘：取与东坝坝肩同排、跨度最大的两座沙丘。
 * 西边那座（x 较小）就是大潮里先没顶的西沙丘，东边那座为东沙丘。
 * 坐标读自原始海图，不随现场涨落或开坝改变。
 */
export function transitDunes(): { west: Point; east: Point } {
  const shoulder = eastDamShoulder();
  const row = LAYOUT[shoulder.y];
  const dunes: Point[] = [];
  for (let x = 0; x < row.length; x += 1) {
    if (row[x] === '^') dunes.push({ x, y: shoulder.y });
  }
  if (dunes.length < 2) return { west: { x: 0, y: shoulder.y }, east: { x: row.length - 1, y: shoulder.y } };
  return { west: dunes[0], east: dunes[dunes.length - 1] };
}

/** 大潮里会沉一格、先没顶的那座沙丘（西沙丘）。 */
export function springSinkDune(): Point {
  return transitDunes().west;
}

/** 判断某格是不是西沙丘本身（用原始坐标，不依赖会被改动的 trueKind）。 */
export function isSpringSinkDune(point: Point): boolean {
  const sink = springSinkDune();
  return sink.x === point.x && sink.y === point.y;
}

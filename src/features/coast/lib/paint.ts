import { isPoint, keyOf } from '../../../shared/geometry';
import type { Cell, Expedition, Kind, Point } from '../../../shared/types';
import { isWet } from './flood';

export const TILE = 52;

const FILL: Record<Kind, string> = {
  sea: '#123848',
  sand: '#c9a27a',
  dune: '#b88958',
  rock: '#6d5b4f',
  channel: '#8a6a48',
  silt: '#7a5a3a',
  masonry: '#5c4a42',
  chamber: '#8d6f55',
  camp: '#d4b48a',
};

export function sizeOf(doc: Expedition): { width: number; height: number } {
  return { width: doc.width * TILE, height: doc.height * TILE };
}

function hatch(ctx: CanvasRenderingContext2D, cell: Cell, wet: boolean): void {
  if (cell.shownKind !== 'masonry' && cell.shownKind !== 'silt') return;
  ctx.strokeStyle = wet ? 'rgba(12,40,48,0.35)' : 'rgba(28,20,14,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const x = cell.x * TILE;
  const y = cell.y * TILE;
  for (let i = 6; i < TILE; i += 8) {
    ctx.moveTo(x + i, y);
    ctx.lineTo(x, y + i);
  }
  ctx.stroke();
}

function relicMark(ctx: CanvasRenderingContext2D, at: Point, spark: number): void {
  const cx = at.x * TILE + TILE / 2;
  const cy = at.y * TILE + TILE / 2;
  ctx.fillStyle = `rgba(232,160,74,${0.55 + spark * 0.35})`;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

/** 木桩：一根露出水面的标杆，涨潮没沙丘时仍要看得见。 */
function stakeMark(ctx: CanvasRenderingContext2D, at: Point): void {
  const cx = at.x * TILE + TILE / 2;
  const top = at.y * TILE + 6;
  const bottom = at.y * TILE + TILE - 6;
  ctx.strokeStyle = '#d44b3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, bottom);
  ctx.lineTo(cx, top);
  ctx.stroke();
  ctx.fillStyle = '#d44b3a';
  ctx.fillRect(cx - 6, top, 12, 4);
  ctx.fillStyle = '#f3e6cf';
  ctx.beginPath();
  ctx.arc(cx, top, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

export function paintCoast(
  ctx: CanvasRenderingContext2D,
  doc: Expedition,
  height: number,
  hover: Point | null,
  spark: number,
): void {
  const { width, height: pixelHeight } = sizeOf(doc);
  ctx.clearRect(0, 0, width, pixelHeight);
  const wetKeys = new Set<string>();
  for (const cell of doc.cells) {
    if (isWet(doc, cell.x, cell.y, height)) wetKeys.add(keyOf(cell.x, cell.y));
  }
  for (const cell of doc.cells) {
    const x = cell.x * TILE;
    const y = cell.y * TILE;
    const wet = wetKeys.has(keyOf(cell.x, cell.y));
    const kind = cell.revealed ? cell.shownKind : 'dune';
    ctx.fillStyle = cell.revealed ? FILL[kind] : '#24343c';
    ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    if (cell.revealed) hatch(ctx, cell, wet);
    if (wet && cell.trueKind !== 'sea') {
      ctx.fillStyle = 'rgba(26,107,122,0.46)';
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.fillStyle = 'rgba(200,228,212,0.55)';
      ctx.fillRect(x + 2, y + 2, TILE - 4, 3);
    }
    if (cell.target && cell.revealed) {
      ctx.strokeStyle = '#e8a04a';
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x + 6, y + 6, TILE - 12, TILE - 12);
      ctx.setLineDash([]);
    }
    if (hover && hover.x === cell.x && hover.y === cell.y) {
      ctx.strokeStyle = '#c8e4d4';
      ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
    }
  }
  for (const relic of doc.relics) {
    const place = relic.place;
    if (!isPoint(place)) continue;
    const cell = doc.cells.find(item => item.x === place.x && item.y === place.y);
    if (!cell?.revealed) continue;
    relicMark(ctx, place, spark);
  }
  const px = doc.player.x * TILE + TILE / 2;
  const py = doc.player.y * TILE + TILE / 2;
  ctx.fillStyle = '#1c1710';
  ctx.beginPath();
  ctx.arc(px, py + 4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a04a';
  ctx.beginPath();
  ctx.moveTo(px - 9, py - 2);
  ctx.lineTo(px + 9, py - 2);
  ctx.lineTo(px, py - 14);
  ctx.closePath();
  ctx.fill();
  if (doc.stake) stakeMark(ctx, doc.stake.at);
}

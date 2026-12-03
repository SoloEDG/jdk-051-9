import { cellAt } from '../../../shared/geometry';
import type { Cell, Expedition, Point } from '../../../shared/types';

export interface LayerNote {
  title: string;
  body: string;
}

export function describeCell(cell: Cell, height: number, wet: boolean): LayerNote[] {
  const notes: LayerNote[] = [
    { title: '显示', body: `${label(cell.shownKind)} · 高程 ${cell.elevation}` },
    { title: '干湿', body: wet ? `现潮 ${height} 已上水` : `现潮 ${height} 仍可站` },
  ];
  if (cell.shownKind !== cell.trueKind && cell.revealed) {
    notes.push({ title: '档案', body: '这格的公开图与砌体真值还不一致，要等出土线索改图。' });
  }
  if (cell.target) notes.push({ title: '目标', body: '档案指定的下一处勘探点。' });
  return notes;
}

function label(kind: Cell['trueKind']): string {
  const names = {
    sea: '外海',
    sand: '滩面',
    dune: '沙丘',
    rock: '礁岩',
    channel: '水道',
    silt: '淤塞坝',
    masonry: '砌体',
    chamber: '室内',
    camp: '营地',
  };
  return names[kind];
}

export function notesFor(doc: Expedition, at: Point, height: number, wet: boolean): LayerNote[] {
  const cell = cellAt(doc, at.x, at.y);
  if (!cell) return [{ title: '空', body: '格子越界。' }];
  if (!cell.revealed) return [{ title: '雾', body: '还没有走到能看见的距离。' }];
  return describeCell(cell, height, wet);
}

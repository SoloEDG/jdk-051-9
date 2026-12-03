import type { Cell, Expedition, Point } from './types';

export function keyOf(x: number, y: number): string {
  return `${x},${y}`;
}

export function same(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

export function isPoint(place: Point | string): place is Point {
  return typeof place === 'object' && place !== null && 'x' in place && 'y' in place;
}

export function inBounds(doc: Expedition, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < doc.width && y < doc.height;
}

export function cellAt(doc: Expedition, x: number, y: number): Cell | undefined {
  if (!inBounds(doc, x, y)) return undefined;
  return doc.cells[y * doc.width + x];
}

export function neighbors(x: number, y: number): Point[] {
  return [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 },
  ];
}

export function adjacent(a: Point, b: Point): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

export function clone<T>(value: T): T {
  return structuredClone(value);
}

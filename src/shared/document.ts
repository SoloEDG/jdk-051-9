import type { Expedition } from './types';
import { STORAGE_KEY } from './types';

export function readExpedition(): Expedition | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Expedition;
    if (parsed.version !== 1 || !Array.isArray(parsed.cells)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeExpedition(doc: Expedition): string {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    return '';
  } catch {
    return '本地存储写不下，现场仍可继续，刷新可能丢失。';
  }
}

export function clearExpedition(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function pushLog(doc: Expedition, line: string): Expedition {
  return { ...doc, log: [line, ...doc.log].slice(0, 24) };
}

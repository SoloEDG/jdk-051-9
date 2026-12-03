import { clearExpedition, readExpedition, writeExpedition } from '../../../shared/document';
import type { Expedition } from '../../../shared/types';

export function persist(doc: Expedition): string {
  return writeExpedition(doc);
}

export function restore(): Expedition | null {
  return readExpedition();
}

export function wipe(): void {
  clearExpedition();
}

export function summary(doc: Expedition): string {
  const kept = doc.relics.filter(relic => relic.place === 'camp').length;
  const lost = doc.relics.filter(relic => relic.place === 'lost').length;
  return `营地 ${kept} 件 · 流失 ${lost} 件 · 档案 ${doc.finds.length} 条`;
}

import { useCallback, useMemo, useState } from 'react';
import {
  createGrid,
  isWet,
  markTarget,
  paintShown,
  revealAround,
  stepTo,
  wouldFloodPlayer,
} from '../features/coast';
import { nextTick, tideHeight } from '../features/tide';
import { cutSilt, fillChannel, probeAt } from '../features/survey';
import { driveStake, recoverShoulder } from '../features/stake';
import { dropItem, equipTool, stashAtCamp, startingTools, takeItem, washAway } from '../features/gear';
import { nextUnlock, persist, recordFind, restore, startingRelics, wallFixes, wipe } from '../features/archive';
import { clone } from '../shared/geometry';
import { pushLog } from '../shared/document';
import type { Expedition } from '../shared/types';
import type { Command } from '../shared/commands';

function fresh(): Expedition {
  const grid = createGrid();
  return {
    version: 1,
    width: grid.width,
    height: grid.height,
    cells: grid.cells,
    player: { x: 3, y: 0 },
    tick: 6,
    relics: startingRelics(),
    tools: startingTools(),
    equipped: 'probe',
    packLimit: 4,
    weightLimit: 6,
    finds: [],
    stake: null,
    log: ['盐门修道院，退潮窗口刚打开。唱诗班在西厢。'],
  };
}

export function useExpedition() {
  const [doc, setDoc] = useState<Expedition>(() => restore() ?? fresh());
  const height = useMemo(() => tideHeight(doc.tick), [doc.tick]);
  const waitBlock = wouldFloodPlayer(doc, tideHeight(doc.tick + 1))
    ? '下一拍会淹没站位，先撤到高处。'
    : '';

  const commit = useCallback((next: Expedition, extra?: string) => {
    const stored = extra ? pushLog(next, extra) : next;
    const message = persist(stored);
    setDoc(message ? pushLog(stored, message) : stored);
  }, []);

  const apply = useCallback((command: Command) => {
    if (command.type === 'reset') {
      wipe();
      const next = fresh();
      persist(next);
      setDoc(next);
      return;
    }
    if (command.type === 'move') {
      const stepped = stepTo(doc, { x: command.x, y: command.y }, height);
      if (!stepped) {
        commit(pushLog(doc, '那边走不过去：没出露、在水里，或不是邻格。'));
        return;
      }
      commit(revealAround(stepped, command.x, command.y));
      return;
    }
    if (command.type === 'wait') {
      if (waitBlock) {
        commit(pushLog(doc, waitBlock));
        return;
      }
      const tick = nextTick(doc.tick);
      const water = tideHeight(tick);
      const washed = washAway({ ...doc, tick }, (x, y) => isWet({ ...doc, tick }, x, y, water));
      commit(washed, `潮时推进到 ${tick + 1}，潮高 ${water} 格。`);
      return;
    }
    if (command.type === 'probe') {
      const result = probeAt(doc, height);
      if (result.error) {
        commit(pushLog(doc, result.error));
        return;
      }
      let next = result.doc;
      if (result.relic) {
        next = recordFind(next, result.relic);
        for (const wall of wallFixes(result.relic)) next = paintShown(next, wall.x, wall.y, 'masonry');
        const unlock = nextUnlock(result.relic);
        if (unlock) next = markTarget(next, unlock.x, unlock.y);
        commit(next, `探到 ${result.relic.name}。${result.relic.clue}`);
        return;
      }
      commit(next, '这一层只有滩沙。');
      return;
    }
    if (command.type === 'cut') {
      const result = cutSilt(doc, height);
      commit(result.error ? pushLog(doc, result.error) : pushLog(result.doc, '淤塞切开，下一拍起按新通道过水。'));
      return;
    }
    if (command.type === 'fill') {
      const result = fillChannel(doc, height);
      commit(result.error ? pushLog(doc, result.error) : pushLog(result.doc, '槽已回填成滩。'));
      return;
    }
    if (command.type === 'stake') {
      const result = driveStake(doc, height);
      if (result.error || !result.stake) {
        commit(pushLog(doc, result.error || '这一拍打不下木桩。'));
        return;
      }
      const stake = result.stake;
      commit(
        result.doc,
        `木桩打在 ${stake.at.x},${stake.at.y}，档案锁定坝肩 ${stake.shoulder.x},${stake.shoulder.y}、潮高 ${stake.tideHeight} 格与两座沙丘。`,
      );
      return;
    }
    if (command.type === 'recover') {
      const result = recoverShoulder(doc, height);
      if (result.error || !result.point || !result.status) {
        commit(pushLog(doc, result.error || '木桩没能找回坝肩。'));
        return;
      }
      const marked = markTarget(result.doc, result.point.x, result.point.y);
      commit(marked, `凭木桩找回坝肩 ${result.point.x},${result.point.y}：${result.status.message}`);
      return;
    }
    if (command.type === 'equip') {
      const tool = doc.tools.find(item => item.id === command.id);
      commit(equipTool(doc, command.id), tool ? `装备${tool.name}` : '装备');
      return;
    }
    if (command.type === 'take') {
      const result = takeItem(doc, command.id);
      commit(result.error ? pushLog(doc, result.error) : pushLog(result.doc, '已装入背囊。'));
      return;
    }
    if (command.type === 'drop') {
      commit(dropItem(doc, command.id), '放到脚下。');
      return;
    }
    const result = stashAtCamp(doc);
    commit(result.error ? pushLog(doc, result.error) : pushLog(result.doc, '货物进了营地。'));
  }, [commit, doc, height, waitBlock]);

  return { doc: clone(doc), height, waitBlock, apply };
}

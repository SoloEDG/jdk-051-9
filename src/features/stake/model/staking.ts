import { cellAt, keyOf, same } from '../../../shared/geometry';
import type { Expedition, Point, StakeMark } from '../../../shared/types';
import {
  eastDamShoulder,
  isSpringSinkDune,
  isWet,
  SPRING_TIDE,
  transitDunes,
  walkableKind,
} from '../../coast';
import { tideHeight } from '../../tide';

export type StakeError = string;

export interface DriveResult {
  doc: Expedition;
  stake: StakeMark | null;
  error: StakeError;
}

export type ShoulderReason =
  | 'shoulder-dry'
  | 'shoulder-flooded'
  | 'shoulder-sea'
  | 'shoulder-blocked';

export interface ShoulderStatus {
  point: Point;
  standable: boolean;
  reason: ShoulderReason;
  message: string;
}

export interface RecoverResult {
  doc: Expedition;
  point: Point | null;
  status: ShoulderStatus | null;
  error: StakeError;
}

export interface StakeConsistency {
  ok: boolean;
  problems: string[];
}

/** 三点是否在同一条叠标线上（本海图为同排横线，做成可判定的纯几何检查）。 */
export function collinear(a: Point, b: Point, c: Point): boolean {
  return (b.y - a.y) * (c.x - a.x) === (c.y - a.y) * (b.x - a.x);
}

/** 木桩落点、两座沙丘、坝肩是否同线。 */
export function onTransitLine(stakePoint: Point, west: Point, east: Point, shoulder: Point): boolean {
  return collinear(west, east, stakePoint) && collinear(west, east, shoulder);
}

/** 某座沙丘在给定潮高下是否仍露出、可作为叠标。 */
export function duneVisible(doc: Expedition, dune: Point, height: number): boolean {
  const cell = cellAt(doc, dune.x, dune.y);
  if (!cell || cell.trueKind !== 'dune') return false;
  return !isWet(doc, dune.x, dune.y, height);
}

/** 西沙丘是否已在当前大潮里沉格没顶。 */
export function westDuneDrowned(doc: Expedition, height: number): boolean {
  const { west } = transitDunes();
  return height >= SPRING_TIDE && isSpringSinkDune(west) && isWet(doc, west.x, west.y, height);
}

/** 两座沙丘此刻是否都还能当叠标；只要西沙丘没顶，现场叠标线就不可再用。 */
export function transitUsable(doc: Expedition, height: number): boolean {
  const { west, east } = transitDunes();
  return duneVisible(doc, west, height) && duneVisible(doc, east, height);
}

/**
 * 打桩：把打桩那一拍的两座沙丘、潮高和它们共同指向的坝肩冻结进档案。
 * 必须站在两座沙丘都露出的叠标线上，落点本身要站得稳；坝肩格子也必须成立。
 */
export function driveStake(doc: Expedition, height = tideHeight(doc.tick)): DriveResult {
  const at = doc.player;
  const { west, east } = transitDunes();
  const shoulder = eastDamShoulder();

  const westCell = cellAt(doc, west.x, west.y);
  const eastCell = cellAt(doc, east.x, east.y);
  if (!westCell || westCell.trueKind !== 'dune' || !eastCell || eastCell.trueKind !== 'dune') {
    return { doc, stake: null, error: '叠标沙丘在海图上找不到，不能凭两沙丘定线。' };
  }
  if (!duneVisible(doc, west, height) || !duneVisible(doc, east, height)) {
    return { doc, stake: null, error: '西沙丘或东沙丘已经没在水下，现在测的叠标线会偏，不能打桩。' };
  }
  if (!onTransitLine(at, west, east, shoulder)) {
    return { doc, stake: null, error: '站位不在西沙丘、东沙丘与东坝的叠标线上，木桩对不准坝肩。' };
  }
  const standCell = cellAt(doc, at.x, at.y);
  if (!standCell || !standCell.revealed || !walkableKind(standCell.trueKind) || isWet(doc, at.x, at.y, height)) {
    return { doc, stake: null, error: '脚下这格没出露或站不稳，没法把木桩打下去。' };
  }
  // 坝肩在档案层面只需是同一叠标线上、非海非丘、可步行的格子；
  // 是否走到能看清（revealed）与当场干湿，留给找回那一步的站位体检。
  const shoulderCell = cellAt(doc, shoulder.x, shoulder.y);
  if (!shoulderCell || shoulderCell.trueKind === 'sea' || shoulderCell.trueKind === 'dune'
    || !walkableKind(shoulderCell.trueKind)) {
    return { doc, stake: null, error: '叠标线指向的坝肩不是可站立的坝格，木桩不能立档。' };
  }

  const stake: StakeMark = {
    id: `stake-${doc.tick}-${keyOf(at.x, at.y)}`,
    at: { x: at.x, y: at.y },
    shoulder: { x: shoulder.x, y: shoulder.y },
    westDune: { x: west.x, y: west.y },
    eastDune: { x: east.x, y: east.y },
    tideHeight: height,
    tick: doc.tick,
  };
  return { doc: { ...doc, stake }, stake, error: '' };
}

/**
 * 检查一个候选坝肩格子此刻能不能站上去继续开坝或回填。
 * 返回 null 表示格子在海图上不存在（越界/进了外海之外的空索引）。
 */
export function inspectShoulder(doc: Expedition, point: Point, height: number): ShoulderStatus | null {
  const cell = cellAt(doc, point.x, point.y);
  if (!cell) {
    return { point, standable: false, reason: 'shoulder-sea', message: '格子越界，指到外海去了。' };
  }
  if (cell.trueKind === 'sea') {
    return { point, standable: false, reason: 'shoulder-sea', message: '这是外海格子，站不住人。' };
  }
  if (cell.trueKind === 'dune') {
    const drowned = isWet(doc, point.x, point.y, height);
    return {
      point,
      standable: false,
      reason: drowned ? 'shoulder-flooded' : 'shoulder-blocked',
      message: drowned
        ? '指到了已经没在水下的沙丘顶，不能当坝肩。'
        : '指到了沙丘顶，不是东坝坝肩。',
    };
  }
  if (!walkableKind(cell.trueKind)) {
    return { point, standable: false, reason: 'shoulder-blocked', message: '这格是砌体，没法站上去开坝或回填。' };
  }
  if (isWet(doc, point.x, point.y, height)) {
    return { point, standable: false, reason: 'shoulder-flooded', message: '坝肩这拍在水下，等退潮再站。' };
  }
  return { point, standable: true, reason: 'shoulder-dry', message: '坝肩出露站稳，可以继续开坝或回填。' };
}

/**
 * 凭木桩档案找回坝肩。
 * 只信打桩那一拍冻结进档案的格子，不重新用两座沙丘测线——
 * 因为更高潮时西沙丘已沉格没顶，重测的叠标线会偏。
 * 找回的格子必须当场能站上去，不能是水下沙丘顶，也不能是外海；
 * 这一步的安全判断直接落在档案格子上，不被档案与现图的其它出入短路。
 */
export function recoverShoulder(doc: Expedition, height = tideHeight(doc.tick)): RecoverResult {
  const stake = doc.stake;
  if (!stake) return { doc, point: null, status: null, error: '还没有木桩，先在叠标线上打下一根。' };

  // 安全判断优先：无论档案是否被改坏，先保证找回的格子站得上去，
  // 不会指到水下沙丘顶，也不会指到外海。
  const point = { x: stake.shoulder.x, y: stake.shoulder.y };
  const status = inspectShoulder(doc, point, height);
  if (!status || !status.standable) {
    return { doc, point, status, error: status ? status.message : '坝肩格子越界，指到外海去了。' };
  }

  // 格子可站之后，再核档案在打桩那一拍是否自洽。
  const snapshot = verifySnapshot(stake);
  if (!snapshot.ok) {
    return { doc, point: null, status: null, error: `木桩档案自身对不上打桩那拍：${snapshot.problems.join('；')}` };
  }
  return { doc, point, status, error: '' };
}

/**
 * 核对木桩档案自身在打桩那一拍是否自洽：落点/两沙丘/坝肩共线、潮高与潮时对得上、
 * 那一拍两座沙丘都还露出。只依赖档案冻结的数据，不读之后被涨潮改写的现场。
 */
export function verifySnapshot(stake: StakeMark): StakeConsistency {
  const problems: string[] = [];
  if (!onTransitLine(stake.at, stake.westDune, stake.eastDune, stake.shoulder)) {
    problems.push('木桩落点、两座沙丘与坝肩不在同一条叠标线上。');
  }
  const archivedHeight = tideHeight(stake.tick);
  if (archivedHeight !== stake.tideHeight) {
    problems.push(`档案潮高 ${stake.tideHeight} 与打桩潮时 ${stake.tick + 1} 的表定潮高 ${archivedHeight} 不符。`);
  }
  // 西沙丘（叠标里先没的那座、即大潮沉格沙丘）一到大潮潮高就沉格没顶；
  // 东沙丘高程 3，在最高潮高 3 下因严格小于判断仍干出，不会先没。
  // 因此凡档案潮高已到大潮，打桩那拍的叠标线就不可靠。
  if (stake.tideHeight >= SPRING_TIDE && isSpringSinkDune(stake.westDune)) {
    problems.push('打桩那一拍西沙丘已在大潮里沉格没顶，叠标线当时就不可靠。');
  }
  return { ok: problems.length === 0, problems };
}

/**
 * 核对档案里「木桩指向的坝肩」是否对得上打桩那一拍的两座沙丘与潮高，
 * 以及档案坐标是否仍与当前海图一致。用于档案面板与人工复核。
 */
export function verifyStake(doc: Expedition): StakeConsistency {
  const stake = doc.stake;
  if (!stake) return { ok: false, problems: ['没有木桩档案。'] };
  const problems: string[] = [...verifySnapshot(stake).problems];
  const { west, east } = transitDunes();
  const shoulder = eastDamShoulder();
  if (!same(stake.westDune, west)) problems.push('档案里的西沙丘和海图叠标西沙丘不是同一格。');
  if (!same(stake.eastDune, east)) problems.push('档案里的东沙丘和海图叠标东沙丘不是同一格。');
  if (!same(stake.shoulder, shoulder)) problems.push('档案指向的坝肩格子和海图东坝坝肩不一致。');
  return { ok: problems.length === 0, problems };
}

/** 档案面板用：一句话说明现在为什么不能再用两座沙丘重测。 */
export function transitDriftNote(doc: Expedition, height: number): string {
  if (transitUsable(doc, height)) return '两座沙丘都露出，叠标线当前可用。';
  if (westDuneDrowned(doc, height)) {
    return '西沙丘已在大潮里沉格没顶，重测叠标线会偏；坝肩只凭木桩档案找回。';
  }
  return '至少一座沙丘已被潮水淹没，现场叠标线不可用，坝肩只凭木桩档案找回。';
}

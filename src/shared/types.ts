export type Kind =
  | 'sea'
  | 'sand'
  | 'dune'
  | 'rock'
  | 'channel'
  | 'silt'
  | 'masonry'
  | 'chamber'
  | 'camp';

export type Point = { x: number; y: number };

export type RelicPlace = Point | 'pack' | 'camp' | 'lost';
export type ToolPlace = Point | 'pack' | 'camp';

/**
 * 木桩档案。打桩那一拍把两座沙丘、潮高和它们共同指向的坝肩一起冻结进档案，
 * 之后即使西沙丘在大潮里沉格没顶，也只凭档案里的格子找回坝肩，不再重测叠标线。
 */
export interface StakeMark {
  id: string;
  /** 木桩落点（叠标线上的格子）。 */
  at: Point;
  /** 打桩时两座沙丘共同指向、木桩要找回的坝肩格子。 */
  shoulder: Point;
  /** 打桩那一拍的西沙丘（先没的一座）。 */
  westDune: Point;
  /** 打桩那一拍的东沙丘。 */
  eastDune: Point;
  /** 打桩那一拍的潮高（格）。 */
  tideHeight: number;
  /** 打桩那一拍的潮时序号。 */
  tick: number;
}

export interface Cell {
  x: number;
  y: number;
  elevation: number;
  trueKind: Kind;
  shownKind: Kind;
  revealed: boolean;
  target: boolean;
}

export interface Relic {
  id: string;
  name: string;
  weight: number;
  place: RelicPlace;
  clue: string;
  unlock: Point | null;
  correct: Point[];
}

export interface Tool {
  id: string;
  name: string;
  role: 'probe' | 'pick' | 'crate';
  durability: number;
  place: ToolPlace;
}

export interface Find {
  id: string;
  relicId: string;
  name: string;
  tick: number;
  at: Point;
  clue: string;
}

export interface Expedition {
  version: 1;
  width: number;
  height: number;
  cells: Cell[];
  player: Point;
  tick: number;
  relics: Relic[];
  tools: Tool[];
  equipped: string | null;
  packLimit: number;
  weightLimit: number;
  finds: Find[];
  /** 当前唯一的一根定位木桩；没有打过桩时为 null。 */
  stake: StakeMark | null;
  log: string[];
}

export const STORAGE_KEY = 'jdk051-saltgate';

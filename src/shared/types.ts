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
  log: string[];
}

export const STORAGE_KEY = 'jdk051-saltgate';

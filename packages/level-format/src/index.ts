export const GRID_WIDTH = 13;
export const GRID_HEIGHT = 10;

export type Tile = "empty" | "wall" | "special" | "spike";
export type Position = { x: number; y: number };
export type Form = "ball" | "square";
export type Door = { id: string; position: Position; initiallyOpen?: boolean };
export type Switch = {
  id: string;
  position: Position;
  form: Form | "either";
  toggles: string[];
};
export type Teleporter = { id: string; position: Position; targetId: string };

export type Level = {
  id: string;
  width: number;
  height: number;
  tiles: Tile[][];
  ball: Position;
  /** Optional: some levels are ball-only ("■ absent" in game HUD). */
  square?: Position;
  stars: Position[];
  doors?: Door[];
  switches?: Switch[];
  teleporters?: Teleporter[];
};

const LEVEL_KEYS = [
  "id",
  "width",
  "height",
  "tiles",
  "ball",
  "square",
  "stars",
  "doors",
  "switches",
  "teleporters",
] as const;

/**
 * Rebuild a level keeping only the known fields of the format, dropping any
 * junk a legacy tool may have serialized (e.g. a stale "default" blob).
 * Returns a fresh deep copy.
 */
export function sanitizeLevel(level: Level): Level {
  const clean: Level = {
    id: level.id,
    width: level.width,
    height: level.height,
    tiles: level.tiles.map((row) => [...row]),
    ball: clonePosition(level.ball),
    ...(level.square ? { square: clonePosition(level.square) } : {}),
    stars: level.stars.map(clonePosition),
  };
  if (level.doors) {
    clean.doors = level.doors.map((door) => ({
      ...door,
      position: clonePosition(door.position),
    }));
  }
  if (level.switches) {
    clean.switches = level.switches.map((item) => ({
      ...item,
      position: clonePosition(item.position),
      toggles: [...item.toggles],
    }));
  }
  if (level.teleporters) {
    clean.teleporters = level.teleporters.map((item) => ({
      ...item,
      position: clonePosition(item.position),
    }));
  }
  return clean;
}

export { LEVEL_KEYS };

export function createEmptyLevel(id = "prototype-1"): Level {
  return {
    id,
    width: GRID_WIDTH,
    height: GRID_HEIGHT,
    tiles: Array.from({ length: GRID_HEIGHT }, () =>
      Array.from({ length: GRID_WIDTH }, () => "empty" as Tile),
    ),
    ball: { x: 1, y: 1 },
    square: { x: 2, y: 1 },
    stars: [],
  };
}

export function isInside(level: Level, position: Position): boolean {
  return (
    position.x >= 0 &&
    position.x < level.width &&
    position.y >= 0 &&
    position.y < level.height
  );
}

export function isWall(level: Level, position: Position): boolean {
  return (
    isInside(level, position) && level.tiles[position.y][position.x] === "wall"
  );
}

/** Spikes are lethal wherever they are placed. */
export function isSpike(level: Level, position: Position): boolean {
  return (
    isInside(level, position) && level.tiles[position.y][position.x] === "spike"
  );
}

export function samePosition(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

export function clonePosition(position: Position): Position {
  return { ...position };
}

export function cloneLevel(level: Level): Level {
  return {
    ...level,
    tiles: level.tiles.map((row) => [...row]),
    ball: clonePosition(level.ball),
    square: level.square ? clonePosition(level.square) : level.square,
    stars: level.stars.map(clonePosition),
    doors: level.doors?.map((door) => ({
      ...door,
      position: clonePosition(door.position),
    })),
    switches: level.switches?.map((item) => ({
      ...item,
      position: clonePosition(item.position),
      toggles: [...item.toggles],
    })),
    teleporters: level.teleporters?.map((item) => ({
      ...item,
      position: clonePosition(item.position),
    })),
  };
}

export {
  campaign,
  world1,
  world2,
  world3,
  world4,
  world5,
  worlds,
  getWorld,
  getLevel,
  puzzleMechanics,
  worldDesign,
} from "./campaign-json";
export type {
  WorldDefinition,
  PuzzleMechanic,
  PuzzleDifficulty,
} from "./campaign";
export { validateLevel } from "./validator";
export { doorSwitchTutorials } from "./mechanics";
export { teleporterTutorials } from "./teleporters";
export { world3Refined } from "./world3-refined";
export {
  christmas,
  halloween,
  newYearSurprise,
  seasonalEvents,
  isSeasonalEventAvailable,
  isSeasonalEventPublished,
  challengeLevels,
} from "./seasonal";
export type { SeasonalEvent, SeasonalTheme } from "./seasonal";

export { BAT_MASK, TREE_MASK, shapeToStars } from "./shapes";
export type { ShapeMask } from "./shapes";

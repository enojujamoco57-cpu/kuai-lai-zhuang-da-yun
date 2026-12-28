// =============================================================================
// 5×5 迷雾地图生成与翻格解锁逻辑（纯 TS）
// =============================================================================

import type { MapTile, TileState, TileType } from './types';
import { MAP_SIZE, TOTAL_FLOORS } from './types';
import { getWorld } from '../data/worlds';
import type { WorldDef } from '../data/worlds';

export type FlatTiles = MapTile[];

export interface FloorPlan {
  floor: number;
  /** 扁平 25 格，index = y * 5 + x */
  tiles: FlatTiles;
  start: { x: number; y: number };
  stairs: { x: number; y: number };
}

interface TileCounts {
  monster: number;
  elite: number;
  event: number;
  chest: number;
  shop: number;
  trap: number;
  empty: number;
}

/** 每层内容分布（25 格 = 1 出生点 + 1 电梯/Boss门 + 以下内容） */
export const FLOOR_COUNTS: Record<number, TileCounts> = {
  1: { monster: 4, elite: 1, event: 5, chest: 2, shop: 1, trap: 2, empty: 8 },
  2: { monster: 5, elite: 1, event: 5, chest: 2, shop: 1, trap: 3, empty: 6 },
  3: { monster: 5, elite: 2, event: 4, chest: 2, shop: 1, trap: 3, empty: 6 },
};

export function idx(x: number, y: number): number {
  return y * MAP_SIZE + x;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function manhattan(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function isAdjacent(ax: number, ay: number, bx: number, by: number): boolean {
  return manhattan(ax, ay, bx, by) === 1;
}

function makeTile(x: number, y: number, type: TileType): MapTile {
  return { x, y, type, state: 'hidden' };
}

function edgeCells(): { x: number; y: number }[] {
  const cells: { x: number; y: number }[] = [];
  for (let i = 0; i < MAP_SIZE; i++) {
    cells.push({ x: i, y: 0 }, { x: i, y: MAP_SIZE - 1 }, { x: 0, y: i }, { x: MAP_SIZE - 1, y: i });
  }
  return cells;
}

/**
 * 生成一层 5×5 地图：
 * 1. 出生点随机落在边缘格；2. 电梯/Boss 门放在离出生点最远的格子；
 * 3. 其余格子按层配置洗牌分配；精英怪与出生点保持 ≥3 曼哈顿距离。
 * 怪物池与 Boss 由所属位面决定（三大位面独立掉落/独立怪物）。
 */
export function generateFloor(floor: number, monsterIds: readonly string[] = [], bossId = 'boss_p10'): FloorPlan {
  const start = pick(edgeCells());
  let best = -1;
  let farCells: { x: number; y: number }[] = [];
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      if (x === start.x && y === start.y) continue;
      const d = manhattan(start.x, start.y, x, y);
      if (d > best) {
        best = d;
        farCells = [{ x, y }];
      } else if (d === best) {
        farCells.push({ x, y });
      }
    }
  }
  const stairs = pick(farCells);

  const counts = FLOOR_COUNTS[floor] ?? FLOOR_COUNTS[1];
  const bag: TileType[] = [];
  (Object.keys(counts) as (keyof TileCounts)[]).forEach((t) => {
    for (let i = 0; i < counts[t]; i++) bag.push(t);
  });

  const others: { x: number; y: number }[] = [];
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      if ((x === start.x && y === start.y) || (x === stairs.x && y === stairs.y)) continue;
      others.push({ x, y });
    }
  }
  // bag 长度应恰好等于 others 长度（23）；若配置有误则用 empty 补齐/裁剪
  while (bag.length < others.length) bag.push('empty');
  const shuffled = shuffle(bag).slice(0, others.length);

  const typeAt = new Map<number, TileType>();
  others.forEach((c, i) => typeAt.set(idx(c.x, c.y), shuffled[i]));

  // 精英怪远离出生点（≥3），不满足则与远处的空地交换
  for (const c of others) {
    const i = idx(c.x, c.y);
    if (typeAt.get(i) === 'elite' && manhattan(start.x, start.y, c.x, c.y) < 3) {
      const swapTarget = others.find(
        (o) => typeAt.get(idx(o.x, o.y)) === 'empty' && manhattan(start.x, start.y, o.x, o.y) >= 3,
      );
      if (swapTarget) {
        const j = idx(swapTarget.x, swapTarget.y);
        typeAt.set(j, 'elite');
        typeAt.set(i, 'empty');
      }
    }
    if (typeAt.get(i) === 'shop' && manhattan(start.x, start.y, c.x, c.y) < 2) {
      const swapTarget = others.find(
        (o) => typeAt.get(idx(o.x, o.y)) === 'empty' && manhattan(start.x, start.y, o.x, o.y) >= 2,
      );
      if (swapTarget) {
        const j = idx(swapTarget.x, swapTarget.y);
        typeAt.set(j, 'shop');
        typeAt.set(i, 'empty');
      }
    }
  }

  const tiles: FlatTiles = [];
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      if (x === start.x && y === start.y) {
        tiles.push(makeTile(x, y, 'start'));
      } else if (x === stairs.x && y === stairs.y) {
        const t = makeTile(x, y, 'stairs');
        t.payloadId = floor === 3 ? bossId : `floor_${floor + 1}`;
        tiles.push(t);
      } else {
        const type = typeAt.get(idx(x, y)) ?? 'empty';
        const t = makeTile(x, y, type);
        if (type === 'monster' || type === 'elite') t.payloadId = pick(monsterIds);
        tiles.push(t);
      }
    }
  }

  return { floor, tiles, start, stairs };
}

/** 扁平 → 二维 [y][x] */
export function toGrid(tiles: FlatTiles): MapTile[][] {
  const grid: MapTile[][] = [];
  for (let y = 0; y < MAP_SIZE; y++) {
    const row: MapTile[] = [];
    for (let x = 0; x < MAP_SIZE; x++) row.push(tiles[idx(x, y)]);
    grid.push(row);
  }
  return grid;
}

/** 二维 → 扁平 */
export function toFlat(grid: MapTile[][]): FlatTiles {
  return grid.flat();
}

export function cloneGrid(grid: MapTile[][]): MapTile[][] {
  return grid.map((row) => row.map((t) => ({ ...t })));
}

/** 生成全部 3 层；返回 maps[floor-1][y][x]，出生点已翻开、相邻格高亮。怪物池与 Boss 取自所属位面 */
export function generateAllFloors(world: WorldDef | string): MapTile[][][] {
  const w = typeof world === 'string' ? getWorld(world) : world;
  const result: MapTile[][][] = [];
  for (let f = 1; f <= TOTAL_FLOORS; f++) {
    const plan = generateFloor(f, w.monsterIds, w.bossId);
    const grid = toGrid(plan.tiles);
    grid[plan.start.y][plan.start.x].state = 'cleared';
    result.push(updateReachable(grid, plan.start.x, plan.start.y));
  }
  return result;
}

export function findStart(grid: MapTile[][]): { x: number; y: number } {
  for (const row of grid) {
    for (const t of row) if (t.type === 'start') return { x: t.x, y: t.y };
  }
  return { x: 0, y: 0 };
}

export function findStairs(grid: MapTile[][]): { x: number; y: number } {
  for (const row of grid) {
    for (const t of row) if (t.type === 'stairs') return { x: t.x, y: t.y };
  }
  return { x: MAP_SIZE - 1, y: MAP_SIZE - 1 };
}

/**
 * 根据玩家位置刷新「可探索」高亮：与玩家相邻的隐藏格 → reachable，其余 → hidden。
 * 已翻开（revealed / cleared）的格子状态保持不变。
 */
export function updateReachable(grid: MapTile[][], px: number, py: number): MapTile[][] {
  return grid.map((row) =>
    row.map((t) => {
      if (t.state === 'revealed' || t.state === 'cleared') return t;
      const next: TileState = isAdjacent(t.x, t.y, px, py) ? 'reachable' : 'hidden';
      return t.state === next ? t : { ...t, state: next };
    }),
  );
}

/** 连通性校验：从出生点 BFS，应能到达全部 25 格 */
export function validateConnectivity(grid: MapTile[][]): boolean {
  const start = findStart(grid);
  const seen = new Set<number>();
  const queue = [start];
  seen.add(idx(start.x, start.y));
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = [
      { x: cur.x + 1, y: cur.y },
      { x: cur.x - 1, y: cur.y },
      { x: cur.x, y: cur.y + 1 },
      { x: cur.x, y: cur.y - 1 },
    ];
    for (const n of neighbors) {
      if (n.x < 0 || n.y < 0 || n.x >= MAP_SIZE || n.y >= MAP_SIZE) continue;
      const i = idx(n.x, n.y);
      if (seen.has(i)) continue;
      seen.add(i);
      queue.push(n);
    }
  }
  return seen.size === MAP_SIZE * MAP_SIZE;
}

export function countExplored(grid: MapTile[][]): number {
  return toFlat(grid).filter((t) => t.state === 'revealed' || t.state === 'cleared').length;
}

/** 某格当前可点击：与玩家相邻，或就是玩家所在格（且未处理完） */
export function canClickTile(grid: MapTile[][], px: number, py: number, x: number, y: number): boolean {
  if (isAdjacent(px, py, x, y)) return true;
  if (px === x && py === y) {
    const t = grid[y]?.[x];
    return !!t && t.state === 'revealed';
  }
  return false;
}

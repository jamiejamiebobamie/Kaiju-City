import { getDistanceToFrom } from 'Game/utils';

type TileIndex = { i: number; j: number };
type Point = { x: number; y: number };

type FindPathProps = {
  start: TileIndex;
  goal: TileIndex;
  getAdjacentTiles: (tile: TileIndex) => Array<TileIndex>;
  getLocation: (tile: TileIndex) => Point;
  getIsBlocked?: (tile: TileIndex) => boolean;
  getExtraCost?: (tile: TileIndex) => number; // extra cost of entering a tile, in tiles
};

// (a number, not text: quicker to make and look up, and the searches make a great many. Jamie, mobile playtest 7, M104.
// Unique while a column is under 32768 tiles from 0, either way)
const getKey = ({ i, j }: TileIndex) => i * 65536 + j;

/*
    A* over the hexagon tiles.
    Returns the path from 'start' to 'goal', without 'start'. Empty if 'goal' cannot be reached.
*/
export const findPath = ({
  start,
  goal,
  getAdjacentTiles,
  getLocation,
  getIsBlocked = () => false,
  getExtraCost = () => 0
}: FindPathProps): Array<TileIndex> => {
  const startKey = getKey(start);
  const goalKey = getKey(goal);
  if (startKey === goalKey) return [];

  const goalLocation = getLocation(goal);
  const startLocation = getLocation(start);
  const firstNeighbor = getAdjacentTiles(start)[0];
  if (!firstNeighbor) return [];

  // scales the straight-line distance to tiles, so the heuristic never overestimates by much
  const tileWidth = getDistanceToFrom(getLocation(firstNeighbor), startLocation) || 1;
  const getHeuristic = (tile: TileIndex) => getDistanceToFrom(getLocation(tile), goalLocation) / tileWidth;

  /*
    The open tiles in a heap (Jamie, mobile playtest 2, M27: the old pass over every open tile each step made the
    fights' paths slow on a phone). The same pick as that pass: the lowest estimate, and of equal ones the tile that
    went into the open set first (a Map's order: 'seq', given when a tile goes in, kept when its estimate improves).
  */
  const openSeq = new Map<number, number>([[startKey, 0]]);
  let nextSeq = 1;
  const costSoFar = new Map<number, number>([[startKey, 0]]);
  const estimatedCost = new Map<number, number>([[startKey, getHeuristic(start)]]);
  const cameFrom = new Map<number, TileIndex>();
  type Entry = { cost: number; seq: number; key: number; tile: TileIndex };
  const heap: Array<Entry> = [];
  const isBefore = (a: Entry, b: Entry) => a.cost < b.cost || (a.cost === b.cost && a.seq < b.seq);
  const push = (entry: Entry) => {
    heap.push(entry);
    let at = heap.length - 1;
    while (at > 0) {
      const up = (at - 1) >> 1;
      if (!isBefore(heap[at], heap[up])) break;
      [heap[at], heap[up]] = [heap[up], heap[at]];
      at = up;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop() as Entry;
    if (heap.length) {
      heap[0] = last;
      let at = 0;
      for (;;) {
        const left = at * 2 + 1;
        const right = left + 1;
        let best = at;
        if (left < heap.length && isBefore(heap[left], heap[best])) best = left;
        if (right < heap.length && isBefore(heap[right], heap[best])) best = right;
        if (best === at) break;
        [heap[at], heap[best]] = [heap[best], heap[at]];
        at = best;
      }
    }
    return top;
  };
  push({ cost: estimatedCost.get(startKey) as number, seq: 0, key: startKey, tile: start });

  while (heap.length) {
    const entry = pop();
    // (an old entry: the tile left the open set, or its estimate has improved since)
    if (openSeq.get(entry.key) !== entry.seq || estimatedCost.get(entry.key) !== entry.cost) continue;
    const currKey = entry.key;
    const currTile = entry.tile;

    if (currKey === goalKey) {
      const path: Array<TileIndex> = [];
      let step: TileIndex | undefined = currTile;
      while (step && getKey(step) !== startKey) {
        // (a copy: getAdjacentTiles may hand out tiles it keeps, which a caller must not get to change)
        path.push({ i: step.i, j: step.j });
        step = cameFrom.get(getKey(step));
      }
      return path.reverse();
    }

    openSeq.delete(currKey);
    const currCost = costSoFar.get(currKey) as number;

    const nextTiles = getAdjacentTiles(currTile);
    for (let n = 0; n < nextTiles.length; n += 1) {
      const tile = nextTiles[n];
      const key = getKey(tile);
      if (key !== goalKey && getIsBlocked(tile)) continue;
      const cost = currCost + 1 + getExtraCost(tile);
      if (cost < (costSoFar.get(key) ?? Number.MAX_SAFE_INTEGER)) {
        cameFrom.set(key, currTile);
        costSoFar.set(key, cost);
        const estimate = cost + getHeuristic(tile);
        estimatedCost.set(key, estimate);
        let seq = openSeq.get(key);
        if (seq === undefined) {
          seq = nextSeq++;
          openSeq.set(key, seq);
        }
        push({ cost: estimate, seq, key, tile });
      }
    }
  }
  return [];
};

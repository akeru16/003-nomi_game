import type { Game } from './games';

export const day = () =>
  new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
export const playedKey = (id: number) => 'nomi-play-' + id;
export function played(id: number) {
  try {
    return localStorage.getItem(playedKey(id)) === day();
  } catch {
    return false;
  }
}

// Editorial recommendations for the original games. New posts provide their own range.
const ranges: Record<number, [number, number]> = {
  1: [4, 16],
  2: [3, 8],
  3: [3, 15],
  4: [4, 16],
  5: [3, 16],
  6: [4, 12],
  7: [2, 12],
  8: [4, 12],
  9: [4, 6],
  10: [2, 10],
  11: [5, 20],
  12: [2, 8],
  13: [4, 8],
  14: [4, 12],
  15: [3, 15],
};
export function players(g: Game) {
  return g.min_players
    ? [g.min_players, g.max_players ?? Infinity]
    : ranges[g.id];
}

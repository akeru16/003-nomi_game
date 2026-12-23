import type { Game } from './games';

export type Period = 'today' | 'week' | 'total';
export type Count = Record<Period, number> & { game_id: number };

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

export function schoolName(value: string) {
  return value.normalize('NFKC').replace(/\s/g, '');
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

export function leaderboard(
  games: Game[],
  counts: Count[],
  period: Period,
  campus: boolean,
) {
  const points = new Map(counts.map((c) => [c.game_id, c[period]]));
  const groups = new Map<
    string,
    { name: string; score: number; games: Game[] }
  >();
  for (const g of games) {
    if (campus && !g.university) continue;
    const key = campus ? schoolName(g.university!) : String(g.id);
    const row = groups.get(key) ?? {
      name: campus ? key : g.title,
      score: 0,
      games: [] as Game[],
    };
    row.score += points.get(g.id) ?? 0;
    row.games.push(g);
    groups.set(key, row);
  }
  let rank = 0;
  return [...groups.values()]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ja'))
    .map((row, i, rows) => {
      if (!i || row.score !== rows[i - 1].score) rank = i + 1;
      row.games.sort(
        (a, b) => (points.get(b.id) ?? 0) - (points.get(a.id) ?? 0),
      );
      return { ...row, rank: row.score ? rank : 0 };
    });
}

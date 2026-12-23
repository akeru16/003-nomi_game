'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Game } from '@/lib/games';
import {
  day,
  leaderboard,
  played,
  playedKey,
  players,
  schoolName,
  type Count,
  type Period,
} from '@/lib/campus';
import s from './Campus.module.css';

const schoolKey = 'nomi-university';
const periods = { today: '今日', week: '直近7日', total: '累計' };

function listenSchool(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener('nomi-school', refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener('nomi-school', refresh);
  };
}
function useSchool() {
  return useSyncExternalStore(
    listenSchool,
    () => {
      try {
        return localStorage.getItem(schoolKey) || '';
      } catch {
        return '';
      }
    },
    () => '',
  );
}

function useCounts() {
  const [counts, setCounts] = useState<Count[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    async function refresh() {
      const { data, error } = await supabase.rpc('play_counts');
      if (active) {
        setError(!!error);
        if (!error) setCounts(data);
      }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return { counts, error, setCounts };
}

export function SchoolField() {
  const saved = useSchool();
  const [name, setName] = useState<string>();
  return (
    <label>
      投稿大学（任意・掲載時に公開）
      <input
        name="university"
        value={name ?? saved}
        onChange={(e) => setName(e.target.value)}
        minLength={2}
        maxLength={64}
        placeholder="大学の正式名称"
      />
      <small>
        個人名・学籍番号は入力しないでください。空欄でも投稿できます。
      </small>
    </label>
  );
}

export function Campus({ games }: { games: Game[] }) {
  const { counts, error } = useCounts();
  const [campus, setCampus] = useState(false);
  const [period, setPeriod] = useState<Period>('week');
  const [expanded, setExpanded] = useState(false);
  const mine = useSchool();
  const [notice, setNotice] = useState('');

  const schools = leaderboard(games, counts ?? [], period, true);
  const rows = campus
    ? schools
    : leaderboard(games, counts ?? [], period, false).filter((r) => r.score);
  const myRow = schools.find((r) => r.name === mine);
  return (
    <section id="ranking" className={s.board}>
      <div className={s.top}>
        <h2>🏆 全国ランキング</h2>
        <Link href="/random">🎰 ルーレット →</Link>
      </div>
      <div className={s.switch}>
        {[false, true].map((flag) => (
          <button
            key={String(flag)}
            aria-pressed={campus === flag}
            onClick={() => {
              setCampus(flag);
              setExpanded(false);
            }}
          >
            {flag ? '大学対抗' : '遊んだゲーム'}
          </button>
        ))}
      </div>
      <div className={s.tabs}>
        {(Object.keys(periods) as Period[]).map((p) => (
          <button
            key={p}
            aria-pressed={p === period}
            onClick={() => {
              setPeriod(p);
              setExpanded(false);
            }}
          >
            {periods[p]}
          </button>
        ))}
      </div>
      <p className={s.note}>
        {campus
          ? '大学名付きで掲載されたゲームへの「遊んだ」1件が投稿大学の1点に。'
          : 'ゲーム詳細の「これで遊んだ！」の報告数で集計。'}{' '}
        日本時間・同点は同順位。
      </p>
      {error ? (
        <p>集計を取得できませんでした。時間をおいて再度開いてください。</p>
      ) : !counts ? (
        <p>集計中…</p>
      ) : !rows.length ? (
        <div className={s.empty}>
          <h3>
            {campus
              ? '最初の大学代表、募集中！'
              : 'この期間の報告はまだありません'}
          </h3>
          <Link href={campus ? '/post' : '/#games'}>
            {campus
              ? '大学名を添えてゲームを投稿 →'
              : '遊んだゲームを選んで最初の1票を →'}
          </Link>
        </div>
      ) : (
        rows.slice(0, expanded ? undefined : 5).map((r) => (
          <div key={campus ? r.name : r.games[0].id} className={s.row}>
            <b>{['—', '🥇', '🥈', '🥉'][r.rank] ?? r.rank}</b>
            <div>
              {campus ? (
                <details>
                  <summary>
                    {r.name}（{r.games.length}作）
                  </summary>
                  {r.games.map((g) => (
                    <Link key={g.id} href={'/games/' + g.id}>
                      {g.title} →
                    </Link>
                  ))}
                </details>
              ) : (
                <Link href={'/games/' + r.games[0].id}>
                  {r.name}
                  <small>{r.games[0].university}</small>
                </Link>
              )}
            </div>
            <strong>
              {r.score}
              {campus ? '点' : '件'}
            </strong>
          </div>
        ))
      )}
      {rows.length > 5 && (
        <button className={s.more} onClick={() => setExpanded(!expanded)}>
          {expanded ? '閉じる' : 'すべて見る'}
        </button>
      )}
      <details className={s.mine}>
        <summary>
          {mine
            ? mine +
              ' ・ ' +
              (!counts || error
                ? '集計待ち'
                : myRow?.rank
                  ? periods[period] +
                    ' 全国' +
                    myRow.rank +
                    '位 / ' +
                    myRow.score +
                    '点'
                  : myRow
                    ? '報告待ち'
                    : '掲載募集中')
            : '🏫 自分の大学を設定する（任意）'}
        </summary>
        <p>
          このブラウザに保存し、投稿時に大学名を自動入力します。空欄で保存すると解除できます。
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = schoolName(
              String(new FormData(e.currentTarget).get('school') || ''),
            );
            if (value && (value.length < 2 || value.length > 64)) {
              setNotice('正式名称を2〜64文字で入力してください');
              return;
            }
            try {
              localStorage.setItem(schoolKey, value);
              window.dispatchEvent(new Event('nomi-school'));
              setNotice(value ? '保存しました' : '解除しました');
              setCampus(true);
            } catch {
              setNotice('端末に保存できませんでした');
            }
          }}
        >
          <input
            aria-label="自分の大学"
            key={mine}
            name="school"
            defaultValue={mine}
            list="schools"
            placeholder="大学の正式名称"
            maxLength={64}
          />
          <datalist id="schools">
            {schools.map((r) => (
              <option key={r.name} value={r.name} />
            ))}
          </datalist>
          <button>保存</button>
        </form>
        <span role="status">{notice}</span> <Link href="/post">投稿する →</Link>
      </details>
    </section>
  );
}

export function Play({ game }: { game: Game }) {
  const { counts, setCounts } = useCounts();
  const [state, setState] = useState<'ready' | 'busy' | 'done' | 'error'>(
    'ready',
  );
  const [savedDay, setDay] = useState('');
  const range = players(game);
  useEffect(() => {
    function sync() {
      setState(played(game.id) ? 'done' : 'ready');
      setDay(day());
    }
    sync();
    const timer = setInterval(() => {
      if (savedDay && day() !== savedDay) sync();
    }, 15000);
    return () => clearInterval(timer);
  }, [game.id, savedDay]);
  async function report() {
    setState('busy');
    try {
      const key = 'nomi-token-' + game.id;
      const date = day();
      const stored = localStorage.getItem(key)?.split('/');
      const token = stored?.[0] === date ? stored[1] : crypto.randomUUID();
      localStorage.setItem(key, date + '/' + token);
      const { data, error } = await supabase.rpc('report_play', {
        p_game: game.id,
        p_token: token,
      });
      if (error || !data) throw error;
      localStorage.setItem(playedKey(game.id), data);
      setDay(data);
      setState('done');
      const refreshed = await supabase.rpc('play_counts');
      if (!refreshed.error) setCounts(refreshed.data);
    } catch {
      setState('error');
    }
  }
  const week = counts?.find((c) => c.game_id === game.id)?.week ?? 0;
  return (
    <div className={s.play}>
      <p>
        {game.university && <b>🏫 {game.university} 投稿　</b>}
        {range && (
          <span>
            {range[0]}〜{isFinite(range[1]) ? range[1] : ''}人向け　
          </span>
        )}
        {counts && '直近7日 ' + week + '件'}
      </p>
      <button onClick={report} disabled={state === 'done' || state === 'busy'}>
        {state === 'done'
          ? '✓ 今日の報告ありがとう！'
          : state === 'busy'
            ? '送信中…'
            : '🎉 これで遊んだ！'}
      </button>
      <p role="status">
        {state === 'error'
          ? '送信できませんでした。連続報告を控え、時間をおいて再度お試しください。'
          : '1日1回。今日のルーレットから外れます。'}
      </p>
      <Link href="/#ranking">ランキングを見る</Link>　
      <Link href="/random">次を決める →</Link>
    </div>
  );
}

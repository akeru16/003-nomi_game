'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getGames, type Game } from '@/lib/games';
import { played, players } from '@/lib/players';
import s from './page.module.css';

export default function RandomPage() {
  const [games, setGames] = useState<Game[] | null>(null);
  const [people, setPeople] = useState('');
  const [genre, setGenre] = useState('');
  const [order, setOrder] = useState('');
  const [limit, setLimit] = useState(10);
  const [repeat, setRepeat] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [pick, setPick] = useState<Game>();
  const timer = useRef<number>(0);
  useEffect(() => {
    getGames().then(setGames);
    function refresh() {
      setGames((old) => old && [...old]);
    }
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    const clock = setInterval(refresh, 30000);
    return () => {
      window.clearInterval(timer.current);
      clearInterval(clock);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  if (!games) return <p className={s.container}>読み込み中…</p>;
  const pool = games.filter((game) => {
    const range = players(game);
    return (
      (!genre || game.tags.includes(genre)) &&
      (!people ||
        (range && Number(people) >= range[0] && Number(people) <= range[1])) &&
      (repeat || !played(game.id))
    );
  });
  if (order) {
    const field = order === 'popular' ? 'likes' : 'weekly_likes';
    pool.sort((a, b) => b[field] - a[field]);
    pool.splice(limit);
  }
  const result = pick && pool.some((g) => g.id === pick.id) ? pick : null;
  function spin() {
    if (spinning || !pool.length) return;
    const choices =
      pool.length > 1 ? pool.filter((g) => g.id !== pick?.id) : pool;
    const winner = choices[Math.floor(Math.random() * choices.length)];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPick(winner);
      return;
    }
    setSpinning(true);
    let ticks = 0;
    timer.current = window.setInterval(() => {
      setPick(pool[ticks++ % pool.length]);
      if (ticks >= 14) {
        window.clearInterval(timer.current);
        setPick(winner);
        setSpinning(false);
      }
    }, 95);
  }

  return (
    <div className={s.container}>
      <h1 className={s.title}>ゲームルーレット</h1>
      <p className={s.subtitle}>人数と気分を選んで、次の一戦へ。</p>
      <fieldset
        className={s.filters}
        disabled={spinning}
        onChange={() => setPick(undefined)}
      >
        <label>
          何人で遊ぶ？　
          <select
            className={s.select}
            value={people}
            onChange={(e) => setPeople(e.target.value)}
          >
            <option value="">指定なし</option>
            {Array.from({ length: 98 }, (_, i) => (
              <option key={i} value={i + 2}>
                {i + 2}人
              </option>
            ))}
          </select>
        </label>
        <div className={s.chips}>
          {['', '簡単', 'リズム', '心理戦', '道具なし'].map((g) => (
            <button
              key={g}
              aria-pressed={g === genre}
              onClick={() => {
                setGenre(g);
                setPick(undefined);
              }}
            >
              {g || 'なんでも'}
            </button>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={repeat}
            onChange={(e) => setRepeat(e.target.checked)}
          />{' '}
          今日の抽選から外したゲームも含める
        </label>
        <details>
          <summary>ランキングから絞り込む</summary>
          <select
            aria-label="ランキング"
            className={s.select}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="">すべて</option>
            <option value="popular">人気順</option>
            <option value="trending">急上昇</option>
          </select>
          {order && (
            <select
              aria-label="範囲"
              className={s.select}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              {[10, 50, 100].map((n) => (
                <option key={n} value={n}>
                  TOP {n}
                </option>
              ))}
            </select>
          )}
        </details>
      </fieldset>
      <p>候補 {pool.length} 件</p>
      {!pool.length ? (
        <div className={s.resultCard}>
          <p>
            {games.length
              ? '条件に合うゲームがありません。'
              : 'ゲームを取得できませんでした。'}
          </p>
          {games.length > 0 && (
            <button
              className={s.goBtn}
              onClick={() => {
                setPeople('');
                setGenre('');
                setOrder('');
                setPick(undefined);
              }}
            >
              人数とジャンルをリセット
            </button>
          )}
          <Link href="/#games">掲示板で探す →</Link>
        </div>
      ) : (
        <>
          <div className={s.wheelContainer}>
            {result && !spinning ? (
              <div className={s.resultCard} role="status">
                <div className={s.resultLabel}>次に遊ぶのは…</div>
                <h2 className={s.resultTitle}>{result.title}</h2>
                <Link href={'/games/' + result.id} className={s.goBtn}>
                  遊び方を見る →
                </Link>
              </div>
            ) : (
              <div>
                <div className={s.spinner + ' ' + (spinning ? s.spinning : '')}>
                  <span className={s.spinnerText}>?</span>
                </div>
                {spinning && <strong>{pick?.title}</strong>}
              </div>
            )}
          </div>
          {(!result || pool.length > 1 || spinning) && (
            <button className={s.spinBtn} disabled={spinning} onClick={spin}>
              {spinning
                ? '抽選中…'
                : result
                  ? 'もう一度回す'
                  : 'ゲームを決める！'}
            </button>
          )}
        </>
      )}
    </div>
  );
}

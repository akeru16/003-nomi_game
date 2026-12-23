'use client';

import { useState } from 'react';
import Link from 'next/link';
import { aiGames, type AiGame } from '@/data/aiGames';
import { useFavorites } from '@/lib/localStore';
import s from './AiDraw.module.css';

export function AiCard({ game }: { game: AiGame }) {
  const { favorites, toggleFavorite } = useFavorites();
  const saved = favorites.includes(game.id);
  return (
    <article className={s.card}>
      <small>
        AI オリジナル　/　{game.genre}　·　{game.min}人〜　·　約{game.minutes}分
      </small>
      <h3>{game.title}</h3>
      <ol>
        {game.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
      <p>💡 {game.example}</p>
      <button aria-pressed={saved} onClick={() => toggleFavorite(game.id)}>
        {saved ? '❤️ お気に入り済み' : '♡ お気に入りに追加'}
      </button>
      <Link href="/tools/timer" target="_blank" rel="noopener">タイマー ↗</Link>
    </article>
  );
}

export default function AiDraw() {
  const [history, setHistory] = useState<AiGame[]>([]);
  const [people, setPeople] = useState(4);
  const current = history.at(-1);
  const pool = aiGames.filter((g) => g.min <= people);
  const seen = ((history.length - 1) % pool.length) + 1;
  function draw() {
    const skip =
      seen === pool.length ? history.slice(-1) : history.slice(-seen);
    const choices = pool.filter((g) => !skip.includes(g));
    const next = choices[Math.floor(Math.random() * choices.length)];
    setHistory([...history, next]);
  }
  return (
    <section id="ai" className={s.draw}>
      <div className={s.intro}>
        <div>
          <small>✦ AI ORIGINALS　/　全{aiGames.length}作</small>
          <h2>ひみつの飲みゲーくじ</h2>
          <p>
            検索には出ない、AIが考えたゲーム。何が出るかは引いてからのお楽しみ。
          </p>
        </div>
        <div className={s.actions}>
          <select
            aria-label="くじの参加人数"
            value={people}
            onChange={(e) => {
              setPeople(+e.target.value);
              setHistory([]);
            }}
          >
            <option value={2}>2人</option>
            <option value={3}>3人</option>
            <option value={4}>4人以上</option>
          </select>
          <button onClick={draw}>
            {current ? 'もう1枚引く' : '✦ くじを引く'}
          </button>
        </div>
      </div>
      {current && (
        <>
          <div aria-live="polite">
            <AiCard key={current.id} game={current} />
          </div>
          <div className={s.bottom}>
            <button
              disabled={history.length < 2}
              onClick={() => setHistory(history.slice(0, -1))}
            >
              ← 前の1枚
            </button>
            <span>
              {seen} / {pool.length} 枚
            </span>
            <Link href="/favorites">お気に入りへ →</Link>
          </div>
        </>
      )}
    </section>
  );
}

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { catalog } from './catalog';
import s from './kit.module.css';

function Timer() {
  const [seconds, setSeconds] = useState(30);
  const [left, setLeft] = useState<number | null>(30000);
  const [end, setEnd] = useState(0);
  useEffect(() => {
    if (!end) return;
    function tick() {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      if (!ms) setEnd(0);
    }
    tick();
    const timer = setInterval(tick, 100);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [end]);
  function reset(value: number) {
    setSeconds(value);
    setEnd(0);
    setLeft(value ? value * 1000 : null);
  }
  const time = left === null ? null : Math.ceil(left / 1000);
  return (
    <>
      {[10, 15, 30, 60, 90, 0].map((n) => (
        <button
          key={n}
          aria-pressed={seconds === n}
          disabled={!!end}
          onClick={() => reset(n)}
        >
          {n ? n + '秒' : '秘密の15〜45秒'}
        </button>
      ))}
      <strong className={s.clock}>
        {time === 0
          ? '終了！'
          : !seconds || time === null
            ? '？'
            : Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0')}
      </strong>
      <p role="status">
        {time === 0
          ? '時間です！ 次の人に交代しよう。'
          : end
            ? 'カウント中…'
            : '画面を開いたまま使ってください。音は出ません。'}
      </p>
      <button
        className={s.primary}
        onClick={() => {
          if (end) {
            setLeft(Math.max(0, end - Date.now()));
            setEnd(0);
          } else {
            const duration =
              left || (seconds || 15 + Math.floor(Math.random() * 31)) * 1000;
            setLeft(duration);
            setEnd(Date.now() + duration);
          }
        }}
      >
        {end ? '一時停止' : left === 0 ? 'もう一度' : 'スタート'}
      </button>
      <button onClick={() => reset(seconds)}>リセット</button>
      <p>
        秘密モードでは順番に好きな食べ物を答えて、終了時の人が次のお題を決めます。
      </p>
    </>
  );
}

function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const numbers = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const letter = (i: number) => String.fromCharCode(65 + i);
function Teams() {
  const [size, setSize] = useState(8);
  const [count, setCount] = useState(2);
  const [groups, setGroups] = useState<number[][]>([]);
  return (
    <>
      <p>最初の人から時計回りに1、2、3…と番号を覚えてください。</p>
      <label>
        参加人数
        <select
          value={size}
          onChange={(e) => {
            const n = +e.target.value;
            setSize(n);
            setCount(Math.min(count, n));
            setGroups([]);
          }}
        >
          {numbers(59).map((n) => (
            <option key={n} value={n + 1}>
              {n + 1}人
            </option>
          ))}
        </select>
      </label>
      <label>
        チーム数
        <select
          value={count}
          onChange={(e) => {
            setCount(+e.target.value);
            setGroups([]);
          }}
        >
          {numbers(Math.min(6, size) - 1).map((n) => (
            <option key={n} value={n + 1}>
              {n + 1}組
            </option>
          ))}
        </select>
      </label>
      <div>
        <button
          className={s.primary}
          onClick={() => {
            const ids = shuffle(numbers(size));
            setGroups(
              numbers(count).map((n) =>
                ids.filter((_, i) => i % count === n - 1).sort((a, b) => a - b),
              ),
            );
          }}
        >
          {groups.length ? 'もう一度分ける' : 'チームを分ける'}
        </button>
      </div>
      <div className={s.grid} aria-live="polite">
        {groups.map((g, i) => (
          <div className={s.tile} key={i}>
            <b>
              {letter(i)}チーム ・ {g.length}人
            </b>
            {g.join('、')}
          </div>
        ))}
      </div>
      {groups.length > 0 && (
        <Link href={'/tools/score?teams=' + count}>
          この組数で得点板を開く →
        </Link>
      )}
    </>
  );
}
const topics = {
  山手線: [
    '学生証より小さいもの',
    '学食にあったらうれしいもの',
    '駅で聞こえる音',
    '雨の日に売れるもの',
    '寝坊したときの第一声',
    '青いパッケージの商品',
    '大学祭の屋台で買えるもの',
    '冷蔵庫に入れたくないもの',
    '旅行の直前に探すもの',
    '名前が4文字の食べ物',
    '逆さにしても使えるもの',
    '1限の教室にあるもの',
  ],
  二択: [
    '空きコマは昼寝？ 散歩？',
    '一生半袖？ 一生長袖？',
    '週休3日？ 毎日午後から？',
    '海辺で合宿？ 山小屋で合宿？',
    '一瞬で帰宅？ 一瞬で支度？',
    '透明になれる？ 空を飛べる？',
    '毎日カレー？ 毎日うどん？',
    '未来へ1日？ 過去へ1週間？',
    '朝型の街？ 夜型の街？',
    '課題は最初の日？ 最終日？',
    '動物と話す？ 全言語がわかる？',
    '学食無料？ 交通費無料？',
  ],
  ジェスチャー: [
    '強風の中で傘を開く',
    '寝たふりをする猫',
    '充電が1％の人',
    '床が熱すぎる忍者',
    '拾った財布を届けるロボット',
    '自分のしっぽを探す犬',
    'ラーメンをすする宇宙人',
    '満員電車で降りようとする人',
    '突然マイクが切れた歌手',
    '自動ドアに気づかれない人',
    'シャッターに間に合わない人',
    '静かにくしゃみをしたい人',
  ],
};
type Category = keyof typeof topics;
function Topics() {
  const [category, setCategory] = useState<Category>('山手線');
  const [deck, setDeck] = useState<string[]>([]);
  const [hidden, setHidden] = useState(false);
  const current = deck[0];
  return (
    <>
      {(Object.keys(topics) as Category[]).map((c) => (
        <button
          key={c}
          aria-pressed={category === c}
          onClick={() => {
            if (c !== category) {
              setCategory(c);
              setDeck([]);
              setHidden(false);
            }
          }}
        >
          {c}
        </button>
      ))}
      <strong aria-live="polite">
        {hidden ? '🙈 お題を隠しています' : current || '全12題から1枚！'}
      </strong>
      <p>
        {
          {
            山手線: '同じ答えを使わず順番に答えよう。',
            二択: '指1本か2本で同時に投票！',
            ジェスチャー: '演じる人だけが画面を見て、無言で伝えよう。',
          }[category]
        }
      </p>
      <button
        className={s.primary}
        onClick={() => {
          const next =
            deck.length > 1 ? deck.slice(1) : shuffle(topics[category]);
          if (next[0] === current) next.reverse();
          setDeck(next);
          setHidden(false);
        }}
      >
        {!current ? 'お題を引く' : deck.length === 1 ? 'もう1周' : '次のお題'}
      </button>
      {current && (
        <>
          <button onClick={() => setHidden(!hidden)}>
            {hidden ? '表示する' : '隠す'}
          </button>
          <p>残り {deck.length - 1} 枚</p>
        </>
      )}
    </>
  );
}

function Score({ initial }: { initial: number }) {
  const [scores, setScores] = useState(
    () => Array(initial).fill(0) as number[],
  );
  const [confirm, setConfirm] = useState<number>();
  function change(i: number, d: number) {
    setConfirm(undefined);
    setScores((prev) => prev.map((n, j) => (i === j ? Math.max(0, n + d) : n)));
  }
  function reset(n: number) {
    if (scores.some(Boolean) && confirm !== n) {
      setConfirm(n);
      return;
    }
    setScores(Array(n).fill(0));
    setConfirm(undefined);
  }
  const best = Math.max(...scores);
  return (
    <>
      {numbers(5).map((n) => (
        <button
          key={n}
          aria-pressed={scores.length === n + 1}
          onClick={() => {
            if (scores.length !== n + 1) reset(n + 1);
          }}
        >
          {n + 1}組
        </button>
      ))}
      {confirm && (
        <div role="alert">
          得点を消して{confirm}組で始めますか？
          <button onClick={() => reset(confirm)}>はい</button>
          <button onClick={() => setConfirm(undefined)}>戻る</button>
        </div>
      )}
      <div className={s.grid}>
        {scores.map((score, i) => (
          <div className={s.tile} key={i}>
            <b>
              {best > 0 && score === best ? '👑 ' : ''}
              {letter(i)}チーム
            </b>
            <strong aria-live="polite">{score} 点</strong>
            <button
              aria-label={letter(i) + 'から1点引く'}
              disabled={!score}
              onClick={() => change(i, -1)}
            >
              −
            </button>
            <button
              aria-label={letter(i) + 'に1点追加'}
              className={s.primary}
              onClick={() => change(i, 1)}
            >
              ＋
            </button>
          </div>
        ))}
      </div>
      <button onClick={() => reset(scores.length)}>全得点をリセット</button>
      <p>得点はこの画面を離れると消えます。</p>
    </>
  );
}

export default function Kit({
  tool,
  teams = 2,
}: {
  tool: 'timer' | 'teams' | 'topics' | 'score';
  teams?: number;
}) {
  const [, icon, name, copy] = catalog.find(([path]) => path === tool)!;
  return (
    <div className={s.shell}>
      <Link href="/tools">← 道具箱</Link>
      <h1>
        {icon} {name}
      </h1>
      <p>{copy}</p>
      <div className={s.panel}>
        {
          {
            timer: <Timer />,
            teams: <Teams />,
            topics: <Topics />,
            score: <Score initial={teams} />,
          }[tool]
        }
      </div>
      <Link href="/#ai">✦ ひみつの飲みゲーくじ →</Link>
    </div>
  );
}

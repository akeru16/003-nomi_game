'use client';
import { useState } from 'react';
import s from '../party.module.css';

const topics = [
  '今からデザートを頼みたい？',
  '明日は昼まで寝たい？',
  '旅行の計画は自分で立てたい？',
  'ひとりカラオケに行ったことがある？',
  '夏より冬が好き？',
  '今日の集まりをまた開きたい？',
  '無人島に行くなら友達より道具を選ぶ？',
  '映画はエンドロールまで見る？',
  '朝ごはんはパン派？',
  '一日だけ透明人間になってみたい？',
  'メッセージは電話より気楽？',
  '旅行先では予定を変えても平気？',
  '犬より猫派？',
  '今夜もう一つゲームをやりたい？',
  '次の集まりは屋外がいい？',
  'どこでも寝られるタイプ？',
  '好きなものは最後に食べる？',
  'タイムマシンがあれば未来に行きたい？',
  'お祭りでは屋台を先に回る？',
  '海より山に行きたい？',
];
type Phase = 'setup' | 'pass' | 'answer' | 'ready' | 'result';
export default function Poll() {
  const [topic, setTopic] = useState('');
  const [size, setSize] = useState(5);
  const [phase, setPhase] = useState<Phase>('setup');
  const [count, setCount] = useState(0);
  const [yes, setYes] = useState(0);
  function reset() {
    setCount(0);
    setYes(0);
    setPhase('setup');
    setTopic('');
  }
  function vote(value: boolean) {
    if (phase !== 'answer') return;
    setCount(count + 1);
    if (value) setYes(yes + 1);
    setPhase(count + 1 === size ? 'ready' : 'pass');
  }
  return (
    <section className={s.box}>
      {phase === 'setup' ? (
        <>
          <div className={s.row}>
            <label htmlFor="question">はい・いいえで答えるお題</label>
            <button
              onClick={() => {
                const pool = topics.filter((t) => t !== topic);
                setTopic(pool[Math.floor(Math.random() * pool.length)]);
              }}
            >
              🎲 自動で決める
            </button>
            <input
              type="text"
              id="question"
              maxLength={90}
              autoComplete="off"
              placeholder="自分で入力するか、自動で選択"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <label>
              回答人数　
              <select value={size} onChange={(e) => setSize(+e.target.value)}>
                {Array.from({ length: 28 }, (_, i) => (
                  <option key={i} value={i + 3}>
                    {i + 3}人
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            名前や回答順は記録せず、この画面で票数だけを数えます。少人数や全員一致のときは回答が推測できるので、個人を特定する質問は避けてください。
          </p>
          <button
            disabled={!topic.trim()}
            className={s.main}
            onClick={() => setPhase('pass')}
          >
            アンケート開始
          </button>
        </>
      ) : (
        <>
          <h2>{topic}</h2>
          {phase === 'pass' && (
            <div key={'pass' + count}>
              <p role="status">{count + 1}人目の方にスマホを渡してください。</p>
              <button className={s.main} onClick={() => setPhase('answer')}>
                回答画面を開く
              </button>
            </div>
          )}
          {phase === 'answer' && (
            <>
              <p>周りから画面が見えないようにして選んでください。</p>
              <div className={s.row}>
                <button className={s.yes} onClick={() => vote(true)}>
                  はい
                </button>
                <button className={s.no} onClick={() => vote(false)}>
                  いいえ
                </button>
              </div>
            </>
          )}
          {phase === 'ready' && (
            <>
              <p>全員の回答が集まりました。画面をみんなに見せてください。</p>
              <button className={s.main} onClick={() => setPhase('result')}>
                結果を見る
              </button>
            </>
          )}
          {phase === 'result' ? (
            <div role="status">
              <h2>
                はい {yes}票　いいえ {size - yes}票
              </h2>
              <div className={s.bar}>
                <div style={{ width: (100 * yes) / size + '%' }} />
              </div>
              <button className={s.main} onClick={reset}>
                結果を消して次のお題へ
              </button>
            </div>
          ) : (
            <div>
              <button
                className={s.quiet}
                onClick={() => {
                  if (window.confirm('ここまでの回答を消して終了しますか？'))
                    reset();
                }}
              >
                中止する
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { pads, play } from './effects';
import s from '../party.module.css';

export default function Sounds() {
  const [level, setLevel] = useState(35);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState(false);
  const audio = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const cancel = useRef<(() => void) | null>(null);
  const timer = useRef(0);
  const generation = useRef(0);
  const stop = useCallback(() => {
    generation.current++;
    window.clearTimeout(timer.current);
    cancel.current?.();
    cancel.current = null;
    setActive(-1);
  }, []);
  useEffect(() => {
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      generation.current = -1;
      window.clearTimeout(timer.current);
      void audio.current?.ctx.close();
      audio.current = null;
    };
  }, [stop]);
  async function trigger(i: number) {
    stop();
    setError(false);
    const request = generation.current;
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        const gain = ctx.createGain();
        gain.gain.value = level / 100;
        gain.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
        audio.current = { ctx, gain };
      }
      const { ctx, gain } = audio.current;
      if (ctx.state !== 'running') await ctx.resume();
      if (generation.current !== request) return;
      setActive(i);
      cancel.current = play(ctx, gain, i);
      timer.current = window.setTimeout(
        () => setActive(-1),
        [1300, 740, 3150, 4000, 2250, 1840, 1280, 180, 660, 1550, 1340, 1200][
          i
        ],
      );
    } catch {
      if (generation.current === request) {
        setActive(-1);
        setError(true);
      }
    }
  }
  return (
    <section className={s.box}>
      <div className={s.row}>
        <label htmlFor="volume">音量 {level}%</label>
        <input
          type="range"
          id="volume"
          min="0"
          max="100"
          value={level}
          onChange={(e) => {
            const v = +e.target.value;
            setLevel(v);
            if (audio.current)
              audio.current.gain.gain.setTargetAtTime(
                v / 100,
                audio.current.ctx.currentTime,
                0.01,
              );
          }}
        />
        <button onClick={stop}>■ 停止</button>
      </div>
      <div className={s.pads}>
        {pads.map(([icon, name], i) => (
          <button
            key={name}
            data-playing={active === i}
            onClick={() => trigger(i)}
          >
            <span aria-hidden="true">{icon}</span>
            {name}
          </button>
        ))}
      </div>
      <div style={{ marginTop: '1rem' }} role="status">
        {error
          ? '音を再生できませんでした。ブラウザの音声設定をご確認ください。'
          : active >= 0
            ? pads[active][1] + ' 再生中'
            : level === 0
              ? '音量が0です'
              : '小さめの音量からお試しください。'}
      </div>
    </section>
  );
}

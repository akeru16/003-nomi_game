'use client';
import { useSpin } from '../useSpin';
import s from '../party.module.css';
export default function Coin() {
  const { angle, busy, finished, spin } = useSpin(1500);
  return (
    <div className={s.box}>
      <div className={s.sky} aria-hidden="true">
        <div className={busy ? s.jump : ''}>
          <div
            className={s.coin}
            style={{ transform: 'rotateX(' + angle + 'deg)' }}
          >
            <div>表</div>
            <div>裏</div>
          </div>
        </div>
      </div>
      <h2 role="status">
        {busy
          ? 'トス！'
          : finished
            ? angle % 360 === 0
              ? '表！'
              : '裏！'
            : 'どっちにする？'}
      </h2>
      <button
        className={s.main}
        disabled={busy}
        onClick={() => spin(Math.random() < 0.5 ? 0 : 180)}
      >
        {finished ? 'もう一度投げる' : 'コインを投げる'}
      </button>
    </div>
  );
}

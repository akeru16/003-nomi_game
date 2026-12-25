'use client';
import { useSpin } from '../useSpin';
import s from '../party.module.css';

export default function Roulette() {
  const { angle, busy, finished, spin } = useSpin(3100);
  return (
    <div className={s.box}>
      <div className={s.dial} aria-hidden="true">
        <svg
          viewBox="0 0 300 300"
          className={s.needle}
          style={{ transform: 'rotate(' + angle + 'deg)' }}
        >
          <path
            d="M150 7 203 95 167 80 161 233 Q150 253 139 233 L133 80 97 95Z"
            fill="#ff438b"
            stroke="#27223c"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M150 25 150 72 113 85Z" fill="#ff98bd" />
          <circle
            cx="150"
            cy="150"
            r="26"
            fill="#ffdd44"
            stroke="#27223c"
            strokeWidth="6"
          />
          <circle cx="150" cy="150" r="8" fill="#27223c" />
        </svg>
      </div>
      <p role="status">
        {busy
          ? '回転中…'
          : finished
            ? '矢印の先の人に決定！'
            : '画面を上にして置いてね'}
      </p>
      <button
        className={s.main}
        disabled={busy}
        onClick={() => spin(Math.random() * 360)}
      >
        {finished ? 'もう一度回す' : '矢印を回す'}
      </button>
    </div>
  );
}

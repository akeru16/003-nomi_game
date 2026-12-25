import Link from 'next/link';
import s from '../kit.module.css';
import Roulette from './Roulette';

export const metadata = {
  title: '指名ルーレット | のみげーむ',
  description: 'スマホを机の真ん中に置いて、矢印が指した人に決定！',
  alternates: { canonical: '/tools/roulette' },
};

export default function Page() {
  return (
    <div className={s.shell}>
      <Link href="/tools">← 道具箱</Link>
      <h1>🧭 指名ルーレット</h1>
      <p>スマホを机の真ん中に置いて、矢印が指した人に決定！</p>
      <Roulette />
    </div>
  );
}

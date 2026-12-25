import Link from 'next/link';
import s from '../kit.module.css';
import Poll from './Poll';

export const metadata = {
  title: '匿名アンケート | のみげーむ',
  description: 'お題を選んでスマホを回そう。最後にみんなの票数だけを発表。',
  alternates: { canonical: '/tools/poll' },
};

export default function Page() {
  return (
    <div className={s.shell}>
      <Link href="/tools">← 道具箱</Link>
      <h1>🗳️ 匿名アンケート</h1>
      <p>お題を選んでスマホを回そう。最後にみんなの票数だけを発表。</p>
      <Poll />
    </div>
  );
}

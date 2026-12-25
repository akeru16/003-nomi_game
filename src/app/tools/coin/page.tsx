import Link from 'next/link';
import s from '../kit.module.css';
import Coin from './Coin';

export const metadata = {
  title: 'コイントス | のみげーむ',
  description: '先攻・後攻や迷った二択を、表か裏で決めよう。',
  alternates: { canonical: '/tools/coin' },
};

export default function Page() {
  return (
    <div className={s.shell}>
      <Link href="/tools">← 道具箱</Link>
      <h1>🪙 コイントス</h1>
      <p>先攻・後攻や迷った二択を、表か裏で決めよう。</p>
      <Coin />
    </div>
  );
}

import Link from 'next/link';
import s from '../kit.module.css';
import Sounds from './Sounds';

export const metadata = {
  title: '効果音ボタン | のみげーむ',
  description: '正解音、拍手、ドラムロールなど12種類をワンタップで。',
  alternates: { canonical: '/tools/sounds' },
};

export default function Page() {
  return (
    <div className={s.shell}>
      <Link href="/tools">← 道具箱</Link>
      <h1>📣 効果音ボタン</h1>
      <p>正解音、拍手、ドラムロールなど12種類をワンタップで。</p>
      <Sounds />
    </div>
  );
}

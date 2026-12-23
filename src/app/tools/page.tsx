import Link from 'next/link';
import { catalog } from './catalog';
import s from './kit.module.css';
export const metadata = {
  title: '飲み会の道具箱 | のみげーむ',
  alternates: { canonical: '/tools' },
};
export default function Tools() {
  return (
    <div className={s.shell}>
      <h1>飲み会の道具箱</h1>
      <p>スマホ1台で使える、幹事のための8つの道具。</p>
      <div className={s.grid}>
        {catalog.map(([path, icon, name, copy]) => (
          <Link href={'/tools/' + path} key={path}>
            <h2>
              {icon} {name}
            </h2>
            <p>{copy}</p>
          </Link>
        ))}
      </div>
      <Link href="/#ai">✦ ひみつの飲みゲーくじ →</Link>
    </div>
  );
}

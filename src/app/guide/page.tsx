import Link from 'next/link';
import Prompt from './Prompt';
import { plans } from './plans';
import styles from './guide.module.css';

const title = '人数で選ぶ、道具なしのパーティーゲーム3選';
const description = '2人から大人数まで、お酒なしで遊べるゲームの進行台本、実演例、交代のコツと全18題を紹介します。';
export const metadata = {
  title: title + ' | のみげーむ', description,
  alternates: { canonical: '/guide' },
  openGraph: { title, description, url: '/guide', type: 'article' }
};

export default function Guide() {
  return (
    <article className={styles.article}>
      <Link href="/">← のみげーむ</Link>
      <h1>{title}</h1>
      <p>最初に「見学もパスも自由、失敗しても罰はなし」と伝えてください。お酒や私物を使わず、スマホ1台で進行できます。人数は目安です。席が離れていたら、声の届く範囲で小さく始めましょう。</p>
      <nav>{plans.map(p => <a key={p.id} href={'#'+p.id}>{p.size}　{p.title} ↓</a>)}</nav>
      {plans.map(p => (
        <section key={p.id} id={p.id}>
          <strong>{p.size} ・ {p.time}</strong>
          <h2>{p.title}</h2>
          <p>{p.intro}</p>
          <h3>最初のひとこと</h3>
          <p>{p.cue}</p>
          <ol>{p.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <h3>たとえばこんな一巡</h3>
          <p>{p.example}</p>
          <h3>進行に迷ったら</h3>
          <p>{p.tip}</p>
          <Prompt prompts={p.prompts} />
        </section>
      ))}
      <Link href="/#games">ほかのゲームをランキングから探す →</Link>
    </article>
  );
}

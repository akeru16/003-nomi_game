import Link from 'next/link';
import styles from '../../guide/guide.module.css';
import Form from './Form';

export const runtime = 'edge';
export const metadata = {
  title: '地元の飲み会ゲームを投稿 | のみげーむ',
  description: 'サークルや地元の定番ゲームを登録不要で投稿できます。',
  alternates: { canonical: '/post' }
};

export default function Page() {
  return <article className={styles.article}>
    <Link href="/">← 掲示板</Link>
    <h1>うちの遊び方を投稿する</h1>
    <p>登録不要。30秒で説明できるシンプルなゲームを募集しています。同じ遊びは一つにまとめます。運営が内容を確認してから掲載します。</p>
    <Form />
  </article>;
}

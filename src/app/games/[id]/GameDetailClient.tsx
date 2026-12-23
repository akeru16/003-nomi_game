'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Game, incrementViews } from '@/lib/games';
import GameStats from '@/app/components/GameStats';
import { Play } from '@/app/components/Campus';
import ShareButtons from '@/app/components/ShareButtons';
import { useFavorites } from '@/lib/localStore';
import styles from './page.module.css';

interface GameDetailClientProps {
    game: Game;
}

export default function GameDetailClient({ game }: GameDetailClientProps) {
    const { favorites, toggleFavorite } = useFavorites();
    const favorited = favorites.includes(game.id);

    useEffect(() => {
        incrementViews(game.id);
    }, [game.id]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.titleRow}>
                    <h1 className={styles.title}>{game.title}</h1>
                    <button
                        onClick={() => toggleFavorite(game.id)}
                        className={`${styles.favoriteBtn} ${favorited ? styles.favorited : ''}`}
                        title={favorited ? 'お気に入りから削除' : 'お気に入りに追加'}
                        aria-pressed={favorited}
                    >
                        {favorited ? '❤️' : '🤍'}
                    </button>
                </div>

                <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-start' }}>
                    <ShareButtons title={game.title} />
                </div>

                <div className={styles.statsRow}>
                    <GameStats gameId={game.id} likes={game.likes} dislikes={game.dislikes} views={game.views} />
                    <div className={styles.metaInfo}>
                        <div className={styles.date}>{new Date(game.created_at).toLocaleDateString('ja-JP')} 投稿</div>
                        {game.posted_by && (
                            <div className={styles.author}>👤 投稿者: {game.author_name || '名無しさん'}</div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.content}>
                <Play key={game.id} game={game}/>
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>概要</h2>
                    {game.edited && <strong>のみげーむ編集版（飲酒なし）</strong>}
                    <p className={styles.description}>{game.description}</p>
                </section>

                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>必要なもの</h2>
                    <ul className={styles.materialList}>
                        {game.materials && game.materials.length > 0 ? (
                            game.materials.map((item, index) => (
                                <li key={index} className={styles.materialItem}>{item}</li>
                            ))
                        ) : (
                            <li>特になし</li>
                        )}
                    </ul>
                </section>

                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>遊び方・ルール</h2>
                    <div className={styles.rulesContainer}>
                        <ol className={styles.rulesList}>
                            {game.rules.map((rule, index) => (
                                <li key={index} className={styles.ruleItem}>{rule}</li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>幹事の進め方メモ</h2>
                    {game.tags.includes('リズム') || /山手線|ピンポンパン|炙りカルビ/.test(game.title)
                        ? <p>最初の一周は練習。<Link href="/tools/metronome"><u>メトロノーム</u></Link>を毎分80拍にして、手拍子だけでテンポを合わせてから声を入れよう。</p>
                        : <p>順番に迷ったら、席順に1〜6の番号を繰り返し振り、<Link href="/tools/dice"><u>サイコロ</u></Link>で最初の人を決めよう。該当者が複数ならじゃんけん、いなければ振り直し。</p>}
                    <p>飲酒の指示は「次の進行役に交代」に置き換えてください。パスはいつでも自由です。</p>
                    <Link href="/post"><u>ゲームを投稿</u></Link> ・ <Link href="/guide"><u>人数別ガイド</u></Link> ・ <a href={`mailto:contact@nomi-game.work?subject=掲載内容の確認%20ID${game.id}`}><u>掲載内容を報告</u></a>
                </section>
                <div className={styles.tagsRow}>
                    {game.tags.map(tag => (
                        <Link href={`/?q=${encodeURIComponent(tag)}`} key={tag} style={{ textDecoration: 'none' }}>
                            <span className={styles.tag}>#{tag}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

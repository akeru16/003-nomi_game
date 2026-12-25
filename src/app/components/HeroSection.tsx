"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../page.module.css'; // Reusing home page styles
import SearchModal from './SearchModal';

interface HeroSectionProps {
    searchQuery?: string;
}

export default function HeroSection({ searchQuery }: HeroSectionProps) {
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // If there is a search query, existing logic was to hide Hero.
    // We can handle that in the parent or here. 
    // If we handle it here, we return null.
    if (searchQuery) return null;

    return (
        <>
            <section className={styles.hero}>
                <div className={styles.heroImage}>
                    <Image
                        src="/logo.png"
                        alt="のみげーむ"
                        width={600}
                        height={300}
                        style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto' }}
                        priority
                    />
                </div>
                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>
                        <span className={styles.heroTitleMain}>飲みゲーを探す。</span>
                        <span className={styles.heroTitleSub}>みんなにシェアする。</span>
                    </h1>
                    <p className={styles.heroSubtitle}>
                        日本中の飲み会ゲームを集める、みんなの掲示板。<br />
                        地元の定番も、仲間と作ったゲームも、登録なしで投稿できます。
                    </p>
                    <div className={styles.heroActions}>
                        {/* Primary Button opens Modal */}
                        <button
                            className={`${styles.actionBtn} ${styles.primaryBtn}`}
                            onClick={() => setIsSearchOpen(true)}
                        >
                            飲みゲーを探す
                        </button>

                        <Link href="/post" className={`${styles.actionBtn} ${styles.secondaryBtn}`}>ゲームを投稿</Link>
                    </div>
                    <div style={{display:'flex',gap:'1rem',flexWrap:'wrap',marginTop:'1rem',fontWeight:700}}>
                        <Link href="/tools">🛠️ 道具箱</Link>
                        <Link href="/random">🎰 ゲーム抽選</Link>
                        <Link href="/tools/metronome">⏱ リズム</Link>
                        <Link href="/tools/cards">🃏 トランプ</Link>
                    </div>
                </div>
            </section>

            <SearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />
        </>
    );
}

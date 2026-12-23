import { Campus } from './components/Campus';
import AiDraw from './components/AiDraw';
import GoogleAdSense from "./components/GoogleAdSense";
import AdSense from "./components/AdSense";
import guide from './guide/guide.module.css';
import { plans } from './guide/plans';
import Link from 'next/link';

export const runtime = 'edge';

import styles from './page.module.css';
import { GAME_TAGS } from '../data/games';
import { getGames } from '../lib/games';
import HeroSection from './components/HeroSection';

interface HomeProps {
  searchParams: Promise<{ q?: string; tags?: string; sort?: string; limit?: string }>;
}

export async function generateMetadata({ searchParams }: HomeProps) {
  const params = await searchParams;
  return Object.keys(params).length ? { robots: { index: false, follow: true } } : { alternates: { canonical: '/' } };
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const first = (value?: string | string[]) => Array.isArray(value) ? value[0] : value;
  const q = first(params.q);
  const tagsParam = first(params.tags);
  const sort = first(params.sort) || 'popular';
  const limitParam = first(params.limit);
  const searchQuery = q?.toLowerCase() || '';
  const limit = Math.max(10, Number.parseInt(limitParam || '10', 10) || 10);

  // Parse tags from comma-separated string
  const selectedTags = tagsParam ? tagsParam.split(',') : [];

  // Fetch games from Supabase with sorting
  const sortBy = sort === 'trending' ? 'trending' : sort === 'new' ? 'new' : 'popular';
  const allGames = await getGames({ sortBy });

  // Filter games client-side for now (keyword and tags)
  const filteredGames = allGames.filter(game => {
    // 1. Keyword Check
    const matchesKeyword = !searchQuery ||
      (game.university || '').toLowerCase().includes(searchQuery) ||
      game.title.toLowerCase().includes(searchQuery) ||
      game.description.toLowerCase().includes(searchQuery) ||
      game.tags.some((tag: string) => tag.toLowerCase().includes(searchQuery));

    // 2. Tags Check (Must have ALL selected tags)
    const matchesTags = selectedTags.every(t => game.tags.includes(t));

    return matchesKeyword && matchesTags;
  });

  const totalFilteredCount = filteredGames.length;
  const displayedGames = filteredGames.slice(0, limit);

  // Helper to build URL with existing params + new sort
  const buildSortUrl = (newSort: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (tagsParam) params.set('tags', tagsParam);
    params.set('sort', newSort);
    // Reset limit when changing sort
    return `/?${params.toString()}`;
  };

  // Helper to toggle a tag
  const buildTagUrl = (tag: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (sort) params.set('sort', sort);

    let newTags = [...selectedTags];
    if (newTags.includes(tag)) {
      newTags = newTags.filter(t => t !== tag);
    } else {
      newTags.push(tag);
    }

    if (newTags.length > 0) {
      params.set('tags', newTags.join(','));
    }

    return `/?${params.toString()}`;
  };

  // Helper for Show More URL
  const buildShowMoreUrl = () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (tagsParam) params.set('tags', tagsParam);
    if (sort) params.set('sort', sort);
    params.set('limit', String(limit + 20));
    return `/?${params.toString()}`;
  };

  return (
    <div className={styles.container}>
      <HeroSection searchQuery={searchQuery || (selectedTags.length > 0 ? 'tags' : undefined)} />

      {!searchQuery && !selectedTags.length && <><AiDraw/><Campus games={allGames} /></>}
      <section id="games" className={styles.gamesSection}>
        <div className={styles.tabContainer}>
          <Link
            href={buildSortUrl('popular')}
            className={`${styles.tabItem} ${sort === 'popular' ? styles.activeTab : ''}`}
            scroll={false}
          >
            人気
          </Link>
          <Link
            href={buildSortUrl('trending')}
            className={`${styles.tabItem} ${sort === 'trending' ? styles.activeTab : ''}`}
            scroll={false}
          >
            急上昇
          </Link>
          <Link
            href={buildSortUrl('new')}
            className={`${styles.tabItem} ${sort === 'new' ? styles.activeTab : ''}`}
            scroll={false}
          >
            最新
          </Link>
        </div>

        <h2 className={styles.sectionTitle}>
          {searchQuery || selectedTags.length > 0
            ? `検索結果 ${searchQuery ? `"${searchQuery}"` : ''} ${selectedTags.length > 0 ? ` + [${selectedTags.join(', ')}]` : ''}`
            : sort === 'trending' ? '今話題ののみげーむ' : sort === 'new' ? '新着のみげーむ' : '人気ののみげーむ'}
        </h2>

        {/* Tag Filter Bar - Only show when searching or filtering */}
        {(searchQuery || selectedTags.length > 0) && (
          <div className={styles.tagFilterBar}>
            {GAME_TAGS.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <Link
                  key={tag}
                  href={buildTagUrl(tag)}
                  className={`${styles.tagChip} ${isSelected ? styles.activeTag : ''}`}
                  scroll={false}
                >
                  {tag} {isSelected && '✕'}
                </Link>
              );
            })}
          </div>
        )}

        <div className={styles.gameList}>
          {displayedGames.length > 0 ? (
            displayedGames.map((game, index) => {
              const showRank = ['popular', 'trending'].includes(sort);
              const rankClass = index === 0 ? styles.rank1 : index === 1 ? styles.rank2 : index === 2 ? styles.rank3 : '';

              return (
                <Link href={`/games/${game.id}`} key={game.id} className={styles.gameRow}>
                  {showRank && (
                    <span className={`${styles.rankNumber} ${rankClass}`}>{index + 1}</span>
                  )}
                  <div className={styles.rowTitle}>
                    {game.title}
                    {game.university && <small className={styles.summary}>🏫 {game.university}</small>}
                    <small className={styles.summary}>{game.description}</small>
                  </div>
                  <div className={styles.rowStats}>
                    <span className={styles.statItem} title={`${game.likes} いいね`}>
                      👍 {game.likes}
                    </span>
                    <span className={styles.statItem} title={`${game.dislikes} いまいち`}>
                      👎 {game.dislikes}
                    </span>
                    <span className={styles.statItem} title={`${game.views} 閲覧`}>
                      👁️ {game.views}
                    </span>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              <p>見つかりませんでした... 😢</p>
              {selectedTags.length > 0 && (
                <Link href={`/?q=${q || ''}`} className={styles.clearTagsBtn} scroll={false}>
                  タグをクリア
                </Link>
              )}
            </div>
          )}

          {/* Show More Button */}
          {limit < totalFilteredCount && (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link href={buildShowMoreUrl()} className={styles.secondaryBtn} scroll={false}>
                もっと見る (全{totalFilteredCount}件)
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className={guide.board}>
        <h2>新歓・合宿のゲーム早見表</h2>
        <p>人数と席の雰囲気で選べる、のみげーむのオリジナル企画。進行台本とお題をその場で開けます。</p>
        <div className={guide.grid}>
          {plans.map(p => <Link key={p.id} href={'/guide#' + p.id}>
            {p.size} ・ {p.time}<br />{p.title} →
            <span>{p.intro}</span>
          </Link>)}
        </div>
        <h2>スマホをテーブルの真ん中に</h2>
        <div className={guide.grid}>
          <Link href="/tools/metronome">⏱ メトロノーム<span>山手線ゲームは毎分80拍から。2拍で答えて2拍で手拍子。全員が一周できたら10拍ずつ上げよう。</span></Link>
          <Link href="/tools/cards">🃏 トランプ<span>次のカードが赤か黒か、せーので予想。全員で合計10回当てるまでに何枚かかる？ 1枚につきチームで1回答。</span></Link>
          <Link href="/tools/dice">🎲 サイコロ<span>出た目の数だけ言葉をつないで架空のサークル名を作ろう。3なら「深夜・プリン・研究会」。次の人は活動内容を一言で！</span></Link>
          <Link href="/tools/kings">👑 王様ゲーム<span>王様が二つの番号を選んで即興漫才。「片方が宇宙人、もう片方が通訳」など、役を決めて15秒。見学も自由に。</span></Link>
        </div>
        <h2>あなたの大学の定番は？</h2>
        <p>初めての人にも30秒で伝わるゲームを募集中。人数、最初のひとこと、一巡の例を添えて、あなたの遊び方を教えてください。</p>
        <Link href="/post">登録なしでゲームを投稿する →</Link>
        <p>20歳未満の飲酒は禁止です。飲酒を罰にせず、失敗した人が次のお題を決めるルールで楽しもう。</p>
      </section>
      {!Object.keys(params).length && <><GoogleAdSense /><AdSense /></>}
    </div>
  );
}

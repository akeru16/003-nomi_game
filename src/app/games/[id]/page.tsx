import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGameByIdServer } from '@/lib/games-server';
import GameDetailClient from './GameDetailClient';

export const runtime = 'edge';

interface PageProps {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
    const game = await getGameByIdServer(Number(id));

    if (!game) {
        return {
            title: 'ゲームが見つかりません',
        };
    }

    return {
        title: `${game.title} - のみげーむ`,
        description: game.description.slice(0, 160),
        alternates: { canonical: `/games/${game.id}` },
        openGraph: {
            title: `${game.title} - のみげーむ`,
            description: game.description,
            type: 'article',
            url: `https://nomi-game.work/games/${game.id}`,
        },
    };
}

export default async function GameDetailPage({ params }: PageProps) {
    const { id } = await params;
    if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
    const game = await getGameByIdServer(Number(id));

    if (!game) {
        notFound();
    }

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Game',
        name: game.title,
        description: game.description,
        gameItem: game.materials,
        url: `https://nomi-game.work/games/${game.id}`
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
            />
            <GameDetailClient game={game} />
        </>
    );
}

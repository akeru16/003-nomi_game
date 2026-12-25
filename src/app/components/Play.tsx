'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type { Game } from '@/lib/games';
import { day, played, playedKey, players } from '@/lib/players';

function listen(refresh: () => void) {
    const timer = setInterval(refresh, 30000);
    window.addEventListener('storage', refresh);
    window.addEventListener('played', refresh);
    return () => {
        clearInterval(timer);
        window.removeEventListener('storage', refresh);
        window.removeEventListener('played', refresh);
    };
}

export default function Play({ game }: {game: Game}) {
    const range = players(game);
    const checked = useSyncExternalStore(listen, () => played(game.id), () => false);
    return <div style={{display:'flex', flexWrap:'wrap', gap:'1rem', marginBottom:'1rem'}}>
        {range && <strong>{range[0]}〜{Number.isFinite(range[1]) ? range[1] : ''}人向け</strong>}
        <label><input type="checkbox" checked={checked} onChange={event=>{
            try {
                if (event.target.checked) localStorage.setItem(playedKey(game.id), day());
                else localStorage.removeItem(playedKey(game.id));
                window.dispatchEvent(new Event('played'));
            } catch { alert('このブラウザでは保存できません。'); }
        }}/> 今日の抽選から外す</label>
        <Link href="/random"><u>ルーレットへ</u></Link>
    </div>;
}

'use client';

import { useEffect, useRef } from 'react';

export default function AdSense() {
    const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;
    const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    const ad = useRef<HTMLModElement>(null);

    useEffect(() => {
        if (!ad.current || ad.current.dataset.requested) return;
        const google = window as Window & { adsbygoogle?: object[] };
        ad.current.dataset.requested = 'true';
        (google.adsbygoogle ??= []).push({});
    }, []);

    if (!slot || !/^\d+$/.test(slot) || !client || process.env.NODE_ENV !== 'production') return null;
    return (
        <aside aria-label="広告" style={{margin:'3rem auto', textAlign:'center', color:'#666'}}>
            <small>広告</small>
            <ins ref={ad} className="adsbygoogle" style={{display:'block'}}
                data-ad-client={client} data-ad-slot={slot}
                data-ad-format="auto" data-full-width-responsive="true" />
        </aside>
    );
}

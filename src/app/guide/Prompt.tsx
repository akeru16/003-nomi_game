'use client';

import { useState } from 'react';
import styles from './guide.module.css';

export default function Prompt({ prompts }: { prompts: string[] }) {
  const [index, setIndex] = useState(-1);
  const [hidden, setHidden] = useState(false);
  return (
    <div className={styles.prompt}>
      <strong aria-live="polite">{hidden ? 'お題を隠しています' : prompts[index] ?? 'お題は全6種類'}</strong>
      <button onClick={() => { setHidden(false); setIndex(i => (i + 1) % prompts.length); }}>
        {index < 0 ? 'お題を見る' : '次のお題へ'}
      </button>
      {index >= 0 && <button onClick={() => setHidden(!hidden)}>{hidden ? 'もう一度見る' : '隠す'}</button>}
    </div>
  );
}

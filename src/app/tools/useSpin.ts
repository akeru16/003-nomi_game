'use client';
import { useEffect, useRef, useState } from 'react';

export function useSpin(duration: number) {
  const [angle, setAngle] = useState(0);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function spin(target: number) {
    if (busy) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    setFinished(reduced);
    setAngle((previous) => previous - (previous % 360) + 1800 + target);
    if (reduced) return;
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      setFinished(true);
    }, duration);
  }
  return { angle, busy, finished, spin };
}

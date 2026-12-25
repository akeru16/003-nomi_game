// Synthesized on tap. No files, microphone access or network calls.
export const pads = [
  ['⭕', 'ピンポン'],
  ['❌', 'ブブー'],
  ['🔔', 'ゴング'],
  ['🥁', 'ドラムロール'],
  ['👏', '拍手'],
  ['💥', '爆発'],
  ['🛸', 'UFO'],
  ['🫧', 'ポンッ'],
  ['🐥', 'ぴよぴよ'],
  ['🦗', 'シーン…'],
  ['📣', 'ホーン'],
  ['🌀', 'ズコー'],
] as const;

export function play(ctx: AudioContext, output: AudioNode, id: number) {
  const start = ctx.currentTime + 0.015;
  const sources: AudioScheduledSourceNode[] = [];
  function emit(
    source: AudioScheduledSourceNode,
    node: AudioNode,
    offset: number,
    duration: number,
    level: number,
  ) {
    const t = start + offset;
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(
      level,
      t + Math.min(0.008, duration / 4),
    );
    volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    node.connect(volume).connect(output);
    source.start(t);
    source.stop(t + duration + 0.01);
    sources.push(source);
  }
  function tone(
    from: number,
    to: number,
    t: number,
    d: number,
    level = 0.32,
    type: OscillatorType = 'sine',
  ) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, start + t);
    o.frequency.exponentialRampToValueAtTime(to, start + t + d);
    emit(o, o, t, d, level);
  }
  const buffer = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * 2),
    ctx.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function noise(t: number, d: number, freq: number, level: number) {
    const n = ctx.createBufferSource();
    n.buffer = buffer;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.8;
    n.playbackRate.value = 0.92 + Math.random() * 0.16;
    n.connect(f);
    emit(n, f, t, d, level);
  }
  switch (id) {
    case 0:
      tone(980, 980, 0, 0.65);
      tone(740, 740, 0.23, 1);
      break;
    case 1:
      for (const t of [0, 0.28]) {
        tone(146, 133, t, 0.43, 0.26, 'square');
        tone(157, 146, t, 0.43, 0.18, 'sawtooth');
      }
      break;
    case 2:
      [188, 283, 390, 556, 749, 1015].forEach((f, i) =>
        tone(f, f * 0.98, 0, 3.1 - i * 0.26, 0.36 / (i + 1)),
      );
      noise(0, 0.16, 1300, 0.45);
      break;
    case 3:
      for (let i = 0; i < 42; i++) {
        noise(i * 0.053, 0.16, 2400, 0.22 + i * 0.009);
        tone(225, 120, i * 0.053, 0.11, 0.12);
      }
      noise(2.25, 1.7, 6100, 0.65);
      tone(130, 45, 2.25, 0.9, 0.52);
      break;
    case 4:
      for (let i = 0; i < 130; i++)
        noise(
          0.015 * i + Math.random() * 0.09,
          0.14,
          750 + Math.random() * 2300,
          0.12 + Math.random() * 0.22,
        );
      break;
    case 5:
      noise(0, 1.8, 240, 0.95);
      noise(0, 0.52, 1800, 0.6);
      tone(176, 33, 0, 1.4, 0.68);
      break;
    case 6:
      for (let i = 0; i < 7; i++)
        tone(370 + i * 55, 1180 + i * 65, i * 0.16, 0.28, 0.25);
      break;
    case 7:
      tone(410, 1710, 0, 0.14, 0.55);
      break;
    case 8:
      for (let i = 0; i < 3; i++) tone(1360, 2750, i * 0.2, 0.22, 0.23);
      break;
    case 9:
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++)
          tone(3600, 3500, j * 0.64 + i * 0.045, 0.055, 0.13);
      break;
    case 10:
      for (const f of [328, 415]) tone(f, f * 0.93, 0, 1.3, 0.23, 'sawtooth');
      break;
    case 11:
      tone(830, 74, 0, 1.15, 0.45, 'triangle');
      noise(0.55, 0.25, 520, 0.65);
      break;
  }
  return () => sources.forEach((source) => source.stop());
}

let ctx: AudioContext | null = null;

export function desbloquearAudio() {
  if (!ctx) {
    const AC =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  ctx?.resume();
}

function tono(freq: number, inicio: number, dur: number, vol: number, tipo: OscillatorType = "sine") {
  if (!ctx) return;
  const t = ctx.currentTime + inicio;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const bip = (freq = 880) => tono(freq, 0, 0.14, 0.07);

export function campanita() {
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tono(f, i * 0.11, 1.2, 0.05, "triangle"));
}

export function tintineo() {
  tono(2600, 0, 0.25, 0.05, "triangle");
  tono(3400, 0.05, 0.3, 0.035, "triangle");
}

export function vibrar(patron: number | number[]) {
  navigator.vibrate?.(patron);
}

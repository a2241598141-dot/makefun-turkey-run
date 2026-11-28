// Gobble Getaway — tiny synthesized sound effects (Web Audio, no files).
// Every sound is an oscillator envelope built at runtime: the game ships
// no audio assets and makes no network request.
let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export const sfx = {
  jump() {
    tone(320, 0.16, 'sine', 0.16, 640);
  },
  pickup() {
    tone(880, 0.09, 'triangle', 0.14);
    setTimeout(() => tone(1320, 0.12, 'triangle', 0.12), 70);
  },
  feather() {
    tone(660, 0.1, 'triangle', 0.14, 990);
    setTimeout(() => tone(990, 0.1, 'triangle', 0.12, 1480), 80);
    setTimeout(() => tone(1480, 0.16, 'triangle', 0.1), 160);
  },
  stumble() {
    tone(180, 0.28, 'sawtooth', 0.16, 70);
  },
  caught() {
    tone(220, 0.5, 'sawtooth', 0.16, 55);
    setTimeout(() => tone(110, 0.7, 'square', 0.1, 40), 180);
  },
  escaped() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => tone(f, 0.22, 'triangle', 0.15), i * 120),
    );
  },
};

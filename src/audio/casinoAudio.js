// src/audio/casinoAudio.js
// Sintetizador leve de efeitos sonoros de cassino via Web Audio API (sem MP3 externos)

let ctx = null;
let muted = false;

function getCtx() {
  if (muted || typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone({
  freq = 440,
  endFreq = null,
  duration = 0.12,
  type = "sine",
  volume = 0.12,
  delay = 0,
}) {
  const audio = getCtx();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const casinoAudio = {
  setMuted(value) {
    muted = Boolean(value);
  },
  isMuted() {
    return muted;
  },
  click() {
    playTone({ freq: 620, endFreq: 420, duration: 0.055, type: "triangle", volume: 0.08 });
  },
  spinStart() {
    playTone({ freq: 240, endFreq: 540, duration: 0.14, type: "triangle", volume: 0.11 });
    playTone({ freq: 480, endFreq: 760, duration: 0.12, type: "sine", volume: 0.06, delay: 0.05 });
  },
  reelStop(reelIndex = 0) {
    // Batida mecânica grave + brilho metálico crescente do rolo 1 ao 5
    const base = 110 + reelIndex * 14;
    playTone({ freq: base + 50, endFreq: base * 0.55, duration: 0.09, type: "triangle", volume: 0.16 });
    playTone({ freq: 520 + reelIndex * 65, duration: 0.055, type: "sine", volume: 0.045, delay: 0.015 });
  },
  win(multiplier = 1) {
    if (multiplier >= 25) {
      // Fanfarra épica de Mega Win / Jackpot
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, i) => {
        playTone({ freq: f, duration: 0.22, type: "triangle", volume: 0.14, delay: i * 0.085 });
        playTone({ freq: f * 0.5, duration: 0.24, type: "sine", volume: 0.08, delay: i * 0.085 });
      });
    } else if (multiplier >= 10) {
      // Big Win arpejo dourado
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        playTone({ freq: f, duration: 0.2, type: "triangle", volume: 0.13, delay: i * 0.08 });
      });
    } else {
      // Vitória padrão com brilho de moedas
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, i) => {
        playTone({ freq: f, duration: 0.15, type: "sine", volume: 0.11, delay: i * 0.065 });
      });
    }
  },
  error() {
    playTone({ freq: 180, endFreq: 120, duration: 0.18, type: "sawtooth", volume: 0.07 });
  },
};

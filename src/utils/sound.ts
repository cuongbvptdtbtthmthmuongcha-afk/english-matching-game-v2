let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  startDelay = 0,
  volume = 0.14
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startDelay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playFlipSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.075, 'triangle', 0, 0.1);
}

export function playMatchSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0, 0.14); // C5
  playTone(659.25, 0.14, 'triangle', 0.08, 0.14); // E5
  playTone(783.99, 0.16, 'triangle', 0.16, 0.14); // G5
  playTone(1046.5, 0.28, 'sine', 0.24, 0.16); // C6
}

export function playMismatchSound(enabled: boolean) {
  if (!enabled) return;
  playTone(310, 0.12, 'sine', 0, 0.1);
  playTone(255, 0.18, 'sine', 0.1, 0.1);
}

export function playVictorySound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
  const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
  const durations = [0.14, 0.14, 0.14, 0.2, 0.12, 0.45];

  notes.forEach((freq, idx) => {
    playTone(freq, durations[idx], idx === notes.length - 1 ? 'triangle' : 'sine', delays[idx], 0.15);
  });
}

export function speakEnglishWord(word: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}

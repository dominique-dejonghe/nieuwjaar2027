type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let context: AudioContext | null = null;
let muted = false;
let ratchetTimer: number | null = null;
let ratchetDelay = 68;
let ratchetGain = 0.045;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as AudioWindow).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

export function slotAudioAvailable(): boolean {
  return audioContext() !== null;
}

export function setSlotMuted(next: boolean) {
  muted = next;
  if (muted) stopRatchet();
}

export function unlockSlotAudio() {
  const audio = audioContext();
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume();
}

function withAudio(play: (audio: AudioContext) => void) {
  if (muted) return;
  const audio = audioContext();
  if (!audio) return;
  const start = () => {
    if (!muted) play(audio);
  };
  if (audio.state === "suspended") {
    void audio.resume().then(start).catch(() => undefined);
    return;
  }
  start();
}

function tone(
  audio: AudioContext,
  frequency: number,
  duration: number,
  gainValue: number,
  type: OscillatorType,
  when = 0,
) {
  const now = audio.currentTime + when;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(audio: AudioContext, duration: number, gainValue: number, highpass: number, when = 0) {
  const now = audio.currentTime + when;
  const length = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.value = highpass;
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  source.start(now);
  source.stop(now + duration + 0.02);
}

export function playLeverClunk() {
  withAudio((audio) => {
    tone(audio, 92, 0.16, 0.18, "sine");
    tone(audio, 184, 0.09, 0.06, "triangle", 0.01);
    noiseBurst(audio, 0.07, 0.12, 900);
  });
}

function tick(audio: AudioContext) {
  noiseBurst(audio, 0.028, ratchetGain, 1800);
  tone(audio, 1400 + Math.random() * 180, 0.03, ratchetGain * 0.7, "square");
}

export function startRatchet() {
  stopRatchet();
  ratchetDelay = 68;
  ratchetGain = 0.045;
  const loop = () => {
    withAudio((audio) => tick(audio));
    ratchetTimer = window.setTimeout(loop, ratchetDelay);
  };
  loop();
}

export function easeRatchet(stoppedCount: number) {
  ratchetDelay = 68 + stoppedCount * 46;
  ratchetGain = Math.max(0.012, 0.045 - stoppedCount * 0.012);
}

export function stopRatchet() {
  if (ratchetTimer !== null) {
    window.clearTimeout(ratchetTimer);
    ratchetTimer = null;
  }
}

export function playLockedNudge() {
  withAudio((audio) => {
    tone(audio, 140, 0.08, 0.08, "square");
    tone(audio, 90, 0.12, 0.06, "sine", 0.04);
    noiseBurst(audio, 0.05, 0.05, 500, 0.02);
  });
}

export function playReelStop(index: number) {
  withAudio((audio) => {
    tone(audio, 110 + index * 18, 0.14, 0.16, "sine");
    noiseBurst(audio, 0.05, 0.1, 700);
    const chime = [523.25, 659.25, 783.99][index] ?? 783.99;
    tone(audio, chime, 0.28, 0.05, "triangle", 0.02);
    tone(audio, chime * 2, 0.18, 0.02, "sine", 0.03);
  });
}

export function playCoinDrop() {
  withAudio((audio) => {
    tone(audio, 1480, 0.08, 0.05, "triangle");
    tone(audio, 980, 0.12, 0.04, "sine", 0.05);
    noiseBurst(audio, 0.06, 0.08, 1600, 0.12);
    tone(audio, 220, 0.16, 0.08, "sine", 0.16);
  });
}

export function playJackpot(threeCherries: boolean) {
  withAudio((audio) => {
    const notes = threeCherries
      ? [392, 523.25, 659.25, 783.99, 1046.5]
      : [392, 493.88, 587.33, 783.99];
    notes.forEach((note, index) => {
      tone(audio, note, 0.42, 0.07, "triangle", index * 0.09);
      tone(audio, note * 2, 0.22, 0.025, "sine", index * 0.09 + 0.02);
    });
    const coins = threeCherries ? 14 : 9;
    for (let i = 0; i < coins; i += 1) {
      const when = 0.12 + i * 0.045;
      tone(audio, 1800 + (i % 5) * 220, 0.08, 0.028, "sine", when);
      noiseBurst(audio, 0.03, 0.03, 2400, when);
    }
  });
}

'use strict';
// Paper sounds, made on the spot from filtered noise, and vibration.

/** The filter sweeps between two frequencies (Hz) while the sound fades. */
const SOUNDS = {
  cut: { from: 5200, to: 1800, seconds: 0.09, volume: 0.22 },
  combo: { from: 3200, to: 7000, seconds: 0.05, volume: 0.4 },
  tear: { from: 2600, to: 300, seconds: 0.42, volume: 0.5 },
  miss: { from: 420, to: 160, seconds: 0.16, volume: 0.5 },
  record: { from: 2400, to: 8000, seconds: 0.3, volume: 0.3 },
};

let audio = null;
let noise = null;

/** Browsers allow sound only after a touch or a click, so this is called from those. */
function wakeAudio() {
  if (!settings.sound) {
    return;
  }

  try {
    if (!audio) {
      audio = new AudioContext();
      noise = createNoise(audio);
    }

    if (audio.state === 'suspended') {
      audio.resume();
    }
  } catch {
    audio = null; // no sound here; the game goes on without it
  }
}

function createNoise(context) {
  const buffer = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

function playSound(name) {
  if (!settings.sound || !audio || audio.state !== 'running') {
    return;
  }

  const { from, to, seconds, volume } = SOUNDS[name];
  const start = audio.currentTime;
  const end = start + seconds;

  const source = audio.createBufferSource();

  source.buffer = noise;

  const filter = audio.createBiquadFilter();

  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from * randomBetween(0.9, 1.1), start);
  filter.frequency.exponentialRampToValueAtTime(to, end);

  const gain = audio.createGain();

  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, end);

  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(start, randomBetween(0, 0.05), seconds + 0.02);
}

/** Milliseconds, or a list that alternates vibration and rest. */
function vibrate(pattern) {
  if (settings.vibration && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

'use strict';
// Paper sounds, made on the spot from noise.

let audio = null, noise = null;
function wakeAudio() {
  if (!cfg.sound) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
      const data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (audio.state === 'suspended') audio.resume();
  } catch { audio = null; }
}
function play(name) {
  if (!cfg.sound || !audio || audio.state !== 'running') return;
  const [from, to, len, volume] = { cut: [5200, 1800, 0.09, 0.22], combo: [3200, 7000, 0.05, 0.4], tear: [2600, 300, 0.42, 0.5], miss: [420, 160, 0.16, 0.5], record: [2400, 8000, 0.3, 0.3] }[name];
  const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain(), t = audio.currentTime;
  src.buffer = noise; filter.type = 'bandpass'; filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from * rand(0.9, 1.1), t); filter.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(volume, t); gain.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(filter).connect(gain).connect(audio.destination); src.start(t, rand(0, 0.05), len + 0.02);
}
const buzz = pattern => { if (cfg.vibration && navigator.vibrate) navigator.vibrate(pattern); };

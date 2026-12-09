const fs = require("fs");
const path = require("path");

const sampleRate = 44100;
let seed = 24681357;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const clamp = (value) => Math.max(-1, Math.min(1, value));
const fade = (time, duration, attack = .05, release = .18) => Math.max(0, Math.min(1, time / attack, (duration - time) / release));

function writeWav(relativePath, duration, render) {
  const count = Math.floor(sampleRate * duration);
  const pcm = Buffer.alloc(count * 2);
  let state = {};
  for (let index = 0; index < count; index += 1) {
    const time = index / sampleRate;
    const sample = clamp(render(time, duration, state));
    pcm.writeInt16LE(Math.round(sample * 32767), index * 2);
  }
  const wav = Buffer.alloc(44 + pcm.length);
  wav.write("RIFF", 0); wav.writeUInt32LE(36 + pcm.length, 4); wav.write("WAVE", 8);
  wav.write("fmt ", 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24); wav.writeUInt32LE(sampleRate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write("data", 36); wav.writeUInt32LE(pcm.length, 40); pcm.copy(wav, 44);
  const output = path.resolve(__dirname, "..", relativePath);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, wav);
  console.log(output);
}

writeWav("assets/audio/animals/lion-roar.wav", 1.75, (time, duration, state) => {
  state.noise = (state.noise || 0) * .91 + ((random() * 2 - 1) * .09);
  const pitch = 92 - (32 * time / duration) + (5 * Math.sin(2 * Math.PI * 3.1 * time));
  const growl = Math.sin(2 * Math.PI * pitch * time) + .42 * Math.sin(2 * Math.PI * pitch * 2.04 * time);
  return (growl * .27 + state.noise * 1.55) * fade(time, duration, .12, .34) * (.78 + .22 * Math.sin(2 * Math.PI * 7 * time));
});

writeWav("assets/audio/animals/monkey-chatter.wav", 1.42, (time, duration) => {
  const burst = Math.floor(time / .235);
  const local = time - burst * .235;
  if (burst > 5 || local > .16) return 0;
  const env = Math.sin(Math.PI * local / .16);
  const frequency = 610 + burst * 52 + 170 * Math.sin(Math.PI * local / .16);
  return (Math.sin(2 * Math.PI * frequency * time) + .25 * Math.sin(2 * Math.PI * frequency * 2.2 * time)) * env * .46;
});

writeWav("assets/audio/animals/duck-quack.wav", 1.36, (time) => {
  const burst = Math.floor(time / .43);
  const local = time - burst * .43;
  if (burst > 2 || local > .28) return 0;
  const env = Math.sin(Math.PI * local / .28);
  const frequency = 255 - 82 * (local / .28);
  const rough = (random() * 2 - 1) * .08;
  return (Math.sin(2 * Math.PI * frequency * time) + .45 * Math.sin(2 * Math.PI * frequency * 2 * time) + rough) * env * .42;
});

writeWav("assets/audio/vehicles/car-horn.wav", 1.05, (time) => {
  const active = (time < .34 || (time > .52 && time < .9));
  if (!active) return 0;
  const local = time < .34 ? time : time - .52;
  const span = time < .34 ? .34 : .38;
  const env = Math.min(1, local / .025, (span - local) / .05);
  return (Math.sin(2 * Math.PI * 392 * time) + .72 * Math.sin(2 * Math.PI * 523 * time)) * env * .29;
});

writeWav("assets/audio/vehicles/train-whistle.wav", 1.45, (time, duration) => {
  const env = fade(time, duration, .09, .22);
  const sweep = 430 + 210 * time / duration;
  return (Math.sin(2 * Math.PI * sweep * time) + .55 * Math.sin(2 * Math.PI * sweep * 1.51 * time)) * env * .34;
});

writeWav("assets/audio/vehicles/airplane-engine.wav", 1.55, (time, duration, state) => {
  state.noise = (state.noise || 0) * .84 + ((random() * 2 - 1) * .16);
  const engine = Math.sin(2 * Math.PI * (108 + 9 * Math.sin(2 * Math.PI * 1.8 * time)) * time);
  return (engine * .22 + state.noise * .5) * fade(time, duration, .16, .28);
});

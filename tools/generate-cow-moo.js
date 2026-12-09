const fs = require("fs");
const path = require("path");

const sampleRate = 44100;
const duration = 1.65;
const sampleCount = Math.floor(sampleRate * duration);
const pcm = Buffer.alloc(sampleCount * 2);

for (let index = 0; index < sampleCount; index += 1) {
  const time = index / sampleRate;
  const progress = time / duration;
  const attack = Math.min(1, time / 0.09);
  const release = Math.min(1, (duration - time) / 0.38);
  const envelope = Math.max(0, Math.min(attack, release));
  const pitch = 164 - (62 * progress) + (5.5 * Math.sin(2 * Math.PI * 4.1 * time));
  const phase = 2 * Math.PI * pitch * time;
  const throatPulse = 0.82 + (0.18 * Math.sin(2 * Math.PI * 3.2 * time));
  const tone = Math.sin(phase) + (0.46 * Math.sin((phase * 2) + 0.35)) + (0.18 * Math.sin((phase * 3) + 0.9));
  const breath = (Math.random() * 2 - 1) * 0.025;
  const sample = Math.max(-1, Math.min(1, (tone * 0.48 * throatPulse + breath) * envelope));
  pcm.writeInt16LE(Math.round(sample * 32767), index * 2);
}

const wav = Buffer.alloc(44 + pcm.length);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + pcm.length, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(pcm.length, 40);
pcm.copy(wav, 44);

const output = path.resolve(__dirname, "..", "assets", "audio", "animals", "cow-moo.wav");
fs.writeFileSync(output, wav);
console.log(output);

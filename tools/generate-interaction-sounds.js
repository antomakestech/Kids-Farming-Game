const fs = require("fs");
const path = require("path");

const sampleRate = 44100;
const clamp = (value) => Math.max(-1, Math.min(1, value));

function writeSound(name, duration, render) {
  const count = Math.floor(sampleRate * duration);
  const pcm = Buffer.alloc(count * 2);
  for (let index = 0; index < count; index += 1) {
    const time = index / sampleRate;
    pcm.writeInt16LE(Math.round(clamp(render(time, duration)) * 32767), index * 2);
  }
  const wav = Buffer.alloc(44 + pcm.length);
  wav.write("RIFF",0); wav.writeUInt32LE(36 + pcm.length,4); wav.write("WAVE",8);
  wav.write("fmt ",12); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(sampleRate,24); wav.writeUInt32LE(sampleRate * 2,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34);
  wav.write("data",36); wav.writeUInt32LE(pcm.length,40); pcm.copy(wav,44);
  const output = path.resolve(__dirname,"..","assets","audio","ui",`${name}.wav`);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,wav);
  console.log(output);
}

writeSound("tap", .105, (time, duration) => {
  const env = Math.exp(-34 * time) * Math.min(1,time / .004);
  return (Math.sin(2 * Math.PI * 760 * time) + .35 * Math.sin(2 * Math.PI * 1180 * time)) * env * .34;
});

writeSound("answer-pop", .14, (time, duration) => {
  const progress = time / duration;
  const frequency = 430 + 520 * progress;
  const env = Math.sin(Math.PI * progress) * Math.exp(-2.2 * progress);
  return (Math.sin(2 * Math.PI * frequency * time) + .22 * Math.sin(2 * Math.PI * frequency * 2 * time)) * env * .4;
});

writeSound("primary-chime", .24, (time, duration) => {
  const first = Math.sin(2 * Math.PI * 659.25 * time) * Math.exp(-10 * time);
  const secondTime = Math.max(0,time - .085);
  const second = time >= .085 ? Math.sin(2 * Math.PI * 880 * secondTime) * Math.exp(-12 * secondTime) : 0;
  return (first + second) * .32;
});

writeSound("navigation", .15, (time, duration) => {
  const progress = time / duration;
  const frequency = 560 - 210 * progress;
  const env = Math.sin(Math.PI * progress) * .34;
  return (Math.sin(2 * Math.PI * frequency * time) + .18 * Math.sin(2 * Math.PI * frequency * 2 * time)) * env;
});

writeSound("toggle", .12, (time, duration) => {
  const progress = time / duration;
  const frequency = 520 + 180 * progress;
  const env = Math.sin(Math.PI * progress) * .3;
  return Math.sin(2 * Math.PI * frequency * time) * env;
});

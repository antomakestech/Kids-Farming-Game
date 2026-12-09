const fs = require("fs");
const path = require("path");

const sampleRate = 22050;
const stepDuration = .5;
const melody = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,698.46,659.25,587.33,698.46,783.99,698.46,523.25,587.33,659.25,523.25];
const bass = [130.81,130.81,146.83,146.83,174.61,174.61,146.83,146.83,130.81,130.81,196,196,174.61,174.61,146.83,130.81,146.83,146.83,174.61,174.61,130.81,130.81,196,130.81];
const duration = melody.length * stepDuration;
const sampleCount = Math.floor(sampleRate * duration);
const pcm = Buffer.alloc(sampleCount * 2);

for (let index = 0; index < sampleCount; index += 1) {
  const time = index / sampleRate;
  const step = Math.min(melody.length - 1, Math.floor(time / stepDuration));
  const local = time - step * stepDuration;
  const noteEnvelope = Math.min(1, local / .025) * Math.exp(-4.8 * local);
  const softEnvelope = Math.min(1, local / .08) * Math.min(1, (stepDuration - local) / .1);
  const leadPhase = 2 * Math.PI * melody[step] * time;
  const bassPhase = 2 * Math.PI * bass[step] * time;
  const lead = (Math.sin(leadPhase) + .32 * Math.sin(leadPhase * 2) + .12 * Math.sin(leadPhase * 3)) * noteEnvelope * .2;
  const warmBass = (Math.sin(bassPhase) + .18 * Math.sin(bassPhase * 2)) * softEnvelope * .075;
  const sparkle = step % 4 === 0 ? Math.sin(2 * Math.PI * melody[step] * 2 * time) * noteEnvelope * .035 : 0;
  const sample = Math.max(-1, Math.min(1, lead + warmBass + sparkle));
  pcm.writeInt16LE(Math.round(sample * 32767), index * 2);
}

const wav = Buffer.alloc(44 + pcm.length);
wav.write("RIFF",0); wav.writeUInt32LE(36 + pcm.length,4); wav.write("WAVE",8);
wav.write("fmt ",12); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
wav.writeUInt32LE(sampleRate,24); wav.writeUInt32LE(sampleRate * 2,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34);
wav.write("data",36); wav.writeUInt32LE(pcm.length,40); pcm.copy(wav,44);

const output = path.resolve(__dirname,"..","assets","audio","music","play-learn-theme.wav");
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,wav);
console.log(output);

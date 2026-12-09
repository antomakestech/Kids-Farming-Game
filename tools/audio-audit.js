const fs = require("fs");
const vm = require("vm");

const context = { window: {} };
vm.createContext(context);
for (const file of ["games/game-data.js", "games/game-data-82-90.js"]) {
  vm.runInContext(fs.readFileSync(file, "utf8"), context);
}

const data = context.window.PLAY_LEARN_GAME_DATA || {};
const references = new Map();
const add = (file, source) => {
  if (!references.has(file)) references.set(file, []);
  references.get(file).push(source);
};
const walk = (value, source) => {
  if (typeof value === "string" && /^assets\/audio\//.test(value)) add(value.split("?")[0], source);
  else if (Array.isArray(value)) value.forEach((item, index) => walk(item, `${source}[${index}]`));
  else if (value && typeof value === "object") Object.entries(value).forEach(([key, item]) => walk(item, `${source}.${key}`));
};
Object.entries(data).forEach(([id, game]) => walk(game, id));
[
  "assets/audio/ui/tap.wav",
  "assets/audio/ui/answer-pop.wav",
  "assets/audio/ui/primary-chime.wav",
  "assets/audio/ui/navigation.wav",
  "assets/audio/ui/toggle.wav"
].forEach((file) => add(file, "interaction-sounds.js"));

function validHeader(file, buffer) {
  if (/\.wav$/i.test(file)) return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WAVE";
  if (/\.mp3$/i.test(file)) {
    if (buffer.subarray(0, 3).toString("ascii") === "ID3") return true;
    const limit = Math.min(buffer.length - 1, 4096);
    for (let index = 0; index < limit; index += 1) {
      if (buffer[index] === 0xff && (buffer[index + 1] & 0xe0) === 0xe0) return true;
    }
  }
  return false;
}

const issues = [];
for (const [file, sources] of references) {
  if (!fs.existsSync(file)) { issues.push({file, issue:"missing", sources}); continue; }
  const stat = fs.statSync(file);
  if (stat.size < 1024) issues.push({file, issue:`suspiciously small (${stat.size} bytes)`, sources});
  const buffer = fs.readFileSync(file);
  if (!validHeader(file, buffer)) issues.push({file, issue:"invalid or unsupported audio header", sources});
}

const questionCoverage = [];
const clipMatchesLabel = (label, file) => {
  const normalizedLabel = String(label || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const normalizedFile = String(file || "").split("/").pop().toLowerCase().replace(/\.[^.]+$/, "");
  return normalizedLabel && (normalizedFile === normalizedLabel || normalizedFile.startsWith(`${normalizedLabel}-`));
};
for (const [id, game] of Object.entries(data)) {
  if (["sound-image", "animal-sound"].includes(game.type)) {
    game.questions.forEach((question, index) => {
      if (!Array.isArray(question) || !String(question[2] || "").startsWith("assets/audio/")) questionCoverage.push({source:`${id}.questions[${index}]`, issue:"missing sound clip"});
      else if (!clipMatchesLabel(question[0], question[2])) questionCoverage.push({source:`${id}.questions[${index}]`, issue:`sound clip does not match ${question[0]}`});
    });
  }
  if (game.type === "animal-audio") {
    game.questions.forEach((question, index) => {
      if (!String(question?.sound || "").startsWith("assets/audio/")) questionCoverage.push({source:`${id}.questions[${index}]`, issue:"missing animal sound clip"});
      else if (!clipMatchesLabel(question.correct, question.sound)) questionCoverage.push({source:`${id}.questions[${index}]`, issue:`sound clip does not match ${question.correct}`});
    });
  }
}

const report = {
  referencedAudioFiles: references.size,
  totalAudioReferences: [...references.values()].reduce((sum, items) => sum + items.length, 0),
  issues,
  questionCoverage
};
console.log(JSON.stringify(report, null, 2));
if (issues.length || questionCoverage.length) process.exitCode = 1;

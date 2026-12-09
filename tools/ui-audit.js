const fs = require("fs");
const vm = require("vm");
const crypto = require("crypto");

const context = { window: {} };
vm.createContext(context);
for (const file of ["games/game-data.js", "games/game-data-82-90.js"]) {
  vm.runInContext(fs.readFileSync(file, "utf8"), context);
}

const data = context.window.PLAY_LEARN_GAME_DATA;
const entries = Object.entries(data);
const assets = [];

function collectAssets(value, source) {
  if (typeof value === "string" && value.startsWith("assets/")) {
    assets.push({ source, value });
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => collectAssets(item, `${source}[${index}]`));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => collectAssets(item, `${source}.${key}`));
  }
}

entries.forEach(([id, game]) => collectAssets(game, id));

const missingAssets = assets.filter(({ value }) => !fs.existsSync(value.split("?")[0]));
const missingQuestions = entries
  .filter(([, game]) => !Array.isArray(game.questions) || !game.questions.length)
  .map(([id]) => id);
const missingIntro = entries
  .filter(([, game]) => !game.intro || !game.introImage)
  .map(([id]) => id);

function gameplaySignature(value) {
  if (Array.isArray(value)) return value.map(gameplaySignature);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value).sort().filter((key) => key !== "id").map((key) => [key, gameplaySignature(value[key])])
    );
  }
  if (typeof value === "string") {
    return value.replace(/\b(mission|round|question)\s*\d+\b/gi, "$1 #").trim();
  }
  return value;
}

const duplicateRounds = entries.flatMap(([id, game]) => {
  if (!Array.isArray(game.questions)) return [];
  const seen = new Map();
  const repeats = [];
  game.questions.forEach((question, index) => {
    const signature = JSON.stringify(gameplaySignature(question));
    if (seen.has(signature)) repeats.push([seen.get(signature) + 1, index + 1]);
    else seen.set(signature, index);
  });
  return repeats.length ? [{id, number:game.number, repeats}] : [];
});
const titlesByName = new Map();
entries.forEach(([id, game]) => {
  const title = String(game.title || "").trim().toLowerCase();
  if (title) titlesByName.set(title, [...(titlesByName.get(title) || []), {id, number:game.number}]);
});
const duplicateTitles = [...titlesByName.entries()]
  .filter(([, games]) => games.length > 1)
  .map(([title, games]) => ({title, games}));
const contractIssues = entries.flatMap(([id, game]) => (game.questions || []).flatMap((question, index) => {
  const issues = [];
  const source = `${id}.questions[${index}]`;
  if (question && question.correct !== undefined && Array.isArray(question.choices)) {
    const choiceLabels = question.choices.map((choice) => Array.isArray(choice) ? choice[0] : choice?.label ?? choice).map(String);
    if (!choiceLabels.includes(String(question.correct))) {
      issues.push({source, issue:"correct answer is missing from choices"});
    }
  }
  if (question && Array.isArray(question.categories) && Array.isArray(question.items)) {
    question.items.forEach((item, itemIndex) => {
      if (item?.category !== undefined && !question.categories.includes(item.category)) {
        issues.push({source:`${source}.items[${itemIndex}]`, issue:`unknown category: ${item.category}`});
      }
    });
  }
  if (question && Array.isArray(question.items) && question.items.some((item) => item && "good" in item) &&
      !question.items.some((item) => item?.good === true)) {
    issues.push({source, issue:"no valid target item"});
  }
  return issues;
}));

function hasReachableGoal(layout, required = []) {
  if (!Array.isArray(layout) || !layout.length || layout.some((row) => typeof row !== "string")) return false;
  const start = layout.flatMap((row, r) => [...row].map((cell, c) => cell === "S" ? [r, c] : null)).find(Boolean);
  const goal = layout.flatMap((row, r) => [...row].map((cell, c) => cell === "G" ? [r, c] : null)).find(Boolean);
  if (!start || !goal) return false;
  const queue = [start];
  const seen = new Set([start.join(",")]);
  while (queue.length) {
    const [r, c] = queue.shift();
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nr = r + dr, nc = c + dc;
      if (!layout[nr] || layout[nr][nc] === undefined || layout[nr][nc] === "#") continue;
      const key = `${nr},${nc}`;
      if (!seen.has(key)) { seen.add(key); queue.push([nr, nc]); }
    }
  }
  return seen.has(goal.join(",")) && required.every(({row, col}) => seen.has(`${row},${col}`));
}

const progressionIssues = entries.flatMap(([id, game]) => (game.questions || []).flatMap((q, index) => {
  const source = `${id}.questions[${index}]`;
  const issues = [];
  const fail = (issue) => issues.push({source, issue});
  const labels = (choices) => (choices || []).map((choice) => String(Array.isArray(choice) ? choice[0] : choice?.label ?? choice));

  if (q == null) fail("empty question");
  if (game.type === "choice-adventure" && (!q?.correct || !q?.choices?.includes(q.correct) || q?.choices?.length < 3 || new Set(q.choices).size !== q.choices.length)) fail("choice adventure needs one available correct answer and unique choices");
  if (game.type === "paint-bird" && (!["body","wing","beak","tail"].every((part) => /^#[0-9a-f]{6}$/i.test(q?.targetColors?.[part] || "")))) fail("bird painting mission needs valid target colours for every bird part");
  if (game.type === "tamil-builder" && (!q?.target || !q?.choices?.includes(q.target) || q?.choices?.length !== 4 || !q?.audio || !q?.chart?.includes(q.target))) fail("Tamil round needs one available target, four choices, audio and its matching letter chart");
  if (game.type === "vocabulary-quest" && (!q?.item?.english || !q?.item?.tamil || !["English","Tamil"].includes(q?.targetLanguage))) fail("vocabulary round needs English and Tamil labels plus a target language");
  if (["catch","pop","trace"].includes(game.type) && (typeof q !== "string" || !q.trim())) fail("missing target letter");
  if (game.type === "train" && (!q?.word || !q?.image || !Array.isArray(q?.parts) || q.parts.length < 2 || !q.parts.every((part) => q?.choices?.includes(part)))) fail("phonics train word parts or wagons are incomplete");
  if (game.type === "hunt" && (!Array.isArray(q?.sequence) || q.sequence.length < 3 || q.sequence.some((letter) => typeof letter !== "string") || new Set(q.sequence).size !== q.sequence.length)) fail("butterfly hunt needs three unique ordered letters");
  if (game.type === "number" && (!Number.isInteger(q) || q < 1 || q > 10)) fail("number target must be between 1 and 10");
  if (game.type === "pop-number" && (!Number.isInteger(q?.target) || q.target < 1 || q.target > 10 || !q?.icon || !q?.label)) fail("count-and-pop clue is incomplete");
  if (game.type === "beginning" && (!q?.word || !q?.correct || !q?.audio || !q?.image)) fail("spoken word or beginning sound is missing");
  if (game.type === "ending" && (!Array.isArray(q) || !q[0] || !q[1])) fail("word or target sound is missing");
  if (game.type === "shadow" && (!Array.isArray(q?.[2]) || !q[2].includes(q[0]))) fail("correct shadow is unavailable");
  if (game.type === "odd" && !q?.items?.some((item) => String(item.id) === String(q.correct))) fail("different item is unavailable");
  if (game.type === "home-detective" && (!q?.objects?.some((item) => String(item[0]) === String(q.correct)) || new Set((q?.objects || []).map((item) => String(item[0]))).size !== q?.objects?.length)) fail("target object is unavailable or room objects repeat");
  if (game.type === "vehicle-sound" && (!labels(q?.choices).includes(String(q?.correct)) || !["car","train","airplane","ambulance","fire-engine","truck","scooter","ship","tractor","rocket"].includes(q?.sound) || q?.choices?.some((choice) => !Array.isArray(choice) || !choice[0] || !choice[1]) || new Set(labels(q?.choices)).size !== q?.choices?.length)) fail("vehicle sound round needs a supported sound, unique picture choices and its correct vehicle");
  if (game.type === "color-splash" && (!q?.items?.some((item) => item.color === q.target) || new Set((q?.items || []).map((item) => item.id)).size !== q?.items?.length)) fail("target colour has no matching object or object IDs repeat");
  if (game.type === "shape-rocket" && (!q?.sequence?.length || new Set(q.sequence).size !== q.sequence.length || !q.sequence.every((shape) => labels(q?.choices).includes(String(shape))))) fail("shape mission sequence is missing, duplicated, or unavailable");
  if (game.type === "rainbow-match" && (!['outside-in','inside-out'].includes(q?.direction) || q?.colors?.length < 3 || new Set(q.colors.map((color) => color[0])).size !== q.colors.length)) fail("rainbow round needs a direction and unique ordered colours");
  if (game.type === "preposition" && !labels(q?.choices).includes(String(q?.target))) fail("target position is unavailable");
  if (game.type === "count-match" && (!q?.groupCounts?.includes(q?.count) || new Set(q.groupCounts).size !== q.groupCounts.length)) fail("count-match groups need one unique target group");
  if (game.type === "flower-count" && (!['flowers','petals'].includes(q?.mode) || !Number.isInteger(q?.count) || !Number.isInteger(q?.petals))) fail("flower-count round needs a valid flower or petal target");
  if (game.type === "build-house" && (!q?.pieces?.length || new Set(q.pieces.map((piece) => piece.kind)).size !== q.pieces.length)) fail("build-house round needs unique construction pieces");
  if (game.type === "plant-journey" && (!q?.steps?.length || q.steps.some((step) => !['WATER','SUN'].includes(step)))) fail("plant journey uses an unavailable care action");
  if (game.type === "memory") {
    const keys = (q || []).map((item) => item?.key);
    if (keys.length < 2 || keys.some((key) => !key) || new Set(keys).size !== keys.length) fail("memory pairs need unique non-empty keys");
  }
  if (game.type === "memory-grid") {
    const keys = (q?.sequence || []).map((item) => item?.key);
    if (keys.length < 3 || keys.some((key) => !key) || new Set(keys).size !== keys.length) fail("memory sequence needs at least three unique non-empty keys");
  }
  if (["sort","color-sort","sort-buckets","animal-sort","fruit-basket-sort"].includes(game.type)) {
    if (!q?.categories?.length || !q?.items?.length) fail("sorting categories or items are missing");
    else if (q.items.some((item) => !q.categories.includes(item.category))) fail("sorting item uses an unavailable category");
    if (game.type === "sort-buckets" && (q.items.some((item) => !item.id) || new Set(q.items.map((item) => item.id)).size !== q.items.length)) fail("sorting items need unique IDs");
    if (["animal-sort","fruit-basket-sort"].includes(game.type) && (q.items.some((item) => !item.id || !item.image) || new Set(q.items.map((item) => item.id)).size !== q.items.length)) fail("picture sorting items need unique IDs and images");
  }
  if (game.type === "multi-select" && !q?.items?.some((item) => item.good === true)) fail("multi-select has no correct item");
  if (game.type === "collect-target" && (!q?.items?.some((item) => item.good === true) || new Set((q?.items || []).map((item) => item.label)).size !== q?.items?.length)) fail("collect mission needs a correct target and unique item labels");
  if (game.type === "festival" && (!q?.steps?.length || new Set(q.steps.map((step) => step.id)).size !== q.steps.length)) fail("festival steps are missing or duplicated");
  if (game.type === "sequence-adventure" && (q?.steps?.length < 3 || new Set(q.steps.map((step) => step.label)).size !== q.steps.length)) fail("story sequence needs at least three unique steps");
  if (game.type === "next-event" && (!q?.scenario || !q?.correct || !Array.isArray(q?.choices) || q.choices.length < 3 || !q.choices.some((choice) => choice.label === q.correct))) fail("next-event round needs a scenario and an available correct prediction");
  if (game.type === "money-shop" && (!q?.item || !/^₹\d+$/.test(String(q?.correct)) || !q?.choices?.includes(q.correct))) fail("money-shop round needs an item and an available rupee total");
  if (game.type === "maze" && !hasReachableGoal(q?.layout)) fail("maze goal is unreachable");
  if (game.type === "maze-journey") {
    if (q?.stars?.length !== q?.totalStars) fail("maze star total does not match the star list");
    if (!hasReachableGoal(q?.layout, q?.stars || [])) fail("maze goal or a required star is unreachable");
  }
  if (game.type === "jigsaw" && (!q?.label || !q?.image)) fail("jigsaw round needs a label and image");
  if (game.type === "difference" && (!Array.isArray(q?.differences) || q.differences.length < 2 || q.differences.length > 4 || new Set(q.differences.map((item) => item.id)).size !== q.differences.length)) fail("difference round needs two to four unique hotspots");
  if (game.type === "dress-character") {
    const availableSlots = new Set((q?.choices || []).map((choice) => choice.slot));
    if (!(q?.required || []).every((slot) => availableSlots.has(slot))) fail("required outfit slot has no clothing choice");
    if ((q?.required || []).some((slot) => q.choices.filter((choice) => choice.slot === slot).length < 2)) fail("each outfit slot needs at least two clothing choices");
  }
  return issues;
}));

const html = fs.readFileSync("index.html", "utf8");
const gameRuntime = fs.readFileSync("games/play-learn-games.js", "utf8");
const interactionRuntime = fs.readFileSync("interaction-sounds.js", "utf8");
const musicRuntime = fs.readFileSync("background-music.js", "utf8");
const gameStyles = fs.readFileSync("games/play-learn-games.css", "utf8");
const finalThemeStyles = fs.readFileSync("games/game-theme-controls.css", "utf8");
const launcherSettingsRuntime = fs.readFileSync("launcher-settings.js", "utf8");
const cardPattern = /<button class="game-card[^"]*"[^>]*(?:data-game-id="([^"]+)"|data-launch="([^"]+)"|data-mode="([^"]+)")[\s\S]*?<strong>([^<]+)<\/strong>/g;
const cards = [...html.matchAll(cardPattern)].map((match) => ({
  id: match[1] || match[2] || match[3],
  title: match[4].replaceAll("&amp;", "&").trim()
}));
const titleMismatches = cards.filter((card) => data[card.id] && data[card.id].title !== card.title);
const gameTypes = [...new Set(entries.map(([, game]) => game.type))].sort();
const wiringChecks = [
  ["game cards open their selected game", /\[data-game-id\][\s\S]*openGame\(card\.dataset\.gameId\)/, gameRuntime],
  ["Start Game delegates to the active game", /closest\("\.pl-start"\)[\s\S]*startCurrentGame\(\)/, gameRuntime],
  ["Home returns to the launcher", /\.pl-home"\)\.addEventListener\("click", \(\) => showLauncher\(\)\)/, gameRuntime],
  ["browser Back returns to the launcher", /addEventListener\("popstate"[\s\S]*showLauncher\(false\)/, gameRuntime],
  ["Sound toggles the shared preference", /PLBackgroundMusic\.setEnabled\(!muted\)/, gameRuntime],
  ["answer controls delegate to answer handling", /closest\("\[data-answer\]"\)[\s\S]*answer\(answerButton\)/, gameRuntime],
  ["result stars reflect answer accuracy", /accuracy\s*>=\s*90\s*\?\s*3[\s\S]*accuracy\s*>=\s*70\s*\?\s*2\s*:\s*1/, gameRuntime],
  ["global interaction sounds are loaded", /interaction-sounds\.js/, html],
  ["background music is loaded", /background-music\.js/, html],
  ["Game 08 is excluded from interaction sounds", /protectedGame08[\s\S]*game-word-basket/, interactionRuntime],
  ["Game 08 is excluded from background music", /isProtectedGame08[\s\S]*game-word-basket/, musicRuntime]
];
const wiringIssues = wiringChecks.filter(([, pattern, source]) => !pattern.test(source)).map(([name]) => name);
const missingAltText = [html, gameRuntime].flatMap((source, sourceIndex) =>
  [...source.matchAll(/<img\b[^>]*>/g)]
    .filter((match) => !/\balt\s*=/.test(match[0]))
    .map((match) => ({source:sourceIndex ? "games/play-learn-games.js" : "index.html", offset:match.index}))
);
const accessibilityChecks = [
  ["responsive viewport metadata", /<meta[^>]+name="viewport"[^>]+width=device-width/, html],
  ["live feedback announcements", /aria-live="polite"/, gameRuntime],
  ["visible keyboard focus", /button:focus-visible/, gameStyles],
  ["keyboard-operable launcher settings", /addEventListener\("keydown"[\s\S]*(Enter|Space|\" \")/, launcherSettingsRuntime],
  ["Home control has an accessible name", /class="pl-round pl-home"[^>]+aria-label=/, gameRuntime],
  ["Sound control exposes its state", /class="pl-round pl-sound"[^>]+aria-label=[^>]+aria-pressed=/, gameRuntime]
];
const accessibilityIssues = accessibilityChecks
  .filter(([, pattern, source]) => !pattern.test(source))
  .map(([name]) => name);
const responsiveChecks = [
  ["eligible intro safety excludes Game 08", /\.pl-game-shell-polished:not\(\[data-game-number="08"\]\)\[data-screen="intro"\]/, finalThemeStyles],
  ["short intro screens allow vertical scrolling", /word-home-active[\s\S]*overflow-y:auto!important/, finalThemeStyles],
  ["eligible intro boards prevent horizontal overflow", /data-screen="intro"[\s\S]*\.pl-board[\s\S]*overflow-x:clip!important/, finalThemeStyles]
];
const responsiveIssues = responsiveChecks
  .filter(([, pattern, source]) => !pattern.test(source))
  .map(([name]) => name);
const assetFiles = fs.readdirSync("assets", {recursive:true, withFileTypes:true})
  .filter((entry) => entry.isFile())
  .map((entry) => `assets/${entry.parentPath.replaceAll("\\", "/").replace(/^assets\/?/, "")}${entry.parentPath.endsWith("assets") ? "" : "/"}${entry.name}`.replace("assets//", "assets/"));
const assetStats = assetFiles.map((file) => ({file, size:fs.statSync(file).size}));
const duplicateHashes = new Map();
assetStats.forEach(({file, size}) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  duplicateHashes.set(hash, [...(duplicateHashes.get(hash) || []), {file, size}]);
});
const duplicateGroups = [...duplicateHashes.values()].filter((group) => group.length > 1);
const duplicateBytes = duplicateGroups.reduce((total, group) => total + group.slice(1).reduce((sum, item) => sum + item.size, 0), 0);
const launcherImages = [...html.matchAll(/<img\b[^>]*class="[^"]*(?:launcher-card-image|reference-card-image)[^"]*"[^>]*>/g)].map((match) => match[0]);
const performance = {
  assetFiles: assetStats.length,
  totalAssetMB: Number((assetStats.reduce((sum, item) => sum + item.size, 0) / 1048576).toFixed(2)),
  duplicateGroups: duplicateGroups.length,
  duplicateAssetMB: Number((duplicateBytes / 1048576).toFixed(2)),
  heavyAssetsOver2MB: assetStats.filter((item) => item.size > 2 * 1048576).length,
  launcherImages: launcherImages.length,
  launcherLazyImages: launcherImages.filter((tag) => /loading="lazy"/.test(tag)).length,
  launcherEagerImages: launcherImages.filter((tag) => /loading="eager"/.test(tag)).length
};

const report = {
  dataGames: entries.length,
  launcherCards: cards.length,
  referencedAssets: assets.length,
  missingAssets,
  missingQuestions,
  missingIntro,
  duplicateRounds,
  duplicateTitles,
  contractIssues,
  progressionIssues,
  titleMismatches,
  wiringIssues,
  missingAltText,
  accessibilityIssues,
  responsiveIssues,
  performance,
  gameTypes
};

console.log(JSON.stringify(report, null, 2));
if (missingAssets.length || missingQuestions.length || missingIntro.length || duplicateRounds.length || duplicateTitles.length || contractIssues.length || progressionIssues.length || titleMismatches.length || wiringIssues.length || missingAltText.length || accessibilityIssues.length || responsiveIssues.length) {
  process.exitCode = 1;
}

const gameConfig = window.GAME_CONFIG || {};
const allFruits = gameConfig.items || [
  { id: "strawberry", label: "Strawberry", src: "assets/fruits-transparent/strawberry.svg" },
  { id: "cherry", label: "Cherry", src: "assets/fruits-transparent/cherry.svg" },
  { id: "banana", label: "Banana", src: "assets/fruits-transparent/banana.svg" },
  { id: "apple", label: "Apple", src: "assets/fruits-transparent/apple.svg" },
  { id: "grapes", label: "Grapes", src: "assets/fruits-transparent/grapes.svg" },
  { id: "orange", label: "Orange", src: "assets/fruits-transparent/orange.svg" },
  { id: "guava", label: "Guava", src: "assets/fruits-transparent/guava.svg" },
  { id: "kiwi", label: "Kiwi", src: "assets/fruits-transparent/kiwi.svg" },
  { id: "pineapple", label: "Pineapple", src: "assets/fruits-transparent/pineapple.svg" },
  { id: "watermelon", label: "Watermelon", src: "assets/fruits-transparent/watermelon.svg" },
  { id: "pear", label: "Pear", src: "assets/fruits-transparent/pear.svg" },
  { id: "avocado", label: "Avocado", src: "assets/fruits-transparent/avocado.svg" }
];

const levels = gameConfig.levels || [
  { level: 1, count: 6, score: 10 },
  { level: 2, count: 8, score: 15 },
  { level: 3, count: 10, score: 20 }
];
const textConfig = {
  itemSingular: gameConfig.itemSingular || "item",
  itemPlural: gameConfig.itemPlural || "items",
  matchTitle: gameConfig.matchTitle || "Match the items",
  targetNoun: gameConfig.targetNoun || "spot",
  matchedVerb: gameConfig.matchedVerb || "matched",
  levelCompleteText: gameConfig.levelCompleteText || "Nice work. Score: {score}. Ready for the next level?",
  finalCompleteText: gameConfig.finalCompleteText || "You completed all levels. Final score: {score}."
};
const targetTheme = gameConfig.targetTheme || "basket";
const currentGameKey = window.GAME_KEY || "fruits";
const gameTypeParam = new URLSearchParams(window.location.search).get("type")
  || new URLSearchParams(window.location.search).get("gameType")
  || new URLSearchParams(window.location.search).get("format")
  || "";
const isWordMatch = ["word", "words", "match-word", "match-the-word"].includes(gameTypeParam.trim().toLowerCase());
const isFruitCarousel = currentGameKey === "fruits" && !isWordMatch && targetTheme === "basket";

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const placedEl = document.getElementById("placed");
const instructionEl = document.getElementById("instruction");
const wellDoneEl = document.getElementById("wellDone");
const wellTitleEl = document.getElementById("wellTitle");
const wellTextEl = document.getElementById("wellText");
const nextLevelButton = document.getElementById("nextLevel");
const resultScoreEl = document.getElementById("resultScore");
const resultCorrectEl = document.getElementById("resultCorrect");
const resultWrongEl = document.getElementById("resultWrong");
const sparkLayer = document.getElementById("sparkLayer");
const doneButton = document.getElementById("doneButton");
const gameHomeButton = document.getElementById("gameHomeButton");
const pauseButton = document.getElementById("pauseButton");
const pauseScreen = document.getElementById("pauseScreen");
const resumeButton = document.getElementById("resumeButton");
const soundButton = document.getElementById("soundButton");
const fruitTray = document.getElementById("fruitTray");
const targetsEl = document.getElementById("targets");
const horseCharacter = document.querySelector(".horse-character");
const gameRoot = document.querySelector(".game");
const farmEl = document.querySelector(".farm");
const startScreen = document.getElementById("startScreen");
const modeButtons = document.querySelectorAll("[data-mode]");
const categoryButtons = document.querySelectorAll("[data-filter-category]");
const launcherCards = document.querySelectorAll(".game-card");
const comingSoonCards = document.querySelectorAll("[data-coming-soon]");
const launcherHint = document.getElementById("launcherHint");
const startTitle = document.getElementById("startTitle");
const evaluationText = document.getElementById("evaluationText");
const practiceText = document.getElementById("practiceText");
const startItems = document.querySelector(".start-fruits");

if (startScreen) {
  document.body.classList.add("launcher-active");
}

function isGlobalSoundEnabled() {
  return localStorage.getItem("match-word-music-enabled") !== "false";
}

if (gameConfig.gameName) {
  document.title = gameConfig.gameName;
  gameRoot.setAttribute("aria-label", gameConfig.gameName);
}
if (isWordMatch) {
  document.title = "Match the Word";
  gameRoot.setAttribute("aria-label", "Match the Word");
}
gameRoot.dataset.targetTheme = targetTheme;
gameRoot.dataset.gameType = isWordMatch ? "word" : isFruitCarousel ? "fruit-carousel" : "image";
setupStartScreen();

const launcherSettingsButton = document.querySelector('[data-launcher-action="settings"]');
const launcherSettingsModal = document.getElementById("launcherSettingsModal");
const launcherSoundToggle = document.getElementById("launcherSoundToggle");

function syncLauncherSettings() {
  if (!launcherSoundToggle) return;
  const enabled = localStorage.getItem("match-word-music-enabled") !== "false";
  launcherSoundToggle.setAttribute("aria-pressed", String(enabled));
  launcherSoundToggle.classList.toggle("is-off", !enabled);
  const label = launcherSoundToggle.querySelector("b");
  if (label) label.textContent = enabled ? "ON" : "OFF";
}

function openLauncherSettings() {
  if (!launcherSettingsModal) return;
  syncLauncherSettings();
  launcherSettingsModal.hidden = false;
  requestAnimationFrame(() => launcherSettingsModal.classList.add("is-open"));
  launcherSoundToggle?.focus();
}

function closeLauncherSettings() {
  if (!launcherSettingsModal) return;
  launcherSettingsModal.classList.remove("is-open");
  setTimeout(() => {
    launcherSettingsModal.hidden = true;
    launcherSettingsButton?.focus();
  }, 180);
}

launcherSettingsButton?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  openLauncherSettings();
}, { capture: true });
launcherSettingsModal?.addEventListener("click", (event) => {
  if (event.target === launcherSettingsModal || event.target.closest("[data-settings-close]")) {
    closeLauncherSettings();
  }
});
launcherSoundToggle?.addEventListener("click", () => {
  const enabled = launcherSoundToggle.getAttribute("aria-pressed") !== "true";
  setWordMusicEnabled(enabled);
  syncLauncherSettings();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && launcherSettingsModal && !launcherSettingsModal.hidden) {
    closeLauncherSettings();
  }
});

function setupStartScreen() {
  const category = getStartCategory(currentGameKey);
  if (startScreen) startScreen.dataset.category = category;
  if (startTitle) {
    startTitle.setAttribute("aria-label", "Play and Learn");
    startTitle.innerHTML = '<span class="logo-play">Play</span><span class="logo-amp">&amp;</span><span class="logo-learn">Learn</span>';
  }
  renderStartItems(category);
  filterGameCards("all");
}

function getStartCategory(gameKey) {
  if (gameKey === "vegetables") return "vegetables";
  if (gameKey === "insects") return "insects";
  if (gameKey === "water") return "water";
  if (gameKey === "wild") return "wild";
  if (gameKey === "transport") return "transport";
  if (["food", "festivals"].includes(gameKey)) return "celebration";
  if (["colours", "body-parts", "prepositions", "things", "dresses"].includes(gameKey)) return "school";
  if (["seasons", "sports-indoor", "sports-outdoor", "nature-types", "national-symbols"].includes(gameKey)) return "nature";
  if (["domestic", "mixed", "find-domestic", "homes"].includes(gameKey)) return "farm";
  return "fruits";
}

function renderStartItems(category) {
  if (!startItems) return;
  const fallbackByCategory = {
    fruits: [
      "assets/fruits-transparent/apple.svg",
      "assets/fruits-transparent/grapes.svg",
      "assets/fruits-transparent/orange.svg"
    ],
    vegetables: [
      "assets/vegetables/carrot.svg",
      "assets/vegetables/potato.svg",
      "assets/vegetables/broccoli.svg",
      "assets/vegetables/cucumber.svg"
    ],
    insects: [
      "assets/insects/butterfly.svg",
      "assets/insects/honey-bee.svg",
      "assets/insects/dragonfly.svg",
      "assets/insects/ladybug.svg"
    ],
    water: [
      "assets/animals/water/fish.svg",
      "assets/animals/water/turtle.svg",
      "assets/animals/water/seahorse.svg",
      "assets/animals/water/jellyfish.svg"
    ],
    wild: [
      "assets/animals/wild/tiger.svg",
      "assets/animals/wild/lion.svg",
      "assets/animals/wild/elephant.svg",
      "assets/animals/wild/giraffe.svg"
    ],
    farm: [
      "assets/animals/domestic/dog.svg",
      "assets/animals/domestic/horse.svg",
      "assets/animals/domestic/cow.svg",
      "assets/animals/domestic/sheep.svg"
    ]
  };
  const items = allFruits.slice(0, 5).filter((item) => item.id !== "banana").slice(0, 4).map((item) => item.src);
  const sources = (items.length ? items : fallbackByCategory[category] || fallbackByCategory.fruits)
    .filter((src) => !/banana/i.test(src));
  startItems.innerHTML = sources.map((src) => `<img src="${src}" alt="">`).join("");
}
if (evaluationText) evaluationText.textContent = "Play and see your result!";
if (practiceText) practiceText.textContent = "Practice and learn!";

function setLauncherHint(text) {
  if (!launcherHint) return;
  launcherHint.textContent = text;
  launcherHint.classList.remove("is-pulsing");
  requestAnimationFrame(() => launcherHint.classList.add("is-pulsing"));
}

function filterGameCards(category) {
  const targetCategory = category || "all";
  launcherCards.forEach((card) => {
    const cardCategories = (card.dataset.category || "all").split(/\s+/);
    const visible = targetCategory === "all" || cardCategories.includes(targetCategory);
    card.hidden = !visible;
  });
  const visibleCount = Array.from(launcherCards).filter((card) => !card.hidden).length;
  if (visibleCount === 0) {
    setLauncherHint("More games are coming soon in this category.");
  } else if (targetCategory === "all") {
    setLauncherHint("Tap any game to play and learn!");
  } else {
    setLauncherHint("Choose a category and tap a game to start!");
  }
}

let score = 0;
let placed = 0;
let levelIndex = 0;
let gameStarted = false;
let playMode = "evaluation";
let levelCorrect = 0;
let levelWrong = 0;
let totalCorrect = 0;
let totalWrong = 0;
let isPaused = false;
let activeFruit = null;
let dragStart = null;
let activePointerId = null;
let dragGhost = null;
let pointerOffset = { x: 0, y: 0 };
let dragFrame = 0;
let pendingDragPoint = null;
let cachedDropSpots = [];
let currentHoverSpot = null;
let carouselTargets = [];
let audioContext = null;
let currentNameAudio = null;
let currentNameAudioTimer = null;
const nameAudioCache = new Map();
let ambienceNodes = null;
let ambienceBirdTimer = null;
let wordMusicTimer = null;
let wordMusicMaster = null;
let wordMusicStep = 0;
let wordMusicEnabled = localStorage.getItem("match-word-music-enabled") !== "false";
const wordMusicNotes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

const animalNameAudio = {
  goat: { src: "assets/audio/names-female/goat.wav" },
  horse: { src: "assets/audio/names-indian/horse.mp3" },
  pig: { src: "assets/audio/names-female/pig.wav" },
  dog: { src: "assets/audio/names-indian/dog.mp3" },
  sheep: { src: "assets/audio/names-indian/sheep.mp3" },
  cat: { src: "assets/audio/names-indian/cat.mp3" },
  rabbit: { src: "assets/audio/names-indian/rabbit.mp3" },
  cow: { src: "assets/audio/names-indian/cow.mp3" },
  buffalo: { src: "assets/audio/names-female/buffalo.wav" },
  donkey: { src: "assets/audio/names-female/donkey.wav" },
  bull: { src: "assets/audio/names-female/bull.wav" },
  ox: { src: "assets/audio/names-female/ox.wav" },
  crocodile: { src: "assets/audio/names-female/crocodile.wav" },
  tiger: { src: "assets/audio/names-indian/tiger.mp3" },
  elephant: { src: "assets/audio/names-indian/elephant.mp3" },
  hippo: { src: "assets/audio/names-female/hippo.wav" },
  giraffe: { src: "assets/audio/names-indian/giraffe.mp3" },
  lion: { src: "assets/audio/names-indian/lion.mp3" },
  monkey: { src: "assets/audio/names-indian/monkey.mp3" },
  zebra: { src: "assets/audio/names-indian/zebra.mp3" },
  deer: { src: "assets/audio/names-indian/deer.mp3" },
  fox: { src: "assets/audio/names-indian/fox.mp3" },
  camel: { src: "assets/audio/names-female/camel.wav" },
  panther: { src: "assets/audio/names-female/panther.wav" },
  fish: { src: "assets/audio/names-female/fish.wav" },
  turtle: { src: "assets/audio/names-female/turtle.wav" },
  walrus: { src: "assets/audio/names-female/walrus.wav" },
  jellyfish: { src: "assets/audio/names-female/jellyfish.wav" },
  seahorse: { src: "assets/audio/names-female/seahorse.wav" },
  shark: { src: "assets/audio/names-female/shark.wav" },
  otter: { src: "assets/audio/names-female/otter.wav" },
  whale: { src: "assets/audio/names-female/whale.wav" },
  lobster: { src: "assets/audio/names-female/lobster.wav" },
  octopus: { src: "assets/audio/names-female/octopus.wav" },
  crab: { src: "assets/audio/names-female/crab.wav" },
  squid: { src: "assets/audio/names-female/squid.wav" },
  strawberry: { src: "assets/audio/names-indian/strawberry.mp3" },
  cherry: { src: "assets/audio/names-indian/cherry.mp3" },
  banana: { src: "assets/audio/names-indian/banana.mp3" },
  apple: { src: "assets/audio/names-indian/apple.mp3" },
  grapes: { src: "assets/audio/names-indian/grapes.mp3" },
  orange: { src: "assets/audio/names-indian/orange.mp3" },
  guava: { src: "assets/audio/names-female/guava.wav" },
  kiwi: { src: "assets/audio/names-indian/kiwi.mp3" },
  pineapple: { src: "assets/audio/names-indian/pineapple.mp3" },
  watermelon: { src: "assets/audio/names-indian/watermelon.mp3" },
  pear: { src: "assets/audio/names-indian/pear.mp3" },
  cauliflower: { src: "assets/audio/names-female/cauliflower.wav" },
  "iceberg-lettuce": { src: "assets/audio/names-female/iceberg-lettuce.wav" },
  radish: { src: "assets/audio/names-female/radish.wav" },
  carrot: { src: "assets/audio/names-female/carrot.wav" },
  potato: { src: "assets/audio/names-female/potato.wav" },
  broccoli: { src: "assets/audio/names-female/broccoli.wav" },
  daikon: { src: "assets/audio/names-female/daikon.wav" },
  watercress: { src: "assets/audio/names-female/watercress.wav" },
  "romaine-lettuce": { src: "assets/audio/names-female/romaine-lettuce.wav" },
  cucumber: { src: "assets/audio/names-female/cucumber.wav" },
  fly: { src: "assets/audio/names-female/fly.wav" },
  butterfly: { src: "assets/audio/names-female/butterfly.wav" },
  wasp: { src: "assets/audio/names-female/wasp.wav" },
  "honey-bee": { src: "assets/audio/names-female/honey-bee.wav" },
  cockroach: { src: "assets/audio/names-female/cockroach.wav" },
  mosquito: { src: "assets/audio/names-female/mosquito.wav" },
  dragonfly: { src: "assets/audio/names-female/dragonfly.wav" },
  ladybug: { src: "assets/audio/names-female/ladybug.wav" },
  beetle: { src: "assets/audio/names-female/beetle.wav" },
  ant: { src: "assets/audio/names-female/ant.wav" },
  spider: { src: "assets/audio/names-female/spider.wav" },
  "dog-kennel": { src: "assets/audio/names-female/dog-kennel.wav" },
  "cow-shed": { src: "assets/audio/names-female/cow-shed.wav" },
  hutch: { src: "assets/audio/names-female/hutch.wav" },
  "sheep-pen": { src: "assets/audio/names-female/sheep-pen.wav" },
  "tiger-cave": { src: "assets/audio/names-female/tiger-cave.wav" },
  "bird-nest": { src: "assets/audio/names-female/bird-nest.wav" },
  "bird-cage": { src: "assets/audio/names-female/bird-cage.wav" },
  "duck-shelter": { src: "assets/audio/names-female/duck-shelter.wav" },
  beehive: { src: "assets/audio/names-female/beehive.wav" },
  anthill: { src: "assets/audio/names-female/anthill.wav" }
};

function getNameAudio(src) {
  if (!src) return null;
  const url = new URL(src, document.baseURI).href;
  if (!nameAudioCache.has(url)) {
    const clip = new Audio(url);
    clip.preload = "auto";
    clip.loop = false;
    clip.addEventListener("ended", () => {
      clip.currentTime = 0;
      if (currentNameAudio === clip) currentNameAudio = null;
    });
    nameAudioCache.set(url, clip);
    clip.load();
  }
  return nameAudioCache.get(url);
}

// Preload stored pronunciations without starting any playback.
Object.values(animalNameAudio).forEach((clip) => {
  if (clip.src) getNameAudio(clip.src);
});

function levelConfig() {
  return levels[levelIndex];
}

function levelRoundCount() {
  const config = levelConfig();
  if (Array.isArray(config.targets) && config.targets.length) {
    return Math.min(config.count, config.targets.length);
  }
  return Math.min(config.count, allFruits.length);
}

function levelFruits() {
  const config = levelConfig();
  if (Array.isArray(config.targets) && config.targets.length) {
    const byId = new Map(allFruits.map((fruit) => [fruit.id, fruit]));
    const configured = config.targets.map((id) => byId.get(id)).filter(Boolean);
    const fillers = allFruits.filter((fruit) => !config.targets.includes(fruit.id));
    return [...configured, ...fillers].slice(0, levelRoundCount());
  }
  return allFruits.slice(0, levelRoundCount());
}

function formatText(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
}

function applyViewportFit() {
  targetsEl.style.left = "";
  targetsEl.style.right = "";
  targetsEl.style.width = "";
}

function initAudio() {
  // In Match the Word, the music button is the master sound switch.
  // Do not let later answer/speaker handlers wake the audio context while muted.
  if (isWordMatch && !wordMusicEnabled) return;
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playSoftBirdChirp() {
  if (!audioContext || !ambienceNodes || isPaused) return;
  const start = audioContext.currentTime;
  const gain = audioContext.createGain();
  const osc = audioContext.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1180 + Math.random() * 320, start);
  osc.frequency.exponentialRampToValueAtTime(1680 + Math.random() * 260, start + 0.11);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.018, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(start);
  osc.stop(start + 0.2);
}

function scheduleSoftBirds() {
  clearTimeout(ambienceBirdTimer);
  if (!ambienceNodes || isPaused) return;
  ambienceBirdTimer = setTimeout(() => {
    playSoftBirdChirp();
    scheduleSoftBirds();
  }, 4500 + Math.random() * 4500);
}

function startNatureAmbience() {
  if (!isGlobalSoundEnabled()) return;
  initAudio();
  if (!audioContext || ambienceNodes) {
    scheduleSoftBirds();
    return;
  }

  const seconds = 2;
  const bufferSize = Math.max(1, Math.floor(audioContext.sampleRate * seconds));
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.34;
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 680;
  gain.gain.value = 0.012;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start();
  ambienceNodes = { source, gain };
  scheduleSoftBirds();
}

function setNatureAmbiencePaused(paused) {
  if (!ambienceNodes || !audioContext) return;
  const now = audioContext.currentTime;
  ambienceNodes.gain.gain.cancelScheduledValues(now);
  ambienceNodes.gain.gain.setTargetAtTime(paused ? 0.0001 : 0.012, now, 0.2);
  if (paused) clearTimeout(ambienceBirdTimer);
  else scheduleSoftBirds();
}

function tone(frequency, duration, type, gainValue, delay = 0) {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playSuccessSound() {
  if (!isGlobalSoundEnabled() || (isWordMatch && !wordMusicEnabled)) return;
  initAudio();
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    tone(frequency, 0.16, "sine", 0.13, index * 0.07);
    tone(frequency * 2, 0.12, "triangle", 0.035, index * 0.07 + 0.035);
  });
  tone(1318.5, 0.28, "sine", 0.08, 0.3);
}

function playErrorSound() {
  if (!isGlobalSoundEnabled() || (isWordMatch && !wordMusicEnabled)) return;
  initAudio();
  tone(247, 0.12, "triangle", 0.08);
  tone(196, 0.18, "triangle", 0.07, 0.09);
}

function playCelebrationSound() {
  if (!isGlobalSoundEnabled() || (isWordMatch && !wordMusicEnabled)) return;
  initAudio();
  [520, 660, 780, 1040].forEach((freq, index) => {
    tone(freq, 0.16, "triangle", 0.14, index * 0.11);
  });
}

function scheduleWordMusic() {
  if (!wordMusicEnabled || !audioContext || !wordMusicMaster) return;
  const frequency = wordMusicNotes[wordMusicStep % wordMusicNotes.length];
  wordMusicStep += 1;
  const start = audioContext.currentTime + 0.02;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.33, start + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
  oscillator.connect(gain);
  gain.connect(wordMusicMaster);
  oscillator.start(start);
  oscillator.stop(start + 0.52);
  wordMusicTimer = setTimeout(() => {
    wordMusicTimer = null;
    scheduleWordMusic();
  }, 560);
}

function startWordMusic() {
  if (!wordMusicEnabled) return;
  if (window.PLBackgroundMusic) {
    window.PLBackgroundMusic.play();
    return;
  }
  initAudio();
  if (!audioContext) return;
  if (!wordMusicMaster) {
    wordMusicMaster = audioContext.createGain();
    wordMusicMaster.gain.value = 0.0001;
    wordMusicMaster.connect(audioContext.destination);
  }
  const now = audioContext.currentTime;
  wordMusicMaster.gain.cancelScheduledValues(now);
  wordMusicMaster.gain.setTargetAtTime(0.045, now, 0.12);
  if (!wordMusicTimer) {
    wordMusicStep = 0;
    scheduleWordMusic();
  }
}

function stopWordMusic() {
  window.PLBackgroundMusic?.pause();
  clearTimeout(wordMusicTimer);
  wordMusicTimer = null;
  clearTimeout(currentNameAudioTimer);
  currentNameAudioTimer = null;
  clearTimeout(ambienceBirdTimer);
  ambienceBirdTimer = null;
  if (currentNameAudio) {
    currentNameAudio.pause();
    currentNameAudio.currentTime = 0;
    currentNameAudio = null;
  }
  document.querySelectorAll("audio").forEach((audio) => {
    audio.pause();
    audio.currentTime = 0;
  });
  if (!audioContext) return;
  const now = audioContext.currentTime;
  if (wordMusicMaster) {
    wordMusicMaster.gain.cancelScheduledValues(now);
    wordMusicMaster.gain.setValueAtTime(0.0001, now);
  }
  if (ambienceNodes?.gain) {
    ambienceNodes.gain.gain.cancelScheduledValues(now);
    ambienceNodes.gain.gain.setValueAtTime(0.0001, now);
  }
  if (audioContext.state === "running") {
    audioContext.suspend().catch(() => {});
  }
}

function setWordMusicEnabled(enabled) {
  wordMusicEnabled = Boolean(enabled);
  if (window.PLBackgroundMusic) window.PLBackgroundMusic.setEnabled(wordMusicEnabled);
  else localStorage.setItem("match-word-music-enabled", String(wordMusicEnabled));
  document.documentElement.dataset.wordMusic = wordMusicEnabled ? "on" : "off";
  if (wordMusicEnabled) startWordMusic();
  else stopWordMusic();
}

function playHorseSound() {
  if (!isGlobalSoundEnabled() || (isWordMatch && !wordMusicEnabled)) return;
  initAudio();
  tone(430, 0.08, "triangle", 0.12);
  tone(620, 0.1, "sine", 0.11, 0.07);
  tone(520, 0.08, "triangle", 0.09, 0.17);
}

function playNameAudio(itemId, delay = 0) {
  if (!isGlobalSoundEnabled() || (isWordMatch && !wordMusicEnabled)) return;
  window.PLBackgroundMusic?.duck(2200);
  const clip = animalNameAudio[itemId];
  if (!clip?.src) {
    const speech = window.speechSynthesis;
    if (!speech || !window.SpeechSynthesisUtterance) return;
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(String(itemId || "").replace(/-/g, " "));
    utterance.lang = "en-IN";
    utterance.rate = 0.86;
    utterance.pitch = 1.05;
    speech.speak(utterance);
    return;
  }

  clearTimeout(currentNameAudioTimer);
  if (currentNameAudio) {
    currentNameAudio.pause();
    currentNameAudio.currentTime = 0;
    currentNameAudio = null;
  }

  const playClip = () => {
    const audio = getNameAudio(clip.src);
    if (!audio) return;
    audio.volume = 0.94;
    audio.loop = false;
    audio.currentTime = 0;
    currentNameAudio = audio;
    audio.play().catch(() => {
      if (currentNameAudio === audio) {
        audio.pause();
        audio.currentTime = 0;
        currentNameAudio = null;
      }
    });
  };

  if (delay > 0) currentNameAudioTimer = setTimeout(playClip, delay);
  else playClip();
}

function stopNameAudio() {
  clearTimeout(currentNameAudioTimer);
  currentNameAudioTimer = null;
  if (currentNameAudio) {
    currentNameAudio.pause();
    currentNameAudio.currentTime = 0;
    currentNameAudio = null;
  }
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function updateHud() {
  const total = isFruitCarousel ? carouselTargets.length || levelRoundCount() : levelRoundCount();
  scoreEl.textContent = score;
  levelEl.textContent = levelConfig().level;
  placedEl.textContent = `${placed} / ${total}`;
}

function currentMatchTitle() {
  if (isFruitCarousel) return "Find the matching fruit!";
  return isWordMatch ? "Match the word" : textConfig.matchTitle;
}

function getTargetImage(fruit) {
  return fruit.targetSrc || fruit.src;
}

function getCurrentCarouselTarget() {
  return carouselTargets[placed] || null;
}

function buildCarouselChoices(target) {
  const others = shuffle(allFruits.filter((fruit) => fruit.id !== target.id)).slice(0, 5);
  return shuffle([target, ...others]);
}

function renderFruitButton(fruit) {
  const button = document.createElement("button");
  button.className = isWordMatch ? "fruit word-card" : "fruit";
  button.type = "button";
  button.draggable = !isFruitCarousel;
  button.dataset.fruit = fruit.id;
  button.setAttribute("aria-label", fruit.label);
  if (isWordMatch) {
    const word = document.createElement("span");
    word.textContent = fruit.label;
    button.appendChild(word);
  } else {
    const img = document.createElement("img");
    img.src = fruit.src;
    img.alt = fruit.label;
    const label = document.createElement("span");
    label.textContent = fruit.label;
    button.append(img, label);
  }
  return button;
}

function renderCarouselRound(direction = "next") {
  const target = getCurrentCarouselTarget();
  if (!target) return;

  targetsEl.innerHTML = "";
  fruitTray.innerHTML = "";
  targetsEl.classList.remove("carousel-slide-in", "carousel-slide-out");
  void targetsEl.offsetWidth;
  targetsEl.classList.add(direction === "next" ? "carousel-slide-in" : "carousel-slide-in");

  const spot = document.createElement("div");
  spot.className = "drop-spot carousel-basket";
  spot.dataset.fruit = target.id;
  spot.setAttribute("aria-label", `${target.label} outline basket`);
  spot.setAttribute("role", "button");
  spot.tabIndex = 0;
  spot.style.setProperty("--silhouette", `url("${target.src}")`);

  const outline = document.createElement("img");
  outline.className = "basket-outline";
  outline.src = target.src;
  outline.alt = `${target.label} outline`;
  spot.appendChild(outline);
  spot.addEventListener("click", announceBasketTarget);
  spot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      announceBasketTarget(event);
    }
  });
  targetsEl.appendChild(spot);

  buildCarouselChoices(target).forEach((fruit) => {
    fruitTray.appendChild(renderFruitButton(fruit));
  });

  bindFruitEvents();
  bindDropEvents();
}

function advanceCarouselRound() {
  targetsEl.classList.remove("carousel-slide-in");
  targetsEl.classList.add("carousel-slide-out");
  setTimeout(() => {
    renderCarouselRound("next");
    instructionEl.textContent = "Find the matching fruit!";
    updateHud();
  }, 260);
}

function renderLevel() {
  placed = 0;
  levelCorrect = 0;
  levelWrong = 0;
  activeFruit = null;
  dragStart = null;
  wellDoneEl.hidden = true;
  gameRoot.dataset.level = levelConfig().level;
  gameRoot.dataset.levelCount = levelConfig().count;
  fruitTray.setAttribute("aria-label", isWordMatch ? "word choices" : `${textConfig.itemPlural} choices`);
  targetsEl.setAttribute("aria-label", isWordMatch ? `${textConfig.itemPlural} pictures` : `${textConfig.itemPlural} baskets`);
  targetsEl.innerHTML = "";
  fruitTray.innerHTML = "";

  if (isFruitCarousel) {
    carouselTargets = levelFruits();
    targetsEl.setAttribute("aria-label", "fruit outline basket");
    fruitTray.setAttribute("aria-label", "fruit choices");
    renderCarouselRound("in");
    instructionEl.textContent = "Find the matching fruit!";
    applyViewportFit();
    updateHud();
    return;
  }

  const fruits = levelFruits();
  fruits.forEach((fruit) => {
    const spot = document.createElement("div");
    spot.className = "drop-spot";
    if (isWordMatch) spot.classList.add("word-target");
    spot.dataset.fruit = fruit.id;
    spot.setAttribute("aria-label", isWordMatch ? `${fruit.label} picture` : `${fruit.label} ${textConfig.targetNoun}`);
    spot.style.setProperty("--silhouette", `url("${fruit.src}")`);
    if (fruit.targetSrc) {
      spot.classList.add("home-target");
      spot.style.setProperty("--target-image", `url("${fruit.targetSrc}")`);
    }
    if (isWordMatch) {
      const targetImg = document.createElement("img");
      targetImg.className = "target-picture";
      targetImg.src = getTargetImage(fruit);
      targetImg.alt = `${fruit.label} picture`;
      spot.appendChild(targetImg);
    } else {
      const label = document.createElement("span");
      label.textContent = fruit.label;
      spot.appendChild(label);
    }
    targetsEl.appendChild(spot);
  });

  shuffle(fruits).forEach((fruit) => {
    fruitTray.appendChild(renderFruitButton(fruit));
  });

  bindFruitEvents();
  bindDropEvents();
  instructionEl.textContent = `Level ${levelConfig().level}: ${currentMatchTitle()}`;
  applyViewportFit();
  updateHud();
}

function startGame(mode) {
  initAudio();
  startNatureAmbience();
  playMode = mode || "evaluation";
  gameStarted = true;
  score = 0;
  placed = 0;
  levelIndex = 0;
  totalCorrect = 0;
  totalWrong = 0;
  isPaused = false;
  gameRoot.classList.remove("is-paused");
  if (pauseScreen) pauseScreen.hidden = true;
  pauseButton?.setAttribute("aria-pressed", "false");
  pauseButton?.setAttribute("aria-label", "Pause game");
  gameRoot.dataset.playMode = playMode;
  document.body.classList.remove("launcher-active");
  startScreen?.classList.add("is-hidden");
  setTimeout(() => {
    if (startScreen) startScreen.hidden = true;
  }, 380);
  renderLevel();
  instructionEl.textContent = isFruitCarousel
    ? "Find the matching fruit!"
    : playMode === "evaluation"
      ? `Evaluation: ${currentMatchTitle()}`
      : `Practice: ${currentMatchTitle()}`;
}

function bindFruitEvents() {
  document.querySelectorAll(".fruit").forEach((fruit) => {
    fruit.addEventListener("pointerdown", startPointerDrag);
    fruit.addEventListener("pointermove", movePointerDrag);
    fruit.addEventListener("pointerup", endPointerDrag);
    fruit.addEventListener("pointercancel", endPointerDrag);
    fruit.addEventListener("lostpointercapture", cancelPointerDrag);
    fruit.addEventListener("dragstart", (event) => {
      if (isFruitCarousel) {
        event.preventDefault();
        return;
      }
      handleNativeDragStart(event);
    });
    fruit.addEventListener("click", handleFruitClick);
  });
}

function handleFruitClick(event) {
  if (isPaused) return;
  const fruit = event.currentTarget;
  if (fruit.dataset.skipClick) {
    delete fruit.dataset.skipClick;
    return;
  }
  if (!isFruitCarousel) {
    announceFruitName(event);
    return;
  }
  if (fruit.classList.contains("placed")) return;
  initAudio();
  playNameAudio(fruit.dataset.fruit);
  instructionEl.textContent = "Drag it into the basket!";
}

function announceBasketTarget(event) {
  if (isPaused) return;
  const spot = event.currentTarget;
  if (!spot || spot.classList.contains("filled")) return;
  initAudio();
  playNameAudio(spot.dataset.fruit);
  const target = allFruits.find((item) => item.id === spot.dataset.fruit);
  instructionEl.textContent = target
    ? `Find ${target.label}!`
    : "Find the matching fruit!";
}

function announceFruitName(event) {
  if (isPaused) return;
  const fruit = event.currentTarget;
  if (fruit.classList.contains("placed")) return;
  initAudio();
  playNameAudio(fruit.dataset.fruit);
}

function bindDropEvents() {
  document.querySelectorAll(".drop-spot").forEach((spot) => {
    spot.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!spot.classList.contains("filled")) spot.classList.add("over");
    });
    spot.addEventListener("dragleave", () => spot.classList.remove("over"));
    spot.addEventListener("drop", handleNativeDrop);
  });
}

function startPointerDrag(event) {
  if (isPaused) return;
  const fruit = event.currentTarget;
  if (fruit.classList.contains("placed")) return;

  initAudio();
  event.preventDefault();
  playNameAudio(fruit.dataset.fruit);

  const rect = fruit.getBoundingClientRect();
  activeFruit = fruit;
  activePointerId = event.pointerId;
  dragStart = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    startX: event.clientX,
    startY: event.clientY,
    moved: false
  };
  pointerOffset = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };

  try {
    fruit.setPointerCapture?.(event.pointerId);
  } catch {
    // Some synthetic/mobile browsers can reject pointer capture; document hit testing still handles the drop.
  }

  dragGhost = createDragGhost(fruit, rect);
  fruit.classList.add("drag-source");
  document.body.classList.add("is-dragging-fruit");
  cacheDropSpots();
  positionDragGhost(event.clientX, event.clientY);
  setHoverSpot(event.clientX, event.clientY);
}

function movePointerDrag(event) {
  if (isPaused) return;
  if (!activeFruit || event.pointerId !== activePointerId) return;
  event.preventDefault();
  if (dragStart && (Math.abs(event.clientX - dragStart.startX) > 8 || Math.abs(event.clientY - dragStart.startY) > 8)) {
    dragStart.moved = true;
  }
  positionDragGhost(event.clientX, event.clientY);
  setHoverSpot(event.clientX, event.clientY);
}

function endPointerDrag(event) {
  if (!activeFruit || event.pointerId !== activePointerId) return;
  event.preventDefault();

  if (isPaused) {
    const fruit = activeFruit;
    cleanupDragVisual(fruit, event.pointerId);
    clearHoverSpots();
    activeFruit = null;
    activePointerId = null;
    returnFruit(fruit);
    return;
  }

  const fruit = activeFruit;
  const spot = getSpotAt(event.clientX, event.clientY);
  const wasDragged = dragStart?.moved;
  cleanupDragVisual(fruit, event.pointerId);
  clearHoverSpots();
  activeFruit = null;
  activePointerId = null;

  if (isFruitCarousel && !wasDragged) {
    dragStart = null;
    return;
  }

  if (canPlaceFruit(fruit, spot)) {
    if (wasDragged) {
      fruit.dataset.skipClick = "true";
      setTimeout(() => delete fruit.dataset.skipClick, 120);
    }
    placeFruit(fruit, spot, spot.dataset.fruit === fruit.dataset.fruit);
    return;
  }

  if (isFruitCarousel && spot && !spot.classList.contains("filled")) {
    if (wasDragged) {
      fruit.dataset.skipClick = "true";
      setTimeout(() => delete fruit.dataset.skipClick, 120);
    }
    rejectCarouselFruit(fruit, spot);
    return;
  }

  returnFruit(fruit);
}

function cancelPointerDrag() {
  if (!activeFruit) return;
  const fruit = activeFruit;
  if (fruit.classList.contains("placed")) {
    cleanupDragVisual(fruit);
    activeFruit = null;
    activePointerId = null;
    dragStart = null;
    return;
  }
  cleanupDragVisual(fruit);
  activeFruit = null;
  activePointerId = null;
  clearHoverSpots();
  returnFruit(fruit);
}

function createDragGhost(fruit, rect) {
  const ghost = fruit.cloneNode(true);
  ghost.classList.remove("wrong", "placed", "drag-source");
  ghost.classList.add("dragging", "drag-ghost");
  ghost.draggable = false;
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  ghost.style.setProperty("--drag-x", "0px");
  ghost.style.setProperty("--drag-y", "0px");
  document.body.appendChild(ghost);
  return ghost;
}

function positionDragGhost(x, y) {
  if (!dragGhost) return;
  pendingDragPoint = { x, y };
  if (dragFrame) return;
  dragFrame = requestAnimationFrame(() => {
    dragFrame = 0;
    if (!dragGhost || !pendingDragPoint) return;
    dragGhost.style.setProperty("--drag-x", `${pendingDragPoint.x}px`);
    dragGhost.style.setProperty("--drag-y", `${pendingDragPoint.y}px`);
  });
}

function cleanupDragVisual(fruit, pointerId) {
  if (dragFrame) {
    cancelAnimationFrame(dragFrame);
    dragFrame = 0;
  }
  pendingDragPoint = null;
  if (fruit) {
    fruit.classList.remove("drag-source", "dragging");
    fruit.style.left = "";
    fruit.style.top = "";
  }
  if (dragGhost) {
    dragGhost.remove();
    dragGhost = null;
  }
  cachedDropSpots = [];
  currentHoverSpot = null;
  document.body.classList.remove("is-dragging-fruit");
}

function canPlaceFruit(fruit, spot) {
  if (!spot || spot.classList.contains("filled")) return false;
  if (isFruitCarousel) {
    if (playMode === "evaluation") return true;
    return spot.dataset.fruit === fruit.dataset.fruit;
  }
  if (playMode === "evaluation") return true;
  return spot.dataset.fruit === fruit.dataset.fruit;
}

function placeFruit(fruit, spot, isCorrect = true) {
  if (isFruitCarousel) {
    placeCarouselFruit(fruit, spot, isCorrect);
    return;
  }

  fruit.classList.remove("dragging");
  fruit.classList.remove("drag-source");
  fruit.classList.add("placed");
  fruit.style.left = "";
  fruit.style.top = "";
  dragStart = null;

  const draggedImg = fruit.querySelector("img");
  if (draggedImg) {
    const img = document.createElement("img");
    img.src = draggedImg.src;
    img.alt = `${fruit.getAttribute("aria-label")} planted`;
    spot.appendChild(img);
  } else {
    const placedWord = document.createElement("span");
    placedWord.className = "placed-word";
    placedWord.textContent = fruit.getAttribute("aria-label");
    spot.appendChild(placedWord);
  }
  spot.classList.add("filled");
  spot.classList.toggle("wrong-place", !isCorrect);

  placed += 1;
  if (isCorrect) {
    levelCorrect += 1;
    totalCorrect += 1;
    score += levelConfig().score;
    instructionEl.textContent = `Great! ${fruit.getAttribute("aria-label")} ${textConfig.matchedVerb}`;
  } else {
    levelWrong += 1;
    totalWrong += 1;
    const target = allFruits.find((item) => item.id === spot.dataset.fruit)?.label || textConfig.targetNoun;
    instructionEl.textContent = `${fruit.getAttribute("aria-label")} placed in ${target}.`;
  }
  updateHud();
  if (isCorrect) playSuccessSound();
  else playErrorSound();
  burstAtSpot(spot);
  showScorePopup(spot, isCorrect ? `+${levelConfig().score}` : "0");

  if (placed === levelConfig().count) {
    setTimeout(showGreatJob, 650);
  }
}

function placeCarouselFruit(fruit, spot, isCorrect = true) {
  fruit.classList.remove("dragging");
  fruit.classList.remove("drag-source");
  fruit.classList.add("placed");
  fruit.style.left = "";
  fruit.style.top = "";
  dragStart = null;

  const draggedImg = fruit.querySelector("img");
  if (draggedImg) {
    const img = document.createElement("img");
    img.className = "carousel-placed-fruit";
    img.dataset.fruit = fruit.dataset.fruit;
    img.src = draggedImg.src;
    img.alt = `${fruit.getAttribute("aria-label")} placed`;
    spot.appendChild(img);
  }
  spot.classList.add("filled");
  spot.classList.toggle("carousel-correct", isCorrect);
  spot.classList.toggle("wrong-place", !isCorrect);

  placed += 1;
  if (isCorrect) {
    levelCorrect += 1;
    totalCorrect += 1;
    score += levelConfig().score;
    instructionEl.textContent = `Great! ${fruit.getAttribute("aria-label")} matched`;
  } else {
    levelWrong += 1;
    totalWrong += 1;
    const target = allFruits.find((item) => item.id === spot.dataset.fruit)?.label || "fruit";
    instructionEl.textContent = `${fruit.getAttribute("aria-label")} is not ${target}.`;
  }
  updateHud();
  if (isCorrect) playSuccessSound();
  else playErrorSound();
  burstAtSpot(spot);
  showScorePopup(spot, isCorrect ? `+${levelConfig().score}` : "0");

  if (placed === carouselTargets.length) {
    setTimeout(showGreatJob, 720);
    return;
  }

  setTimeout(advanceCarouselRound, 820);
}

function rejectCarouselFruit(fruit, spot) {
  fruit.classList.remove("dragging");
  fruit.classList.remove("drag-source");
  fruit.style.left = "";
  fruit.style.top = "";
  dragStart = null;
  fruit.classList.add("wrong");
  spot.classList.add("carousel-miss");
  levelWrong += 1;
  totalWrong += 1;
  instructionEl.textContent = "Try again. Find the matching fruit!";
  playErrorSound();
  setTimeout(() => {
    fruit.classList.remove("wrong");
    spot.classList.remove("carousel-miss");
  }, 430);
}

function returnFruit(fruit) {
  fruit.classList.remove("dragging");
  fruit.classList.remove("drag-source");
  fruit.style.left = "";
  fruit.style.top = "";
  dragStart = null;
  fruit.classList.add("wrong");
  instructionEl.textContent = `Try again. Pick the matching ${textConfig.itemSingular}`;
  playErrorSound();
  setTimeout(() => fruit.classList.remove("wrong"), 360);
}

function cacheDropSpots() {
  const tolerance = isFruitCarousel ? 34 : 22;
  cachedDropSpots = Array.from(document.querySelectorAll(".drop-spot:not(.filled)")).map((spot) => {
    const rect = spot.getBoundingClientRect();
    return {
      spot,
      left: rect.left - tolerance,
      right: rect.right + tolerance,
      top: rect.top - tolerance,
      bottom: rect.bottom + tolerance
    };
  });
}

function getSpotAt(x, y) {
  const spots = cachedDropSpots.length
    ? cachedDropSpots
    : Array.from(document.querySelectorAll(".drop-spot:not(.filled)")).map((spot) => {
      const tolerance = isFruitCarousel ? 34 : 22;
      const rect = spot.getBoundingClientRect();
      return {
        spot,
        left: rect.left - tolerance,
        right: rect.right + tolerance,
        top: rect.top - tolerance,
        bottom: rect.bottom + tolerance
      };
    });
  const match = spots.find(({ spot, left, right, top, bottom }) => {
    if (spot.classList.contains("filled")) return false;
    return (
      x >= left &&
      x <= right &&
      y >= top &&
      y <= bottom
    );
  });
  return match?.spot || null;
}

function setHoverSpot(x, y) {
  const spot = getSpotAt(x, y);
  if (spot === currentHoverSpot) return;
  if (currentHoverSpot) currentHoverSpot.classList.remove("over");
  currentHoverSpot = spot && !spot.classList.contains("filled") ? spot : null;
  if (currentHoverSpot) {
    spot.classList.add("over");
  }
}

function clearHoverSpots() {
  currentHoverSpot = null;
  document.querySelectorAll(".drop-spot").forEach((spot) => spot.classList.remove("over"));
}

function burstAtSpot(spot) {
  const rect = spot.getBoundingClientRect();
  const farmRect = sparkLayer.getBoundingClientRect();
  const cx = rect.left + rect.width / 2 - farmRect.left;
  const cy = rect.top + rect.height / 2 - farmRect.top;

  for (let i = 0; i < 18; i += 1) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 18;
    const distance = 52 + Math.random() * 42;
    spark.className = "spark";
    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    spark.style.background = ["#ffd43b", "#ff6b6b", "#4dabf7", "#69db7c", "#f783ac"][i % 5];
    sparkLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 820);
  }
}

function showScorePopup(spot, text) {
  const rect = spot.getBoundingClientRect();
  const farmRect = sparkLayer.getBoundingClientRect();
  const popup = document.createElement("span");
  popup.className = "score-pop";
  popup.textContent = text;
  popup.style.left = `${rect.left + rect.width / 2 - farmRect.left}px`;
  popup.style.top = `${rect.top + rect.height * 0.2 - farmRect.top}px`;
  sparkLayer.appendChild(popup);
  setTimeout(() => popup.remove(), 950);
}

function burstAtHorse() {
  if (!horseCharacter) return;
  const horseRect = horseCharacter.getBoundingClientRect();
  const farmRect = sparkLayer.getBoundingClientRect();
  const cx = horseRect.left + horseRect.width * 0.62 - farmRect.left;
  const cy = horseRect.top + horseRect.height * 0.24 - farmRect.top;

  for (let i = 0; i < 14; i += 1) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 14;
    const distance = 30 + Math.random() * 44;
    spark.className = "horse-spark";
    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    sparkLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 840);
  }
}

function reactToHorse() {
  if (isPaused) return;
  if (!horseCharacter) return;
  initAudio();
  horseCharacter.classList.remove("reacting");
  void horseCharacter.offsetWidth;
  horseCharacter.classList.add("reacting");
  instructionEl.textContent = "Helper is happy!";
  playHorseSound();
  burstAtHorse();
  setTimeout(() => horseCharacter.classList.remove("reacting"), 900);
}

function showGreatJob() {
  isPaused = false;
  gameRoot.classList.remove("is-paused");
  if (pauseScreen) pauseScreen.hidden = true;
  pauseButton?.setAttribute("aria-pressed", "false");
  pauseButton?.setAttribute("aria-label", "Pause game");
  const finalLevel = levelIndex === levels.length - 1;
  wellTitleEl.innerHTML = finalLevel ? `<span>All Levels</span><span>Complete!</span>` : `<span>Level ${levelConfig().level}</span><span>Complete!</span>`;
  const correct = finalLevel ? totalCorrect : levelCorrect;
  const wrong = finalLevel ? totalWrong : levelWrong;
  const perfectRound = wrong === 0 && correct > 0;
  wellTextEl.textContent = perfectRound
    ? (finalLevel ? "Awesome work!" : "Great job!")
    : correct > 0
      ? "Good try! Keep practicing!"
      : "Try again! You can do it!";
  resultScoreEl.textContent = score;
  resultCorrectEl.textContent = correct;
  resultWrongEl.textContent = wrong;
  nextLevelButton.textContent = finalLevel ? "Play Again" : "Next Level";
  wellDoneEl.hidden = false;
  instructionEl.textContent = `All ${textConfig.itemPlural} are matched.`;
  if (perfectRound) {
    playCelebrationSound();
    makeConfetti(finalLevel ? 100 : 72);
  }
}

function makeConfetti(count) {
  const colors = ["#ffd43b", "#ff6b6b", "#4dabf7", "#69db7c", "#f783ac", "#845ef7"];
  for (let i = 0; i < count; i += 1) {
    const confetti = document.createElement("span");
    confetti.className = "confetti";
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.background = colors[i % colors.length];
    confetti.style.animationDelay = `${Math.random() * 0.35}s`;
    confetti.style.transform = `rotate(${Math.random() * 180}deg)`;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 2300);
  }
}

function resetGame() {
  score = 0;
  levelIndex = 0;
  totalCorrect = 0;
  totalWrong = 0;
  renderLevel();
}

function goNextLevel() {
  initAudio();
  if (levelIndex < levels.length - 1) {
    levelIndex += 1;
    renderLevel();
    return;
  }
  resetGame();
}

function handleNativeDragStart(event) {
  if (isPaused) {
    event.preventDefault();
    return;
  }
  if (event.currentTarget.classList.contains("placed")) {
    event.preventDefault();
    return;
  }
  initAudio();
  playNameAudio(event.currentTarget.dataset.fruit);
  event.dataTransfer.setData("text/plain", event.currentTarget.dataset.fruit);
}

function handleNativeDrop(event) {
  event.preventDefault();
  if (isPaused) return;
  const spot = event.currentTarget;
  const fruitName = event.dataTransfer.getData("text/plain");
  const fruit = [...document.querySelectorAll(".fruit")].find((button) => button.dataset.fruit === fruitName);
  clearHoverSpots();

  if (!fruit || fruit.classList.contains("placed")) return;
  if (canPlaceFruit(fruit, spot)) {
    placeFruit(fruit, spot, spot.dataset.fruit === fruitName);
  } else if (isFruitCarousel && spot && !spot.classList.contains("filled")) {
    rejectCarouselFruit(fruit, spot);
  } else {
    returnFruit(fruit);
  }
}

function setPaused(paused) {
  if (!gameStarted || !wellDoneEl.hidden) return;
  isPaused = paused;
  gameRoot.classList.toggle("is-paused", paused);
  if (pauseScreen) pauseScreen.hidden = !paused;
  if (pauseButton) {
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  }
  if (paused) {
    cancelPointerDrag();
    stopNameAudio();
  }
  setNatureAmbiencePaused(paused);
}

doneButton.addEventListener("click", () => {
  if (isPaused) return;
  initAudio();
  const total = isFruitCarousel ? carouselTargets.length || levelRoundCount() : levelRoundCount();
  if (placed === total) {
    showGreatJob();
  } else {
    const left = total - placed;
    instructionEl.textContent = `${left} ${left === 1 ? textConfig.itemSingular : textConfig.itemPlural} left`;
    playErrorSound();
  }
});

nextLevelButton.addEventListener("click", goNextLevel);
categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    filterGameCards(button.dataset.filterCategory);
  });
});
document.querySelectorAll('[data-launch="match-word"]').forEach((card) => {
  card.addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.searchParams.set("game", "fruits");
    url.searchParams.set("type", "word");
    window.location.href = url.toString();
  });
});
comingSoonCards.forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.remove("is-tapped");
    requestAnimationFrame(() => card.classList.add("is-tapped"));
    setLauncherHint(`${card.querySelector("strong")?.textContent || "This game"} is coming soon.`);
  });
});
modeButtons.forEach((button) => {
  button.addEventListener("click", () => startGame(button.dataset.mode || "evaluation"));
});
pauseButton?.addEventListener("click", () => {
  initAudio();
  setPaused(!isPaused);
});
gameHomeButton?.addEventListener("click", () => {
  const launcherUrl = new URL(window.location.href);
  launcherUrl.search = "";
  launcherUrl.hash = "";
  window.location.href = launcherUrl.toString();
});
resumeButton?.addEventListener("click", () => setPaused(false));
soundButton.addEventListener("click", () => {
  if (isPaused) return;
  if (!isGlobalSoundEnabled()) {
    instructionEl.textContent = "Sound is off. Turn it on in Settings.";
    return;
  }
  initAudio();
  startNatureAmbience();
  if (isFruitCarousel) {
    const target = getCurrentCarouselTarget();
    if (target) {
      playNameAudio(target.id);
      instructionEl.textContent = `Find ${target.label}!`;
      return;
    }
  }
  playSuccessSound();
});

window.addEventListener("resize", applyViewportFit);

horseCharacter?.addEventListener("click", reactToHorse);
horseCharacter?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    reactToHorse();
  }
});

renderLevel();

function setupMatchWordExperience() {
  document.body.classList.add("word-mode");
  const wordHomeControlIcon = `<svg class="word-control-icon word-control-icon-home" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4.2 14.7 14.3 5.9a2.6 2.6 0 0 1 3.4 0l10.1 8.8a2 2 0 0 1-2.6 3L16 9.7l-9.2 8a2 2 0 0 1-2.6-3Z"/><path d="M7.2 15.7 16 8.1l8.8 7.6v9.1a2.8 2.8 0 0 1-2.8 2.8h-3.7v-7.3h-4.6v7.3H10a2.8 2.8 0 0 1-2.8-2.8v-9.1Z"/></svg>`;
  const wordSoundOnControlIcon = `<svg class="word-control-icon word-control-icon-sound" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5.1 13.1h5.2l6.4-5.2c1-.8 2.4-.1 2.4 1.2v13.8c0 1.3-1.5 2-2.4 1.2l-6.4-5.2H5.1a2 2 0 0 1-2-2v-1.8a2 2 0 0 1 2-2Z"/><path class="word-sound-wave" d="M22 11.3c1.4 1.1 2.2 2.7 2.2 4.7s-.8 3.6-2.2 4.7M24.9 8.2c2.4 2 3.9 4.7 3.9 7.8s-1.5 5.8-3.9 7.8"/></svg>`;
  const wordSoundOffControlIcon = `<svg class="word-control-icon word-control-icon-sound word-control-icon-muted" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5.1 13.1h5.2l6.4-5.2c1-.8 2.4-.1 2.4 1.2v13.8c0 1.3-1.5 2-2.4 1.2l-6.4-5.2H5.1a2 2 0 0 1-2-2v-1.8a2 2 0 0 1 2-2Z"/><path class="word-sound-mute-mark" d="m22.1 12 6.3 8m0-8-6.3 8"/></svg>`;
  const experience = document.createElement("section");
  experience.className = "word-experience";
  experience.id = "wordExperience";
  const wordBackground = window.PLAY_LEARN_BACKGROUND_CONFIG?.["01"];
  experience.dataset.backgroundStatus = wordBackground ? "supplied" : "missing";
  if (wordBackground?.desktop) {
    const desktopScene = new URL(wordBackground.desktop, document.baseURI).href;
    const mobileScene = new URL(wordBackground.mobile || wordBackground.desktop, document.baseURI).href;
    experience.style.setProperty("--word-scene-image", `url("${desktopScene}")`);
    experience.style.setProperty("--word-scene-mobile-image", `url("${mobileScene}")`);
    experience.style.setProperty("--word-scene-position", wordBackground.desktopPosition || "center center");
    experience.style.setProperty("--word-scene-mobile-position", wordBackground.mobilePosition || "center top");
  }
  experience.innerHTML = `
    <div class="word-atmosphere" aria-hidden="true">
      <img class="word-jungle-animal word-giraffe" src="assets/launcher-giraffe-reference-clean.png" alt="">
      <img class="word-jungle-animal word-elephant" src="assets/launcher-elephant-reference.png" alt="">
      <span class="word-leaf leaf-a"></span><span class="word-leaf leaf-b"></span>
      <span class="word-flower flower-a">✿</span><span class="word-flower flower-b">✿</span>
    </div>
    <div class="word-top-controls">
      <button class="word-round-button word-home-control" data-word-action="launcher" aria-label="Return to game selection">${wordHomeControlIcon}</button>
      <div class="word-top-title" aria-label="Match the Word"><strong class="pl-bubble-title pl-balloon-title"><span class="pl-title-letter" data-letter="M" aria-hidden="true">M</span><span class="pl-title-letter" data-letter="a" aria-hidden="true">a</span><span class="pl-title-letter" data-letter="t" aria-hidden="true">t</span><span class="pl-title-letter" data-letter="c" aria-hidden="true">c</span><span class="pl-title-letter" data-letter="h" aria-hidden="true">h</span><span class="pl-title-space" aria-hidden="true">&nbsp;</span><span class="pl-title-letter" data-letter="t" aria-hidden="true">t</span><span class="pl-title-letter" data-letter="h" aria-hidden="true">h</span><span class="pl-title-letter" data-letter="e" aria-hidden="true">e</span><span class="pl-title-space" aria-hidden="true">&nbsp;</span><span class="pl-title-letter" data-letter="W" aria-hidden="true">W</span><span class="pl-title-letter" data-letter="o" aria-hidden="true">o</span><span class="pl-title-letter" data-letter="r" aria-hidden="true">r</span><span class="pl-title-letter" data-letter="d" aria-hidden="true">d</span></strong></div>
      <button class="word-round-button word-sound-control" data-word-action="music" data-word-music-button aria-label="Sound on — turn sound off" aria-pressed="true">${wordSoundOnControlIcon}</button>
    </div>

    <section class="word-view word-home-view is-active" data-word-view="home">
      <div class="word-title-board word-orchard-board">
        <div class="word-orchard-preview" aria-hidden="true">
          <img src="assets/launcher-card-01-apple.webp" alt="">
        </div>
        <p>Look at the picture and choose the matching word!</p>
      </div>
      <button class="word-main-play" data-word-action="levels"><span>▶</span> Start Game</button>
      <div class="word-home-actions">
        <button class="word-action-button pink" data-word-action="settings">⚙ <span>Settings</span></button>
        <button class="word-action-button blue" data-word-action="progress">▥ <span>Progress</span></button>
        <button class="word-action-button purple" data-word-action="more">★ <span>More Games</span></button>
      </div>
    </section>

    <section class="word-view word-level-view" data-word-view="levels" hidden>
      <button class="word-back-button" data-word-action="home" aria-label="Back">‹</button>
      <div class="word-panel-title">Select a Level</div>
      <div class="word-level-cards">
        <button class="word-level-card fruits" data-word-action="play-level" data-level="1"><b>Level 1</b><span class="level-art"><img class="level-art-image" src="assets/fruits-transparent/apple.svg" alt="Apple"></span><strong>Fruits</strong><small>★ ☆ ☆</small><i hidden>🔒</i></button>
        <button class="word-level-card animals locked" data-word-action="locked" data-level="2"><b>Level 2</b><span class="level-art"><img class="level-art-image" src="assets/animals/domestic/dog.png" alt="Dog"></span><strong>Animals</strong><small>☆ ☆ ☆</small><i>🔒</i></button>
        <button class="word-level-card vehicles locked" data-word-action="locked" data-level="3"><b>Level 3</b><span class="level-art"><img class="level-art-image" src="assets/category-packs/transport/car.svg" alt="Car"></span><strong>Vehicles</strong><small>☆ ☆ ☆</small><i>🔒</i></button>
        <button class="word-level-card objects locked" data-word-action="locked" data-level="4"><b>Level 4</b><span class="level-art"><img class="level-art-image" src="assets/level-volleyball.png" alt="Volleyball"></span><strong>Objects</strong><small>☆ ☆ ☆</small><i>🔒</i></button>
      </div>
    </section>

    <section class="word-view word-play-view" data-word-view="play" hidden>
      <div class="word-play-header"><button class="word-back-button" data-word-action="levels" aria-label="Back">‹</button><div data-word-level-title>Match the Word</div><div class="word-hearts" aria-label="Lives remaining">♥ ♥ ♡</div><div class="word-progress-pill" aria-label="Question progress">★ <span data-word-count>0/10</span></div><button class="word-hint-button" data-word-action="hint" aria-label="Hint unlocks after a wrong attempt" disabled>💡</button><button class="word-pause-button" data-word-action="pause" aria-label="Pause game">Ⅱ</button></div>
      <div class="word-question-title">Look at the picture and choose the correct word!</div>
      <div class="word-question-card"><span class="word-question-number">01</span><img data-word-image src="assets/fruits-transparent/apple.svg" alt="Apple"><button class="word-speak" data-word-action="speak" aria-label="Hear the word"><span class="speaker-icon" aria-hidden="true"><i></i><b></b></span></button></div>
      <div class="word-choice-row" data-word-choices></div>
    </section>

    <section class="word-view word-result-view" data-word-view="result" hidden>
      <div class="word-result-card"><div class="word-result-ribbon" data-word-result-title>Correct!</div><div class="word-stars">★ ★ ★</div><img data-word-result-image src="assets/fruits-transparent/apple.svg" alt="Apple"><strong data-word-result-word>Apple</strong><div class="word-result-message" data-word-result-message>Great job!</div><div class="word-result-actions"><button class="word-main-play small" data-word-action="next">▶ Next</button><button class="word-action-button pink retry" data-word-action="retry">↻ Try Again</button></div></div>
    </section>

    <section class="word-view word-complete-view" data-word-view="complete" hidden>
      <div class="word-complete-card"><div class="word-panel-title">Level Completed!</div><div class="word-stars big">★ ★ ★</div><div class="word-complete-copy"><strong>Great Job!</strong><span>You learned 10 words!</span></div><div class="word-complete-actions"><button class="word-main-play small" data-word-action="play-again">↻ Play Again</button><button class="word-action-button blue" data-word-action="launcher">⌂ Home</button></div></div>
    </section>

    <section class="word-view word-progress-view" data-word-view="progress" hidden>
      <button class="word-back-button" data-word-action="home" aria-label="Back">‹</button><div class="word-panel-title">My Progress</div><div class="word-progress-cards"><div><b>Level 1</b><strong>Fruits</strong><span>★★★</span></div><div><b>Level 2</b><strong>Animals</strong><span>☆☆☆ 🔒</span></div><div><b>Level 3</b><strong>Vehicles</strong><span>☆☆☆ 🔒</span></div><div><b>Level 4</b><strong>Objects</strong><span>☆☆☆ 🔒</span></div></div>
    </section>
    <div class="word-pause-overlay" hidden role="dialog" aria-modal="true" aria-labelledby="wordPauseTitle"><div class="word-pause-card"><span class="word-pause-icon" aria-hidden="true"><i></i><i></i></span><h2 id="wordPauseTitle">Game Paused</h2><p>Your progress is saved.</p><button class="word-main-play small" data-word-action="resume"><span class="word-resume-icon" aria-hidden="true"></span><b>Resume Game</b></button><button class="word-action-button blue" data-word-action="pause-home"><svg class="word-menu-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10.4 12 3l9 7.4v9.1c0 .8-.7 1.5-1.5 1.5H15v-6H9v6H4.5c-.8 0-1.5-.7-1.5-1.5z"/></svg><b>Game Menu</b></button></div></div>
    <div class="word-toast" data-word-toast role="status" aria-live="polite"></div>
  `;
  document.body.appendChild(experience);

  const wordLevels = [
    {
      level: 1,
      title: "Fruits",
      rounds: [
        { label: "Apple", src: "assets/fruits-transparent/apple.svg", choices: ["Apple", "Ball", "Cat", "Car", "Strawberry", "Banana"] },
        { label: "Banana", src: "assets/fruits-transparent/banana.svg", choices: ["Banana", "Dog", "Car", "Apple", "Grapes", "Orange"] },
        { label: "Grapes", src: "assets/fruits-transparent/grapes.svg", choices: ["Grapes", "Apple", "Ball", "Cat", "Pear", "Cherry"] },
        { label: "Orange", src: "assets/fruits-transparent/orange.svg", choices: ["Orange", "Cat", "Banana", "Apple", "Kiwi", "Pear"] },
        { label: "Strawberry", src: "assets/fruits-transparent/strawberry.svg", choices: ["Strawberry", "Car", "Apple", "Banana", "Cherry", "Grapes"] },
        { label: "Cherry", src: "assets/fruits-transparent/cherry.svg", choices: ["Cherry", "Dog", "Orange", "Apple", "Pear", "Kiwi"] },
        { label: "Pear", src: "assets/fruits-transparent/pear.svg", choices: ["Pear", "Ball", "Grapes", "Apple", "Orange", "Cherry"] },
        { label: "Kiwi", src: "assets/fruits-transparent/kiwi.svg", choices: ["Kiwi", "Cat", "Apple", "Pear", "Banana", "Orange"] },
        { label: "Watermelon", src: "assets/fruits-transparent/watermelon.svg", choices: ["Watermelon", "Car", "Banana", "Apple", "Grapes", "Orange"] },
        { label: "Pineapple", src: "assets/fruits-transparent/pineapple.svg", choices: ["Pineapple", "Dog", "Orange", "Apple", "Banana", "Grapes"] }
      ]
    },
    {
      level: 2,
      title: "Animals",
      rounds: [
        { label: "Monkey", src: "assets/animals/wild/monkey.svg", choices: ["Monkey", "Elephant", "Rabbit", "Zebra", "Deer", "Giraffe"] },
        { label: "Elephant", src: "assets/animals/wild/elephant.svg", choices: ["Elephant", "Zebra", "Deer", "Monkey", "Rabbit", "Tiger"] },
        { label: "Rabbit", src: "assets/animals/domestic/rabbit.svg", choices: ["Rabbit", "Monkey", "Giraffe", "Elephant", "Zebra", "Deer"] },
        { label: "Zebra", src: "assets/animals/wild/zebra.svg", choices: ["Zebra", "Tiger", "Elephant", "Rabbit", "Monkey", "Giraffe"] },
        { label: "Deer", src: "assets/animals/wild/deer.svg", choices: ["Deer", "Rabbit", "Monkey", "Zebra", "Giraffe", "Lion"] },
        { label: "Giraffe", src: "assets/animals/wild/giraffe.svg", choices: ["Giraffe", "Zebra", "Deer", "Elephant", "Monkey", "Tiger"] },
        { label: "Lion", src: "assets/animals/wild/lion.svg", choices: ["Lion", "Tiger", "Fox", "Deer", "Giraffe", "Zebra"] },
        { label: "Tiger", src: "assets/animals/wild/tiger.svg", choices: ["Tiger", "Lion", "Zebra", "Fox", "Elephant", "Monkey"] },
        { label: "Fox", src: "assets/animals/wild/fox.svg", choices: ["Fox", "Deer", "Rabbit", "Lion", "Tiger", "Zebra"] },
        { label: "Dog", src: "assets/animals/domestic/dog.svg", choices: ["Dog", "Cat", "Cow", "Rabbit", "Goat", "Horse"] }
      ]
    },
    {
      level: 3,
      title: "Vehicles",
      rounds: [
        { label: "Car", src: "assets/category-packs/transport/car.svg", choices: ["Car", "Train", "Truck", "Taxi", "Ship", "Scooter"] },
        { label: "Train", src: "assets/category-packs/transport/train.svg", choices: ["Train", "Car", "Truck", "Tractor", "Ship", "Rocket"] },
        { label: "Truck", src: "assets/category-packs/transport/truck.svg", choices: ["Truck", "Car", "Taxi", "Train", "Scooter", "Airplane"] },
        { label: "Tractor", src: "assets/category-packs/transport/tractor-2.svg", choices: ["Tractor", "Truck", "Car", "Train", "Ship", "Scooter"] },
        { label: "Taxi", src: "assets/category-packs/transport/taxi-2.svg", choices: ["Taxi", "Car", "Truck", "Train", "Rocket", "Ship"] },
        { label: "Ship", src: "assets/category-packs/transport/ship-2-optimized.webp", choices: ["Ship", "Airplane", "Train", "Car", "Scooter", "Tractor"] },
        { label: "Scooter", src: "assets/category-packs/transport/scooter-2.svg", choices: ["Scooter", "Car", "Taxi", "Train", "Truck", "Rocket"] },
        { label: "Rocket", src: "assets/category-packs/transport/rocket-2.svg", choices: ["Rocket", "Airplane", "Ship", "Train", "Truck", "Scooter"] },
        { label: "Fire Engine", src: "assets/category-packs/transport/fire-engine-2.svg", choices: ["Fire Engine", "Truck", "Car", "Taxi", "Train", "Tractor"] },
        { label: "Airplane", src: "assets/category-packs/transport/airplane.svg", choices: ["Airplane", "Rocket", "Ship", "Train", "Car", "Scooter"] }
      ]
    },
    {
      level: 4,
      title: "Objects",
      rounds: [
        { label: "House", src: "assets/category-packs/things/house.svg", choices: ["House", "Chair", "Lamp", "Door", "Window", "Table"] },
        { label: "Chair", src: "assets/category-packs/things/chair.svg", choices: ["Chair", "Table", "Lamp", "Door", "Computer", "House"] },
        { label: "Lamp", src: "assets/category-packs/things/lamp.svg", choices: ["Lamp", "Chair", "Table", "Window", "Spoon", "Computer"] },
        { label: "Door", src: "assets/category-packs/things/door-2.svg", choices: ["Door", "Window", "House", "Chair", "Table", "Lamp"] },
        { label: "Window", src: "assets/category-packs/things/window-2.svg", choices: ["Window", "Door", "House", "Lamp", "Table", "Computer"] },
        { label: "Table", src: "assets/category-packs/things/table-2.svg", choices: ["Table", "Chair", "Lamp", "Door", "Spoon", "Knife"] },
        { label: "Computer", src: "assets/category-packs/things/computer-2.svg", choices: ["Computer", "Lamp", "Table", "Chair", "Window", "House"] },
        { label: "Spoon", src: "assets/category-packs/things/spoon-2.svg", choices: ["Spoon", "Knife", "Lamp", "Chair", "Table", "Door"] },
        { label: "Knife", src: "assets/category-packs/things/knife-2.svg", choices: ["Knife", "Spoon", "Lamp", "Table", "Chair", "Window"] },
        { label: "Sunflower", src: "assets/category-packs/things/sunflower.svg", choices: ["Sunflower", "Lamp", "Chair", "Table", "House", "Computer"] }
      ]
    }
  ];
  const wordUnlockKey = "match-word-unlocked-level";
  let unlockedLevel = Math.max(1, Math.min(4, Number(localStorage.getItem(wordUnlockKey)) || 1));
  let activeLevel = 1;
  let rounds = wordLevels[0].rounds;
  let roundIndex = 0;
  let answered = false;
  let totalCorrect = 0;
  let wordAttempts = 0;
  let wordWrongAttempts = 0;
  let wordPaused = false;
  let wordHintAvailable = false;
  let wordDifficulty = "medium";
  let lastAnswerPosition = -1;
  const wordProgressPrefix = "play-learn-progress-v2:01-level-";
  const wordAchievementCatalog = [
    { id:"first-win", icon:"🏆", label:"First Win" },
    { id:"perfect-accuracy", icon:"🎯", label:"Perfect Accuracy" },
    { id:"three-completions", icon:"🌟", label:"3 Completions" }
  ];

  const readWordProgress = (level) => {
    try {
      const value = JSON.parse(localStorage.getItem(`${wordProgressPrefix}${level}`) || "null");
      return value && value.version === 2 ? value : null;
    } catch (_) { return null; }
  };
  const saveWordActive = (nextRoundIndex = roundIndex) => {
    const existing = readWordProgress(activeLevel) || { version:2, bestScore:0, bestAccuracy:0, completions:0 };
    existing.active = { roundIndex:nextRoundIndex, totalCorrect, attempts:wordAttempts, wrongAttempts:wordWrongAttempts, updatedAt:Date.now() };
    try { localStorage.setItem(`${wordProgressPrefix}${activeLevel}`, JSON.stringify(existing)); } catch (_) {}
  };
  const completeWordLevel = () => {
    const existing = readWordProgress(activeLevel) || { version:2, bestScore:0, bestAccuracy:0, completions:0 };
    const accuracy = wordAttempts ? Math.round((totalCorrect / wordAttempts) * 100) : 0;
    const previousBest = Number(existing.bestScore) || 0;
    const previousAccuracy = Number(existing.bestAccuracy) || 0;
    const bestScore = Math.max(previousBest, totalCorrect);
    const bestAccuracy = Math.max(previousAccuracy, accuracy);
    const improvement = previousAccuracy === 0 ? "First completed accuracy saved!" : accuracy > previousAccuracy ? `New best accuracy — improved by ${accuracy - previousAccuracy}%!` : accuracy === previousAccuracy ? "You matched your best accuracy!" : `${bestAccuracy - accuracy}% away from your best accuracy.`;
    const completionCount = (Number(existing.completions) || 0) + 1;
    const unlocked = new Set(Array.isArray(existing.achievements) ? existing.achievements : []);
    const earned = new Set();
    const unlock = (id, condition) => { if (condition && !unlocked.has(id)) { unlocked.add(id); earned.add(id); } };
    unlock("first-win", true);
    unlock("perfect-accuracy", accuracy === 100);
    unlock("three-completions", completionCount >= 3);
    const completed = { version:2, active:null, bestScore, bestAccuracy, completions:completionCount, lastScore:totalCorrect, lastAccuracy:accuracy, achievements:[...unlocked], completedAt:Date.now() };
    try { localStorage.setItem(`${wordProgressPrefix}${activeLevel}`, JSON.stringify(completed)); } catch (_) {}
    const copy = experience.querySelector(".word-complete-copy");
    const badges = wordAchievementCatalog.filter((achievement) => unlocked.has(achievement.id)).map((achievement) => `<span class="word-achievement ${earned.has(achievement.id) ? "is-new" : ""}"><i aria-hidden="true">${achievement.icon}</i><b>${achievement.label}</b>${earned.has(achievement.id) ? "<em>NEW</em>" : ""}</span>`).join("");
    if (copy) copy.innerHTML = `<strong>Great Job!</strong><span>${totalCorrect}/10 correct • ${accuracy}% accuracy</span><span>${wordWrongAttempts} wrong tries • Best accuracy ${bestAccuracy}%</span><small>${improvement} Progress saved.</small><div class="word-achievement-list" aria-label="Unlocked achievements">${badges}</div>`;
  };
  const setWordPaused = (shouldPause) => {
    wordPaused = Boolean(shouldPause);
    experience.classList.toggle("is-word-paused", wordPaused);
    const overlay = experience.querySelector(".word-pause-overlay");
    if (overlay) overlay.hidden = !wordPaused;
    if (wordPaused) {
      saveWordActive();
      stopWordMusic();
      overlay?.querySelector('[data-word-action="resume"]')?.focus();
    } else {
      if (wordMusicEnabled) startWordMusic();
      experience.querySelector('[data-word-action="pause"]')?.focus();
    }
  };
  const setWordDifficulty = (value) => {
    if (!["easy", "medium", "hard"].includes(value)) return;
    wordDifficulty = value;
    experience.dataset.difficulty = value;
    try { localStorage.setItem("play-learn-difficulty", value); } catch (_) {}
    experience.querySelectorAll("[data-word-difficulty]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.wordDifficulty === value)));
  };

  const showView = (view) => {
    if (view !== "play" && wordPaused) setWordPaused(false);
    experience.classList.toggle("word-home-active", view === "home");
    experience.querySelectorAll("[data-word-view]").forEach((panel) => {
      const active = panel.dataset.wordView === view;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  };
  const shuffle = (items) => {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  };
  const renderLevelCards = () => {
    experience.querySelectorAll(".word-level-card[data-level]").forEach((card) => {
      const level = Number(card.dataset.level);
      const locked = level > unlockedLevel;
      card.classList.toggle("locked", locked);
      card.dataset.wordAction = locked ? "locked" : "play-level";
      const lock = card.querySelector("i");
      if (lock) lock.hidden = !locked;
    });
  };
  const startLevel = (level, forceNew = false) => {
    const selected = wordLevels.find((entry) => entry.level === level);
    if (!selected || level > unlockedLevel) return;
    activeLevel = selected.level;
    rounds = shuffle(selected.rounds);
    const saved = forceNew ? null : readWordProgress(level)?.active;
    const savedRoundIndex = Math.max(0, Number(saved?.roundIndex) || 0);
    roundIndex = Math.min(savedRoundIndex, rounds.length - 1);
    totalCorrect = Math.max(0, Math.min(Number(saved?.totalCorrect) || 0, rounds.length));
    wordAttempts = Math.max(totalCorrect, Number(saved?.attempts) || 0);
    wordWrongAttempts = Math.max(0, Number(saved?.wrongAttempts) || 0);
    wordHintAvailable = Boolean(saved && wordWrongAttempts > 0);
    lastAnswerPosition = -1;
    const title = experience.querySelector("[data-word-level-title]");
    if (title) title.textContent = "Match the Word";
    if (saved && savedRoundIndex >= rounds.length) {
      unlockNextLevel();
      completeWordLevel();
      showView("complete");
      return;
    }
    renderQuestion();
  };
  const unlockNextLevel = () => {
    const nextLevel = Math.min(4, activeLevel + 1);
    if (nextLevel > unlockedLevel) {
      unlockedLevel = nextLevel;
      localStorage.setItem(wordUnlockKey, String(unlockedLevel));
    }
    renderLevelCards();
  };
  const toast = (message) => {
    const el = experience.querySelector("[data-word-toast]");
    el.textContent = message;
    el.classList.add("is-visible");
    setTimeout(() => el.classList.remove("is-visible"), 1500);
  };
  const renderQuestion = () => {
    const round = rounds[roundIndex];
    experience.querySelector("[data-word-image]").src = round.src;
    experience.querySelector("[data-word-image]").alt = round.label;
    experience.querySelector("[data-word-count]").textContent = `${roundIndex + 1}/10`;
    const wrongCount = 5;
    const choicePool = [round.label, ...shuffle(round.choices.filter((choice) => choice !== round.label)).slice(0, wrongCount)];
    let mixedChoices = shuffle(choicePool);
    let answerPosition = mixedChoices.indexOf(round.label);
    let attempts = 0;
    while (mixedChoices.length > 1 && answerPosition === lastAnswerPosition && attempts < 8) {
      mixedChoices = shuffle(choicePool);
      answerPosition = mixedChoices.indexOf(round.label);
      attempts += 1;
    }
    lastAnswerPosition = answerPosition;
    experience.querySelector("[data-word-choices]").innerHTML = mixedChoices.map((choice, index) => `<button class="word-choice ${index === 0 ? "choice-pink" : index === 1 ? "choice-blue" : "choice-orange"}" data-word-choice="${choice}">${choice}</button>`).join("");
    answered = false;
    const hintButton = experience.querySelector(".word-hint-button");
    if (hintButton) {
      const hintThreshold = wordDifficulty === "easy" ? 0 : wordDifficulty === "hard" ? 2 : 1;
      const canHint = wordHintAvailable || (wordDifficulty === "easy") || wordWrongAttempts >= hintThreshold;
      hintButton.disabled = !canHint;
      hintButton.setAttribute("aria-label", canHint ? "Show a hint" : `Hint unlocks after ${hintThreshold} wrong attempt${hintThreshold === 1 ? "" : "s"}`);
    }
    saveWordActive();
    showView("play");
  };
  const answer = (choice) => {
    if (answered) return;
    answered = true;
    const round = rounds[roundIndex];
    const correct = choice === round.label;
    wordAttempts += 1;
    if (correct) { totalCorrect += 1; wordHintAvailable = false; }
    else { wordWrongAttempts += 1; wordHintAvailable = true; }
    saveWordActive(correct ? roundIndex + 1 : roundIndex);
    experience.querySelector("[data-word-result-title]").textContent = correct ? "Correct!" : "Oops!";
    experience.querySelector("[data-word-result-title]").classList.toggle("wrong", !correct);
    experience.querySelector("[data-word-result-image]").src = round.src;
    experience.querySelector("[data-word-result-word]").textContent = round.label;
    experience.querySelector("[data-word-result-message]").textContent = correct ? "Perfect word match!" : `Almost! The matching word is ${round.label}.`;
    experience.querySelector("[data-word-result-message]").classList.toggle("wrong", !correct);
    experience.querySelector('[data-word-action="retry"]').hidden = correct;
    const resultCard = experience.querySelector(".word-result-card");
    resultCard?.classList.remove("is-word-success", "is-word-retry");
    if (resultCard) { void resultCard.offsetWidth; resultCard.classList.add(correct ? "is-word-success" : "is-word-retry"); }
    showView("result");
    initAudio();
    if (correct) playSuccessSound(); else playErrorSound();
  };
  const syncWordSoundControl = () => {
    const musicButton = experience.querySelector("[data-word-music-button]");
    if (!musicButton) return;
    musicButton.innerHTML = wordMusicEnabled ? wordSoundOnControlIcon : wordSoundOffControlIcon;
    musicButton.classList.toggle("is-muted", !wordMusicEnabled);
    musicButton.setAttribute("aria-label", wordMusicEnabled ? "Sound on — turn sound off" : "Sound muted — turn sound on");
    musicButton.setAttribute("aria-pressed", String(wordMusicEnabled));
  };

  experience.addEventListener("click", (event) => {
    const difficultyButton = event.target.closest("[data-word-difficulty]");
    if (difficultyButton) { setWordDifficulty(difficultyButton.dataset.wordDifficulty); return; }
    const choice = event.target.closest("[data-word-choice]");
    if (choice) { answer(choice.dataset.wordChoice); return; }
    const actionEl = event.target.closest("[data-word-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.wordAction;
    if (action === "home") showView("home");
    if (action === "launcher") window.location.href = window.location.pathname;
    if (action === "levels") { startWordMusic(); renderLevelCards(); showView("levels"); }
    if (action === "progress") showView("progress");
    if (action === "more") window.location.href = window.location.pathname;
    if (action === "settings") toast("Sound and progress are ready!");
    if (action === "locked") toast("Complete Level 1 to unlock this level.");
    if (action === "play-level") { startWordMusic(); startLevel(Number(actionEl.dataset.level || 1)); }
    if (action === "play-again") { startLevel(activeLevel, true); }
    if (action === "pause") setWordPaused(true);
    if (action === "resume") setWordPaused(false);
    if (action === "pause-home") { setWordPaused(false); showView("levels"); }
    const hintThreshold = wordDifficulty === "easy" ? 0 : wordDifficulty === "hard" ? 2 : 1;
    if (action === "hint" && (wordHintAvailable || wordWrongAttempts >= hintThreshold)) {
      const correctChoice = [...experience.querySelectorAll("[data-word-choice]")].find((button) => button.dataset.wordChoice === rounds[roundIndex]?.label);
      correctChoice?.classList.add("is-hint-target");
      toast("Hint: look for the glowing word!");
      window.setTimeout(() => correctChoice?.classList.remove("is-hint-target"), 1900);
    }
    if (action === "retry") renderQuestion();
    if (action === "next") {
      if (roundIndex >= rounds.length - 1) { unlockNextLevel(); completeWordLevel(); showView("complete"); }
      else { roundIndex += 1; renderQuestion(); }
    }
    if (action === "speak") { initAudio(); playNameAudio(rounds[roundIndex].label.toLowerCase()); }
    if (action === "music") {
      setWordMusicEnabled(!wordMusicEnabled);
      syncWordSoundControl();
      toast(wordMusicEnabled ? "Music On" : "Music Off");
    }
  });
  document.documentElement.dataset.wordMusic = wordMusicEnabled ? "on" : "off";
  setWordDifficulty(wordDifficulty);
  syncWordSoundControl();
  renderLevelCards();
  showView("home");
}

// Match the Word uses its own reference-style flow; the other games keep the original launcher and board.
if (isWordMatch) {
  setupMatchWordExperience();
}

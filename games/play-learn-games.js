(() => {
  const data = window.PLAY_LEARN_GAME_DATA || {};
  const launcher = document.getElementById("startScreen");
  let game = null;
  let questionIndex = 0;
  let score = 0;
  let answered = false;
  let totalAttempts = 0;
  let wrongAttempts = 0;
  let resumedSession = false;
  let paused = false;
  let questionWrongAttempts = 0;
  let difficulty = "medium";
  let muted = localStorage.getItem("match-word-music-enabled") === "false";
  let audio = null;
  const audioCache = new Map();
  let activeUtterance = null;
  let speechStartTimer = 0;
  let voiceLoadTimer = 0;
  let tamilPlaybackToken = 0;
  let tamilActiveButton = null;
  let tamilVoice = null;
  let tamilVoicesReady = false;
  let tamilSpeechTimer = 0;
  let advanceTimer = 0;
  let feedbackTimer = 0;
  let vehicleAudioContext = null;
  let vehicleAudioSources = [];
  let vehicleAudioTimer = 0;
  let animalQuizTimer = 0;
  let activeCorrect = "";
  let activeCorrectEffect = null;
  let memoryFirstCard = null;
  let memoryMatchedPairs = 0;
  let memoryBusy = false;
  let memorySequenceTimer = 0;
  let memorySequenceExpected = [];
  let memorySequenceStep = 0;
  let memorySequenceReady = false;
  let selectedSortItem = null;
  let animalEffectContext = null;
  let animalEffectNodes = [];
  let uiAudioContext = null;
  let uiEffectNodes = [];
  let eventBubbleTimer = 0;
  let soundFeedbackButton = null;
  let introMediaFitObserver = null;
  let activePanelReady = Promise.resolve();
  const sceneDecodeCache = new Map();
  const progressStoragePrefix = "play-learn-progress-v2:";
  const achievementCatalog = [
    { id:"first-win", icon:"🏆", label:"First Win" },
    { id:"perfect-accuracy", icon:"🎯", label:"Perfect Accuracy" },
    { id:"three-completions", icon:"🌟", label:"3 Completions" }
  ];

  function progressKey() {
    if (!game || game.number === "08") return "";
    return `${progressStoragePrefix}${game.number}`;
  }

  function readProgress() {
    const key = progressKey();
    if (!key) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      return saved && saved.version === 2 ? saved : null;
    } catch (_) {
      return null;
    }
  }

  function saveActiveProgress() {
    const key = progressKey();
    if (!key || !game?.questions?.length) return;
    const existing = readProgress() || { version:2, bestScore:0, bestAccuracy:0, completions:0 };
    existing.active = {
      questionIndex:Math.max(0, Math.min(questionIndex, game.questions.length - 1)),
      score:Math.max(0, score),
      totalAttempts:Math.max(0, totalAttempts),
      wrongAttempts:Math.max(0, wrongAttempts),
      updatedAt:Date.now()
    };
    try { localStorage.setItem(key, JSON.stringify(existing)); } catch (_) {}
  }

  function saveCompletedProgress(accuracy, stars) {
    const key = progressKey();
    const existing = readProgress() || { version:2, bestScore:0, bestAccuracy:0, completions:0 };
    const previousBest = Number(existing.bestScore) || 0;
    const previousAccuracy = Number(existing.bestAccuracy) || 0;
    const completionCount = (Number(existing.completions) || 0) + 1;
    const unlocked = new Set(Array.isArray(existing.achievements) ? existing.achievements : []);
    const earnedAchievements = [];
    const unlock = (id, condition) => {
      if (!condition || unlocked.has(id)) return;
      unlocked.add(id);
      earnedAchievements.push(id);
    };
    unlock("first-win", true);
    unlock("perfect-accuracy", accuracy === 100);
    unlock("three-completions", completionCount >= 3);
    const completed = {
      version:2,
      active:null,
      bestScore:Math.max(previousBest, score),
      bestAccuracy:Math.max(previousAccuracy, accuracy),
      completions:completionCount,
      lastScore:score,
      lastAccuracy:accuracy,
      lastStars:stars,
      wrongAttempts,
      achievements:[...unlocked],
      completedAt:Date.now()
    };
    if (key) {
      try { localStorage.setItem(key, JSON.stringify(completed)); } catch (_) {}
    }
    return {
      previousBest,
      bestScore:completed.bestScore,
      previousBestAccuracy:previousAccuracy,
      bestAccuracy:completed.bestAccuracy,
      accuracyImprovement:accuracy - previousAccuracy,
      achievements:completed.achievements,
      earnedAchievements
    };
  }

  function resetSessionProgress() {
    questionIndex = 0;
    score = 0;
    answered = false;
    totalAttempts = 0;
    wrongAttempts = 0;
    resumedSession = false;
  }

  const homeControlIcon = `<svg class="pl-control-icon pl-control-icon-home" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4.2 14.7 14.3 5.9a2.6 2.6 0 0 1 3.4 0l10.1 8.8a2 2 0 0 1-2.6 3L16 9.7l-9.2 8a2 2 0 0 1-2.6-3Z"/><path d="M7.2 15.7 16 8.1l8.8 7.6v9.1a2.8 2.8 0 0 1-2.8 2.8h-3.7v-7.3h-4.6v7.3H10a2.8 2.8 0 0 1-2.8-2.8v-9.1Z"/></svg>`;
  const soundOnControlIcon = `<svg class="pl-control-icon pl-control-icon-sound" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5.1 13.1h5.2l6.4-5.2c1-.8 2.4-.1 2.4 1.2v13.8c0 1.3-1.5 2-2.4 1.2l-6.4-5.2H5.1a2 2 0 0 1-2-2v-1.8a2 2 0 0 1 2-2Z"/><path class="pl-sound-wave" d="M22 11.3c1.4 1.1 2.2 2.7 2.2 4.7s-.8 3.6-2.2 4.7M24.9 8.2c2.4 2 3.9 4.7 3.9 7.8s-1.5 5.8-3.9 7.8"/></svg>`;
  const soundOffControlIcon = `<svg class="pl-control-icon pl-control-icon-sound pl-control-icon-muted" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5.1 13.1h5.2l6.4-5.2c1-.8 2.4-.1 2.4 1.2v13.8c0 1.3-1.5 2-2.4 1.2l-6.4-5.2H5.1a2 2 0 0 1-2-2v-1.8a2 2 0 0 1 2-2Z"/><path class="pl-sound-mute-mark" d="m22.1 12 6.3 8m0-8-6.3 8"/></svg>`;

  const feedbackProfiles = {
    puzzle: ["Perfect fit!", "That piece does not fit yet.", "snap"],
    jigsaw: ["Perfect fit!", "Try another puzzle piece.", "snap"],
    letter: ["You found the letter!", "Almost — try another letter.", "sparkle"],
    beginning: ["Great beginning sound!", "Listen to the first sound again.", "listen"],
    ending: ["Great ending sound!", "Listen to the ending sound again.", "listen"],
    catch: ["You caught it!", "That is not the target letter.", "pop"],
    pop: ["Pop! You found it!", "Try a different balloon.", "pop"],
    hunt: ["You found it!", "Keep looking for the target letter.", "sparkle"],
    "pop-number": ["Pop! Great number!", "Count again and try another bubble.", "pop"],
    "sound-image": ["Great listening!", "Listen again and choose another picture.", "listen"],
    "animal-sound": ["Great listening!", "Play the animal sound again.", "listen"],
    "animal-audio": ["You matched the sound!", "Listen once more and try again.", "listen"],
    "vehicle-sound": ["You matched the vehicle sound!", "Listen again and choose another vehicle.", "listen"],
    memory: ["Matching pair!", "Those cards do not match yet.", "match"],
    "memory-grid": ["Matching pair!", "Those cards do not match yet.", "match"],
    sort: ["Great sorting!", "Try the other group.", "snap"],
    "color-sort": ["Great colour match!", "Try the other colour group.", "snap"],
    "sort-buckets": ["Great sorting!", "Try another basket.", "snap"],
    "animal-sort": ["Great animal sorting!", "Try the other animal group.", "snap"],
    "fruit-basket-sort": ["Great fruit sorting!", "Try the other fruit basket.", "snap"],
    "rainbow-match": ["Beautiful rainbow match!", "Try another colour.", "snap"],
    number: ["Great counting!", "Count once more.", "count"],
    "count-match": ["Great counting!", "Count once more.", "count"],
    "candy-count": ["Sweet counting!", "Count the candies once more.", "count"],
    "flower-count": ["Lovely counting!", "Count the flowers once more.", "count"],
    trace: ["Beautiful tracing!", "Stay on the tracing path.", "sparkle"],
    shape: ["Perfect shape match!", "Try a different shape.", "shape-correct"],
    "shape-rocket": ["Shape attached!", "Try another rocket slot.", "snap"],
    "build-house": ["Piece placed perfectly!", "Try another place for that piece.", "snap"],
    maze: ["Great path!", "That path is blocked — try another way.", "sparkle"],
    "maze-journey": ["Great path!", "Try another direction.", "sparkle"],
    pattern: ["Pattern complete!", "Look at the pattern once more.", "sparkle"],
    shadow: ["Shadow matched!", "Try another shadow.", "match"],
    difference: ["You spotted it!", "Look closely and try another spot.", "sparkle"],
    odd: ["You found the different one!", "Look closely — one item is different.", "sparkle"],
    train: ["Phonics carriage connected!", "Try another sound carriage.", "snap"],
    "color-splash": ["Beautiful colour choice!", "Try the colour in the clue.", "sparkle"],
    "animal-homes": ["Animal home matched!", "Try another home.", "snap"],
    "dress-character": ["Perfect outfit piece!", "Try another place for that clothing.", "snap"],
    preposition: ["Perfect position!", "Look at where the object is.", "sparkle"],
    "young-ones": ["Animal family matched!", "Try another baby animal.", "match"],
    "body-parts": ["You found the body part!", "Look at the clue and try again.", "sparkle"],
    "plant-journey": ["The plant is growing!", "Give the plant the right care.", "sparkle"],
    "day-night": ["Great time-of-day match!", "Think about day and night again.", "match"],
    seasons: ["Season matched!", "Look for another season clue.", "match"],
    helpers: ["Mission solved!", "Choose the helper for this mission.", "sparkle"],
    rhyming: ["Those words rhyme!", "Say the words aloud and try again.", "listen"],
    festival: ["Festival step complete!", "Follow the next festival step.", "sparkle"],
    "choice-adventure": ["Great choice for the mission!", "Try another mission item.", "sparkle"],
    "multi-select": ["Collection complete!", "Choose only the items in the clue.", "sparkle"],
    "sequence-adventure": ["Great next step!", "What should happen next?", "sparkle"],
    "next-event": ["Great prediction!", "Think about what happens immediately next.", "sparkle"],
    "money-shop": ["Perfect payment!", "Count the coins once more.", "count"],
    clock: ["Great time match!", "Read the clock once more.", "count"],
    "collect-target": ["Target collected!", "Look for the target item.", "sparkle"],
    "home-detective": ["Object found!", "Search the room again.", "sparkle"],
    "paint-bird": ["Beautiful bird!", "Choose a colour, then a bird part.", "sparkle"],
    "tamil-builder": ["சரியான எழுத்து!", "மீண்டும் முயற்சி செய்!", "listen"],
    "vocabulary-quest": ["Great Tamil word match!", "Try another word.", "listen"]
  };

  const presentationGroups = [
    { layout:"puzzle-desk", label:"Puzzle Workshop", icon:"🧩", tokens:["🧩","✦","✓"], types:new Set(["puzzle","jigsaw","build-house","shadow"]) },
    { layout:"letter-sky", label:"Letter Adventure", icon:"A", tokens:["A","B","C"], types:new Set(["letter","catch","pop","trace","hunt","beginning","ending","train","pop-number","tamil-builder"]) },
    { layout:"sound-stage", label:"Listen & Discover", icon:"♪", tokens:["♪","🔊","♫"], types:new Set(["sound-image","animal-sound","animal-audio","vehicle-sound","rhyming","vocabulary-quest"]) },
    { layout:"counting-scene", label:"Number Playground", icon:"123", tokens:["1","2","3"], types:new Set(["number","count-match","candy-count","flower-count","money-shop","clock","pattern"]) },
    { layout:"memory-table", label:"Memory Challenge", icon:"★", tokens:["?","★","?"], types:new Set(["memory","memory-grid","difference","odd"]) },
    { layout:"sorting-yard", label:"Sort & Match Yard", icon:"↘", tokens:["↙","🧺","↘"], types:new Set(["sort","color-sort","sort-buckets","animal-sort","fruit-basket-sort","rainbow-match","animal-homes"]) },
    { layout:"adventure-map", label:"Adventure Mission", icon:"➜", tokens:["★","➜","🏁"], types:new Set(["maze","maze-journey","choice-adventure","sequence-adventure","next-event","festival","plant-journey"]) },
    { layout:"creative-workshop", label:"Creative Studio", icon:"✦", tokens:["●","▲","★"], types:new Set(["shape","shape-rocket","color-splash","dress-character","paint-bird"]) },
    { layout:"explorer-scene", label:"Discovery Expedition", icon:"🔎", tokens:["🔎","🌿","⭐"], types:new Set(["preposition","young-ones","body-parts","day-night","seasons","helpers","multi-select","collect-target","home-detective"]) }
  ];
  const presentationPalettes = [
    ["#ff5a75","#ffbf35","#8f2644","#fff0d1"], ["#28b9ee","#7d5af2","#125a9c","#e9f9ff"],
    ["#50cb4a","#ffd445","#237a37","#f2ffd9"], ["#ff8b2d","#ef4c9a","#9a3d18","#fff0df"],
    ["#a85df0","#45d4d0","#5a2c99","#f5ebff"], ["#ef4141","#34bce9","#992727","#fff0ed"]
  ];

  /* Header/title/start-button colours follow the learning mechanic instead of
     reusing one blue/green treatment on every game. Game 08 does not use this
     shell and is deliberately outside this configuration. */
  const presentationControlThemes = {
    "puzzle-desk":["#ff9d22","#ffd84f","#9a430d","#fff2c8"],
    "letter-sky":["#8a5cf6","#ec4f9d","#4b258d","#f4eaff"],
    "sound-stage":["#ec4899","#8b5cf6","#831843","#ffe8f5"],
    "counting-scene":["#574fe8","#19a8ee","#271775","#e9edff"],
    "memory-table":["#7c3aed","#c052e8","#3b176d","#f4eaff"],
    "sorting-yard":["#19b77b","#18a8c7","#075e49","#e0fff4"],
    "adventure-map":["#42b84a","#f2a51e","#1b682b","#edffdf"],
    "creative-workshop":["#ef4e9e","#765cf0","#872456","#ffe7f5"],
    "explorer-scene":["#12a7a2","#66bd45","#075e64","#e2fff8"]
  };

  /* Each game already owns a colour identity in game-data. Use that identity
     for its capsule, toy letters and Start button, while the mechanic palette
     remains a safe fallback. */
  const presentationControlThemesByColor = {
    orange:["#f47b20","#ffc43d","#9a3808","#fff0c7"],
    purple:["#8154e8","#ef4fa3","#45217f","#f4e9ff"],
    blue:["#138fdf","#42d1ef","#07549a","#e2f8ff"],
    pink:["#e93f91","#ff8a65","#8b1855","#ffe8f4"],
    teal:["#0fa8a2","#42c978","#075d61","#ddfff6"],
    green:["#35ad43","#f1bd27","#17682c","#edffdc"],
    red:["#e53e4f","#ff9b32","#8e1d2c","#ffe8df"],
    gold:["#e9a313","#ffda4c","#875409","#fff6cc"],
    cyan:["#13aeca","#7868ec","#07677a","#e3fbff"]
  };

  const presentationPanelBackgrounds = {
    "puzzle-desk":"assets/game-card-backgrounds/puzzle-desk.png",
    "letter-sky":"assets/game-card-backgrounds/letter-sky.png",
    "sound-stage":"assets/game-card-backgrounds/sound-stage.png",
    "counting-scene":"assets/game-card-backgrounds/counting-scene.png",
    "memory-table":"assets/game-card-backgrounds/memory-table.png",
    "sorting-yard":"assets/game-card-backgrounds/sorting-yard.png",
    "adventure-map":"assets/game-card-backgrounds/adventure-map.png",
    "creative-workshop":"assets/game-card-backgrounds/creative-workshop.png",
    "explorer-scene":"assets/game-card-backgrounds/explorer-scene.png"
  };

  const gameBackgrounds = window.PLAY_LEARN_BACKGROUND_CONFIG || {};

  function preloadScene(asset) {
    if (!asset) return Promise.resolve();
    const sceneUrl = new URL(asset, document.baseURI).href;
    if (!document.head.querySelector(`link[data-game-scene-preload="${sceneUrl}"]`)) {
      const preload = document.createElement("link");
      preload.rel = "preload";
      preload.as = "image";
      preload.href = sceneUrl;
      preload.dataset.gameScenePreload = sceneUrl;
      document.head.append(preload);
    }
    if (!sceneDecodeCache.has(sceneUrl)) {
      const image = new Image();
      image.decoding = "async";
      const loaded = new Promise((resolve) => {
        image.addEventListener("load", resolve, { once:true });
        image.addEventListener("error", resolve, { once:true });
      });
      image.src = sceneUrl;
      const decoded = typeof image.decode === "function"
        ? image.decode().catch(() => loaded)
        : loaded;
      sceneDecodeCache.set(sceneUrl, decoded);
    }
    return sceneDecodeCache.get(sceneUrl);
  }

  function gamePresentation() {
    const group = presentationGroups.find((entry) => entry.types.has(game?.type)) || presentationGroups[8];
    const number = Number(game?.number || 0);
    const palette = presentationPalettes[number % presentationPalettes.length];
    return { ...group, variant:number % 6, palette };
  }

  function applyGamePresentation() {
    const presentation = gamePresentation();
    const controlTheme = presentationControlThemesByColor[game?.color]
      || presentationControlThemes[presentation.layout]
      || presentationControlThemes["explorer-scene"];
    shell.dataset.presentation = presentation.layout;
    shell.dataset.variant = String(presentation.variant);
    const panelBackground = presentationPanelBackgrounds[presentation.layout];
    if (panelBackground) {
      const panelUrl = new URL(panelBackground, document.baseURI).href;
      shell.style.setProperty("--game-panel-image", `url("${panelUrl}")`);
      activePanelReady = preloadScene(panelBackground);
    } else {
      shell.style.setProperty("--game-panel-image", "none");
      activePanelReady = Promise.resolve();
    }
    const background = gameBackgrounds[String(game?.number || "")];
    shell.dataset.backgroundStatus = background ? "supplied" : "missing";
    if (background?.desktop) {
      const desktopUrl = new URL(background.desktop, document.baseURI).href;
      const mobileUrl = new URL(background.mobile || background.desktop, document.baseURI).href;
      shell.style.setProperty("--game-scene-image", `url("${desktopUrl}")`);
      shell.style.setProperty("--game-scene-mobile-image", `url("${mobileUrl}")`);
      shell.style.setProperty("--game-scene-position", background.desktopPosition || "center center");
      shell.style.setProperty("--game-scene-mobile-position", background.mobilePosition || "center top");
      shell.style.setProperty("--game-scene-mobile-fit", background.mobileFit || "cover");
      preloadScene(background.mobile || background.desktop);
    } else {
      shell.style.setProperty("--game-scene-image", "none");
      shell.style.setProperty("--game-scene-mobile-image", "none");
      shell.style.removeProperty("--game-scene-position");
      shell.style.removeProperty("--game-scene-mobile-position");
      shell.style.removeProperty("--game-scene-mobile-fit");
    }
    shell.style.setProperty("--game-accent", presentation.palette[0]);
    shell.style.setProperty("--game-accent-two", presentation.palette[1]);
    shell.style.setProperty("--game-deep", presentation.palette[2]);
    shell.style.setProperty("--game-soft", presentation.palette[3]);
    shell.style.setProperty("--theme-primary", controlTheme[0]);
    shell.style.setProperty("--theme-secondary", controlTheme[1]);
    shell.style.setProperty("--theme-deep", controlTheme[2]);
    shell.style.setProperty("--theme-soft", controlTheme[3]);
    return presentation;
  }

  const shell = document.createElement("section");
  shell.className = "pl-game-shell pl-game-shell-polished";
  shell.hidden = true;
  shell.innerHTML = `
    <div class="pl-hud">
      <div class="pl-hud-top">
        <button class="pl-round pl-home" type="button" aria-label="Return to game selection">${homeControlIcon}</button>
        <div class="pl-hud-title">
          <b id="plGameTitle"></b>
        </div>
        <button class="pl-round pl-sound" type="button" aria-label="Sound on — turn sound off" aria-pressed="true">${soundOnControlIcon}</button>
      </div>
      <div class="pl-hud-stats" aria-label="Game status">
        <div class="pl-hud-card pl-hud-score" aria-label="Score">
          <span class="pl-hud-card-icon" aria-hidden="true">★</span>
          <span id="plScore">Score: 0</span>
        </div>
        <div class="pl-hud-card pl-hud-level" aria-label="Round">
          <small id="plHudLevelLabel">ROUND</small>
          <b id="plHudLevel">1</b>
        </div>
        <div class="pl-hud-card pl-hud-progress" aria-label="Question progress">
          <span id="plLevel">Question 1 / 10</span>
          <button class="pl-hint-button" type="button" aria-label="Hint unlocks after a wrong attempt" disabled>💡<small>HINT</small></button>
        </div>
        <button class="pl-hud-card pl-hud-pause" type="button" aria-label="Pause game" aria-pressed="false"><span aria-hidden="true">Ⅱ</span><small>PAUSE</small></button>
      </div>
    </div>
    <main class="pl-board" id="plBoard"></main>
    <div class="pl-feedback" id="plFeedback" aria-live="polite"></div>
    <button class="pl-next" id="plNext" type="button" hidden>Next ➜</button>
    <div class="pl-confetti" id="plConfetti" aria-hidden="true"></div>
    <div class="pl-pause-overlay" hidden role="dialog" aria-modal="true" aria-labelledby="plPauseTitle">
      <div class="pl-pause-card"><span class="pl-pause-icon" aria-hidden="true"><i></i><i></i></span><h2 id="plPauseTitle">Game Paused</h2><p>Your progress is saved.</p><button class="pl-pause-resume" type="button"><span class="pl-resume-icon" aria-hidden="true"></span><b>Resume Game</b></button><button class="pl-pause-home" type="button"><svg class="pl-menu-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10.4 12 3l9 7.4v9.1c0 .8-.7 1.5-1.5 1.5H15v-6H9v6H4.5c-.8 0-1.5-.7-1.5-1.5z"/></svg><b>Game Menu</b></button></div>
    </div>`;
  document.body.appendChild(shell);

  const board = shell.querySelector("#plBoard");
  const title = shell.querySelector("#plGameTitle");
  const level = shell.querySelector("#plLevel");
  const scoreEl = shell.querySelector("#plScore");
  const hudLevel = shell.querySelector("#plHudLevel");
  const hudLevelLabel = shell.querySelector("#plHudLevelLabel");
  const feedback = shell.querySelector("#plFeedback");
  const next = shell.querySelector("#plNext");
  const pauseButton = shell.querySelector(".pl-hud-pause");
  const hintButton = shell.querySelector(".pl-hint-button");
  const pauseOverlay = shell.querySelector(".pl-pause-overlay");

  function clearPauseState() {
    paused = false;
    shell.classList.remove("is-paused");
    pauseOverlay.hidden = true;
    pauseButton.setAttribute("aria-pressed", "false");
    pauseButton.setAttribute("aria-label", "Pause game");
  }

  function updateHintButton() {
    const threshold = difficulty === "easy" ? 0 : difficulty === "hard" ? 2 : 1;
    const available = shell.dataset.screen === "gameplay" && !answered && questionWrongAttempts >= threshold;
    hintButton.disabled = !available;
    hintButton.setAttribute("aria-label", available ? "Show a hint" : `Hint unlocks after ${threshold} wrong attempt${threshold === 1 ? "" : "s"}`);
  }

  function difficultyPickerMarkup() {
    const icons = {
      easy:`<svg class="pl-difficulty-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.8 4.2C12.8 4.4 7.1 7.1 5.2 12c-1.2 3.1.2 5.9 2.4 6.9 2.4 1.1 5.6-.2 7.2-2.8 2.1-3.5 2.8-7.7 5-11.9Z"/><path d="M5 20c2.8-4.8 6.4-7.8 11.4-10.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
      medium:`<svg class="pl-difficulty-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z"/></svg>`,
      hard:`<svg class="pl-difficulty-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 1.8 5.6 13h5.1l-.5 9.2L18.8 10h-5.1l.1-8.2Z"/></svg>`
    };
    return `<div class="pl-difficulty-picker" role="group" aria-label="Choose difficulty"><span>Difficulty</span>${["easy","medium","hard"].map((value) => `<button type="button" data-difficulty-choice="${value}" aria-pressed="${String(difficulty === value)}">${icons[value]}<span>${value[0].toUpperCase()+value.slice(1)}</span></button>`).join("")}</div>`;
  }

  function setDifficulty(value) {
    if (!["easy", "medium", "hard"].includes(value)) return;
    difficulty = value;
    shell.dataset.difficulty = value;
    try { localStorage.setItem("play-learn-difficulty", value); } catch (_) {}
    shell.querySelectorAll("[data-difficulty-choice]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.difficultyChoice === value)));
    updateHintButton();
  }

  function showHint() {
    const threshold = difficulty === "easy" ? 0 : difficulty === "hard" ? 2 : 1;
    if (paused || answered || questionWrongAttempts < threshold) return;
    board.querySelectorAll(".is-hint-target").forEach((element) => element.classList.remove("is-hint-target"));
    let targets = [];
    if (activeCorrect) {
      const answer = [...board.querySelectorAll("[data-answer]")].find((element) => element.dataset.answer === activeCorrect);
      if (answer) targets = [answer];
    }
    if (!targets.length && game?.type === "build-house" && activeCorrect) {
      const piece = board.querySelector(`.pl-house-piece[data-house-kind="${activeCorrect}"]`);
      const slot = board.querySelector(`.pl-house-slot[data-house-slot="${activeCorrect}"]:not(.is-filled)`);
      targets = [piece, slot].filter(Boolean);
    }
    if (!targets.length && game?.type === "shape-rocket" && activeCorrect) {
      const shape = board.querySelector(`.pl-rocket-shape[data-rocket-shape="${activeCorrect}"]:not(:disabled)`);
      if (shape) targets = [shape];
    }
    if (!targets.length && game?.type === "rainbow-match" && activeCorrect) {
      const card = board.querySelector(`.pl-rainbow-item[data-rainbow-item="${activeCorrect}"]:not(.is-placed)`);
      const slot = board.querySelector(`.pl-rainbow-bucket[data-rainbow-color="${activeCorrect}"]:not(.is-filled)`);
      targets = [card, slot].filter(Boolean);
    }
    if (!targets.length && game?.type === "plant-journey" && activeCorrect) {
      const care = board.querySelector(`[data-plant-action="${activeCorrect}"]`);
      if (care) targets = [care];
    }
    if (!targets.length && game?.type === "festival" && activeCorrect) {
      const step = board.querySelector(`[data-festival-step="${activeCorrect}"]:not(:disabled)`);
      if (step) targets = [step];
    }
    if (!targets.length && game?.type === "multi-select") {
      const item = board.querySelector('[data-multi-good="true"]:not(.is-picked):not(:disabled)');
      if (item) targets = [item];
    }
    if (!targets.length && game?.type === "sequence-adventure" && activeCorrect) {
      const step = board.querySelector(`[data-seq-index="${activeCorrect}"]:not(:disabled)`);
      if (step) targets = [step];
    }
    if (!targets.length && game?.type === "sort-buckets") {
      const item = board.querySelector(".pl-new-sort-item.is-selected") || board.querySelector(".pl-new-sort-item");
      const bucket = item ? board.querySelector(`.pl-new-sort-bucket[data-new-sort-category="${item.dataset.newSortCategory}"]`) : null;
      targets = [item, bucket].filter(Boolean);
    }
    if (!targets.length && ["animal-sort", "fruit-basket-sort"].includes(game?.type)) {
      const item = board.querySelector(".pl-picture-sort-item.is-selected") || board.querySelector(".pl-picture-sort-item");
      const bucket = item ? board.querySelector(`.pl-picture-sort-basket[data-picture-sort-category="${item.dataset.pictureSortCategory}"]`) : null;
      targets = [item, bucket].filter(Boolean);
    }
    if (!targets.length && game?.type === "paint-bird") {
      const region = board.querySelector('[data-paint-region]:not(.is-painted):not(:disabled)');
      const color = region ? board.querySelector(`[data-paint-color="${region.dataset.paintTargetColor}"]`) : null;
      targets = [color, region].filter(Boolean);
    }
    if (!targets.length && game?.type === "collect-target") {
      const item = board.querySelector('[data-collect-good="true"]:not(.is-collected):not(:disabled)');
      if (item) targets = [item];
    }
    if (!targets.length && game?.type === "maze-journey") {
      const direction = board.querySelector('[data-maze-hint="true"]');
      if (direction) targets = [direction];
    }
    if (!targets.length && game?.type === "memory-grid" && memorySequenceReady) {
      const expected = memorySequenceExpected[memorySequenceStep]?.key;
      const target = [...board.querySelectorAll("[data-sequence-key]")].find((card) => card.dataset.sequenceKey === expected && !card.disabled);
      if (target) targets = [target];
    }
    if (!targets.length && game?.type === "memory") {
      const groups = new Map();
      board.querySelectorAll(".pl-memory-card:not(.is-matched)").forEach((card) => {
        const key = card.dataset.memoryPair || "";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(card);
      });
      targets = [...groups.values()].find((cards) => cards.length >= 2)?.slice(0, 2) || [];
    }
    if (!targets.length && game?.type === "difference") {
      const target = board.querySelector(".pl-difference-hotspot:not(.is-found)");
      if (target) targets = [target];
    }
    if (!targets.length) {
      const target = board.querySelector(":is(.pl-shape-piece,.pl-house-piece,.pl-jigsaw-piece,.pl-sort-item,.pl-picture-sort-item,.pl-rainbow-item,.pl-animal-piece,.pl-clothing-item,.pl-festival-actions button,.pl-sequence-actions button,.pl-collect-item,.pl-memory-card):not(.is-placed):not(.is-matched):not(.is-correct)");
      if (target) targets = [target];
    }
    if (!targets.length) targets = [board.querySelector("button:not(:disabled),[role='button']")].filter(Boolean);
    targets.forEach((target) => target.classList.add("is-hint-target"));
    playUiEffect("sparkle");
    const hintMessage = game?.type === "paint-bird"
      ? "Hint: choose the glowing colour, then paint the glowing bird part!"
      : ["sort-buckets", "animal-sort", "fruit-basket-sort"].includes(game?.type)
        ? "Hint: move the glowing item into the glowing group!"
        : game?.type === "maze-journey"
          ? "Hint: follow the glowing arrow toward the next star!"
          : targets.length > 1 ? "Hint: these two cards belong together!" : "Hint: look for the glowing choice!";
    showEventFeedback("good", hintMessage, targets[0] || hintButton, 1650);
    window.setTimeout(() => targets.forEach((target) => target.classList.remove("is-hint-target")), 1900);
  }

  function setPaused(shouldPause) {
    if (!game || !["gameplay"].includes(shell.dataset.screen)) return;
    paused = Boolean(shouldPause);
    shell.classList.toggle("is-paused", paused);
    pauseOverlay.hidden = !paused;
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
    if (paused) {
      clearTimeout(advanceTimer);
      clearTimeout(feedbackTimer);
      stopAudio();
      saveActiveProgress();
      pauseOverlay.querySelector(".pl-pause-resume")?.focus();
      return;
    }
    pauseButton.focus();
    if (answered && next.hidden) {
      advanceTimer = window.setTimeout(() => {
        if (paused || shell.hidden || !answered) return;
        if (++questionIndex >= game.questions.length) showComplete();
        else renderQuestion();
      }, 280);
    }
  }
  const soundButton = shell.querySelector(".pl-sound");

  function renderBubbleTitle(target, text) {
    target.replaceChildren();
    target.classList.add("pl-bubble-title", "pl-balloon-title");
    target.classList.toggle("is-long-title", text.length > 18);
    target.classList.toggle("is-very-long-title", text.length > 26);
    target.setAttribute("aria-label", text);
    Array.from(text).forEach((character) => {
      const letter = document.createElement("span");
      if (character === " ") {
        letter.className = "pl-title-space";
        letter.textContent = "\u00a0";
      } else {
        letter.className = "pl-title-letter";
        letter.dataset.letter = character;
        letter.textContent = character;
      }
      letter.setAttribute("aria-hidden", "true");
      target.appendChild(letter);
    });
  }

  function syncSoundPreference() {
    muted = localStorage.getItem("match-word-music-enabled") === "false";
    soundButton.innerHTML = muted ? soundOffControlIcon : soundOnControlIcon;
    soundButton.classList.toggle("is-muted", muted);
    soundButton.setAttribute("aria-label", muted ? "Sound muted — turn sound on" : "Sound on — turn sound off");
    soundButton.setAttribute("aria-pressed", String(!muted));
  }

  function feedbackProfile() {
    return feedbackProfiles[game?.type] || ["Great choice!", "Almost — try another one!", "sparkle"];
  }

  function clearEventFeedback() {
    window.clearTimeout(eventBubbleTimer);
    board.querySelectorAll(".pl-event-bubble,.pl-local-sparkles").forEach((element) => element.remove());
  }

  function showEventFeedback(kind, text, target = null, duration = 950) {
    window.clearTimeout(eventBubbleTimer);
    board.querySelectorAll(".pl-event-bubble").forEach((element) => element.remove());
    feedback.textContent = text;
    feedback.className = `pl-feedback is-event-copy ${kind === "good" ? "is-good" : "is-try"}`;
    const bubble = document.createElement("div");
    bubble.className = `pl-event-bubble ${kind === "good" ? "is-good" : "is-try"}`;
    bubble.setAttribute("aria-hidden", "true");
    bubble.textContent = text;
    board.append(bubble);
    const boardRect = board.getBoundingClientRect();
    const targetRect = target?.getBoundingClientRect?.();
    if (targetRect && boardRect.width) {
      const center = targetRect.left - boardRect.left + targetRect.width / 2;
      bubble.style.left = `${Math.max(84, Math.min(boardRect.width - 84, center))}px`;
      bubble.style.top = `${Math.max(58, targetRect.top - boardRect.top - 8)}px`;
    } else {
      bubble.classList.add("is-board-centred");
    }
    eventBubbleTimer = window.setTimeout(() => {
      bubble.remove();
      if (feedback.classList.contains("is-event-copy")) {
        feedback.textContent = "";
        feedback.className = "pl-feedback";
      }
    }, duration);
  }

  function sparkleAt(target, effect = "sparkle") {
    const layer = document.createElement("span");
    layer.className = `pl-local-sparkles effect-${effect}`;
    layer.setAttribute("aria-hidden", "true");
    const boardRect = board.getBoundingClientRect();
    const targetRect = target?.getBoundingClientRect?.();
    const x = targetRect ? targetRect.left - boardRect.left + targetRect.width / 2 : boardRect.width / 2;
    const y = targetRect ? targetRect.top - boardRect.top + targetRect.height / 2 : boardRect.height / 2;
    layer.style.left = `${x}px`;
    layer.style.top = `${y}px`;
    const rays = [[0,-68],[53,-42],[66,17],[31,62],[-32,62],[-66,17],[-52,-42]];
    layer.innerHTML = rays.map(([dx, dy], index) => `<i style="--i:${index};--dx:${dx}px;--dy:${dy}px">${effect === "pop" ? "●" : "★"}</i>`).join("");
    board.append(layer);
    window.setTimeout(() => layer.remove(), 780);
  }

  function stopUiEffect() {
    uiEffectNodes.forEach((node) => { try { node.stop?.(); } catch (_) {} try { node.disconnect?.(); } catch (_) {} });
    uiEffectNodes = [];
  }

  function playUiEffect(kind = "sparkle") {
    if (muted) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      if (!uiAudioContext || uiAudioContext.state === "closed") uiAudioContext = new AudioCtx();
      if (uiAudioContext.state === "suspended") uiAudioContext.resume();
      stopUiEffect();
      const ctx = uiAudioContext;
      const activeNodes = [];
      const patterns = {
        retry: [[260, 0, .10, .028], [205, .11, .15, .022]],
        "shape-wrong": [[310, 0, .12, .035], [225, .12, .22, .028]],
        "shape-correct": [[523, 0, .11, .045], [659, .085, .15, .048], [784, .18, .24, .055]],
        snap: [[430, 0, .07, .035], [760, .055, .16, .045]],
        pop: [[680, 0, .07, .045], [980, .045, .14, .035]],
        listen: [[620, 0, .12, .03], [830, .12, .18, .035]],
        count: [[520, 0, .10, .03], [660, .1, .12, .032], [820, .2, .18, .038]],
        match: [[523, 0, .16, .038], [784, .12, .22, .045]],
        complete: [[523, 0, .18, .04], [659, .12, .2, .045], [784, .24, .22, .05], [1047, .38, .34, .055]],
        sparkle: [[587, 0, .12, .032], [740, .10, .16, .038], [880, .2, .2, .042]]
      };
      (patterns[kind] || patterns.sparkle).forEach(([frequency, delay, length, volume]) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = kind === "retry" || kind === "shape-wrong" ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
        gain.gain.setValueAtTime(.0001, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + .018);
        gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + delay + length);
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(ctx.currentTime + delay); oscillator.stop(ctx.currentTime + delay + length + .02);
        activeNodes.push(oscillator, gain);
      });
      uiEffectNodes = activeNodes;
      window.setTimeout(() => {
        activeNodes.forEach((node) => { try { node.disconnect?.(); } catch (_) {} });
        if (uiEffectNodes === activeNodes) uiEffectNodes = [];
      }, 900);
      return true;
    } catch (_) { stopUiEffect(); return false; }
  }

  function preloadAudio(src) {
    if (!src || src.startsWith("generated:")) return null;
    const url = new URL(src, document.baseURI).href;
    if (!audioCache.has(url)) {
      const clip = new Audio(url);
      clip.preload = "auto";
      clip.loop = false;
      clip.addEventListener("ended", () => {
        clip.currentTime = 0;
        if (audio === clip) audio = null;
      });
      audioCache.set(url, clip);
      clip.load();
    }
    return audioCache.get(url);
  }

  function preloadGameAudio() {
    if (game?.type === "sound-image" || game?.type === "animal-sound") {
      game.questions.forEach((question) => preloadAudio(question[2]));
    } else if (game?.type === "animal-audio") {
      game.questions.forEach((question) => preloadAudio(question.sound));
    }
  }

  const shuffle = (items) => [...items].sort(() => Math.random() - .5);
  const letterChoices = (target, requestedWrongChoiceCount = null) => {
    const wrongChoiceCount = Number.isInteger(requestedWrongChoiceCount)
      ? requestedWrongChoiceCount
      : difficulty === "easy" ? 2 : difficulty === "hard" ? 5 : 3;
    return shuffle([target, ...shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter(x => x !== target)).slice(0,wrongChoiceCount)]);
  };
  const catchChoices = (target) => {
    const wrongChoiceCount = difficulty === "easy" ? 3 : 5;
    return shuffle([target, ...shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter(x => x !== target)).slice(0,wrongChoiceCount)]);
  };
  const wordChoices = (correct) => shuffle([correct, ...shuffle(["DOG","CAT","LION","COW","FISH","HORSE","TIGER","MONKEY","RABBIT","ELEPHANT","SHEEP"].filter(x => x !== correct)).slice(0,3)]);
  const imageChoices = (correct) => shuffle([correct, ...shuffle(game.questions.filter(q => q[0] !== correct[0])).slice(0,3)]);

  const puzzleGrid = { width: 640, height: 430, x: [60, 320, 580], y: [35, 215, 395] };
  const puzzleCells = [
    { row: 0, col: 0 }, { row: 0, col: 1 },
    { row: 1, col: 0 }, { row: 1, col: 1 }
  ];

  function puzzleEdge(x1, y1, x2, y2, bump = 0) {
    const dx = x2 - x1, dy = y2 - y1;
    const length = Math.hypot(dx, dy);
    const tx = dx / length, ty = dy / length;
    const nx = ty, ny = -tx;
    const point = (along, out = 0) => `${(x1 + tx * along + nx * out).toFixed(1)} ${(y1 + ty * along + ny * out).toFixed(1)}`;
    const mid = length / 2;
    if (!bump) return `L ${point(length)}`;
    const depth = bump * 26;
    return `L ${point(mid - 31)} C ${point(mid - 25)} ${point(mid - 25, depth * .78)} ${point(mid - 12, depth * .78)} C ${point(mid - 4, depth * .78)} ${point(mid - 9, depth * 1.55)} ${point(mid, depth * 1.55)} C ${point(mid + 9, depth * 1.55)} ${point(mid + 4, depth * .78)} ${point(mid + 12, depth * .78)} C ${point(mid + 25, depth * .78)} ${point(mid + 25)} ${point(mid + 31)} L ${point(length)}`;
  }

  function puzzleCellPath(index) {
    const { row, col } = puzzleCells[index];
    const x1 = puzzleGrid.x[col], x2 = puzzleGrid.x[col + 1];
    const y1 = puzzleGrid.y[row], y2 = puzzleGrid.y[row + 1];
    const top = row === 0 ? 0 : -1;
    const right = col === 0 ? 1 : 0;
    const bottom = row === 0 ? 1 : 0;
    const left = col === 0 ? 0 : -1;
    return `M ${x1} ${y1} ${puzzleEdge(x1,y1,x2,y1,top)} ${puzzleEdge(x2,y1,x2,y2,right)} ${puzzleEdge(x2,y2,x1,y2,bottom)} ${puzzleEdge(x1,y2,x1,y1,left)} Z`;
  }

  function puzzlePieceSvg(src, index) {
    const { row, col } = puzzleCells[index];
    const x1 = puzzleGrid.x[col], x2 = puzzleGrid.x[col + 1];
    const y1 = puzzleGrid.y[row], y2 = puzzleGrid.y[row + 1];
    const d = puzzleCellPath(index);
    const safeSrc = new URL(src, document.baseURI).href;
    const clipId = `pl-piece-${questionIndex}-${index}`;
    const filterId = `pl-piece-shadow-${questionIndex}-${index}`;
    const padding = 42;
    const viewBox = `${x1-padding} ${y1-padding} ${x2-x1+padding*2} ${y2-y1+padding*2}`;
    return `<svg class="pl-piece-svg" viewBox="${viewBox}" role="img" aria-label="Jigsaw piece"><defs><clipPath id="${clipId}"><path d="${d}"/></clipPath><filter id="${filterId}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#54290e" flood-opacity=".48"/></filter></defs><g filter="url(#${filterId})"><image href="${safeSrc}" x="0" y="0" width="640" height="430" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})"/><path d="${d}" fill="none" stroke="#fff0b3" stroke-width="5" stroke-linejoin="round"/></g></svg>`;
  }

  function puzzleBoardSvg(src, missingIndex) {
    const safeSrc = new URL(src, document.baseURI).href;
    const hole = puzzleCellPath(missingIndex);
    const image = `<image href="${safeSrc}" x="0" y="0" width="640" height="430" preserveAspectRatio="xMidYMid meet"/>`;
    const cellLines = puzzleCells.map((_, index) => index === missingIndex ? "" : `<path d="${puzzleCellPath(index)}" fill="none" stroke="#fff2bd" stroke-width="4" stroke-linejoin="round" opacity=".92"/>`).join("");
    const { row, col } = puzzleCells[missingIndex];
    const x1 = puzzleGrid.x[col], x2 = puzzleGrid.x[col + 1];
    const y1 = puzzleGrid.y[row], y2 = puzzleGrid.y[row + 1];
    return `<svg class="pl-puzzle-svg" viewBox="0 0 640 430" role="img" aria-label="Incomplete ${game.questions[questionIndex][0]} picture puzzle"><defs><linearGradient id="woodHole" x2="0" y2="1"><stop stop-color="#b96720"/><stop offset="1" stop-color="#804018"/></linearGradient><mask id="artMask"><rect width="640" height="430" fill="white"/><path d="${hole}" fill="black"/></mask><clipPath id="holeClip"><path d="${hole}"/></clipPath><filter id="holeShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#54290e" flood-opacity=".75"/></filter></defs><rect width="640" height="430" rx="36" fill="#f3a840"/><rect x="10" y="10" width="620" height="410" rx="30" fill="#ffd16b" opacity=".6"/>${image.replace("<image ", "<image mask=\"url(#artMask)\" ")}<g class="pl-puzzle-seams">${cellLines}</g><g class="pl-puzzle-hole" filter="url(#holeShadow)"><path d="${hole}" fill="url(#woodHole)" stroke="#ffe19a" stroke-width="8" stroke-linejoin="round"/><path d="${hole}" fill="none" stroke="#74360f" stroke-width="3" stroke-linejoin="round" stroke-dasharray="7 5"/></g><g class="pl-puzzle-restored" clip-path="url(#holeClip)"><image href="${safeSrc}" x="0" y="0" width="640" height="430" preserveAspectRatio="xMidYMid meet"/></g><path class="pl-hole-target" d="${hole}" fill="transparent" stroke="transparent" vector-effect="non-scaling-stroke" data-box="${x1},${y1},${x2-x1},${y2-y1}"/></svg>`;
  }

  function animatePuzzlePiece(button) {
    const puzzle = board.querySelector(".pl-puzzle-picture");
    const target = puzzle?.querySelector(".pl-hole-target");
    if (!button || !puzzle || !target) return Promise.resolve();
    const from = button.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const clone = button.cloneNode(true);
    clone.removeAttribute("data-answer");
    Object.assign(clone.style, { position: "fixed", left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, margin: "0", zIndex: "300", pointerEvents: "none", transformOrigin: "center center" });
    document.body.appendChild(clone);
    button.style.visibility = "hidden";
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const animation = clone.animate([
      { transform: "translate(0,0) scale(1)", borderRadius: "18px" },
      { transform: `translate(${dx}px,${dy}px) scale(${to.width/from.width},${to.height/from.height})`, borderRadius: "12px" }
    ], { duration: 560, easing: "cubic-bezier(.2,.85,.25,1)", fill: "forwards" });
    return animation.finished.catch(() => {}).then(() => {
      clone.remove();
      puzzle.classList.add("is-complete");
      button.style.visibility = "visible";
      button.classList.add("is-snapped");
    });
  }

  function showLauncher(updateHistory = true) {
    clearTimeout(advanceTimer);
    clearPauseState();
    stopMemorySequenceTimer();
    stopAudio();
    shell.hidden = true;
    document.body.classList.remove("pl-playing");
    launcher.hidden = false;
    if (updateHistory && history.state?.playLearnGame) history.back();
  }

  function openGame(id) {
    game = data[id];
    if (!game) return;
    if (id === "pop-letter") game = { ...game, questions: shuffle(game.questions) };
    if (!history.state?.playLearnGame) history.pushState({ playLearnGame: id }, "", `#game-${id}`);
    syncSoundPreference();
    preloadGameAudio();
    resetSessionProgress();
    clearPauseState();
    const saved = readProgress()?.active;
    if (saved && Number.isFinite(Number(saved.questionIndex))) {
      questionIndex = Math.max(0, Math.min(Number(saved.questionIndex) || 0, game.questions.length - 1));
      score = Math.max(0, Math.min(Number(saved.score) || 0, questionIndex));
      totalAttempts = Math.max(score, Number(saved.totalAttempts) || 0);
      wrongAttempts = Math.max(0, Number(saved.wrongAttempts) || 0);
      resumedSession = questionIndex > 0 || score > 0 || totalAttempts > 0;
    }
    launcher.hidden = true;
    shell.hidden = false;
    shell.dataset.color = game.color;
    shell.dataset.type = game.type;
    shell.dataset.gameNumber = game.number;
    shell.dataset.gameId = id;
    shell.dataset.difficulty = difficulty;
    applyGamePresentation();
    document.body.classList.add("pl-playing");
    renderBubbleTitle(title, game.title);
    renderIntro();
  }

  function renderIntro() {
    clearPauseState();
    shell.dataset.screen = "intro";
    level.textContent = hudProgressLabel(questionIndex);
    syncHudLevel(questionIndex);
    scoreEl.textContent = `Score: ${score}`;
    shell.style.setProperty("--question-progress", `${100 / game.questions.length}%`);
    next.hidden = true; feedback.textContent = "";
    const defaultIntroImage = `assets/launcher-card-${game.number}-${game.number==='02'?'puzzle':game.number==='03'?'abc':game.number==='04'?'elephant':game.number==='05'?'cow':game.number==='06'?'letter':game.number==='07'?'balloons':'numbers'}.webp`;
    const introImage = game.introImage || defaultIntroImage;
    const presentation = applyGamePresentation();

    if (game.type === "train") {
      board.innerHTML = `<section class="pl-intro pl-phonics-train-intro" aria-label="Phonics Train introduction">
        <div class="pl-intro-media-card">
          <div class="pl-phonics-preview">
            <img src="${introImage}" alt="A cheerful phonics train carrying picture and letter cards" decoding="async">
            <span class="pl-phonics-steam" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <p class="pl-intro-instruction">${game.intro}</p>
        </div>
        <button class="pl-start" type="button"><span aria-hidden="true">▶</span> ${resumedSession ? "Resume Game" : "Start Game"}</button>
      </section>`;
      fitIntroCardToRenderedImage();
      return;
    }

    board.innerHTML = `<section class="pl-intro pl-unique-intro layout-${presentation.layout} variant-${presentation.variant}" aria-label="${game.title} introduction">
      <div class="pl-intro-media-card">
        <div class="pl-unique-scene">
          <div class="pl-scene-frame"><img src="${introImage}" alt="${game.title} preview" decoding="async"></div>
        </div>
        <p class="pl-intro-instruction">${game.intro}</p>
      </div>
      <button class="pl-start" type="button"><span aria-hidden="true">▶</span> ${resumedSession ? "Resume Game" : "Start Game"}</button>
    </section>`;
    fitIntroCardToRenderedImage();
  }

  function fitIntroCardToRenderedImage() {
    if (introMediaFitObserver) {
      introMediaFitObserver.disconnect();
      introMediaFitObserver = null;
    }
    const card = board.querySelector(".pl-intro-media-card");
    const image = card?.querySelector("img");
    if (!card || !image) return;

    const syncWidth = () => {
      const imageWidth = image.getBoundingClientRect().width;
      if (!imageWidth) return;
      const style = getComputedStyle(card);
      const chrome = ["paddingLeft","paddingRight","borderLeftWidth","borderRightWidth"]
        .reduce((total, property) => total + (parseFloat(style[property]) || 0), 0);
      const available = Math.max(0, document.documentElement.clientWidth - 24);
      const fitted = Math.min(520, available, Math.ceil(imageWidth + chrome));
      card.style.setProperty("--intro-card-fit-width", `${fitted}px`);
    };

    requestAnimationFrame(syncWidth);
    if (!image.complete) image.addEventListener("load", syncWidth, { once:true });
    if ("ResizeObserver" in window) {
      introMediaFitObserver = new ResizeObserver(syncWidth);
      introMediaFitObserver.observe(image);
    }
  }

  function hudProgressLabel(index) {
    const labels = {
      puzzle: "Puzzle", jigsaw: "Puzzle", maze: "Level",
      memory: "Round", "memory-grid": "Round", sort: "Round", "color-sort": "Round",
      trace: "Round", hunt: "Round", beginning: "Round", ending: "Round", train: "Round",
      pop: "Round", "pop-number": "Round", "count-match": "Round", shape: "Round",
      difference: "Round", shadow: "Round", "animal-audio": "Round",
      pattern: "Round", "candy-count": "Round", "flower-count": "Round", "build-house": "Round",
      "shape-rocket": "Round", "color-splash": "Round", "rainbow-match": "Round", "animal-homes": "Round", "dress-character": "Round"
      ,preposition: "Round", "young-ones": "Round", "body-parts": "Round", "plant-journey": "Stage",
      "day-night": "Round", seasons: "Round", helpers: "Mission", rhyming: "Round", festival: "Step",
      "choice-adventure": "Round", "multi-select": "Challenge", "sequence-adventure": "Step", "next-event": "Prediction",
      "sort-buckets": "Round", "money-shop": "Round", clock: "Round", "collect-target": "Find", "maze-journey": "Level"
    };
    const prefix = labels[game?.type] || "Question";
    return `${prefix} ${index + 1} / ${game?.questions?.length || 10}`;
  }

  function syncHudLevel(index) {
    if (hudLevel) hudLevel.textContent = String(index + 1);
    if (hudLevelLabel) hudLevelLabel.textContent = ["puzzle", "jigsaw", "maze"].includes(game?.type) ? "LEVEL" : "ROUND";
  }

  function renderQuestion() {
    shell.dataset.screen = "gameplay";
    clearTimeout(advanceTimer);
    clearTimeout(feedbackTimer);
    clearEventFeedback();
    shell.append(feedback);
    answered = false; questionWrongAttempts = 0; stopMemorySequenceTimer(); stopAudio(); feedback.textContent = ""; feedback.className = "pl-feedback"; next.hidden = true;
    level.textContent = hudProgressLabel(questionIndex);
    syncHudLevel(questionIndex);
    shell.style.setProperty("--question-progress", `${((questionIndex + 1) / game.questions.length) * 100}%`);
    scoreEl.textContent = `Score: ${score}`;
    updateHintButton();
    saveActiveProgress();
    const q = game.questions[questionIndex];
    if (game.type === "puzzle") renderPuzzle(q);
    else if (game.type === "letter") renderLetter(q);
    else if (game.type === "sound-image") renderSoundImage(q);
    else if (game.type === "animal-sound") renderAnimalSound(q);
    else if (game.type === "catch" || game.type === "pop") renderLetters(q);
    else if (game.type === "memory") renderMemory(q);
    else if (game.type === "memory-grid") renderMemorySequence(q);
    else if (game.type === "sort") renderSort(q);
    else if (game.type === "color-sort") renderColorSort(q);
    else if (game.type === "odd") renderOdd(q);
    else if (game.type === "trace") renderTrace(q);
    else if (game.type === "hunt") renderHunt(q);
    else if (game.type === "beginning") renderBeginningSound(q);
    else if (game.type === "ending") renderSoundLetter(q);
    else if (game.type === "train") renderTrain(q);
    else if (game.type === "pop-number") renderPopNumber(q);
    else if (game.type === "shape") renderShape(q);
    else if (game.type === "animal-audio") renderAnimalAudio(q);
    else if (game.type === "count-match") renderCountMatch(q);
    else if (game.type === "jigsaw") renderJigsaw(q);
    else if (game.type === "difference") renderDifference(q);
    else if (game.type === "shadow") renderShadow(q);
    else if (game.type === "maze") renderMaze(q);
    else if (game.type === "pattern") renderPattern(q);
    else if (game.type === "candy-count") renderCandyCount(q);
    else if (game.type === "flower-count") renderFlowerCount(q);
    else if (game.type === "build-house") renderBuildHouse(q);
    else if (game.type === "shape-rocket") renderShapeRocket(q);
    else if (game.type === "color-splash") renderColorSplash(q);
    else if (game.type === "rainbow-match") renderRainbowMatch(q);
    else if (game.type === "animal-homes") renderAnimalHomes(q);
    else if (game.type === "dress-character") renderDressCharacter(q);
    else if (game.type === "preposition") renderPreposition(q);
    else if (game.type === "young-ones") renderYoungOnes(q);
    else if (game.type === "body-parts") renderBodyParts(q);
    else if (game.type === "plant-journey") renderPlantJourney(q);
    else if (game.type === "day-night") renderDayNight(q);
    else if (game.type === "seasons") renderSeasons(q);
    else if (game.type === "helpers") renderHelpers(q);
    else if (game.type === "rhyming") renderRhyming(q);
    else if (game.type === "festival") renderFestival(q);
    else if (game.type === "choice-adventure") renderChoiceAdventure(q);
    else if (game.type === "multi-select") renderMultiSelect(q);
    else if (game.type === "sequence-adventure") renderSequenceAdventure(q);
    else if (game.type === "next-event") renderNextEvent(q);
    else if (game.type === "sort-buckets") renderSortBuckets(q);
    else if (game.type === "money-shop") renderMoneyShop(q);
    else if (game.type === "clock") renderClock(q);
    else if (game.type === "collect-target") renderCollectTarget(q);
    else if (game.type === "maze-journey") renderMazeJourney(q);
    else if (game.type === "tamil-builder") renderTamilBuilder(q);
    else if (game.type === "vocabulary-quest") renderVocabularyQuest(q);
    else if (game.type === "home-detective") renderHomeDetective(q);
    else if (game.type === "animal-sort" || game.type === "fruit-basket-sort") renderPictureSort(q);
    else if (game.type === "paint-bird") renderBirdPainter(q);
    else if (game.type === "vehicle-sound") renderVehicleSound(q);
    else renderNumber(q);
  }

  function tamilToPhonetic(text) {
    const independentVowels = {
      "அ":"a", "ஆ":"aa", "இ":"i", "ஈ":"ee", "உ":"u", "ஊ":"oo",
      "எ":"e", "ஏ":"ay", "ஐ":"ai", "ஒ":"o", "ஓ":"oh", "ஔ":"ow"
    };
    const consonants = {
      "க":"k", "ங":"ng", "ச":"ch", "ஞ":"ny", "ட":"t", "ண":"n",
      "த":"th", "ந":"n", "ப":"p", "ம":"m", "ய":"y", "ர":"r",
      "ல":"l", "வ":"v", "ழ":"zh", "ள":"l", "ற":"r", "ன":"n"
    };
    const vowelSigns = {
      "ா":"aa", "ி":"i", "ீ":"ee", "ு":"u", "ூ":"oo", "ெ":"e",
      "ே":"ay", "ை":"ai", "ொ":"o", "ோ":"oh", "ௌ":"ow"
    };
    const letters = Array.from(String(text || ""));
    let phonetic = "";
    for (let index = 0; index < letters.length; index += 1) {
      const letter = letters[index];
      if (independentVowels[letter]) { phonetic += independentVowels[letter]; continue; }
      if (letter === "ஃ") { phonetic += "akh"; continue; }
      if (!consonants[letter]) { phonetic += letter; continue; }
      const next = letters[index + 1];
      if (next === "்") { phonetic += consonants[letter]; index += 1; continue; }
      if (vowelSigns[next]) { phonetic += consonants[letter] + vowelSigns[next]; index += 1; continue; }
      phonetic += consonants[letter] + "a";
    }
    return phonetic.replace(/\s+/g, " ").trim();
  }

  function speakGameText(text, language) {
    if (muted) {
      feedback.textContent = "Sound is off 🔇";
      feedback.className = "pl-feedback is-try";
      return;
    }
    const speech = window.speechSynthesis;
    if (!speech || !window.SpeechSynthesisUtterance) {
      feedback.textContent = "Spoken words are not available in this browser.";
      feedback.className = "pl-feedback is-try";
      return;
    }
    window.clearTimeout(speechStartTimer);
    window.clearTimeout(voiceLoadTimer);
    speech.cancel();
    activeUtterance = null;

    let started = false;
    const speakWhenReady = () => {
      if (started || muted || shell.hidden) return;
      started = true;
      window.clearTimeout(voiceLoadTimer);
      const voices = speech.getVoices();
      const requestedLanguage = language.toLowerCase();
      const requestedBase = requestedLanguage.split("-")[0];
      const nativeVoice = voices.find((item) => item.lang?.toLowerCase() === requestedLanguage) ||
        voices.find((item) => item.lang?.toLowerCase().startsWith(`${requestedBase}-`));
      const fallbackVoice = voices.find((item) => requestedLanguage.endsWith("-in") && item.lang?.toLowerCase().endsWith("-in")) ||
        voices.find((item) => item.lang?.toLowerCase().startsWith("en-"));
      const usingTamilFallback = requestedBase === "ta" && !nativeVoice;
      const spokenText = usingTamilFallback ? tamilToPhonetic(text) : String(text || "").trim();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = nativeVoice?.lang || fallbackVoice?.lang || language;
      utterance.rate = requestedBase === "ta" ? .68 : .86;
      utterance.pitch = 1;
      utterance.volume = 1;
      const voice = nativeVoice || fallbackVoice;
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        feedback.textContent = usingTamilFallback ? "தமிழ் உச்சரிப்பு ஒலிக்கிறது 🔊" : requestedBase === "ta" ? "தமிழ் ஒலி இயக்கப்படுகிறது 🔊" : "Playing the word 🔊";
        feedback.className = "pl-feedback is-good";
      };
      utterance.onend = () => {
        if (activeUtterance === utterance) activeUtterance = null;
      };
      utterance.onerror = (event) => {
        if (activeUtterance === utterance) activeUtterance = null;
        if (event.error === "canceled" || event.error === "interrupted") return;
        feedback.textContent = "Voice did not start. Check device volume and tap again 🔊";
        feedback.className = "pl-feedback is-try";
      };
      activeUtterance = utterance;
      speech.resume();
      speechStartTimer = window.setTimeout(() => {
        speech.speak(utterance);
        window.setTimeout(() => speech.resume(), 160);
      }, 70);
    };

    if (speech.getVoices().length) speakWhenReady();
    else {
      speech.addEventListener("voiceschanged", speakWhenReady, { once: true });
      voiceLoadTimer = window.setTimeout(speakWhenReady, 500);
    }
  }

  function findTamilVoice(voices) {
    return voices.find((voice) => voice.lang?.toLowerCase() === "ta-in") ||
      voices.find((voice) => voice.lang?.toLowerCase().startsWith("ta-")) || null;
  }

  window.speechSynthesis?.addEventListener("voiceschanged", () => {
    try { tamilVoice = findTamilVoice(window.speechSynthesis.getVoices()); }
    catch (_) { tamilVoice = null; }
    tamilVoicesReady = true;
  });

  function waitForTamilVoice(timeout = 1200) {
    const speech = window.speechSynthesis;
    if (!speech || !window.SpeechSynthesisUtterance) {
      return Promise.resolve({ voice: null, reason: "unsupported" });
    }
    const inspectVoices = () => {
      try {
        const selected = findTamilVoice(speech.getVoices());
        if (selected) tamilVoice = selected;
        return selected;
      } catch (_) {
        return null;
      }
    };
    const immediate = tamilVoice || inspectVoices();
    if (immediate) return Promise.resolve({ voice: immediate, reason: "available" });
    if (tamilVoicesReady) return Promise.resolve({ voice: null, reason: "missing" });
    return new Promise((resolve) => {
      let settled = false;
      const finish = (voice, reason) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        speech.removeEventListener("voiceschanged", onVoicesChanged);
        resolve({ voice, reason });
      };
      const onVoicesChanged = () => {
        tamilVoicesReady = true;
        const voice = inspectVoices();
        finish(voice, voice ? "available" : "missing");
      };
      const timer = window.setTimeout(() => {
        tamilVoicesReady = true;
        const voice = inspectVoices();
        finish(voice, voice ? "available" : "timeout");
      }, timeout);
      speech.addEventListener("voiceschanged", onVoicesChanged);
    });
  }

  function restoreTamilButton(button) {
    if (!button) return;
    button.classList.remove("is-loading", "is-playing");
    button.removeAttribute("aria-busy");
    if (button.dataset.idleLabel) button.innerHTML = button.dataset.idleLabel;
  }

  function setTamilButtonState(button, state) {
    if (!button.dataset.idleLabel) button.dataset.idleLabel = button.innerHTML;
    restoreTamilButton(tamilActiveButton && tamilActiveButton !== button ? tamilActiveButton : null);
    tamilActiveButton = button;
    button.classList.toggle("is-loading", state === "loading");
    button.classList.toggle("is-playing", state === "playing");
    button.setAttribute("aria-busy", String(state === "loading" || state === "playing"));
    if (state === "loading") button.textContent = "⏳ Preparing Tamil voice…";
    if (state === "playing") button.textContent = "🔊 Playing Tamil…";
  }

  function cancelTamilPlayback() {
    tamilPlaybackToken += 1;
    window.clearTimeout(speechStartTimer);
    window.clearTimeout(voiceLoadTimer);
    window.clearTimeout(tamilSpeechTimer);
    window.speechSynthesis?.cancel();
    activeUtterance = null;
    if (audio) {
      audio.pause();
      try { audio.currentTime = 0; } catch (_) {}
      audio = null;
    }
    restoreTamilButton(tamilActiveButton);
    tamilActiveButton = null;
  }

  async function playTamilPronunciation({ text, asset, button }) {
    if (muted) {
      feedback.textContent = "Sound is off — tap the speaker button above 🔇";
      feedback.className = "pl-feedback is-try";
      return;
    }
    cancelTamilPlayback();
    const token = tamilPlaybackToken;
    setTamilButtonState(button, "loading");
    feedback.textContent = "தமிழ் குரல் தயாராகிறது…";
    feedback.className = "pl-feedback";

    const playLocalAsset = () => {
      if (token !== tamilPlaybackToken || shell.hidden) return;
      const clip = preloadAudio(asset);
      if (!clip) {
        restoreTamilButton(button);
        feedback.textContent = "Tamil voice is unavailable. Please ask a grown-up to check the Tamil audio files.";
        feedback.className = "pl-feedback is-try";
        return;
      }
      audio = clip;
      clip.volume = 1;
      clip.loop = false;
      try { clip.currentTime = 0; } catch (_) {}
      setTamilButtonState(button, "playing");
      feedback.textContent = "தமிழ் ஒலி இயக்கப்படுகிறது 🔊";
      feedback.className = "pl-feedback is-good";
      clip.onended = () => {
        if (token !== tamilPlaybackToken) return;
        audio = null;
        restoreTamilButton(button);
        tamilActiveButton = null;
        feedback.textContent = "Tap again to hear it once more 🔁";
        feedback.className = "pl-feedback";
      };
      clip.onerror = () => {
        if (token !== tamilPlaybackToken) return;
        audio = null;
        restoreTamilButton(button);
        tamilActiveButton = null;
        feedback.textContent = "Tamil audio could not be played. Please check the audio files.";
        feedback.className = "pl-feedback is-try";
      };
      clip.play().catch(() => clip.onerror());
    };

    const result = await waitForTamilVoice();
    if (token !== tamilPlaybackToken || shell.hidden) return;
    if (!result.voice) {
      playLocalAsset();
      return;
    }

    const speech = window.speechSynthesis;
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text || "").trim());
    utterance.lang = "ta-IN";
    utterance.voice = result.voice;
    utterance.rate = .78;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onstart = () => {
      if (token !== tamilPlaybackToken) return;
      window.clearTimeout(tamilSpeechTimer);
      setTamilButtonState(button, "playing");
      feedback.textContent = "தமிழ் ஒலி இயக்கப்படுகிறது 🔊";
      feedback.className = "pl-feedback is-good";
    };
    utterance.onend = () => {
      if (token !== tamilPlaybackToken) return;
      window.clearTimeout(tamilSpeechTimer);
      activeUtterance = null;
      restoreTamilButton(button);
      tamilActiveButton = null;
      feedback.textContent = "Tap again to hear it once more 🔁";
      feedback.className = "pl-feedback";
    };
    utterance.onerror = (event) => {
      if (token !== tamilPlaybackToken || event.error === "canceled" || event.error === "interrupted") return;
      window.clearTimeout(tamilSpeechTimer);
      activeUtterance = null;
      playLocalAsset();
    };
    activeUtterance = utterance;
    speech.resume();
    speech.speak(utterance);
    tamilSpeechTimer = window.setTimeout(() => {
      if (token !== tamilPlaybackToken || activeUtterance !== utterance) return;
      speech.cancel();
      activeUtterance = null;
      playLocalAsset();
    }, 1600);
  }

  function renderTamilBuilder(q) {
    const chartId = `pl-tamil-chart-${questionIndex}`;
    const example = q.example ? `<div class="pl-tamil-example"><small>Word example</small><b lang="ta">${q.example}</b></div>` : "";
    const exampleButton = q.example ? `<button class="pl-tamil-speak pl-tamil-example-speak" type="button" lang="ta" aria-label="Hear example word ${q.example}">🔊 Hear example: <span>${q.example}</span></button>` : "";
    board.innerHTML = `<section class="pl-tamil-builder" aria-label="Tamil letter builder">
      <div class="pl-tamil-level"><span>${q.stage}</span><b>${q.typeLabel}</b></div>
      <p class="pl-instruction" lang="ta">${q.prompt}</p>
      ${q.typeLabel === "உயிர்மெய்" ? `<div class="pl-tamil-join" lang="ta"><span>${q.prompt.match(/க்|ங்|ச்|ஞ்|ட்|ண்|த்|ந்|ப்|ம்|ய்|ர்|ல்|வ்|ழ்|ள்|ற்|ன்/)?.[0] || ""}</span><i>＋</i><span>${q.prompt.match(/அ|ஆ|இ|ஈ|உ|ஊ|எ|ஏ|ஐ|ஒ|ஓ|ஔ/)?.[0] || ""}</span></div>` : example}
      <button class="pl-tamil-chart-toggle" type="button" aria-expanded="false" aria-controls="${chartId}">Show this letter family ▾</button>
      <div class="pl-tamil-chart" id="${chartId}" hidden lang="ta" aria-label="Letter family guide">${q.chart.map((letter) => `<span>${letter}</span>`).join("")}</div>
      <div class="pl-tamil-audio-actions"><button class="pl-tamil-speak pl-tamil-letter-speak" type="button" lang="ta" aria-label="Hear Tamil letter ${q.speak}">🔊 Hear the letter</button>${exampleButton}</div>
      <div class="pl-tamil-tiles" role="group" aria-label="Tamil letter tiles" lang="ta">${shuffle(q.choices).map((letter) => `<button type="button" data-answer="${letter}" aria-label="Letter ${letter}">${letter}</button>`).join("")}</div>
    </section>`;
    const toggle = board.querySelector(".pl-tamil-chart-toggle");
    const chart = board.querySelector(".pl-tamil-chart");
    toggle.addEventListener("click", () => {
      chart.hidden = !chart.hidden;
      toggle.setAttribute("aria-expanded", String(!chart.hidden));
      toggle.textContent = chart.hidden ? "Show this letter family ▾" : "Hide letter family ▴";
    });
    board.querySelector(".pl-tamil-letter-speak").addEventListener("click", (event) => playTamilPronunciation({ text: q.speak, asset: q.audio, button: event.currentTarget }));
    board.querySelector(".pl-tamil-example-speak")?.addEventListener("click", (event) => playTamilPronunciation({ text: q.example, asset: q.exampleAudio, button: event.currentTarget }));
    wireAnswers(q.target, (button) => button.classList.add("is-letter-built"));
  }

  function renderVocabularyQuest(q) {
    const item = q.item;
    const language = q.targetLanguage;
    const answerFor = (entry) => language === "Tamil" ? entry.tamil : entry.english;
    const pool = game.vocabulary.filter((entry) => entry !== item && entry.category === item.category);
    const distractors = shuffle(pool.concat(game.vocabulary.filter((entry) => entry !== item && entry.category !== item.category)))
      .filter((entry, index, all) => all.findIndex((candidate) => answerFor(candidate) === answerFor(entry)) === index)
      .slice(0, 3);
    const options = shuffle([item, ...distractors]);
    const picture = item.color
      ? `<div class="pl-vocab-color-picture" role="img" aria-label="${item.english} color" style="--vocab-swatch:${item.color}"><span aria-hidden="true"></span></div>`
      : `<img src="${item.image}" alt="Picture clue" decoding="async">`;
    board.innerHTML = `<section class="pl-vocabulary-quest" aria-label="English and Tamil vocabulary">
      <p class="pl-instruction">What is this called in <strong>${language}</strong>?</p>
      <div class="pl-vocab-picture">${picture}</div>
      <div class="pl-vocab-speech" aria-label="Hear the word">
        <button type="button" data-speak-language="en-IN" data-speak-text="${item.english}">🔊 English</button>
        <button type="button" data-speak-language="ta-IN" data-speak-text="${item.tamil}" lang="ta">🔊 தமிழ்</button>
      </div>
      <div class="pl-vocab-choices" role="group" aria-label="Picture name choices" lang="${language === "Tamil" ? "ta" : "en"}">${options.map((entry) => `<button type="button" data-answer="${answerFor(entry)}">${answerFor(entry)}</button>`).join("")}</div>
    </section>`;
    board.querySelectorAll("[data-speak-language]").forEach((button) => button.addEventListener("click", () => speakGameText(button.dataset.speakText, button.dataset.speakLanguage)));
    wireAnswers(answerFor(item), (button) => button.classList.add("is-vocab-answer"));
  }

  function renderHomeDetective(q) {
    board.innerHTML = `<section class="pl-home-detective" aria-label="Home objects detective">
      <div class="pl-home-room-banner"><span aria-hidden="true">${q.roomIcon}</span><b>${q.room}</b><i aria-hidden="true">☀️</i></div>
      <p class="pl-instruction">${q.prompt}</p>
      <div class="pl-home-object-scene" role="group" aria-label="Objects in the ${q.room}">${shuffle(q.objects).map(([label, icon], index) => `<button class="pl-home-object" type="button" data-answer="${label}" aria-label="${label}" style="--object-index:${index}"><span aria-hidden="true">${icon}</span><b>${label}</b></button>`).join("")}</div>
    </section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-object-found"));
  }

  function renderPictureSort(q) {
    let selected = null;
    let remaining = q.items.length;
    const isFruit = game.type === "fruit-basket-sort";
    const fruitBasketTone = (category) => {
      const tone = String(category || "").toLowerCase();
      return ["red", "yellow", "green", "orange"].includes(tone) ? tone : "neutral";
    };
    board.innerHTML = `<section class="pl-picture-sort ${isFruit ? "pl-fruit-basket-sort" : "pl-animal-picture-sort"}" aria-label="${isFruit ? "Fruit basket sorting" : "Domestic and wild animal sorting"}">
      ${isFruit ? `<div class="pl-fruit-instruction-banner"><span aria-hidden="true">🍎</span><div><strong>Sort the fruits!</strong><small>${q.prompt}</small></div><span aria-hidden="true">🍓</span></div><img class="pl-fruit-guide" src="assets/game90-fruit-guide.png" alt="" aria-hidden="true">` : `<p class="pl-instruction">${q.prompt}</p>`}
      <div class="pl-picture-sort-items" role="list" aria-label="Items to sort">${shuffle(q.items).map((item) => `<button class="pl-picture-sort-item" type="button" draggable="true" aria-pressed="false" data-picture-sort-id="${item.id}" data-picture-sort-category="${item.category}" aria-label="${item.label}"><img src="${item.image}" alt=""><b>${item.label}</b></button>`).join("")}</div>
      <div class="pl-picture-sort-baskets" role="group" aria-label="Sorting baskets">${q.categories.map((category, index) => { const tone = fruitBasketTone(category); return `<button class="pl-picture-sort-basket basket-${index} ${isFruit ? `basket-tone-${tone}` : ""}" type="button" data-picture-sort-category="${category}">${isFruit ? `<img class="pl-fruit-basket-art" src="assets/game90-basket-${tone === "red" ? "red" : "other"}.png?v=clean-basket-20261016" alt=""><span class="pl-fruit-basket-label">${category.toUpperCase()} FRUITS</span>` : `<span aria-hidden="true">${index === 0 ? "🏡" : "🌳"}</span><b>${category}</b>`}<small>Tap or drop here</small><span class="pl-picture-sort-placed" aria-live="polite"></span></button>`; }).join("")}</div>
      ${isFruit ? `<div class="pl-fruit-help"><span aria-hidden="true">☝️</span> Tap a fruit, then choose a basket — or drag it!</div>` : ""}
    </section>`;
    const place = (item, basket) => {
      if (answered || !item || item.classList.contains("is-placed")) return;
      if (item.dataset.pictureSortCategory !== basket.dataset.pictureSortCategory) {
        customTryAgain("Not that basket yet — try another one!", item);
        basket.classList.add("is-wrong-target");
        window.setTimeout(() => basket.classList.remove("is-wrong-target"), 480);
        return;
      }
      item.classList.add("is-placed");
      basket.classList.add("is-active");
      if (isFruit) {
        const placed = document.createElement("span");
        placed.className = "pl-fruit-placed-item";
        placed.innerHTML = `<img src="${item.querySelector("img").getAttribute("src")}" alt=""><b>${item.querySelector("b")?.textContent || "Fruit"}</b>`;
        basket.querySelector(".pl-picture-sort-placed")?.append(placed);
      }
      item.remove();
      selected = null;
      remaining -= 1;
      const count = Number(basket.dataset.sortedCount || 0) + 1;
      basket.dataset.sortedCount = String(count);
      basket.querySelector("small").textContent = `${count} sorted`;
      if (remaining > 0) {
        sparkleAt(basket, "snap");
        playUiEffect("snap");
        showEventFeedback("good", isFruit ? "Fruit dropped into the right basket!" : "Great sorting!", basket, 760);
      }
      if (remaining === 0) {
        if (!isFruit) finishCustomQuestion();
        else finishFruitBasketQuestion();
      }
    };
    board.querySelectorAll(".pl-picture-sort-item").forEach((item) => {
      item.addEventListener("click", () => {
        board.querySelectorAll(".pl-picture-sort-item").forEach((other) => { other.classList.remove("is-selected"); other.setAttribute("aria-pressed", "false"); });
        selected = item;
        item.classList.add("is-selected");
        item.setAttribute("aria-pressed", "true");
      });
      item.addEventListener("dragstart", (event) => {
        board.querySelectorAll(".pl-picture-sort-item").forEach((other) => { other.classList.remove("is-selected"); other.setAttribute("aria-pressed", "false"); });
        selected = item;
        item.classList.add("is-selected");
        item.setAttribute("aria-pressed", "true");
        event.dataTransfer?.setData("text/plain", item.dataset.pictureSortId);
      });
      item.addEventListener("dragend", () => {
        item.classList.remove("is-selected");
        item.setAttribute("aria-pressed", "false");
        board.querySelectorAll(".pl-picture-sort-basket").forEach((basket) => basket.classList.remove("is-drag-over"));
      });
    });
    board.querySelectorAll(".pl-picture-sort-basket").forEach((basket) => {
      basket.addEventListener("click", () => {
        if (!selected) {
          customTryAgain(isFruit ? "Choose a fruit first, then choose its matching basket." : "Choose an animal first, then choose its matching group.", basket);
          return;
        }
        place(selected, basket);
      });
      basket.addEventListener("dragover", (event) => { event.preventDefault(); basket.classList.add("is-drag-over"); });
      basket.addEventListener("dragleave", () => basket.classList.remove("is-drag-over"));
      basket.addEventListener("drop", (event) => {
        event.preventDefault();
        basket.classList.remove("is-drag-over");
        const id = event.dataTransfer?.getData("text/plain");
        place(board.querySelector(`[data-picture-sort-id="${id}"]`), basket);
      });
    });
  }

  function finishFruitBasketQuestion() {
    if (answered) return;
    answered = true;
    updateHintButton();
    totalAttempts += 1;
    score += 1;
    scoreEl.textContent = `Score: ${score}`;
    scoreEl.classList.remove("pl-score-pop");
    void scoreEl.offsetWidth;
    scoreEl.classList.add("pl-score-pop");
    const target = board.querySelector(".pl-picture-sort-baskets");
    sparkleAt(target, "snap");
    successTone("snap");
    showEventFeedback("good", "Great fruit sorting! Every fruit is in the right basket!", target, 1400);
    next.textContent = questionIndex + 1 >= game.questions.length ? "Finish Game ✓" : "Next Question ➜";
    next.hidden = false;
  }

  function renderBirdPainter(q) {
    const paintAreas = [
      ["body", "Body"], ["wing", "Wings"], ["beak", "Beak"], ["tail", "Tail"]
    ];
    const palette = [["#f64c4c","Red"],["#ff8a24","Orange"],["#ffbd33","Yellow"],["#2488f4","Blue"],["#38ad52","Green"],["#9b55dc","Purple"],["#ff71b9","Pink"]];
    const colorNames = Object.fromEntries(palette.map(([color, name]) => [color.toLowerCase(), name]));
    const targetColors = q.targetColors || {};
    const mission = paintAreas.map(([id, name]) => {
      const color = targetColors[id];
      return color ? `<span><i style="--target-color:${color}"></i>${name}: ${colorNames[color.toLowerCase()] || "Colour"}</span>` : "";
    }).join("");
    board.innerHTML = `<section class="pl-bird-painter" aria-label="Color the bird">
      <p class="pl-instruction">${q.prompt}</p>
      <div class="pl-bird-progress" aria-live="polite"><span>${q.theme || "Colour Mission"}</span><b>0 / ${paintAreas.length}</b></div>
      <div class="pl-bird-color-mission" aria-label="Target colours">${mission}</div>
      <div class="pl-bird-art-wrap"><svg class="pl-colorable-bird" viewBox="0 0 520 340" role="img" aria-label="A friendly parrot with colorable body, wings, beak and tail">
        <path d="M144 220 C78 247 48 291 37 320 C101 307 149 291 183 257Z" fill="#e7edf3" data-paint-area="tail" role="button" tabindex="0" aria-label="Color the tail" style="fill:#e7edf3"/>
        <path d="M164 204 C91 230 71 273 67 307 C122 289 170 266 198 235Z" fill="#dce6ee" data-paint-area="tail" role="button" tabindex="0" aria-label="Color the tail" style="fill:#dce6ee"/>
        <ellipse cx="250" cy="190" rx="120" ry="112" fill="#f5f0df" data-paint-area="body" role="button" tabindex="0" aria-label="Color the body" style="fill:#f5f0df"/>
        <path d="M196 147 C128 91 65 125 83 190 C97 240 168 261 234 215 C250 194 232 165 196 147Z" fill="#e7eef8" data-paint-area="wing" role="button" tabindex="0" aria-label="Color the wings" style="fill:#e7eef8"/>
        <path d="M198 156 C164 139 131 157 128 187 C144 207 177 211 210 190Z" fill="#dce8f1" data-paint-area="wing" role="button" tabindex="0" aria-label="Color the wings" style="fill:#dce8f1"/>
        <circle cx="308" cy="92" r="70" fill="#f5f0df" data-paint-area="body" role="button" tabindex="0" aria-label="Color the head" style="fill:#f5f0df"/>
        <path d="M359 91 Q424 67 404 110 Q386 139 355 117Z" fill="#eee7d7" data-paint-area="beak" role="button" tabindex="0" aria-label="Color the beak" style="fill:#eee7d7"/>
        <path d="M393 103 Q422 112 403 128 Q389 126 378 116Z" fill="#e1ddd1" data-paint-area="beak" role="button" tabindex="0" aria-label="Color the beak" style="fill:#e1ddd1"/>
        <ellipse cx="329" cy="88" rx="22" ry="27" fill="#fff"/><ellipse cx="336" cy="91" rx="11" ry="16" fill="#18344f"/><circle cx="340" cy="85" r="4" fill="#fff"/>
        <path d="M238 284 Q253 301 269 284 M290 284 Q307 301 322 284" fill="none" stroke="#c87427" stroke-width="8" stroke-linecap="round"/>
        <path d="M246 303 l-18 12 M246 303 l16 12 M305 303 l-17 12 M305 303 l16 12" stroke="#d9882b" stroke-width="7" stroke-linecap="round"/>
      </svg></div>
      <div class="pl-bird-palette" role="group" aria-label="Color palette">${palette.map(([color,name]) => `<button type="button" data-paint-color="${color}" aria-pressed="false" aria-label="Choose ${name}" style="--paint-color:${color}"></button>`).join("")}</div>
      <div class="pl-bird-region-list" role="group" aria-label="Bird parts">${paintAreas.map(([id,name]) => `<button type="button" data-paint-region="${id}" data-paint-target-color="${targetColors[id] || ""}">${name}</button>`).join("")}</div>
      <button class="pl-bird-reset" type="button">Reset Colors</button>
    </section>`;
    const painted = new Set();
    let selectedColor = "";
    const status = board.querySelector(".pl-bird-progress");
    const regions = board.querySelectorAll("[data-paint-area]");
    const applyPaint = (regionId) => {
      if (answered) return;
      if (painted.has(regionId)) return;
      const areas = board.querySelectorAll(`[data-paint-area="${regionId}"]`);
      if (!areas.length) return;
      if (!selectedColor) {
        customTryAgain("Choose a palette color first!");
        return;
      }
      const expectedColor = targetColors[regionId]?.toLowerCase();
      if (expectedColor && selectedColor.toLowerCase() !== expectedColor) {
        const regionName = paintAreas.find(([id]) => id === regionId)?.[1] || "part";
        customTryAgain(`Try ${colorNames[expectedColor]} for the ${regionName.toLowerCase()}!`);
        areas.forEach((area) => { area.classList.remove("is-paint-wrong"); void area.getBoundingClientRect(); area.classList.add("is-paint-wrong"); });
        window.setTimeout(() => areas.forEach((area) => area.classList.remove("is-paint-wrong")), 430);
        return;
      }
      areas.forEach((area) => { area.classList.remove("is-paint-wrong"); area.style.fill = selectedColor; });
      painted.add(regionId);
      board.querySelectorAll(`[data-paint-region="${regionId}"]`).forEach((button) => { button.classList.add("is-painted"); button.disabled = true; });
      areas.forEach((area) => { area.setAttribute("aria-disabled", "true"); area.setAttribute("tabindex", "-1"); });
      status.innerHTML = `Nice coloring! <b>${painted.size} / ${paintAreas.length}</b>`;
      if (painted.size === paintAreas.length) finishCustomQuestion(null, `${q.theme || "Beautiful bird"} complete! Every colour matches! 🦜🎨`);
    };
    board.querySelectorAll("[data-paint-color]").forEach((button) => button.addEventListener("click", () => {
      if (answered) return;
      selectedColor = button.dataset.paintColor;
      board.querySelectorAll("[data-paint-color]").forEach((other) => { const selected = other === button; other.classList.toggle("is-selected", selected); other.setAttribute("aria-pressed", String(selected)); });
    }));
    board.querySelectorAll("[data-paint-region]").forEach((button) => button.addEventListener("click", () => applyPaint(button.dataset.paintRegion)));
    regions.forEach((region) => {
      region.addEventListener("click", () => applyPaint(region.dataset.paintArea));
      region.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); applyPaint(region.dataset.paintArea); }
      });
    });
    board.querySelector(".pl-bird-reset").addEventListener("click", () => {
      if (answered) return;
      selectedColor = "";
      painted.clear();
      regions.forEach((region) => { region.style.fill = region.getAttribute("fill"); region.removeAttribute("aria-disabled"); region.setAttribute("tabindex", "0"); });
      board.querySelectorAll("[data-paint-region]").forEach((button) => { button.classList.remove("is-painted"); button.disabled = false; });
      board.querySelectorAll("[data-paint-color]").forEach((button) => { button.classList.remove("is-selected"); button.setAttribute("aria-pressed", "false"); });
      status.innerHTML = `<span>${q.theme || "Colour Mission"}</span><b>0 / ${paintAreas.length}</b>`;
    });
  }

  function stopVehicleSound() {
    clearTimeout(vehicleAudioTimer);
    vehicleAudioTimer = 0;
    vehicleAudioSources.forEach((source) => { try { source.stop(); } catch (_) {} });
    vehicleAudioSources = [];
    const context = vehicleAudioContext;
    vehicleAudioContext = null;
    if (context && context.state !== "closed") context.close().catch(() => {});
  }

  function playGeneratedVehicleSound(kind, button = null) {
    if (muted) {
      feedback.textContent = "Sound is off 🔇";
      feedback.className = "pl-feedback is-try";
      return;
    }
    stopVehicleSound();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      feedback.textContent = "Vehicle sound is unavailable in this browser.";
      feedback.className = "pl-feedback is-try";
      return;
    }
    try {
      const ctx = new AudioCtx();
      vehicleAudioContext = ctx;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      window.PLBackgroundMusic?.duck(1900);
      const master = ctx.createGain();
      master.gain.setValueAtTime(.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(.32, ctx.currentTime + .04);
      master.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.55);
      master.connect(ctx.destination);
      vehicleAudioSources.push(master);
      const tone = (frequency, start = 0, duration = .3, type = "sine", endFrequency = frequency, volume = .25) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), ctx.currentTime + start + duration);
        gain.gain.setValueAtTime(.0001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + start + duration);
        oscillator.connect(gain); gain.connect(master);
        oscillator.start(ctx.currentTime + start); oscillator.stop(ctx.currentTime + start + duration + .02);
        vehicleAudioSources.push(oscillator, gain);
      };
      const noise = (start = 0, duration = 1.3, volume = .18) => {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length);
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        source.buffer = buffer; filter.type = "lowpass"; filter.frequency.value = kind === "rocket" ? 420 : 720;
        gain.gain.value = volume; source.connect(filter); filter.connect(gain); gain.connect(master);
        source.start(ctx.currentTime + start); source.stop(ctx.currentTime + start + duration);
        vehicleAudioSources.push(source, filter, gain);
      };
      if (kind === "ambulance") {
        [0,.42,.84].forEach((start, index) => tone(index % 2 ? 900 : 620, start, .4, "sine", index % 2 ? 620 : 900, .24));
      } else if (kind === "fire-engine") {
        [0,.38,.76,1.14].forEach((start, index) => tone(index % 2 ? 690 : 510, start, .34, "square", index % 2 ? 650 : 550, .13));
      } else if (kind === "truck") {
        tone(105,0,1.18,"sawtooth",82,.2); tone(145,0,1.18,"square",112,.13);
      } else if (kind === "scooter") {
        [0,.2,.4,.6,.8,1].forEach((start, index) => tone(120 + index * 14,start,.24,"sawtooth",190 + index * 12,.1));
      } else if (kind === "ship") {
        tone(64,0,1.42,"sine",55,.3); tone(96,0,1.42,"triangle",82,.12);
      } else if (kind === "tractor") {
        [0,.22,.44,.66,.88,1.1].forEach((start) => tone(78,start,.2,"sawtooth",58,.15));
      } else if (kind === "rocket") {
        noise(0,1.45,.28); tone(72,0,1.45,"sawtooth",38,.17);
      } else {
        tone(220,0,.35,"sine",180,.2);
      }
      setSoundButtonPlaying(button, 1600);
      vehicleAudioTimer = window.setTimeout(() => stopVehicleSound(), 1700);
    } catch (_) {
      stopVehicleSound();
      feedback.textContent = "Tap Play Sound again 🔊";
      feedback.className = "pl-feedback is-try";
    }
  }

  function playVehicleSound(kind, button = null) {
    const sounds = {
      car:"assets/audio/vehicles/car-horn.wav",
      train:"assets/audio/vehicles/train-whistle.wav",
      airplane:"assets/audio/vehicles/airplane-engine.wav",
      "fire-engine":"assets/audio/vehicles/fire-engine.wav",
      ambulance:"assets/audio/vehicles/ambulance-siren.mp3",
      tractor:"assets/audio/vehicles/tractor-engine.wav",
      truck:"assets/audio/vehicles/truck-horn.wav",
      scooter:"assets/audio/vehicles/scooter.wav",
      ship:"assets/audio/vehicles/ship-buzz.wav",
      rocket:"assets/audio/vehicles/rocket-launcher.wav",
    };
    if (sounds[kind]) playSound(sounds[kind], null, button);
    else playGeneratedVehicleSound(kind, button);
  }

  function renderVehicleSound(q) {
    board.innerHTML = `<section class="pl-vehicle-sound" aria-label="Vehicle sound match">
      <p class="pl-instruction">${q.prompt}</p>
      <button class="pl-vehicle-play" type="button" aria-label="Play vehicle sound">🔊 <b>Play Sound</b><small>Tap to replay</small></button>
      <div class="pl-vehicle-choices" role="group" aria-label="Vehicle picture choices">${q.choices.map(([name, image]) => `<button type="button" data-answer="${name}" aria-label="${name}"><img src="${image}" alt=""><b>${name}</b></button>`).join("")}</div>
    </section>`;
    board.querySelector(".pl-vehicle-play").addEventListener("click", (event) => playVehicleSound(q.sound, event.currentTarget));
    wireAnswers(q.correct, (button) => button.classList.add("is-vehicle-picked"));
  }

  async function startCurrentGame() {
    if (!game || shell.dataset.screen !== "intro") return;
    const startButton = board.querySelector(".pl-start");
    if (startButton) {
      startButton.disabled = true;
      startButton.classList.add("is-loading");
    }
    await activePanelReady;
    if (!game || shell.dataset.screen !== "intro") return;
    renderQuestion();
  }

  function renderPuzzle(q) {
    const missingIndex = (questionIndex + 3) % puzzleCells.length;
    const choices = shuffle(puzzleCells.map((_, index) => index));
    board.innerHTML = `<section class="pl-puzzle-game"><p class="pl-instruction">Which puzzle piece fits the ${q[0]} picture? Drag it into the missing space!</p>
      <div class="pl-puzzle-picture">${puzzleBoardSvg(q[1], missingIndex)}</div>
      <div class="pl-piece-tray" role="group" aria-label="Drag a jigsaw piece to the missing space, or tap a piece">${choices.map((index, order)=>`<button class="pl-puzzle-piece" data-answer="${index}" aria-label="Puzzle piece ${order+1}" type="button" draggable="true">${puzzlePieceSvg(q[1],index)}</button>`).join("")}</div></section>`;
    feedback.classList.add("pl-feedback-puzzle");
    board.querySelector(".pl-puzzle-game").append(feedback);
    wirePuzzleDragDrop();
    wireAnswers(String(missingIndex), animatePuzzlePiece);
  }

  function wirePuzzleDragDrop() {
    const picture = board.querySelector(".pl-puzzle-picture");
    const hole = picture?.querySelector(".pl-hole-target");
    const pieces = [...board.querySelectorAll(".pl-puzzle-piece")];
    if (!picture || !hole || !pieces.length) return;

    let draggedPiece = null;
    let touchDrag = null;

    const isOverHole = (clientX, clientY) => {
      const rect = hole.getBoundingClientRect();
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    };
    const setDropReady = (ready) => picture.classList.toggle("is-drop-ready", ready);
    const clearNativeDrag = () => {
      draggedPiece?.classList.remove("is-dragging");
      draggedPiece = null;
      setDropReady(false);
    };

    pieces.forEach((piece) => {
      piece.addEventListener("dragstart", (event) => {
        if (answered) { event.preventDefault(); return; }
        draggedPiece = piece;
        piece.classList.add("is-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", piece.dataset.answer || "");
      });
      piece.addEventListener("dragend", clearNativeDrag);

      piece.addEventListener("pointerdown", (event) => {
        if (answered || event.pointerType === "mouse") return;
        touchDrag = { piece, pointerId:event.pointerId, startX:event.clientX, startY:event.clientY, moved:false, ghost:null };
        piece.setPointerCapture?.(event.pointerId);
      });
      piece.addEventListener("pointermove", (event) => {
        if (!touchDrag || touchDrag.pointerId !== event.pointerId || touchDrag.piece !== piece) return;
        const distance = Math.hypot(event.clientX - touchDrag.startX, event.clientY - touchDrag.startY);
        if (!touchDrag.moved && distance < 9) return;
        event.preventDefault();
        if (!touchDrag.moved) {
          touchDrag.moved = true;
          piece.classList.add("is-dragging");
          const ghost = piece.cloneNode(true);
          ghost.removeAttribute("data-answer");
          ghost.removeAttribute("draggable");
          ghost.className = "pl-puzzle-drag-ghost";
          document.body.appendChild(ghost);
          touchDrag.ghost = ghost;
        }
        if (touchDrag.ghost) {
          touchDrag.ghost.style.left = `${event.clientX}px`;
          touchDrag.ghost.style.top = `${event.clientY}px`;
        }
        setDropReady(isOverHole(event.clientX, event.clientY));
      });
      const finishTouchDrag = (event) => {
        if (!touchDrag || touchDrag.pointerId !== event.pointerId || touchDrag.piece !== piece) return;
        const wasMoved = touchDrag.moved;
        const droppedInHole = wasMoved && isOverHole(event.clientX, event.clientY);
        touchDrag.ghost?.remove();
        piece.classList.remove("is-dragging");
        setDropReady(false);
        touchDrag = null;
        if (!wasMoved) return;
        piece.dataset.suppressPuzzleClick = "true";
        window.setTimeout(() => delete piece.dataset.suppressPuzzleClick, 0);
        if (droppedInHole) answer(piece);
      };
      piece.addEventListener("pointerup", finishTouchDrag);
      piece.addEventListener("pointercancel", finishTouchDrag);
    });

    picture.addEventListener("dragover", (event) => {
      if (!draggedPiece || answered) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setDropReady(isOverHole(event.clientX, event.clientY));
    });
    picture.addEventListener("dragleave", (event) => {
      if (!picture.contains(event.relatedTarget)) setDropReady(false);
    });
    picture.addEventListener("drop", (event) => {
      event.preventDefault();
      const source = draggedPiece;
      const droppedInHole = isOverHole(event.clientX, event.clientY);
      clearNativeDrag();
      if (source && droppedInHole) answer(source);
    });
  }

  function renderLetter(q) {
    board.innerHTML = `<section class="pl-letter-game"><p class="pl-instruction">Which letter does this word start with?</p><div class="pl-main-image pl-letter-image"><img src="${q[1]}" alt="Picture clue" decoding="async"></div>
      <div class="pl-choice-grid pl-letter-grid" role="group" aria-label="Choose the first letter from six choices">${letterChoices(q[0][0], 5).map(x=>`<button data-answer="${x}" aria-label="Letter ${x}" type="button">${x}</button>`).join("")}</div></section>`;
    wireAnswers(q[0][0]);
  }

  function renderSoundImage(q) {
    board.innerHTML = `<section class="pl-sound-image-game"><p class="pl-instruction">Look and listen. What is it?</p>
      <div class="pl-sound-image-card"><div class="pl-sound-image-visual"><img src="${q[1]}" alt="${q[0]} picture clue" decoding="async"></div><button class="pl-sound-replay" type="button" aria-label="Play ${q[0]} sound">🔊 <span>Play Sound</span></button></div>
      <div class="pl-choice-grid pl-sound-choice-grid" role="group" aria-label="Choose the matching name">${wordChoices(q[0]).map(x=>`<button data-answer="${x}" type="button">${x}</button>`).join("")}</div></section>`;
    board.querySelector(".pl-sound-replay").addEventListener("click", (event) => playSound(q[2], null, event.currentTarget));
    wireAnswers(q[0]);
  }

  function renderAnimalSound(q) {
    const choices = imageChoices(q);
    board.innerHTML = `<p class="pl-instruction">Tap the speaker. Which animal makes this sound?</p><button class="pl-big-speaker" type="button" aria-label="Play animal sound">🔊 <span>Play Animal Sound</span></button>
      <div class="pl-choice-grid pl-animal-grid">${choices.map(c=>`<button data-answer="${c[0]}" type="button"><img src="${c[1]}" alt="${c[0]}"><b>${c[0]}</b></button>`).join("")}</div>`;
    board.querySelector(".pl-big-speaker").addEventListener("click", (event) => playSound(q[2], null, event.currentTarget));
    wireAnswers(q[0]);
  }

  function renderLetters(target) {
    if (game.type === "catch") {
      renderCatchLetters(target);
      return;
    }
    const choices = letterChoices(target);
    const balloon = game.type === "pop";
    if (balloon) {
      board.innerHTML = `<section class="pl-pop-game" aria-label="Pop the correct letter">
        <div class="pl-pop-target"><span class="pl-pop-target-label">Pop the letter</span><span class="pl-pop-target-letter" aria-label="Target letter ${target}">${target}</span><span class="pl-pop-target-sparkles" aria-hidden="true">✦ ✦</span></div>
        <div class="pl-floating-letters is-balloons" role="group" aria-label="Choose a letter bubble">${choices.map((x,i)=>`<button style="--i:${i}" data-answer="${x}" aria-label="Pop letter ${x}" type="button"><span>${x}</span></button>`).join("")}</div>
      </section>`;
    } else {
      board.innerHTML = `<p class="pl-instruction">Catch the letter <strong>${target}</strong></p>
        <div class="pl-floating-letters" role="group" aria-label="Catch the target letter">${choices.map((x,i)=>`<button style="--i:${i}" data-answer="${x}" aria-label="Catch letter ${x}" type="button"><span>${x}</span></button>`).join("")}</div>`;
    }
    wireAnswers(target, (btn) => btn.classList.add(balloon ? "is-popped" : "is-caught"));
  }

  function renderCatchLetters(target) {
    const choices = [target, ...catchChoices(target).filter((letter) => letter !== target)];
    const slots = [
      [18, 22], [50, 20], [82, 22],
      [18, 58], [50, 56], [82, 58]
    ].slice(0, choices.length);
    const bubbles = choices.map((letter, index) => {
      const [left, top] = slots[index];
      const moveX = Math.round((Math.random() - .5) * 20);
      const moveY = Math.round((Math.random() - .5) * 16);
      const moveX2 = Math.round((Math.random() - .5) * 22);
      const moveY2 = Math.round((Math.random() - .5) * 18);
      const duration = (3.8 + Math.random() * 1.7).toFixed(2);
      const delay = (-Math.random() * 2.5).toFixed(2);
      const rotation = Math.round((Math.random() - .5) * 12);
      const rotation2 = Math.round((Math.random() - .5) * 18);
      const rotation3 = Math.round((Math.random() - .5) * 14);
      const style = `--left:${left}%;--top:${top}%;--move-x:${moveX}px;--move-y:${moveY}px;--move-x2:${moveX2}px;--move-y2:${moveY2}px;--rotation:${rotation}deg;--rotation2:${rotation2}deg;--rotation3:${rotation3}deg;--duration:${duration}s;--delay:${delay}s;--i:${index}`;
      return `<button class="pl-catch-bubble" style="${style}" data-answer="${letter}" aria-label="Catch letter ${letter}" type="button"><span>${letter}</span></button>`;
    }).join("");
    board.innerHTML = `<section class="pl-catch-game" aria-label="Catch the target letter">
      <div class="pl-catch-target"><span>Catch the letter</span><strong aria-label="Target letter ${target}">${target}</strong></div>
      <div class="pl-catch-arena" role="group" aria-label="Moving letters">${bubbles}</div>
    </section>`;
    wireAnswers(target, (btn) => btn.classList.add("is-caught"));
  }

  function customTryAgain(message = "Try Again!", button = null, soundEffect = "retry") {
    totalAttempts += 1;
    wrongAttempts += 1;
    questionWrongAttempts += 1;
    updateHintButton();
    saveActiveProgress();
    if (button) {
      button.classList.remove("is-wrong");
      void button.offsetWidth;
      button.classList.add("is-wrong");
      window.setTimeout(() => button.classList.remove("is-wrong"), 460);
    }
    playUiEffect(soundEffect);
    showEventFeedback("try", message || feedbackProfile()[1], button, 950);
  }

  function finishCustomQuestion(effect = null, message = "Great Job! 🎉 ⭐") {
    if (answered) return;
    answered = true;
    updateHintButton();
    totalAttempts += 1;
    score += 1;
    scoreEl.textContent = `Score: ${score}`;
    scoreEl.classList.remove("pl-score-pop");
    void scoreEl.offsetWidth;
    scoreEl.classList.add("pl-score-pop");
    const eventTarget = document.activeElement?.closest?.("button,[role='button']") || null;
    const profile = feedbackProfile();
    sparkleAt(eventTarget, profile[2]);
    successTone(profile[2]);
    const completedQuestion = questionIndex;
    Promise.resolve(effect?.()).then(() => {
      if (paused || shell.hidden || questionIndex !== completedQuestion || !answered) return;
      showEventFeedback("good", message === "Great Job! 🎉 ⭐" ? profile[0] : message, eventTarget, 1100);
      advanceTimer = window.setTimeout(() => {
        if (paused || shell.hidden || questionIndex !== completedQuestion || !answered) return;
        if (++questionIndex >= game.questions.length) showComplete();
        else renderQuestion();
      }, 1300);
    });
  }

  function renderShape(q) {
    const shapeData = [
      ["CIRCLE", "circle", "●"], ["TRIANGLE", "triangle", "▲"],
      ["SQUARE", "square", "■"], ["STAR", "star", "★"]
    ];
    const order = q.targetOrder || shapeData.map((item) => item[0]);
    const pieces = shuffle(shapeData);
    board.innerHTML = `<section class="pl-shape-game" aria-label="Shape matching game">
      <p class="pl-instruction">Drag each shape to its matching outline!</p>
      <div class="pl-shape-board" role="group" aria-label="Shape outlines">${order.map((name) => `<button class="pl-shape-target target-${name.toLowerCase()}" data-shape-target="${name}" type="button" aria-label="${name} outline"></button>`).join("")}</div>
      <div class="pl-shape-tray" role="group" aria-label="Draggable shapes">${pieces.map(([name, cls, icon]) => `<button class="pl-shape-piece piece-${cls}" data-shape="${name}" draggable="true" type="button" aria-label="${name}">${icon}</button>`).join("")}</div>
    </section>`;
    let selected = null;
    const place = (piece, target) => {
      if (answered || !piece || !target || target.classList.contains("is-filled")) return;
      if (piece.dataset.shape !== target.dataset.shapeTarget) {
        customTryAgain("Try Again — match the shape!", piece, "shape-wrong");
        return;
      }
      target.classList.add("is-filled", `filled-${piece.dataset.shape.toLowerCase()}`);
      target.textContent = piece.textContent;
      piece.remove();
      selected = null;
      if (!board.querySelector(".pl-shape-piece")) finishCustomQuestion();
      else {
        sparkleAt(target, "snap");
        playUiEffect("shape-correct");
        showEventFeedback("good", "Perfect shape match!", target, 760);
      }
    };
    board.querySelectorAll(".pl-shape-piece").forEach((piece) => {
      piece.addEventListener("click", () => {
        board.querySelectorAll(".pl-shape-piece").forEach((other) => other.classList.remove("is-selected"));
        selected = piece; piece.classList.add("is-selected");
      });
      piece.addEventListener("dragstart", (event) => {
        selected = piece; piece.classList.add("is-selected");
        event.dataTransfer?.setData("text/plain", piece.dataset.shape);
      });
    });
    board.querySelectorAll(".pl-shape-target").forEach((target) => {
      target.addEventListener("click", () => place(selected, target));
      target.addEventListener("dragover", (event) => event.preventDefault());
      target.addEventListener("drop", (event) => {
        event.preventDefault();
        place(selected || board.querySelector(`[data-shape="${event.dataTransfer?.getData("text/plain")}"]`), target);
      });
    });
  }

  function renderAnimalAudio(q) {
    const choices = shuffle(q.choices);
    const duration = difficulty === "easy" ? 18 : difficulty === "hard" ? 8 : 12;
    board.innerHTML = `<section class="pl-animal-audio-game" aria-label="Animal sounds game">
      <p class="pl-instruction">Sound Safari: which animal makes this sound?</p>
      <div class="pl-animal-quiz-meta" aria-label="Animal clues"><span>🏡 Habitat: <b>${q.habitat}</b></span><span>🎵 Call: <b>${q.call}</b></span></div>
      <div class="pl-animal-quiz-timer" role="timer" aria-label="${duration} seconds remaining"><span></span><b>${duration}s</b></div>
      <button class="pl-audio-play" type="button" aria-label="Play animal sound">🔊 <span>Play Animal Sound</span></button>
      <div class="pl-animal-choice-grid" role="group" aria-label="Animal choices">${choices.map((name) => `<button data-answer="${name}" type="button" aria-label="Choose ${name}">${name}</button>`).join("")}</div>
      <p class="pl-animal-quiz-fact" aria-live="polite">Choose correctly to reveal an animal fact.</p>
    </section>`;
    const playButton = board.querySelector(".pl-audio-play");
    const timer = board.querySelector(".pl-animal-quiz-timer");
    const timerText = timer.querySelector("b");
    const fact = board.querySelector(".pl-animal-quiz-fact");
    let remaining = duration;
    let expired = false;
    const updateTimer = () => {
      const ratio = Math.max(0, remaining / duration);
      timer.style.setProperty("--quiz-time", `${ratio * 100}%`);
      timerText.textContent = `${Math.ceil(remaining)}s`;
      timer.setAttribute("aria-label", `${Math.ceil(remaining)} seconds remaining`);
    };
    stopAnimalQuizTimer();
    updateTimer();
    animalQuizTimer = window.setInterval(() => {
      if (paused || answered || shell.hidden) return;
      remaining = Math.max(0, remaining - .25);
      updateTimer();
      if (remaining > 0 || expired) return;
      expired = true;
      stopAnimalQuizTimer();
      timer.classList.add("is-expired");
      customTryAgain("Time's up! Use the habitat clue and try again.");
    }, 250);
    playButton.addEventListener("click", (event) => playSound(q.sound, null, event.currentTarget));
    wireAnswers(q.correct, () => {
      stopAnimalQuizTimer();
      fact.textContent = q.fact;
      fact.classList.add("is-revealed");
    });
  }

  function stopAnimalQuizTimer() {
    window.clearInterval(animalQuizTimer);
    animalQuizTimer = 0;
  }

  function renderCountMatch(q) {
    const groups = shuffle(q.groupCounts || [q.count]);
    const singularLabel = q.label.toLowerCase();
    const pluralLabel = singularLabel.endsWith("y")
      ? `${singularLabel.slice(0, -1)}ies`
      : `${singularLabel}s`;
    const objectLabel = q.count === 1 ? singularLabel : pluralLabel;
    board.innerHTML = `<section class="pl-count-match-game" aria-label="Count and match game">
      <p class="pl-instruction">Which group has exactly this many ${objectLabel}?</p>
      <div class="pl-count-target-banner" aria-label="Target number ${q.count}"><span>Match</span><strong>${q.count}</strong><span>to a group</span></div>
      <div class="pl-count-group-grid" role="group" aria-label="Object groups">${groups.map((count, groupIndex) => `<button data-answer="${count}" type="button" aria-label="Group ${groupIndex + 1} with ${count} ${count === 1 ? singularLabel : pluralLabel}"><span>${Array.from({length:count}, () => `<img src="${q.image}" alt="" loading="lazy" decoding="async">`).join("")}</span><b>Group ${groupIndex + 1}</b></button>`).join("")}</div>
    </section>`;
    wireAnswers(String(q.count), (button) => button.classList.add("is-matched-group"));
  }

  function renderJigsaw(q) {
    const positions = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];
    const pieceOrder = shuffle([0, 1, 2, 3]);
    const cells = positions.map((_, index) => `<button class="pl-jigsaw-cell is-hole" data-jigsaw-cell="${index}" type="button" aria-label="Empty puzzle space ${index + 1}"><span>${index + 1}</span></button>`).join("");
    const pieces = pieceOrder.map((index) => `<button class="pl-jigsaw-piece" draggable="true" data-answer="${index}" data-jigsaw-piece="${index}" type="button" aria-label="Puzzle piece ${index + 1}" style="background-image:url('${q.image}');background-position:${positions[index]}"><span>${index + 1}</span></button>`).join("");
    board.innerHTML = `<section class="pl-jigsaw-game" aria-label="Jigsaw puzzle game">
      <p class="pl-instruction">Build the ${q.label.toLowerCase()} picture — tap or drag every piece into its matching space!</p>
      <div class="pl-jigsaw-workspace">
        <div class="pl-jigsaw-board" role="group" aria-label="Empty four-piece ${q.label} puzzle">${cells}</div>
        <div class="pl-jigsaw-tray" role="group" aria-label="Shuffled puzzle pieces">${pieces}</div>
      </div>
      <p class="pl-jigsaw-progress" aria-live="polite"><b>0</b> / 4 pieces placed</p>
    </section>`;
    let selectedPiece = null;
    const placed = new Set();
    const pieceButtons = [...board.querySelectorAll(".pl-jigsaw-piece")];
    const setSelectedPiece = (piece) => {
      if (!piece || piece.disabled) return;
      pieceButtons.forEach((candidate) => candidate.classList.toggle("is-selected", candidate === piece));
      selectedPiece = piece;
    };
    const updateHintTarget = () => {
      const nextPiece = pieceButtons.find((piece) => !piece.disabled);
      activeCorrect = nextPiece?.dataset.jigsawPiece || "";
    };
    const placePiece = (piece, cell) => {
      if (answered || !piece || !cell || piece.disabled || cell.disabled) return;
      const pieceIndex = Number(piece.dataset.jigsawPiece);
      const cellIndex = Number(cell.dataset.jigsawCell);
      if (pieceIndex !== cellIndex) {
        customTryAgain("That piece belongs in another space!", piece);
        return;
      }
      placed.add(pieceIndex);
      cell.style.setProperty("--jigsaw-filled-image", `url('${q.image}')`);
      cell.style.setProperty("--jigsaw-position", positions[cellIndex]);
      cell.classList.add("is-filled");
      cell.disabled = true;
      cell.innerHTML = `<span class="pl-sr-only">Piece ${cellIndex + 1} placed</span>`;
      piece.disabled = true;
      piece.classList.remove("is-selected");
      piece.classList.add("is-snapped");
      selectedPiece = null;
      board.querySelector(".pl-jigsaw-progress b").textContent = String(placed.size);
      playUiEffect("match");
      updateHintTarget();
      if (placed.size === positions.length) {
        activeCorrect = "";
        finishCustomQuestion(() => board.querySelector(".pl-jigsaw-board")?.classList.add("is-complete"), `${q.label} puzzle complete! 🎉`);
      }
    };
    pieceButtons.forEach((piece) => {
      piece.addEventListener("click", (event) => { event.stopPropagation(); setSelectedPiece(piece); });
      piece.addEventListener("dragstart", (event) => {
        setSelectedPiece(piece);
        event.dataTransfer?.setData("text/plain", piece.dataset.jigsawPiece);
      });
    });
    board.querySelectorAll(".pl-jigsaw-cell").forEach((cell) => {
      cell.addEventListener("click", (event) => { event.stopPropagation(); placePiece(selectedPiece, cell); });
      cell.addEventListener("dragover", (event) => event.preventDefault());
      cell.addEventListener("drop", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const draggedIndex = event.dataTransfer?.getData("text/plain");
        const piece = pieceButtons.find((candidate) => candidate.dataset.jigsawPiece === draggedIndex);
        placePiece(piece, cell);
      });
    });
    updateHintTarget();
  }

  function renderDifference(q) {
    const hotspots = q.differences.map((difference) => `<button class="pl-difference-hotspot" data-diff="${difference.id}" style="left:${difference.left}%;top:${difference.top}%" aria-label="Find the extra ${difference.label}" type="button"><span aria-hidden="true">${difference.symbol || "★"}</span></button>`).join("");
    board.innerHTML = `<section class="pl-difference-game" aria-label="Find the difference game">
      <p class="pl-instruction">Tap all ${q.differences.length} differences!</p>
      <div class="pl-difference-pair"><div class="pl-difference-panel is-original"><span class="pl-difference-label">Original</span><img src="${q.image}" alt="Original picture"></div><div class="pl-difference-panel is-target"><span class="pl-difference-label">Changed</span><img src="${q.image}" alt="Changed picture">${hotspots}</div></div>
      <p class="pl-difference-count">Differences found: <b>0</b> / ${q.differences.length}</p>
    </section>`;
    const found = new Set();
    const original = board.querySelector(".pl-difference-panel.is-original");
    const targetPanel = board.querySelector(".pl-difference-panel.is-target");
    board.querySelectorAll(".pl-difference-hotspot").forEach((spot) => spot.addEventListener("click", (event) => {
      event.stopPropagation();
      if (answered || found.has(spot.dataset.diff)) return;
      found.add(spot.dataset.diff); spot.classList.add("is-found");
      const marker = document.createElement("span");
      marker.className = "pl-difference-found-marker";
      marker.style.left = spot.style.left;
      marker.style.top = spot.style.top;
      marker.textContent = "✓";
      marker.setAttribute("aria-hidden", "true");
      original.append(marker);
      playUiEffect("match");
      board.querySelector(".pl-difference-count b").textContent = String(found.size);
      if (found.size >= q.differences.length) finishCustomQuestion(() => board.querySelector(".pl-difference-pair")?.classList.add("is-complete"));
    }));
    targetPanel.addEventListener("click", (event) => {
      if (answered || event.target.closest(".pl-difference-hotspot")) return;
      customTryAgain("No change there yet — compare both pictures carefully!", targetPanel);
    });
  }

  function renderShadow(q) {
    const [correct, image, names] = q;
    const assets = {
      LION:"assets/animals/wild/lion.svg", ELEPHANT:"assets/animals/wild/elephant.svg", GIRAFFE:"assets/animals/wild/giraffe.svg", ZEBRA:"assets/animals/wild/zebra.svg", TIGER:"assets/animals/wild/tiger.svg", DOG:"assets/animals/domestic/dog.svg", CAT:"assets/animals/domestic/cat.svg", RABBIT:"assets/animals/domestic/rabbit.svg", SHEEP:"assets/animals/domestic/sheep.svg", APPLE:"assets/fruits-transparent/apple.svg", BANANA:"assets/fruits-transparent/banana.svg", ORANGE:"assets/fruits-transparent/orange.svg", PEAR:"assets/fruits-transparent/pear.svg", BUTTERFLY:"assets/insects/butterfly.svg", BEE:"assets/insects/honey-bee.svg", LADYBUG:"assets/insects/ladybug.svg", ANT:"assets/insects/ant.svg", TRAIN:"assets/category-packs/transport/train.svg", CAR:"assets/category-packs/transport/car.svg", TRUCK:"assets/category-packs/transport/truck.svg", TRACTOR:"assets/category-packs/transport/tractor-2.svg", FISH:"assets/animals/water/fish.svg", CRAB:"assets/animals/water/crab.svg", SHARK:"assets/animals/water/shark.svg", TURTLE:"assets/animals/water/turtle.svg", HORSE:"assets/animals/domestic/horse.svg", SUNFLOWER:"assets/category-packs/things/sunflower.svg", ROCK:"assets/category-packs/things/rock-2.svg", HOUSE:"assets/category-packs/things/house.svg"
    };
    board.innerHTML = `<section class="pl-shadow-game" aria-label="Shadow matching game"><p class="pl-instruction">Which shadow matches this picture?</p><div class="pl-shadow-clue"><img src="${image}" alt="${correct}"><b>${correct}</b></div><div class="pl-shadow-grid" role="group" aria-label="Shadow choices">${shuffle(names).map((name) => `<button data-answer="${name}" type="button" aria-label="${name} shadow"><img src="${assets[name] || image}" alt="${name} shadow"><span>${name}</span></button>`).join("")}</div></section>`;
    wireAnswers(correct);
  }

  function renderMaze(q) {
    const layout = q.layout;
    const rows = layout.length;
    const cols = layout[0].length;
    let position = { row: layout.findIndex((line) => line.includes("S")), col: layout[layout.findIndex((line) => line.includes("S"))].indexOf("S") };
    const goal = { row: layout.findIndex((line) => line.includes("G")), col: layout[layout.findIndex((line) => line.includes("G"))].indexOf("G") };
    board.innerHTML = `<section class="pl-maze-game" aria-label="Maze adventure" tabindex="0"><p class="pl-instruction">Guide the explorer to the treasure!</p><div class="pl-maze-grid" style="--maze-cols:${cols}" role="application" aria-label="Jungle maze">${layout.flatMap((line, row) => [...line].map((cell, col) => `<span class="pl-maze-cell ${cell === "#" ? "is-wall" : ""}" data-row="${row}" data-col="${col}"></span>`)).join("")}</div><div class="pl-maze-controls" aria-label="Maze controls"><button data-move="up" type="button">▲</button><button data-move="left" type="button">◀</button><button data-move="down" type="button">▼</button><button data-move="right" type="button">▶</button></div></section>`;
    const maze = board.querySelector(".pl-maze-game");
    const draw = () => board.querySelectorAll(".pl-maze-cell").forEach((cell) => {
      const row = Number(cell.dataset.row), col = Number(cell.dataset.col), value = layout[row][col];
      cell.classList.toggle("is-player", row === position.row && col === position.col);
      cell.classList.toggle("is-goal", value === "G");
      cell.textContent = row === position.row && col === position.col ? "🧒" : value === "G" ? "💎" : "";
    });
    const move = (direction) => {
      if (answered) return;
      const delta = {up:[-1,0], down:[1,0], left:[0,-1], right:[0,1]}[direction];
      const nextRow = position.row + delta[0], nextCol = position.col + delta[1];
      if (nextRow < 0 || nextCol < 0 || nextRow >= rows || nextCol >= cols || layout[nextRow][nextCol] === "#") {
        maze.classList.remove("is-bumped"); void maze.offsetWidth; maze.classList.add("is-bumped"); return;
      }
      position = {row:nextRow, col:nextCol}; draw();
      if (position.row === goal.row && position.col === goal.col) finishCustomQuestion(() => maze.classList.add("is-complete"), "Treasure found! 🎉 ⭐");
    };
    maze.addEventListener("keydown", (event) => { const map = {ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"}; if (map[event.key]) { event.preventDefault(); move(map[event.key]); } });
    let touchStart = null;
    maze.addEventListener("touchstart", (event) => {
      const touch = event.changedTouches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    maze.addEventListener("touchend", (event) => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    }, { passive: true });
    board.querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => move(button.dataset.move)));
    draw(); maze.focus({preventScroll:true});
  }

  function renderPattern(q) {
    const symbols = {
      CIRCLE: ["circle", "●"], TRIANGLE: ["triangle", "▲"], SQUARE: ["square", "■"], STAR: ["star", "★"],
      RED: ["red", "●"], BLUE: ["blue", "●"], GREEN: ["green", "●"], YELLOW: ["yellow", "●"]
    };
    board.innerHTML = `<section class="pl-pattern-game" aria-label="Pattern sequence game">
      <p class="pl-instruction">What comes next in the pattern?</p>
      <div class="pl-pattern-sequence" role="img" aria-label="Pattern with one missing item">${q.sequence.map(([name, className, icon]) => `<span class="pl-pattern-token token-${className}">${icon}</span>`).join("")}</div>
      <div class="pl-pattern-choices" role="group" aria-label="Pattern choices">${shuffle(q.choices).map((choice) => { const item = symbols[choice] || ["circle", "●"]; return `<button class="pl-pattern-choice token-${item[0]}" data-answer="${choice}" type="button" aria-label="${choice}">${item[1]}<small>${choice}</small></button>`; }).join("")}</div>
    </section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-pattern-answer"));
  }

  function renderCandyCount(q) {
    let selected = null;
    const choices = shuffle([q.count, q.count - 1, q.count + 1, q.count - 2, q.count + 2]
      .filter((value, index, values) => value >= 1 && value <= 10 && values.indexOf(value) === index)
      .slice(0, 4));
    board.innerHTML = `<section class="pl-candy-count-game" aria-label="Candy counting game">
      <p class="pl-instruction">Count the candies, then place the right number in the basket!</p>
      <div class="pl-candy-count-scene"><div class="pl-candy-pile" aria-label="${q.count} candies">${q.candies.map((candy) => `<span>${candy}</span>`).join("")}</div><button class="pl-candy-basket" type="button" aria-label="Candy answer basket">🧺<b>Drag number here</b></button></div>
      <div class="pl-candy-numbers" role="group" aria-label="Candy number choices">${choices.map((number) => `<button class="pl-candy-number" data-candy-number="${number}" draggable="true" type="button" aria-label="${number}">${number}</button>`).join("")}</div>
    </section>`;
    const basket = board.querySelector(".pl-candy-basket");
    const place = (button) => {
      if (answered || !button) return;
      const value = Number(button.dataset.candyNumber);
      if (value !== q.count) { customTryAgain("Try Again — count carefully!", button); return; }
      basket.classList.add("is-filled"); basket.querySelector("b").textContent = `${value} candies!`;
      finishCustomQuestion(() => button.classList.add("is-placed"));
    };
    board.querySelectorAll(".pl-candy-number").forEach((button) => {
      button.addEventListener("click", () => { selected = button; board.querySelectorAll(".pl-candy-number").forEach((other) => other.classList.remove("is-selected")); button.classList.add("is-selected"); });
      button.addEventListener("dragstart", (event) => { selected = button; event.dataTransfer?.setData("text/plain", button.dataset.candyNumber); });
    });
    basket.addEventListener("click", () => place(selected));
    basket.addEventListener("dragover", (event) => event.preventDefault());
    basket.addEventListener("drop", (event) => { event.preventDefault(); place(selected || board.querySelector(`[data-candy-number="${event.dataTransfer?.getData("text/plain")}"]`)); });
  }

  function renderFlowerCount(q) {
    const petalRound = q.mode === "petals";
    const target = petalRound ? q.petals : q.count;
    const choices = shuffle([target, target - 1, target + 1, target - 2, target + 2]
      .filter((value, index, values) => value >= 1 && value <= 10 && values.indexOf(value) === index)
      .slice(0, 4));
    const visual = petalRound
      ? `<div class="pl-petal-wheel" role="img" aria-label="A flower with ${q.petals} petals">${Array.from({length:q.petals}, (_, index) => `<i style="--petal-index:${index};--petal-count:${q.petals}"></i>`).join("")}<b></b></div>`
      : Array.from({length:q.count}, (_, index) => `<span class="pl-count-flower flower-${index % 4}">${q.flower}</span>`).join("");
    board.innerHTML = `<section class="pl-flower-count-game" aria-label="Flower counting game">
      <p class="pl-instruction">${petalRound ? "How many petals are on this flower?" : "How many flowers can you count?"}</p>
      <div class="pl-flower-field ${petalRound ? "is-petal-round" : "is-flower-round"}" aria-label="${target} ${petalRound ? "petals" : "flowers"}">${visual}</div>
      <div class="pl-flower-choices" role="group" aria-label="Flower number choices">${choices.map((number) => `<button data-answer="${number}" type="button">${number}</button>`).join("")}</div>
    </section>`;
    wireAnswers(String(target), (button) => {
      button.classList.add("is-flower-picked");
      board.querySelector(".pl-flower-field")?.classList.add("is-counted");
    });
  }

  function renderBuildHouse(q) {
    let selected = null;
    let buildStep = 0;
    const pieces = shuffle(q.pieces);
    board.innerHTML = `<section class="pl-build-house-game" aria-label="Build a house game">
      <p class="pl-instruction"><strong>${q.theme || "Happy house"}</strong>: drag or tap each shape into its matching spot!</p>
      <div class="pl-house-progress" aria-live="polite"><span>Build step <b>1</b> / ${q.pieces.length}</span><strong>${q.pieces[0].label}</strong></div>
      <div class="pl-house-board" role="group" aria-label="House shape targets">${q.pieces.map((piece) => `<button class="pl-house-slot slot-${piece.kind}" data-house-slot="${piece.kind}" type="button" aria-label="${piece.label} spot"><span>${piece.kind === "roof" ? "▲" : ""}</span></button>`).join("")}</div>
      <div class="pl-house-pieces" role="group" aria-label="House pieces">${pieces.map((piece) => `<button class="pl-house-piece piece-${piece.kind}" data-house-kind="${piece.kind}" draggable="true" type="button" aria-label="${piece.label}">${piece.icon}<small>${piece.label}</small></button>`).join("")}</div>
    </section>`;
    const progress = board.querySelector(".pl-house-progress");
    const selectPiece = (piece) => {
      if (!piece || piece.disabled) return;
      selected = piece;
      board.querySelectorAll(".pl-house-piece").forEach((other) => other.classList.toggle("is-selected", other === piece));
    };
    const place = (piece, target) => {
      if (answered || !piece || !target || target.classList.contains("is-filled")) return;
      const pieceKind = String(piece.getAttribute("data-house-kind") || "").trim();
      const slotKind = String(target.getAttribute("data-house-slot") || "").trim();
      const expected = q.pieces[buildStep];
      if (pieceKind !== expected.kind) { customTryAgain(`Build ${expected.label.toLowerCase()} next!`, piece); return; }
      if (pieceKind !== slotKind) { customTryAgain("Try Again — match the house shape!", piece); return; }
      const source = q.pieces.find((item) => item.kind === pieceKind);
      target.classList.add("is-filled"); target.innerHTML = `<b>${source.icon}</b>`; piece.remove(); selected = null; buildStep += 1;
      if (buildStep >= q.pieces.length) {
        activeCorrect = "";
        progress.innerHTML = `<span>Blueprint complete</span><strong>${q.theme || "Happy house"} ready!</strong>`;
        finishCustomQuestion(() => board.querySelector(".pl-house-board")?.classList.add("is-complete"), "House built perfectly! 🏠 ⭐");
        return;
      }
      const nextPiece = q.pieces[buildStep];
      activeCorrect = nextPiece.kind;
      progress.querySelector("b").textContent = String(buildStep + 1);
      progress.querySelector("strong").textContent = nextPiece.label;
    };
    board.querySelectorAll(".pl-house-piece").forEach((piece) => {
      piece.addEventListener("click", () => selectPiece(piece));
      piece.addEventListener("dragstart", (event) => { selectPiece(piece); event.dataTransfer?.setData("text/plain", piece.dataset.houseKind); });
    });
    board.querySelectorAll(".pl-house-slot").forEach((target) => {
      target.addEventListener("click", () => place(selected || board.querySelector(".pl-house-piece.is-selected"), target));
      target.addEventListener("dragover", (event) => event.preventDefault());
      target.addEventListener("drop", (event) => { event.preventDefault(); place(selected || board.querySelector(`[data-house-kind="${event.dataTransfer?.getData("text/plain")}"]`), target); });
    });
    activeCorrect = q.pieces[0].kind;
  }

  function renderShapeRocket(q) {
    const icons = {CIRCLE:"●", TRIANGLE:"▲", SQUARE:"■", STAR:"★", DIAMOND:"◆"};
    const choices = shuffle(q.choices);
    const sequence = q.sequence || [];
    let missionStep = 0;
    board.innerHTML = `<section class="pl-shape-rocket-game" aria-label="Shape rocket game">
      <p class="pl-instruction">Rocket pilot: collect <strong data-rocket-target>${sequence[0]}</strong> next!</p>
      <div class="pl-rocket-mission" aria-label="Shape mission sequence"><span>Flight path</span><div>${sequence.map((shape, index) => `<b class="${index === 0 ? "is-current" : ""}" data-rocket-step="${index}" title="${shape}">${icons[shape]}</b>`).join("")}</div><small><em>0</em> / ${sequence.length} collected</small></div>
      <div class="pl-rocket-arena" role="group" aria-label="Moving shape collectibles"><span class="pl-rocket-ship" aria-hidden="true">🚀</span>${choices.map((shape, index) => `<button class="pl-rocket-shape rocket-${shape.toLowerCase()}" style="--i:${index}" data-rocket-shape="${shape}" type="button" aria-label="Collect ${shape}">${icons[shape] || "◆"}</button>`).join("")}</div>
    </section>`;
    const targetLabel = board.querySelector("[data-rocket-target]");
    const progress = board.querySelector(".pl-rocket-mission small em");
    board.querySelectorAll(".pl-rocket-shape").forEach((button) => button.addEventListener("click", () => {
      if (answered || button.disabled) return;
      const expected = sequence[missionStep];
      if (button.dataset.rocketShape !== expected) { customTryAgain(`Find ${expected.toLowerCase()} next!`, button); return; }
      button.disabled = true;
      button.classList.add("is-collected");
      board.querySelector(`[data-rocket-step="${missionStep}"]`)?.classList.replace("is-current", "is-done");
      missionStep += 1;
      progress.textContent = String(missionStep);
      playUiEffect("match");
      if (missionStep >= sequence.length) {
        activeCorrect = "";
        targetLabel.textContent = "MISSION COMPLETE";
        finishCustomQuestion(() => board.querySelector(".pl-rocket-ship")?.classList.add("is-launched"), "Shape flight complete! 🚀 ⭐");
        return;
      }
      activeCorrect = sequence[missionStep];
      targetLabel.textContent = activeCorrect;
      board.querySelector(`[data-rocket-step="${missionStep}"]`)?.classList.add("is-current");
    }));
    activeCorrect = sequence[0] || "";
  }

  function renderColorSplash(q) {
    const colors = {RED:"#ed3347", YELLOW:"#f6bf20", BLUE:"#249bea", GREEN:"#4fca4f", PURPLE:"#9658df"};
    const matching = q.items.filter((item) => item.color === q.target);
    const found = new Set();
    const positions = [[9,15],[38,11],[70,17],[18,48],[49,43],[76,52],[37,70],[66,72]];
    const positionedItems = shuffle(q.items).map((item, index) => ({item, position:positions[index % positions.length], rotation:((index * 17) % 19) - 9}));
    board.innerHTML = `<section class="pl-color-splash-game" aria-label="Color splash game">
      <p class="pl-instruction">Find <strong class="color-word-${q.target.toLowerCase()}">${q.target}</strong> objects!</p>
      <div class="pl-splash-arena" role="group" aria-label="Colorful objects">${positionedItems.map(({item,position,rotation}, index) => `<button class="pl-splash-object splash-${item.color.toLowerCase()}" style="--i:${index};--splash-left:${position[0]}%;--splash-top:${position[1]}%;--splash-rotation:${rotation}deg" data-splash-id="${item.id}" data-splash-color="${item.color}" type="button" aria-label="${item.color} object">${item.icon}</button>`).join("")}</div>
      <p class="pl-splash-count">Found: <b>0</b> / ${matching.length}</p>
    </section>`;
    board.querySelectorAll(".pl-splash-object").forEach((button) => button.addEventListener("click", () => {
      if (answered || found.has(button.dataset.splashId)) return;
      if (button.dataset.splashColor !== q.target) { customTryAgain(`Find the ${q.target.toLowerCase()} objects!`, button); return; }
      found.add(button.dataset.splashId); button.classList.add("is-splashed"); button.disabled = true; board.querySelector(".pl-splash-count b").textContent = String(found.size);
      if (found.size >= matching.length) finishCustomQuestion();
    }));
  }

  function renderRainbowMatch(q) {
    let selected = null;
    const expected = q.direction === "inside-out" ? [...q.colors].reverse() : [...q.colors];
    const directionLabel = q.direction === "inside-out" ? "inside to outside" : "outside to inside";
    board.innerHTML = `<section class="pl-rainbow-match-game" aria-label="Rainbow order puzzle">
      <p class="pl-instruction">Build the rainbow from <strong>${directionLabel}</strong>!</p>
      <div class="pl-rainbow-direction"><span>${q.direction === "inside-out" ? "INSIDE" : "OUTSIDE"}</span><i>➜</i><b>${q.direction === "inside-out" ? "OUTSIDE" : "INSIDE"}</b></div>
      <div class="pl-rainbow-items" role="group" aria-label="Shuffled rainbow colour cards">${shuffle(q.colors).map(([color, hex]) => `<button class="pl-rainbow-item" style="--item-color:${hex}" data-rainbow-item="${color}" draggable="true" type="button" aria-label="${color} card"><span></span><b>${color}</b></button>`).join("")}</div>
      <div class="pl-rainbow-buckets" role="group" aria-label="Rainbow order spaces">${expected.map(([color], index) => `<button class="pl-rainbow-bucket" data-rainbow-color="${color}" type="button" aria-label="Rainbow space ${index + 1}"><b>${index + 1}</b><small>${index === 0 ? (q.direction === "inside-out" ? "Inside" : "Outside") : index === expected.length - 1 ? (q.direction === "inside-out" ? "Outside" : "Inside") : "Next"}</small></button>`).join("")}</div>
    </section>`;
    const updateHintTarget = () => {
      const nextSlot = board.querySelector(".pl-rainbow-bucket:not(.is-filled)");
      activeCorrect = nextSlot?.dataset.rainbowColor || "";
    };
    const place = (item, bucket) => {
      if (answered || !item || !bucket || item.classList.contains("is-placed")) return;
      if (item.dataset.rainbowItem !== bucket.dataset.rainbowColor) { customTryAgain("Try Again — remember the rainbow colour order!", item); return; }
      bucket.style.setProperty("--bucket-color", item.style.getPropertyValue("--item-color"));
      item.classList.add("is-placed"); bucket.classList.add("is-filled"); bucket.append(item); selected = null;
      updateHintTarget();
      if (!board.querySelector(".pl-rainbow-item:not(.is-placed)")) {
        activeCorrect = "";
        finishCustomQuestion(() => board.querySelector(".pl-rainbow-buckets")?.classList.add("is-complete"), "Rainbow order complete! 🌈 ⭐");
      }
    };
    board.querySelectorAll(".pl-rainbow-item").forEach((item) => {
      item.addEventListener("click", () => { selected = item; board.querySelectorAll(".pl-rainbow-item").forEach((other) => other.classList.remove("is-selected")); item.classList.add("is-selected"); });
      item.addEventListener("dragstart", (event) => { selected = item; event.dataTransfer?.setData("text/plain", item.dataset.rainbowItem); });
    });
    board.querySelectorAll(".pl-rainbow-bucket").forEach((bucket) => {
      bucket.addEventListener("click", () => place(selected, bucket));
      bucket.addEventListener("dragover", (event) => event.preventDefault());
      bucket.addEventListener("drop", (event) => { event.preventDefault(); place(selected || board.querySelector(`[data-rainbow-item="${event.dataTransfer?.getData("text/plain")}"]`), bucket); });
    });
    updateHintTarget();
  }

  function renderAnimalHomes(q) {
    let selected = null;
    board.innerHTML = `<section class="pl-animal-homes-game" aria-label="Animal homes matching game">
      <p class="pl-instruction">Which home belongs to each animal?</p>
      <div class="pl-home-match-layout"><div class="pl-animal-pieces" role="group" aria-label="Animals">${shuffle(q.pairs).map((pair) => `<button class="pl-animal-piece" data-home-answer="${pair.home}" draggable="true" type="button" aria-label="${pair.name}"><span>${pair.animal}</span><small>${pair.name}</small></button>`).join("")}</div><div class="pl-home-choices" role="group" aria-label="Animal homes">${shuffle(q.pairs).map((pair) => `<button class="pl-home-choice" data-home-target="${pair.home}" type="button" aria-label="${pair.home}"><span>${pair.homeIcon}</span><b>${pair.home}</b></button>`).join("")}</div></div>
    </section>`;
    const place = (animal, home) => {
      if (answered || !animal || !home || animal.classList.contains("is-placed")) return;
      if (animal.dataset.homeAnswer !== home.dataset.homeTarget) { customTryAgain("Try Again — find the right home!", animal); return; }
      animal.classList.add("is-placed"); home.classList.add("is-filled"); home.append(animal); selected = null;
      if (!board.querySelector(".pl-animal-piece:not(.is-placed)")) finishCustomQuestion();
    };
    board.querySelectorAll(".pl-animal-piece").forEach((animal) => {
      animal.addEventListener("click", () => { selected = animal; board.querySelectorAll(".pl-animal-piece").forEach((other) => other.classList.remove("is-selected")); animal.classList.add("is-selected"); });
      animal.addEventListener("dragstart", (event) => { selected = animal; event.dataTransfer?.setData("text/plain", animal.dataset.homeAnswer); });
    });
    board.querySelectorAll(".pl-home-choice").forEach((home) => {
      home.addEventListener("click", () => place(selected, home));
      home.addEventListener("dragover", (event) => event.preventDefault());
      home.addEventListener("drop", (event) => { event.preventDefault(); place(selected || board.querySelector(`[data-home-answer="${event.dataTransfer?.getData("text/plain")}"]`), home); });
    });
  }

  function renderDressCharacter(q) {
    let selected = null;
    const filled = new Set();
    board.innerHTML = `<section class="pl-dress-character-game" aria-label="Dress the character game">
      <p class="pl-instruction"><strong>${q.occasion || "Dress-up time"}</strong>: select clothing, then tap its matching body spot!</p>
      <div class="pl-dress-progress" aria-live="polite"><span>Outfit progress</span><b>0 / ${q.required.length}</b></div>
      <div class="pl-dress-stage"><div class="pl-character" aria-label="Character"><span class="dress-slot dress-hat" data-dress-target="hat">?</span><span class="dress-slot dress-top" data-dress-target="top">👚</span><span class="dress-slot dress-bottom" data-dress-target="bottom">👖</span><span class="dress-slot dress-shoes" data-dress-target="shoes">👟</span><b>🧒</b></div><div class="pl-outfit-slots" aria-label="Outfit slots">${q.required.map((slot) => `<span data-outfit-slot="${slot}">${slot}</span>`).join("")}</div></div>
      <div class="pl-clothing-tray" role="group" aria-label="Clothing choices">${shuffle(q.choices).map((item, index) => `<button class="pl-clothing-item clothing-${item.tone}" data-dress-slot="${item.slot}" data-dress-icon="${item.icon}" draggable="true" style="--i:${index}" type="button" aria-label="${item.label}">${item.icon}<small>${item.label}</small></button>`).join("")}</div>
    </section>`;
    const progress = board.querySelector(".pl-dress-progress b");
    const selectItem = (item) => {
      if (!item || item.disabled) return;
      selected = item;
      board.querySelectorAll(".pl-clothing-item").forEach((other) => other.classList.toggle("is-selected", other === item));
    };
    const place = (item, target) => {
      if (!item || !target || answered) return;
      if (target.classList.contains("is-dressed")) { customTryAgain("That outfit spot is already complete!", item); return; }
      if (item.dataset.dressSlot !== target.dataset.dressTarget) { customTryAgain("Try Again — choose clothing for that spot!", item); return; }
      const slot = target.dataset.dressTarget; target.textContent = item.dataset.dressIcon; target.classList.add("is-dressed"); filled.add(slot); selected = null;
      board.querySelectorAll(`.pl-clothing-item[data-dress-slot="${slot}"]`).forEach((choice) => choice.remove());
      board.querySelector(`[data-outfit-slot="${slot}"]`)?.classList.add("is-filled");
      progress.textContent = `${filled.size} / ${q.required.length}`;
      if (filled.size === q.required.length) finishCustomQuestion(() => board.querySelector(".pl-character")?.classList.add("is-outfit-complete"), "Outfit complete! ✨");
    };
    board.querySelectorAll(".pl-clothing-item").forEach((item) => {
      item.addEventListener("click", () => selectItem(item));
      item.addEventListener("dragstart", (event) => { selectItem(item); event.dataTransfer?.setData("text/plain", item.dataset.dressSlot); });
    });
    board.querySelectorAll(".dress-slot").forEach((target) => {
      target.addEventListener("click", () => place(selected, target));
      target.addEventListener("dragover", (event) => event.preventDefault());
      target.addEventListener("drop", (event) => { event.preventDefault(); place(selected || board.querySelector(`[data-dress-slot="${event.dataTransfer?.getData("text/plain")}"]`), target); });
    });
    activeCorrect = "";
  }

  function renderPreposition(q) {
    const labels = {ON:"on", IN:"in", UNDER:"under", BEHIND:"behind", BETWEEN:"between"};
    const boxes = q.target === "BETWEEN"
      ? `<div class="pl-preposition-box is-between-left"><span class="pl-box-lid"></span><span class="pl-box-face">📦</span></div><div class="pl-preposition-box is-between-right"><span class="pl-box-lid"></span><span class="pl-box-face">📦</span></div>`
      : `<div class="pl-preposition-box"><span class="pl-box-lid"></span><span class="pl-box-face">📦</span></div>`;
    board.innerHTML = `<section class="pl-preposition-game" aria-label="Preposition playground">
      <p class="pl-instruction">Where is the <strong>${q.object}</strong>? Choose its position near the box.</p>
      <div class="pl-preposition-scene"><div class="pl-preposition-cloud">☁️</div>${boxes}<span class="pl-preposition-object position-${q.target.toLowerCase()}">${q.object}</span><span class="pl-preposition-arrow">↕</span></div>
      <div class="pl-preposition-choices" role="group" aria-label="Position choices">${q.choices.map((choice) => `<button data-answer="${choice}" type="button">${labels[choice]}</button>`).join("")}</div>
    </section>`;
    wireAnswers(q.target, (button) => button.classList.add("is-position-picked"));
  }

  function renderYoungOnes(q) {
    const babyIcons = {Calf:"🐄", Puppy:"🐶", Kitten:"🐱", Foal:"🐴", Lamb:"🐑", Kid:"🐐", Chick:"🐥", Cub:"🦁", Duckling:"🦆"};
    const babyIcon = (choice) => choice === "Calf" && q.adultName === "Elephant" ? "🐘" : (babyIcons[choice] || "🐾");
    board.innerHTML = `<section class="pl-young-ones-game" aria-label="Animal young ones game"><p class="pl-instruction">Which baby belongs to the <strong>${q.adultName}</strong>?</p><div class="pl-young-clue"><span>${q.adult}</span><b>${q.adultName}</b><i>❤️</i></div><div class="pl-young-choices" role="group" aria-label="Baby animal choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${babyIcon(choice)}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-young-picked"));
  }

  function renderBodyParts(q) {
    const icons = {HEAD:"🙂", HAND:"🖐️", NOSE:"👃", EYE:"👁️", EAR:"👂", FOOT:"🦶", MOUTH:"👄", KNEE:"🦵", TUMMY:"🧍", SHOULDER:"💪"};
    board.innerHTML = `<section class="pl-body-parts-game" aria-label="Body parts doctor game"><p class="pl-instruction">Doctor says: <strong>${q.prompt}</strong></p><div class="pl-body-card"><span class="pl-doctor-avatar">🧑‍⚕️</span><div class="pl-body-person">🧍</div><span class="pl-body-stethoscope">🩺</span></div><div class="pl-body-choices" role="group" aria-label="Body part choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${icons[choice] || "❔"}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-body-picked"));
  }

  function renderPlantJourney(q) {
    let step = 0;
    const actions = [{id:"WATER", label:"Water", icon:"💧"}, {id:"SUN", label:"Sunlight", icon:"☀️"}, {id:"RAIN", label:"Rain", icon:"🌧️"}];
    const careClues = {
      WATER:["The soil looks dry. What will help?","The leaves are drooping from thirst.","The roots need a gentle drink."],
      SUN:["The sprout needs warm light.","The leaves are looking for sunshine.","Help the plant make food with light."]
    };
    const draw = () => {
      const growthStages = [q.seed || "🌰", "🌱", "🌿", q.plant || "🌻"];
      const stage = growthStages[Math.min(growthStages.length - 1, Math.ceil((step / q.steps.length) * (growthStages.length - 1)))];
      const nextAction = q.steps[step];
      const cluePool = careClues[nextAction] || ["Choose the best care for the plant."];
      const clue = nextAction ? cluePool[(questionIndex + step) % cluePool.length] : "All grown!";
      board.querySelector(".pl-plant-stage").innerHTML = `<span>${stage}</span><b>${clue}</b><small>Care step ${Math.min(step + 1, q.steps.length)} / ${q.steps.length}</small>`;
      board.querySelector(".pl-plant-progress").style.setProperty("--plant-progress", `${(step / q.steps.length) * 100}%`);
      activeCorrect = nextAction || "";
    };
    board.innerHTML = `<section class="pl-plant-journey-game" aria-label="Plant growing journey"><p class="pl-instruction">Help the ${q.seed || "seed"} grow into ${q.plant || "a flower"}: use each clue to choose its care!</p><div class="pl-plant-stage"><span>${q.seed || "🌰"}</span><b>Look for the first care clue.</b><small>Care step 1 / ${q.steps.length}</small></div><div class="pl-plant-progress"><i></i></div><div class="pl-plant-actions" role="group" aria-label="Plant care actions">${actions.map((action) => `<button data-plant-action="${action.id}" type="button"><span>${action.icon}</span><b>${action.label}</b></button>`).join("")}</div></section>`;
    board.querySelectorAll("[data-plant-action]").forEach((button) => button.addEventListener("click", () => {
      if (answered) return;
      if (button.dataset.plantAction !== q.steps[step]) { customTryAgain("Try Again — give the plant the right care!", button); return; }
      button.classList.remove("is-used"); void button.offsetWidth; button.classList.add("is-used");
      window.setTimeout(() => button.classList.remove("is-used"), 420);
      step += 1; draw();
      if (step >= q.steps.length) {
        activeCorrect = "";
        finishCustomQuestion(() => board.querySelector(".pl-plant-stage")?.classList.add("is-complete"), "Your plant is fully grown! 🌱 ⭐");
      }
    }));
    draw();
  }

  function renderDayNight(q) {
    const icons = {"Play outside":"🛝","Sleep in bed":"🛏️","Look at stars":"🌟","Wear pajamas":"🧸","Go to school":"🎒","Fly a kite":"🪁","Read a bedtime book":"📖","Water the garden":"🌱","See the moon":"🌙","Have a picnic":"🧺","Turn on a lamp":"💡","Eat breakfast":"🥣","Dream in bed":"💭","Moon watching":"🔭","Night light":"🌜","Sleep":"😴","Count stars":"✨","Go swimming":"🏊","Eat lunch":"🍱","Watch the moon":"🌙","Wear slippers":"🥿","Go to class":"🏫","Pick flowers":"💐","Dream":"💭","Look for stars":"🔭","Turn off the sun":"🌇","Ride a bike":"🚲","Plant flowers":"🌷","Play soccer":"⚽","Pick apples":"🍎"};
    board.innerHTML = `<section class="pl-day-night-game time-${q.time.toLowerCase()}" aria-label="Day and night explorer"><p class="pl-instruction">It is <strong>${q.time}</strong> — which activity fits?</p><div class="pl-time-scene"><span class="pl-time-orb">${q.time === "DAY" ? "☀️" : "🌙"}</span><b>${q.time === "DAY" ? "Bright day" : "Quiet night"}</b></div><div class="pl-time-choices" role="group" aria-label="Activity choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${icons[choice] || "✨"}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-time-picked"));
  }

  function renderSeasons(q) {
    const icons = {"Wear a sun hat":"🧢","Use an umbrella":"☔","Rake colorful leaves":"🍂","Wear a warm coat":"🧥","Eat watermelon":"🍉","Splash in puddles":"💦","See orange leaves":"🍁","Make a snowman":"⛄","See blooming flowers":"🌸","Plant new seeds":"🌱","Build a snowman":"⛄","Jump in puddles":"💦","Rake leaves":"🍂","Drink hot cocoa":"☕","Wear sandals":"🩴","Collect dry leaves":"🍁","Swim in the pool":"🏊","Splash in rain":"🌧️","Make a snow angel":"❄️","Fly a kite on a dry beach":"🪁","Gather autumn leaves":"🍂","Build a sandcastle":"🏖️","Wear a swimsuit":"🩱","Plant a seed":"🌱","Eat ice cream outside":"🍦","Pick flowers":"💐","Build a snow fort":"🏰","Wear rain boots":"🥾","Wear a winter coat":"🧥","Pick mangoes":"🥭","Use a beach ball":"🏐","Catch butterflies":"🦋"};
    board.innerHTML = `<section class="pl-seasons-game season-${q.season.toLowerCase()}" aria-label="Seasons explorer"><p class="pl-instruction">Explore <strong>${q.season}</strong>. What belongs here?</p><div class="pl-season-banner"><span>${({SUMMER:"☀️",RAINY:"🌧️",AUTUMN:"🍂",WINTER:"❄️",SPRING:"🌷"})[q.season]}</span><b>${q.season}</b></div><div class="pl-season-choices" role="group" aria-label="Season choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${icons[choice] || "🌈"}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-season-picked"));
  }

  function renderHelpers(q) {
    const icons = {Doctor:"🧑‍⚕️", Firefighter:"🧑‍🚒", Teacher:"🧑‍🏫", Hose:"🚒", "Mail carrier":"📬", Veterinarian:"🐾", Vet:"🐾", Farmer:"🧑‍🌾", "Police officer":"👮", Hammer:"🔨", Pilot:"🧑‍✈️", Chef:"🧑‍🍳", Baker:"🥖", Librarian:"📚", Builder:"👷", Gardener:"🌻", Singer:"🎤", Lifeguard:"🛟", Artist:"🎨", Driver:"🚌", Carpenter:"🪚", Dentist:"🦷", Paintbrush:"🖌️", Spoon:"🥄", Pillow:"🛏️", Stethoscope:"🩺", Whistle:"📣"};
    board.innerHTML = `<section class="pl-helpers-game" aria-label="Community helper missions"><p class="pl-instruction">Mission: <strong>${q.mission}</strong></p><div class="pl-mission-board"><span>🗺️</span><b>Choose the best helper or tool!</b><i>⭐</i></div><div class="pl-helper-choices" role="group" aria-label="Mission choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${icons[choice] || "🧰"}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-mission-picked"));
  }

  function renderRhyming(q) {
    board.innerHTML = `<section class="pl-rhyming-game" aria-label="Rhyming word challenge"><p class="pl-instruction">Which word rhymes with <strong>${q.word}</strong>?</p><div class="pl-rhyme-clue"><span>${q.word}</span><button class="pl-rhyme-listen" type="button" aria-label="Hear the word ${q.word}">🔊<small>Hear word</small></button><small>Listen to the ending sound!</small></div><div class="pl-rhyme-choices" role="group" aria-label="Rhyming word choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>${choice.slice(0,1)}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    board.querySelector(".pl-rhyme-listen").addEventListener("click", () => speakGameText(q.word, "en-IN"));
    wireAnswers(q.correct, (button) => button.classList.add("is-rhyme-picked"));
  }

  function renderFestival(q) {
    let step = 0;
    const decoys = [{id:"nap", label:"Take a nap", icon:"😴"},{id:"tidy", label:"Tidy later", icon:"🧹"},{id:"wait", label:"Wait here", icon:"⏳"}];
    const actions = shuffle([...q.steps, decoys.find((item) => !q.steps.some((stepItem) => stepItem.id === item.id))]);
    const draw = () => {
      const current = q.steps[step];
      board.querySelector(".pl-festival-stage").innerHTML = current ? `<span>${current.icon}</span><b>${current.label}</b><small>Step ${step + 1} of ${q.steps.length}</small>` : `<span>🎉</span><b>Festival ready!</b><small>Beautiful work!</small>`;
      board.querySelector(".pl-festival-progress").style.setProperty("--festival-progress", `${(step / q.steps.length) * 100}%`);
      activeCorrect = current?.id || "";
    };
    board.innerHTML = `<section class="pl-festival-game" aria-label="Festival adventure"><p class="pl-instruction">${q.theme}: complete each festive step in order!</p><div class="pl-festival-stage"><span>${q.steps[0].icon}</span><b>${q.steps[0].label}</b><small>Step 1 of ${q.steps.length}</small></div><div class="pl-festival-progress"><i></i></div><div class="pl-festival-actions" role="group" aria-label="Festival activities">${actions.map((action) => `<button data-festival-step="${action.id}" type="button"><span>${action.icon}</span><b>${action.label}</b></button>`).join("")}</div></section>`;
    board.querySelectorAll("[data-festival-step]").forEach((button) => button.addEventListener("click", () => {
      if (answered) return;
      if (button.dataset.festivalStep !== q.steps[step].id) { customTryAgain("Try Again — follow the festival steps!", button); return; }
      button.classList.add("is-done");
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");
      step += 1; draw();
      if (step >= q.steps.length) finishCustomQuestion();
    }));
    draw();
  }

  function playInstrumentPreview(kind, button) {
    if (muted) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      if (!uiAudioContext || uiAudioContext.state === "closed") uiAudioContext = new AudioCtx();
      if (uiAudioContext.state === "suspended") uiAudioContext.resume();
      stopUiEffect();
      const ctx = uiAudioContext;
      const now = ctx.currentTime;
      const nodes = [];
      const tone = (frequency, delay, duration, type = "sine", volume = .045) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now + delay);
        gain.gain.setValueAtTime(.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(volume, now + delay + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, now + delay + duration);
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(now + delay); oscillator.stop(now + delay + duration + .02);
        nodes.push(oscillator, gain);
      };
      const noise = (delay, duration, volume = .04) => {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(volume, now + delay);
        gain.gain.exponentialRampToValueAtTime(.0001, now + delay + duration);
        source.connect(gain); gain.connect(ctx.destination);
        source.start(now + delay); source.stop(now + delay + duration + .02);
        nodes.push(source, gain);
      };
      const instrument = String(kind || "").toLowerCase();
      if (instrument === "drum") { noise(0, .18, .08); tone(110, 0, .2, "sine", .07); noise(.32, .16, .065); tone(105, .32, .18, "sine", .06); }
      else if (instrument === "piano") [[523,0],[659,.18],[784,.36]].forEach(([frequency, delay]) => tone(frequency, delay, .42, "triangle", .055));
      else if (instrument === "guitar") [[196,0],[247,.13],[330,.26],[392,.39]].forEach(([frequency, delay]) => tone(frequency, delay, .3, "sawtooth", .025));
      else if (instrument === "flute") { tone(784, 0, .7, "sine", .045); tone(988, .72, .55, "sine", .04); }
      else if (instrument === "cymbal") { noise(0, .75, .07); tone(2400, 0, .45, "square", .008); }
      else if (instrument === "violin") { tone(440, 0, .8, "sawtooth", .025); tone(659, .82, .65, "sawtooth", .023); }
      else if (instrument === "trumpet") { tone(392, 0, .35, "square", .025); tone(523, .36, .35, "square", .024); tone(659, .72, .5, "square", .022); }
      else if (instrument === "xylophone") [[523,0],[659,.16],[784,.32],[1047,.48]].forEach(([frequency, delay]) => tone(frequency, delay, .22, "sine", .06));
      else if (instrument === "tambourine") { noise(0, .16, .055); noise(.22, .14, .05); noise(.43, .18, .06); }
      else { tone(659, 0, .6, "sine", .04); tone(784, .62, .5, "sine", .038); }
      uiEffectNodes = nodes;
      window.PLBackgroundMusic?.duck(1700);
      setSoundButtonPlaying(button, 1450);
      window.setTimeout(() => {
        nodes.forEach((node) => { try { node.disconnect?.(); } catch (_) {} });
        if (uiEffectNodes === nodes) uiEffectNodes = [];
      }, 1750);
      return true;
    } catch (_) { stopUiEffect(); return false; }
  }

  function renderChoiceAdventure(q) {
    const choices = shuffle(q.choices || []);
    const icons = q.icons || {};
    const isMusicTime = String(game?.number) === "77";
    board.innerHTML = `<section class="pl-new-choice-game" aria-label="Choice adventure"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-choice-scene"><span>${q.sceneIcon || "🌟"}</span><b>${isMusicTime ? "Listen, then choose the instrument!" : "Choose the best answer!"}</b><small>${isMusicTime ? "Replay the sound whenever you need it." : "Take your time and look at each clue."}</small><button class="pl-choice-listen" type="button" aria-label="${isMusicTime ? "Play the instrument sound" : "Hear the question"}">🔊 ${isMusicTime ? "Play sound" : "Hear clue"}</button></div><div class="pl-new-choice-grid" role="group" aria-label="Answer choices">${choices.map((choice) => `<button data-answer="${choice}" type="button"><span>${icons[choice] || "✨"}</span><b>${choice}</b></button>`).join("")}</div></section>`;
    board.querySelector(".pl-choice-listen").addEventListener("click", (event) => {
      if (isMusicTime) playInstrumentPreview(q.correct, event.currentTarget);
      else speakGameText(q.prompt, "en-IN");
    });
    wireAnswers(q.correct, (button) => button.classList.add("is-choice-picked"));
  }

  function renderMultiSelect(q) {
    const selected = new Set();
    const goodItems = q.items.filter((item) => item.good);
    board.innerHTML = `<section class="pl-new-multi-game" aria-label="Choose several answers"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-multi-status"><span>⭐ Choose ${q.requiredLabel || `${goodItems.length} items`}</span><b aria-live="polite">0 / ${goodItems.length}</b></div><div class="pl-new-multi-grid" role="group" aria-label="Multiple answer choices">${shuffle(q.items).map((item) => `<button class="pl-new-multi-item" type="button" aria-pressed="false" data-multi-label="${item.label}" data-multi-good="${item.good ? "true" : "false"}"><span>${item.icon || "✨"}</span><b>${item.label}</b></button>`).join("")}</div></section>`;
    const status = board.querySelector(".pl-new-multi-status b");
    board.querySelectorAll("[data-multi-label]").forEach((button) => button.addEventListener("click", () => {
      if (answered || button.classList.contains("is-picked")) return;
      if (button.dataset.multiGood !== "true") {
        customTryAgain("Try Again — choose an option that matches the clue!", button);
        return;
      }
      selected.add(button.dataset.multiLabel);
      button.classList.add("is-picked");
      button.disabled = true;
      button.setAttribute("aria-pressed", "true");
      status.textContent = `${selected.size} / ${goodItems.length}`;
      if (selected.size >= goodItems.length) {
        board.querySelectorAll("[data-multi-label]").forEach((choice) => {
          choice.disabled = true;
          choice.setAttribute("aria-disabled", "true");
        });
        finishCustomQuestion();
      }
    }));
  }

  function renderSequenceAdventure(q) {
    let nextIndex = 0;
    const cards = shuffle(q.steps.map((item, index) => ({...item, index})));
    board.innerHTML = `<section class="pl-new-sequence-game" aria-label="Sequence adventure"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-sequence-status" aria-live="polite"><span>Tap the first step</span><b>1 / ${q.steps.length}</b></div><div class="pl-new-sequence-strip" role="group" aria-label="Story steps">${cards.map((item) => `<button class="pl-new-sequence-card" type="button" data-seq-index="${item.index}"><span>${item.icon || "✨"}</span><b>${item.label}</b></button>`).join("")}</div></section>`;
    const status = board.querySelector(".pl-new-sequence-status");
    activeCorrect = "0";
    board.querySelectorAll("[data-seq-index]").forEach((button) => button.addEventListener("click", () => {
      if (answered || button.classList.contains("is-done")) return;
      if (Number(button.dataset.seqIndex) !== nextIndex) {
        customTryAgain("Try Again — what should happen first?", button);
        return;
      }
      button.classList.add("is-done");
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");
      nextIndex += 1;
      activeCorrect = nextIndex < q.steps.length ? String(nextIndex) : "";
      status.querySelector("span").textContent = nextIndex >= q.steps.length ? "Story complete!" : "Now choose the next step";
      status.querySelector("b").textContent = `${Math.min(nextIndex + 1, q.steps.length)} / ${q.steps.length}`;
      if (nextIndex >= q.steps.length) finishCustomQuestion();
    }));
  }

  function renderNextEvent(q) {
    const choices = shuffle(q.choices || []);
    board.innerHTML = `<section class="pl-next-event-game" aria-label="What happens next prediction game">
      <p class="pl-instruction">What should happen next?</p>
      <div class="pl-next-event-scene"><span>${q.sceneIcon || "❓"}</span><b>${q.scenario}</b><small>Choose the most immediate and sensible next event.</small></div>
      <div class="pl-next-event-arrow" aria-hidden="true">↓</div>
      <div class="pl-next-event-choices" role="group" aria-label="Possible next events">${choices.map((choice) => `<button data-answer="${choice.label}" type="button"><span>${choice.icon || "✨"}</span><b>${choice.label}</b></button>`).join("")}</div>
    </section>`;
    wireAnswers(q.correct, (button) => {
      button.classList.add("is-next-event");
      board.querySelector(".pl-next-event-scene")?.classList.add("is-predicted");
    });
  }

  function renderSortBuckets(q) {
    let selected = null;
    let remaining = q.items.length;
    board.innerHTML = `<section class="pl-new-sort-buckets-game" aria-label="Sort into baskets"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-sort-items" role="list" aria-label="Items to sort">${shuffle(q.items).map((item) => `<button class="pl-new-sort-item" draggable="true" type="button" aria-pressed="false" data-new-sort-id="${item.id}" data-new-sort-category="${item.category}"><span>${item.icon || "✨"}</span><b>${item.label}</b></button>`).join("")}</div><div class="pl-new-sort-buckets" role="group" aria-label="Sorting baskets">${q.categories.map((category) => `<button class="pl-new-sort-bucket" type="button" data-new-sort-category="${category}"><b>${category}</b><small aria-live="polite">Tap or drop here</small></button>`).join("")}</div></section>`;
    const place = (item, bucket) => {
      if (answered || !item || item.classList.contains("is-placed")) return;
      if (item.dataset.newSortCategory !== bucket.dataset.newSortCategory) {
        customTryAgain("Try Again — look at the basket label!", item);
        return;
      }
      item.classList.add("is-placed");
      bucket.classList.add("is-active");
      item.remove();
      selected = null;
      remaining -= 1;
      const count = Number(bucket.dataset.sortCount || 0) + 1;
      bucket.dataset.sortCount = String(count);
      bucket.querySelector("small").textContent = `${count} sorted`;
      if (remaining <= 0) finishCustomQuestion();
    };
    board.querySelectorAll(".pl-new-sort-item").forEach((item) => {
      item.addEventListener("click", () => {
        board.querySelectorAll(".pl-new-sort-item").forEach((other) => {
          other.classList.remove("is-selected");
          other.setAttribute("aria-pressed", "false");
        });
        selected = item;
        item.classList.add("is-selected");
        item.setAttribute("aria-pressed", "true");
      });
      item.addEventListener("dragstart", (event) => {
        board.querySelectorAll(".pl-new-sort-item").forEach((other) => {
          other.classList.remove("is-selected");
          other.setAttribute("aria-pressed", "false");
        });
        selected = item;
        item.classList.add("is-selected");
        item.setAttribute("aria-pressed", "true");
        event.dataTransfer?.setData("text/plain", item.dataset.newSortId);
      });
    });
    board.querySelectorAll(".pl-new-sort-bucket").forEach((bucket) => {
      bucket.addEventListener("click", () => {
        if (!selected) {
          customTryAgain("Choose an item first, then choose its matching basket.", bucket);
          return;
        }
        place(selected, bucket);
      });
      bucket.addEventListener("dragover", (event) => event.preventDefault());
      bucket.addEventListener("drop", (event) => {
        event.preventDefault();
        const id = event.dataTransfer?.getData("text/plain");
        place(board.querySelector(`[data-new-sort-id="${id}"]`), bucket);
      });
    });
  }

  function renderMoneyShop(q) {
    const amount = Number(String(q.correct || "").replace(/[^0-9]/g, ""));
    const coinCount = Math.max(1, Math.round(amount / 10));
    const itemName = q.item || String(q.prompt || "shop item").match(/for the ([^?]+)/i)?.[1] || "Shop item";
    board.innerHTML = `<section class="pl-new-money-game" aria-label="Money math shop"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-shop-item"><span>${q.icon || "🛍️"}</span><b>${itemName}</b><small>Each coin is worth ₹10.</small></div><div class="pl-money-coin-tray" aria-label="${coinCount} ten-rupee coins">${Array.from({length:coinCount}, () => `<span aria-hidden="true">₹10</span>`).join("")}</div><div class="pl-new-money-choices" role="group" aria-label="Price choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button"><span>🪙</span><b>${choice}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-money-picked"));
  }

  function renderClock(q) {
    const minuteDeg = q.minute * 6;
    const hourDeg = (q.hour % 12) * 30 + q.minute * .5;
    board.innerHTML = `<section class="pl-new-clock-game" aria-label="Read the clock"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-clock-face" style="--clock-minute:${minuteDeg}deg;--clock-hour:${hourDeg}deg"><span class="clock-number n12">12</span><span class="clock-number n3">3</span><span class="clock-number n6">6</span><span class="clock-number n9">9</span><i class="pl-clock-hand pl-clock-hour"></i><i class="pl-clock-hand pl-clock-minute"></i><i class="pl-clock-pin"></i></div><div class="pl-new-clock-choices" role="group" aria-label="Time choices">${shuffle(q.choices).map((choice) => `<button data-answer="${choice}" type="button">${choice}</button>`).join("")}</div></section>`;
    wireAnswers(q.correct, (button) => button.classList.add("is-clock-picked"));
  }

  function renderCollectTarget(q) {
    const goodItems = q.items.filter((item) => item.good);
    const found = new Set();
    board.innerHTML = `<section class="pl-new-collect-game" aria-label="Collect the target"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-collect-target"><span>${q.targetIcon || "🎯"}</span><b>Find ${q.target}</b><small aria-live="polite">Collected 0 / ${goodItems.length}</small></div><div class="pl-new-collect-grid" role="group" aria-label="Objects to find">${shuffle(q.items).map((item) => `<button class="pl-new-collect-item" type="button" aria-pressed="false" data-collect-label="${item.label}" data-collect-good="${item.good ? "true" : "false"}"><span>${item.icon || "✨"}</span><b>${item.label}</b></button>`).join("")}</div></section>`;
    const count = board.querySelector(".pl-new-collect-target small");
    board.querySelectorAll("[data-collect-label]").forEach((button) => button.addEventListener("click", () => {
      if (answered || button.classList.contains("is-collected")) return;
      if (button.dataset.collectGood !== "true") {
        customTryAgain("Try Again — follow the mission clue!", button);
        return;
      }
      found.add(button.dataset.collectLabel);
      button.classList.add("is-collected");
      button.disabled = true;
      button.setAttribute("aria-pressed", "true");
      count.textContent = `Collected ${found.size} / ${goodItems.length}`;
      if (found.size >= goodItems.length) {
        board.querySelectorAll("[data-collect-label]").forEach((choice) => {
          choice.disabled = true;
          choice.setAttribute("aria-disabled", "true");
        });
        finishCustomQuestion();
      }
    }));
  }

  function renderMazeJourney(q) {
    const rows = q.layout.map((row) => row.split("") );
    const start = rows.flatMap((row, rowIndex) => row.map((cell, colIndex) => cell === "S" ? {row:rowIndex, col:colIndex} : null)).find(Boolean) || {row:0, col:0};
    const position = {...start};
    const collected = new Set();
    const isStar = (row, col) => q.stars.some((star) => star.row === row && star.col === col);
    board.innerHTML = `<section class="pl-new-maze-journey" aria-label="Maze adventure"><p class="pl-instruction">${q.prompt}</p><div class="pl-new-maze-status"><span>⭐ 0 / ${q.totalStars}</span><b>Use the arrows to travel</b></div><div class="pl-new-maze-grid" role="grid" aria-label="Star maze">${rows.flatMap((row, rowIndex) => row.map((cell, colIndex) => `<div class="pl-maze-journey-cell ${cell === "#" ? "is-wall" : "is-path"} ${cell === "G" ? "is-goal" : ""}" data-maze-cell="${rowIndex}-${colIndex}">${cell === "G" ? "🏠" : isStar(rowIndex,colIndex) ? "⭐" : ""}</div>`)).join("")}</div><div class="pl-new-maze-controls" role="group" aria-label="Maze controls"><button type="button" data-maze-move="up">▲</button><div><button type="button" data-maze-move="left">◀</button><button type="button" data-maze-move="down">▼</button><button type="button" data-maze-move="right">▶</button></div></div></section>`;
    const status = board.querySelector(".pl-new-maze-status span");
    const nextHintDirection = () => {
      const targets = q.stars.map((star, index) => ({...star, index})).filter(({index}) => !collected.has(String(index)));
      if (!targets.length) {
        rows.forEach((row, rowIndex) => row.forEach((cell, colIndex) => { if (cell === "G") targets.push({row:rowIndex, col:colIndex}); }));
      }
      const targetKeys = new Set(targets.map(({row,col}) => `${row}-${col}`));
      const queue = [{row:position.row, col:position.col, first:""}];
      const visited = new Set([`${position.row}-${position.col}`]);
      const moves = [["up",-1,0],["down",1,0],["left",0,-1],["right",0,1]];
      while (queue.length) {
        const current = queue.shift();
        if (targetKeys.has(`${current.row}-${current.col}`) && current.first) return current.first;
        moves.forEach(([direction, dr, dc]) => {
          const row = current.row + dr; const col = current.col + dc; const key = `${row}-${col}`;
          if (!visited.has(key) && rows[row] && rows[row][col] !== "#" && rows[row][col] !== undefined) {
            visited.add(key); queue.push({row,col,first:current.first || direction});
          }
        });
      }
      return "";
    };
    const draw = () => {
      board.querySelectorAll(".pl-maze-journey-cell").forEach((cell) => {
        cell.classList.remove("is-player");
        const [row, col] = cell.dataset.mazeCell.split("-").map(Number);
        const starIndex = q.stars.findIndex((star) => star.row === row && star.col === col);
        cell.textContent = rows[row][col] === "G" ? "🏠" : (starIndex >= 0 && !collected.has(String(starIndex)) ? "⭐" : "");
        if (row === position.row && col === position.col) {
          cell.classList.add("is-player");
          cell.textContent = "🧒";
        }
      });
      status.textContent = `⭐ ${collected.size} / ${q.totalStars}`;
      const hintDirection = nextHintDirection();
      board.querySelectorAll("[data-maze-move]").forEach((button) => button.dataset.mazeHint = String(button.dataset.mazeMove === hintDirection));
    };
    const move = (direction) => {
      if (answered) return;
      const deltas = {up:[-1,0], down:[1,0], left:[0,-1], right:[0,1]};
      const [dr, dc] = deltas[direction] || [0,0];
      const nextRow = position.row + dr; const nextCol = position.col + dc;
      if (!rows[nextRow] || rows[nextRow][nextCol] === "#") { customTryAgain("Try Again — that path is blocked!", board.querySelector(`[data-maze-cell="${position.row}-${position.col}"]`)); return; }
      position.row = nextRow; position.col = nextCol;
      q.stars.forEach((star, index) => { if (star.row === position.row && star.col === position.col) collected.add(String(index)); });
      draw();
      if (rows[position.row][position.col] === "G") {
        if (collected.size >= q.totalStars) finishCustomQuestion();
        else customTryAgain("Collect every star before going home!", board.querySelector(`[data-maze-cell="${position.row}-${position.col}"]`));
      }
    };
    board.querySelectorAll("[data-maze-move]").forEach((button) => button.addEventListener("click", () => move(button.dataset.mazeMove)));
    board.tabIndex = 0;
    board.addEventListener("keydown", (event) => { const keys = {ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}; if (keys[event.key]) { event.preventDefault(); move(keys[event.key]); } });
    draw();
  }

  function renderMemory(q) {
    memoryFirstCard = null;
    memoryMatchedPairs = 0;
    memoryBusy = false;
    const cards = shuffle(q.flatMap((item) => [item, item]));
    board.innerHTML = `<section class="pl-memory-game" aria-label="Memory matching game">
      <p class="pl-instruction">Flip two cards and find a matching pair!</p>
      <div class="pl-memory-grid pairs-${q.length}" role="group" aria-label="Memory cards">${cards.map((item, index) => `<button class="pl-memory-card" type="button" data-memory-pair="${item.key}" aria-label="Hidden memory card ${index + 1}">
        <span class="pl-memory-card-inner"><span class="pl-memory-back">?</span><span class="pl-memory-front"><img src="${item.image}" alt="${item.label}"><b>${item.label}</b></span></span>
      </button>`).join("")}</div>
    </section>`;
    board.querySelectorAll(".pl-memory-card").forEach((card) => card.addEventListener("click", () => memoryPick(card)));
  }

  function stopMemorySequenceTimer() {
    window.clearInterval(memorySequenceTimer);
    memorySequenceTimer = 0;
  }

  function renderMemorySequence(q) {
    stopMemorySequenceTimer();
    memorySequenceExpected = q.sequence || [];
    memorySequenceStep = 0;
    memorySequenceReady = false;
    const revealDuration = difficulty === "easy" ? 3200 : difficulty === "hard" ? 1500 : 2300;
    const choices = shuffle(memorySequenceExpected);
    board.innerHTML = `<section class="pl-memory-sequence-game" aria-label="Picture sequence memory challenge">
      <p class="pl-instruction" data-sequence-instruction>Watch the picture order carefully!</p>
      <div class="pl-sequence-watch" style="--sequence-count:${memorySequenceExpected.length}" aria-label="Sequence to remember">
        ${memorySequenceExpected.map((item, index) => `<span><b>${index + 1}</b><img src="${item.image}" alt="${item.label}"><em>${item.label}</em></span>`).join("")}
        <i class="pl-sequence-watch-time" style="--watch-time:${revealDuration}ms"></i>
      </div>
      <div class="pl-sequence-progress" aria-label="0 of ${memorySequenceExpected.length} pictures recalled">${memorySequenceExpected.map(() => "<span></span>").join("")}</div>
      <div class="pl-sequence-recall-grid" role="group" aria-label="Tap pictures in the remembered order" hidden>
        ${choices.map((item) => `<button type="button" data-sequence-key="${item.key}" disabled aria-label="${item.label}"><img src="${item.image}" alt=""><b>${item.label}</b></button>`).join("")}
      </div>
    </section>`;
    const watch = board.querySelector(".pl-sequence-watch");
    const recall = board.querySelector(".pl-sequence-recall-grid");
    const instruction = board.querySelector("[data-sequence-instruction]");
    const beginRecall = () => {
      stopMemorySequenceTimer();
      memorySequenceReady = true;
      watch.classList.add("is-hidden");
      watch.setAttribute("aria-hidden", "true");
      recall.hidden = false;
      recall.querySelectorAll("button").forEach((button) => { button.disabled = false; });
      instruction.textContent = "Now tap the pictures in the same order!";
      recall.querySelector("button")?.focus({preventScroll:true});
    };
    let remaining = revealDuration;
    memorySequenceTimer = window.setInterval(() => {
      if (paused || shell.hidden) return;
      remaining -= 100;
      if (remaining <= 0) beginRecall();
    }, 100);
    recall.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => {
      if (!memorySequenceReady || answered || button.disabled) return;
      const expected = memorySequenceExpected[memorySequenceStep];
      if (button.dataset.sequenceKey !== expected?.key) {
        customTryAgain(`Try again — picture ${memorySequenceStep + 1} was ${expected?.label}!`, button);
        return;
      }
      button.disabled = true;
      button.classList.add("is-correct");
      const dots = board.querySelectorAll(".pl-sequence-progress span");
      dots[memorySequenceStep]?.classList.add("is-complete");
      memorySequenceStep += 1;
      board.querySelector(".pl-sequence-progress")?.setAttribute("aria-label", `${memorySequenceStep} of ${memorySequenceExpected.length} pictures recalled`);
      playUiEffect("match");
      if (memorySequenceStep >= memorySequenceExpected.length) {
        memorySequenceReady = false;
        finishCustomQuestion(null, "Perfect sequence memory!");
      } else {
        showEventFeedback("good", `Great! Now find picture ${memorySequenceStep + 1}.`, button, 650);
      }
    }));
  }

  function memoryPick(card) {
    if (answered || memoryBusy || card.classList.contains("is-open") || card.classList.contains("is-matched")) return;
    card.classList.add("is-open");
    if (!memoryFirstCard) {
      memoryFirstCard = card;
      return;
    }
    const first = memoryFirstCard;
    memoryFirstCard = null;
    if (first.dataset.memoryPair === card.dataset.memoryPair) {
      first.classList.add("is-matched");
      card.classList.add("is-matched");
      memoryMatchedPairs += 1;
      if (memoryMatchedPairs >= (board.querySelectorAll(".pl-memory-card").length / 2)) finishCustomQuestion();
      else {
        sparkleAt(card, "match");
        playUiEffect("match");
        showEventFeedback("good", "Matching pair!", card, 800);
      }
      return;
    }
    memoryBusy = true;
    customTryAgain("Try Again — find a matching pair!", card);
    window.setTimeout(() => {
      first.classList.remove("is-open");
      card.classList.remove("is-open");
      memoryBusy = false;
    }, 720);
  }

  function renderSort(q) {
    selectedSortItem = null;
    const items = shuffle(q.items);
    const sortClass = game.type === "color-sort" ? "pl-sort-game pl-color-sort-game" : "pl-sort-game";
    board.innerHTML = `<section class="${sortClass}" aria-label="Sort and match game">
      <p class="pl-instruction">Drag or tap each picture into the right basket!</p>
      <div class="pl-sort-items" role="list" aria-label="Pictures to sort">${items.map((item) => `<button class="pl-sort-item" type="button" draggable="true" data-sort-id="${item.id}" data-sort-category="${item.category}" aria-label="${item.label}"><img src="${item.image}" alt="${item.label}"><span>${item.label}</span></button>`).join("")}</div>
      <div class="pl-sort-baskets" role="group" aria-label="Sorting baskets">${q.categories.map((category, index) => `<button class="pl-sort-basket basket-${index}" type="button" data-sort-category="${category}" data-placed-count="0"><strong>${category}</strong><span>Tap or drop here</span><small class="pl-sort-count">0 placed</small></button>`).join("")}</div>
    </section>`;
    board.querySelectorAll(".pl-sort-item").forEach((item) => {
      item.addEventListener("click", () => {
        board.querySelectorAll(".pl-sort-item").forEach((other) => other.classList.remove("is-selected"));
        board.querySelectorAll(".pl-sort-basket").forEach((target) => target.classList.toggle("is-ready", target.dataset.sortCategory === item.dataset.sortCategory));
        selectedSortItem = item;
        item.classList.add("is-selected");
      });
      item.addEventListener("dragstart", (event) => {
        selectedSortItem = item;
        item.classList.add("is-selected");
        board.querySelectorAll(".pl-sort-basket").forEach((target) => target.classList.toggle("is-ready", target.dataset.sortCategory === item.dataset.sortCategory));
        event.dataTransfer?.setData("text/plain", item.dataset.sortId);
      });
    });
    board.querySelectorAll(".pl-sort-basket").forEach((basket) => {
      basket.addEventListener("click", () => placeSortItem(selectedSortItem, basket));
      basket.addEventListener("dragenter", (event) => { event.preventDefault(); basket.classList.add("is-drag-over"); });
      basket.addEventListener("dragover", (event) => { event.preventDefault(); basket.classList.add("is-drag-over"); });
      basket.addEventListener("dragleave", () => basket.classList.remove("is-drag-over"));
      basket.addEventListener("drop", (event) => {
        event.preventDefault();
        basket.classList.remove("is-drag-over");
        const id = event.dataTransfer?.getData("text/plain");
        placeSortItem(board.querySelector(`[data-sort-id="${id}"]`), basket);
      });
    });
  }

  function placeSortItem(item, basket) {
    if (answered || !item || item.classList.contains("is-placed")) return;
    if (item.dataset.sortCategory !== basket.dataset.sortCategory) {
      customTryAgain("Try Again — look at the basket!", item);
      return;
    }
    item.classList.remove("is-selected");
    item.classList.add("is-placed");
    item.setAttribute("aria-label", `${item.textContent.trim()} placed in ${basket.dataset.sortCategory}`);
    basket.append(item);
    const placedCount = Number(basket.dataset.placedCount || 0) + 1;
    basket.dataset.placedCount = String(placedCount);
    const count = basket.querySelector(".pl-sort-count");
    if (count) count.textContent = `${placedCount} placed`;
    board.querySelectorAll(".pl-sort-basket").forEach((target) => target.classList.remove("is-ready", "is-drag-over"));
    selectedSortItem = null;
    const remaining = board.querySelectorAll(".pl-sort-item:not(.is-placed)").length;
    if (!remaining) finishCustomQuestion();
    else {
      sparkleAt(item, "snap");
      playUiEffect("snap");
      showEventFeedback("good", feedbackProfile()[0], item, 760);
    }
  }

  function renderColorSort(q) {
    const items = shuffle(q.items);
    let step = 0;
    board.innerHTML = `<section class="pl-color-conveyor-game" aria-label="Colour conveyor sorting game">
      <p class="pl-instruction">Send each object to its matching colour pot!</p>
      <div class="pl-color-mission-progress" aria-label="0 of ${items.length} objects sorted"><span style="--color-progress:0%"></span><b>0 / ${items.length}</b></div>
      <div class="pl-color-conveyor">
        <i aria-hidden="true"></i>
        <div class="pl-color-current-card" aria-live="polite"><img src="${items[0].image}" alt="${items[0].label}"><b>${items[0].label}</b></div>
      </div>
      <div class="pl-color-pot-grid" role="group" aria-label="Choose a colour pot">${q.categories.map((category) => `<button class="pot-${category.toLowerCase()}" type="button" data-answer="${category}" data-color-pot="${category}" aria-label="${category} paint pot"><span>🎨</span><b>${category}</b><small>Paint pot</small></button>`).join("")}</div>
    </section>`;
    const card = board.querySelector(".pl-color-current-card");
    const image = card.querySelector("img");
    const label = card.querySelector("b");
    const progress = board.querySelector(".pl-color-mission-progress");
    const progressFill = progress.querySelector("span");
    const progressText = progress.querySelector("b");
    activeCorrect = items[0].category;
    activeCorrectEffect = null;
    board.querySelectorAll("[data-color-pot]").forEach((pot) => pot.addEventListener("click", (event) => {
      event.stopPropagation();
      if (answered) return;
      const current = items[step];
      if (pot.dataset.colorPot !== current.category) {
        customTryAgain(`Try again — ${current.label} belongs in the ${current.category.toLowerCase()} pot!`, pot);
        return;
      }
      pot.classList.remove("is-color-correct");
      void pot.offsetWidth;
      pot.classList.add("is-color-correct");
      card.classList.remove("is-sorted");
      void card.offsetWidth;
      card.classList.add("is-sorted");
      step += 1;
      const percent = (step / items.length) * 100;
      progressFill.style.setProperty("--color-progress", `${percent}%`);
      progressText.textContent = `${step} / ${items.length}`;
      progress.setAttribute("aria-label", `${step} of ${items.length} objects sorted`);
      playUiEffect("snap");
      if (step >= items.length) {
        activeCorrect = "";
        finishCustomQuestion(null, "Colour conveyor complete!");
        return;
      }
      const nextItem = items[step];
      image.src = nextItem.image;
      image.alt = nextItem.label;
      label.textContent = nextItem.label;
      activeCorrect = nextItem.category;
      showEventFeedback("good", `Great colour match! Next: ${nextItem.label}.`, pot, 650);
    }));
  }

  function renderOdd(q) {
    board.innerHTML = `<section class="pl-odd-game" aria-label="Find the different picture"><p class="pl-instruction">${q.prompt}</p><div class="pl-choice-grid pl-odd-grid" role="group" aria-label="Picture choices">${shuffle(q.items).map((item) => `<button data-answer="${item.id}" type="button"><img src="${item.image}" alt="${item.label}"><b>${item.label}</b></button>`).join("")}</div></section>`;
    wireAnswers(q.correct);
  }

  function renderTrace(target) {
    board.innerHTML = `<section class="pl-trace-game" aria-label="Rainbow letter tracing"><p class="pl-instruction">Trace every stroke of <strong>${target}</strong>!</p><div class="pl-trace-board"><div class="pl-trace-letter" aria-hidden="true">${target}</div><canvas class="pl-trace-canvas" aria-label="Trace letter ${target} with one or more strokes" role="img"></canvas></div><div class="pl-trace-status" aria-live="polite"><span style="--trace-progress:0%"></span><b>Coverage 0% · Accuracy 0%</b></div><div class="pl-trace-actions"><button class="pl-trace-clear" type="button">↺ Clear</button><p class="pl-trace-hint">Use multiple strokes, then check your tracing.</p><button class="pl-trace-check" type="button">✓ Check</button></div></section>`;
    const canvas = board.querySelector(".pl-trace-canvas");
    const ctx = canvas.getContext("2d");
    let drawing = false;
    let points = 0;
    let insidePoints = 0;
    let maskPixels = null;
    let maskWidth = 1;
    let maskHeight = 1;
    let pixelScale = 1;
    const coveredCells = new Set();
    const requiredCoverage = difficulty === "easy" ? 6 : difficulty === "hard" ? 10 : 8;
    const requiredAccuracy = difficulty === "easy" ? .55 : difficulty === "hard" ? .72 : .64;
    const requiredPoints = difficulty === "easy" ? 20 : difficulty === "hard" ? 36 : 28;
    const status = board.querySelector(".pl-trace-status");
    const statusFill = status.querySelector("span");
    const statusText = status.querySelector("b");
    const updateStatus = () => {
      const accuracy = points ? insidePoints / points : 0;
      const coverage = Math.min(1, coveredCells.size / requiredCoverage);
      statusFill.style.setProperty("--trace-progress", `${Math.round(coverage * 100)}%`);
      statusText.textContent = `Coverage ${Math.round(coverage * 100)}% · Accuracy ${Math.round(accuracy * 100)}%`;
      status.classList.toggle("is-low-accuracy", points > 8 && accuracy < requiredAccuracy);
    };
    const clearTrace = () => {
      ctx.clearRect(0, 0, canvas.width / pixelScale, canvas.height / pixelScale);
      drawing = false;
      points = 0;
      insidePoints = 0;
      coveredCells.clear();
      updateStatus();
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      pixelScale = scale;
      canvas.width = Math.max(1, Math.round(rect.width * scale));
      canvas.height = Math.max(1, Math.round(rect.height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 15;
      const mask = document.createElement("canvas");
      mask.width = canvas.width; mask.height = canvas.height;
      const maskCtx = mask.getContext("2d");
      maskCtx.setTransform(scale, 0, 0, scale, 0, 0);
      maskCtx.fillStyle = "#fff";
      maskCtx.textAlign = "center";
      maskCtx.textBaseline = "middle";
      maskCtx.font = `1000 ${Math.min(rect.height * .82, rect.width * .62)}px "Trebuchet MS", Arial, sans-serif`;
      maskCtx.fillText(target, rect.width / 2, rect.height / 2 + rect.height * .035);
      maskWidth = mask.width; maskHeight = mask.height;
      maskPixels = maskCtx.getImageData(0, 0, mask.width, mask.height).data;
    };
    resize();
    const point = (event) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const samplePoint = (p) => {
      points += 1;
      const px = Math.max(0, Math.min(maskWidth - 1, Math.floor(p.x * pixelScale)));
      const py = Math.max(0, Math.min(maskHeight - 1, Math.floor(p.y * pixelScale)));
      if (maskPixels?.[(py * maskWidth + px) * 4 + 3] > 20) {
        insidePoints += 1;
        coveredCells.add(`${Math.floor(p.x / 28)}-${Math.floor(p.y / 28)}`);
      }
    };
    canvas.addEventListener("pointerdown", (event) => {
      if (answered) return;
      drawing = true; canvas.setPointerCapture?.(event.pointerId);
      const p = point(event); samplePoint(p); ctx.strokeStyle = `hsl(${(points * 23) % 360} 85% 58%)`; ctx.beginPath(); ctx.moveTo(p.x, p.y);
      updateStatus();
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!drawing || answered) return;
      const p = point(event); samplePoint(p); ctx.strokeStyle = `hsl(${(points * 17) % 360} 85% 58%)`; ctx.lineTo(p.x, p.y); ctx.stroke();
      if (points % 4 === 0) updateStatus();
    });
    const finish = () => {
      if (!drawing) return;
      drawing = false;
      ctx.closePath();
      updateStatus();
    };
    const checkTrace = () => {
      if (answered) return;
      const insideRatio = points ? insidePoints / points : 0;
      if (points >= requiredPoints && insideRatio >= requiredAccuracy && coveredCells.size >= requiredCoverage) {
        finishCustomQuestion(() => canvas.classList.add("is-complete"), "Beautiful multi-stroke tracing! 🌈");
        return;
      }
      if (insideRatio < requiredAccuracy && points > 8) {
        customTryAgain("Stay inside the letter path — the canvas has been cleared for a fresh try!");
        clearTrace();
      } else {
        customTryAgain("Trace a little more of every stroke, then check again!");
      }
    };
    canvas.addEventListener("pointerup", finish);
    canvas.addEventListener("pointercancel", finish);
    board.querySelector(".pl-trace-clear").addEventListener("click", () => { clearTrace(); playUiEffect("click"); });
    board.querySelector(".pl-trace-check").addEventListener("click", checkTrace);
    window.addEventListener("resize", resize, { once: true });
  }

  function movingLetterChoices(target, className, count = 6) {
    const effectiveCount = difficulty === "easy" ? Math.min(4, count) : count;
    const choices = [target, ...shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((letter) => letter !== target)).slice(0, effectiveCount - 1)];
    const slots = [[18,22],[50,20],[82,22],[18,58],[50,56],[82,58]].slice(0, choices.length);
    return choices.map((letter, index) => {
      const [left, top] = slots[index];
      const style = `--left:${left}%;--top:${top}%;--move-x:${Math.round((Math.random()-.5)*20)}px;--move-y:${Math.round((Math.random()-.5)*16)}px;--move-x2:${Math.round((Math.random()-.5)*22)}px;--move-y2:${Math.round((Math.random()-.5)*18)}px;--duration:${(4+Math.random()*2).toFixed(2)}s;--delay:${(-Math.random()*2.5).toFixed(2)}s;`;
      return `<button class="${className}" style="${style}" data-answer="${letter}" type="button" aria-label="Choose ${letter}"><img src="assets/insects/butterfly.svg" alt=""><span>${letter}</span></button>`;
    }).join("");
  }

  function renderHunt(q) {
    const sequence = q.sequence || [];
    const distractorCount = difficulty === "easy" ? 1 : difficulty === "hard" ? 3 : 2;
    const distractors = shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((letter) => !sequence.includes(letter))).slice(0, distractorCount);
    const choices = shuffle([...sequence, ...distractors]);
    const slots = [[18,22],[50,20],[82,22],[18,60],[50,58],[82,60]].slice(0, choices.length);
    const butterflies = choices.map((letter, index) => {
      const [left, top] = slots[index];
      const style = `--left:${left}%;--top:${top}%;--move-x:${Math.round((Math.random()-.5)*20)}px;--move-y:${Math.round((Math.random()-.5)*16)}px;--move-x2:${Math.round((Math.random()-.5)*22)}px;--move-y2:${Math.round((Math.random()-.5)*18)}px;--duration:${(4+Math.random()*2).toFixed(2)}s;--delay:${(-Math.random()*2.5).toFixed(2)}s;`;
      return `<button class="pl-butterfly" style="${style}" data-answer="${letter}" data-hunt-letter="${letter}" type="button" aria-label="Catch butterfly ${letter}"><img src="assets/insects/butterfly.svg" alt=""><span>${letter}</span></button>`;
    }).join("");
    board.innerHTML = `<section class="pl-hunt-game" aria-label="Butterfly letter trail hunt">
      <p class="pl-instruction">Catch the butterfly <strong data-hunt-target>${sequence[0]}</strong> first!</p>
      <div class="pl-hunt-trail" aria-label="Letter trail ${sequence.join(", ")}">${sequence.map((letter, index) => `<span class="${index === 0 ? "is-active" : ""}"><b>${index + 1}</b>${letter}</span>`).join("<i>➜</i>")}</div>
      <div class="pl-hunt-arena" role="group" aria-label="Moving letter butterflies">${butterflies}</div>
    </section>`;
    let step = 0;
    activeCorrect = sequence[0];
    activeCorrectEffect = null;
    const target = board.querySelector("[data-hunt-target]");
    const trail = board.querySelectorAll(".pl-hunt-trail span");
    board.querySelectorAll("[data-hunt-letter]").forEach((button) => button.addEventListener("click", (event) => {
      event.stopPropagation();
      if (answered || button.disabled) return;
      const expected = sequence[step];
      if (button.dataset.huntLetter !== expected) {
        customTryAgain(`Follow the trail — catch ${expected} next!`, button);
        return;
      }
      button.disabled = true;
      button.classList.add("is-caught");
      trail[step]?.classList.remove("is-active");
      trail[step]?.classList.add("is-complete");
      step += 1;
      playUiEffect("match");
      if (step >= sequence.length) {
        activeCorrect = "";
        finishCustomQuestion(null, "Butterfly trail complete!");
        return;
      }
      activeCorrect = sequence[step];
      target.textContent = activeCorrect;
      trail[step]?.classList.add("is-active");
      showEventFeedback("good", `Great! Now catch ${activeCorrect}.`, button, 650);
    }));
  }

  function renderSoundLetter(q) {
    const [word, correct, image] = q;
    const choices = letterChoices(correct);
    const position = game.type === "beginning" ? "begin with" : "end with";
    board.innerHTML = `<section class="pl-sound-letter-game"><p class="pl-instruction">Which letter does this picture ${position}?</p><div class="pl-word-clue"><img src="${image}" alt="Picture clue" draggable="false"><span class="pl-picture-clue-label">Picture clue</span></div><div class="pl-choice-grid" role="group" aria-label="Sound choices">${choices.map((letter) => `<button data-answer="${letter}" type="button" aria-label="Letter ${letter}">${letter}</button>`).join("")}</div></section>`;
    wireAnswers(correct);
  }

  function renderBeginningSound(q) {
    const choices = letterChoices(q.correct);
    const examples = {A:"ant",B:"ball",C:"cup",D:"duck",E:"egg",F:"fish",G:"goat",H:"hat",I:"igloo",J:"jam",K:"kite",L:"leaf",M:"moon",N:"nest",O:"orange",P:"pig",Q:"queen",R:"rain",S:"sun",T:"tree",U:"umbrella",V:"van",W:"watch",X:"x-ray",Y:"yak",Z:"zebra"};
    board.innerHTML = `<section class="pl-beginning-sound-game" aria-label="Spoken beginning sound game">
      <p class="pl-instruction">Listen carefully. Which sound family does the word begin with?</p>
      <div class="pl-beginning-listen-row">
        <button class="pl-beginning-listen" type="button" aria-label="Play the mystery word">🔊 <span>Play Mystery Word</span></button>
        <div class="pl-beginning-reveal" aria-live="polite"><span>?</span><img src="${q.image}" alt=""><b>${q.word}</b></div>
      </div>
      <div class="pl-beginning-family-grid" role="group" aria-label="Beginning sound families">${choices.map((letter) => `<button data-answer="${letter}" type="button" aria-label="Sound ${letter}, as in ${examples[letter] || letter}"><strong>/${letter.toLowerCase()}/</strong><small>${examples[letter] || letter}</small></button>`).join("")}</div>
    </section>`;
    const listenButton = board.querySelector(".pl-beginning-listen");
    const reveal = board.querySelector(".pl-beginning-reveal");
    listenButton.addEventListener("click", (event) => playSound(q.audio, () => speakGameText(q.word, "en-IN"), event.currentTarget));
    wireAnswers(q.correct, () => {
      reveal.classList.add("is-revealed");
      reveal.querySelector("img").alt = q.word;
      reveal.querySelector("span").textContent = q.correct;
    });
  }

  function renderTrain(q) {
    const choices = shuffle(q.choices);
    let step = 0;
    board.innerHTML = `<section class="pl-train-game" aria-label="Phonics word-building train">
      <p class="pl-instruction">Build the word for this picture. Attach wagon <strong data-train-step>1</strong> first!</p>
      <div class="pl-train-engine"><img src="${q.image}" alt="Picture clue for ${q.word}"><div class="pl-train-word-slots" aria-label="Word has ${q.parts.length} sound parts">${q.parts.map((_, index) => `<span data-train-slot="${index}">${index + 1}</span>`).join("")}</div><b class="pl-train-built-word" aria-live="polite">${"_ ".repeat(q.parts.length).trim()}</b></div>
      <div class="pl-train-wagons" role="group" aria-label="Sound wagons">${choices.map((part) => `<button class="pl-train-wagon" data-answer="${part}" data-train-part="${part}" type="button" aria-label="Sound wagon ${part}"><span>🚃</span><b>${part}</b></button>`).join("")}</div>
    </section>`;
    const stepLabel = board.querySelector("[data-train-step]");
    const builtWord = board.querySelector(".pl-train-built-word");
    activeCorrect = q.parts[0];
    activeCorrectEffect = null;
    board.querySelectorAll("[data-train-part]").forEach((button) => button.addEventListener("click", (event) => {
      event.stopPropagation();
      if (answered || button.disabled) return;
      const expected = q.parts[step];
      if (button.dataset.trainPart !== expected) {
        customTryAgain(`That wagon does not fit yet — find the ${expected} sound!`, button);
        return;
      }
      button.disabled = true;
      button.classList.add("is-attached");
      const slot = board.querySelector(`[data-train-slot="${step}"]`);
      slot.textContent = expected;
      slot.classList.add("is-filled");
      step += 1;
      playUiEffect("snap");
      builtWord.textContent = q.parts.map((part, index) => index < step ? part : "_").join("");
      if (step >= q.parts.length) {
        activeCorrect = "";
        builtWord.textContent = q.word;
        builtWord.classList.add("is-complete");
        speakGameText(q.word, "en-IN");
        finishCustomQuestion(null, `${q.parts.join(" + ")} = ${q.word}!`);
        return;
      }
      activeCorrect = q.parts[step];
      stepLabel.textContent = String(step + 1);
      showEventFeedback("good", `Attached! Now find ${activeCorrect}.`, button, 700);
    }));
  }

  function renderPopNumber(q) {
    const target = q.target;
    const wrong = shuffle([1,2,3,4,5,6,7,8,9,10].filter((number) => number !== target)).slice(0, 4);
    // Keep the requested number in a visible top-row slot without teaching a
    // predictable answer position.
    const choices = shuffle([target, ...wrong]);
    const targetIndex = choices.indexOf(target);
    if (targetIndex > 2) {
      const visibleIndex = Math.floor(Math.random() * 3);
      [choices[targetIndex], choices[visibleIndex]] = [choices[visibleIndex], choices[targetIndex]];
    }
    const slots = [[18,22],[50,22],[82,22],[32,57],[68,57]];
    const bubbles = choices.map((number, index) => `<button class="pl-number-bubble" style="--left:${slots[index][0]}%;--top:${slots[index][1]}%;--move-x:${Math.round((Math.random()-.5)*20)}px;--move-y:${Math.round((Math.random()-.5)*16)}px;--move-x2:${Math.round((Math.random()-.5)*22)}px;--move-y2:${Math.round((Math.random()-.5)*18)}px;--duration:${(4+Math.random()*1.8).toFixed(2)}s;--delay:${(-Math.random()*2).toFixed(2)}s" data-answer="${number}" type="button" aria-label="Pop number ${number}"><span>${number}</span></button>`).join("");
    board.innerHTML = `<section class="pl-number-balloon-game" aria-label="Count and pop the correct number">
      <p class="pl-instruction">Count the ${q.label}${target === 1 ? "" : "s"}, then pop the matching number!</p>
      <div class="pl-number-clue-cloud" role="img" aria-label="${target} ${q.label}${target === 1 ? "" : "s"}">${Array.from({length:target}, (_, index) => `<span style="--i:${index}" aria-hidden="true">${q.icon}</span>`).join("")}</div>
      <div class="pl-number-arena" role="group" aria-label="Moving number balloons">${bubbles}</div>
    </section>`;
    wireAnswers(String(target), (btn) => btn.classList.add("is-number-popped"));
  }

  function renderNumber(value) {
    const scenes = [
      ["apples", "assets/fruits-transparent/apple.svg"],
      ["bananas", "assets/fruits-transparent/banana.svg"],
      ["fish", "assets/animals/water/fish.svg"],
      ["flowers", "assets/category-packs/things/sunflower.svg"],
      ["butterflies", "assets/insects/butterfly.svg"]
    ];
    const [labelName, image] = scenes[questionIndex % scenes.length];
    const choices = shuffle([value, ...shuffle(Array.from({length:10}, (_, index) => index + 1).filter((number) => number !== value)).slice(0,3)]);
    board.innerHTML = `<section class="pl-number-game"><p class="pl-instruction">Count the ${labelName}. How many are there?</p><div class="pl-count-scene" aria-label="${value} ${labelName}">${Array.from({length:value},()=>`<img src="${image}" alt="" decoding="async">`).join("")}</div>
      <div class="pl-choice-grid pl-number-grid" role="group" aria-label="Choose the number">${choices.map(x=>`<button data-answer="${x}" type="button" aria-label="${x}">${x}</button>`).join("")}</div></section>`;
    wireAnswers(String(value));
  }

  function wireAnswers(correct, onCorrect) {
    activeCorrect = String(correct);
    activeCorrectEffect = onCorrect || null;
  }

  function answer(btn) {
      if (answered || btn.classList.contains("is-wrong")) return;
      if (game?.type === "vehicle-sound") stopVehicleSound();
      const profile = feedbackProfile();
      if (btn.dataset.answer === activeCorrect) {
        answered = true; totalAttempts += 1; score += 1; btn.classList.add("is-correct");
        updateHintButton();
        board.querySelectorAll("[data-answer]").forEach((choice) => {
          choice.setAttribute("aria-disabled", "true");
          if (choice !== btn) choice.classList.add("is-answer-locked");
        });
        btn.classList.add(`pl-effect-${profile[2]}`);
        next.hidden = true; scoreEl.textContent = `Score: ${score}`;
        sparkleAt(btn, profile[2]);
        successTone(profile[2]);
        if (game.type === "letter") {
          scoreEl.classList.remove("pl-score-pop");
          void scoreEl.offsetWidth;
          scoreEl.classList.add("pl-score-pop");
        }
        const completedQuestion = questionIndex;
        Promise.resolve(activeCorrectEffect?.(btn)).then(() => {
          if (paused || shell.hidden || questionIndex !== completedQuestion || !answered) return;
          if (game.type === "vocabulary-quest") {
            const item = game.questions[questionIndex].item;
            showEventFeedback("good", `Great! ${item.english} = ${item.tamil}`, btn, 1100);
          } else {
            const correctText = ["letter", "catch", "hunt", "pop"].includes(game.type) && activeCorrect
              ? `${profile[0].replace(/!$/, "")}: ${activeCorrect}!`
              : profile[0];
            showEventFeedback("good", correctText, btn, 1050);
          }
          if (game.type === "puzzle") {
            next.hidden = true;
            advanceTimer = window.setTimeout(() => {
              if (paused || shell.hidden || questionIndex !== completedQuestion || !answered) return;
              if (++questionIndex >= game.questions.length) showComplete();
              else renderQuestion();
            }, 950);
            return;
          }
          advanceTimer = window.setTimeout(() => {
            if (paused || shell.hidden || questionIndex !== completedQuestion || !answered) return;
            if (++questionIndex >= game.questions.length) showComplete();
            else renderQuestion();
          }, game.type === "letter" ? 1400 : 1250);
        });
      } else {
        totalAttempts += 1;
        wrongAttempts += 1;
        questionWrongAttempts += 1;
        updateHintButton();
        saveActiveProgress();
        btn.classList.remove("is-wrong"); void btn.offsetWidth; btn.classList.add("is-wrong");
        playUiEffect("retry");
        showEventFeedback("try", profile[1], btn, game.type === "puzzle" ? 1100 : 900);
        window.setTimeout(() => btn.classList.remove("is-wrong"), 460);
      }
  }

  function celebrate() {
    const layer = shell.querySelector("#plConfetti");
    layer.innerHTML = Array.from({length:20},(_,i)=>`<i style="--x:${Math.random()*100}%;--d:${Math.random()*.8}s;--c:${i%5}">★</i>`).join("");
    setTimeout(()=>layer.innerHTML="",1500);
  }

  function successTone(effect = "sparkle") { playUiEffect(effect); }

  function stopAnimalEffect() {
    animalEffectNodes.forEach((node) => { try { node.stop?.(); } catch (_) {} try { node.disconnect?.(); } catch (_) {} });
    animalEffectNodes = [];
    if (animalEffectContext) { try { animalEffectContext.close(); } catch (_) {} animalEffectContext = null; }
  }

  function playGeneratedAnimalEffect(kind, button) {
    stopAnimalEffect();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      const ctx = new AudioCtx();
      animalEffectContext = ctx;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const master = ctx.createGain();
      master.gain.setValueAtTime(.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(.34, ctx.currentTime + .04);
      master.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.35);
      master.connect(ctx.destination);
      if (kind === "lion") {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.4), ctx.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        source.buffer = buffer; filter.type = "lowpass"; filter.frequency.setValueAtTime(520, ctx.currentTime); filter.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 1.3);
        source.connect(filter); filter.connect(master); source.start(); source.stop(ctx.currentTime + 1.4);
        animalEffectNodes.push(source, filter, master);
      } else if (kind === "cow") {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(620, ctx.currentTime);
        filter.Q.setValueAtTime(4.2, ctx.currentTime);
        filter.connect(master);
        [0, 1].forEach((voice) => {
          const oscillator = ctx.createOscillator();
          const gain = ctx.createGain();
          oscillator.type = voice ? "triangle" : "sawtooth";
          oscillator.frequency.setValueAtTime(voice ? 218 : 142, ctx.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(voice ? 158 : 98, ctx.currentTime + 1.18);
          gain.gain.setValueAtTime(.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(voice ? .24 : .34, ctx.currentTime + .1);
          gain.gain.setValueAtTime(voice ? .2 : .29, ctx.currentTime + .72);
          gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.28);
          oscillator.connect(gain);
          gain.connect(filter);
          oscillator.start();
          oscillator.stop(ctx.currentTime + 1.3);
          animalEffectNodes.push(oscillator, gain);
        });
        animalEffectNodes.push(filter, master);
      } else {
        [0, .2, .43, .68, .9].forEach((delay, index) => {
          const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
          oscillator.type = index % 2 ? "square" : "triangle";
          oscillator.frequency.setValueAtTime(760 + index * 95, ctx.currentTime + delay);
          oscillator.frequency.exponentialRampToValueAtTime(440 + index * 40, ctx.currentTime + delay + .12);
          gain.gain.setValueAtTime(.0001, ctx.currentTime + delay); gain.gain.exponentialRampToValueAtTime(.07, ctx.currentTime + delay + .02); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + delay + .14);
          oscillator.connect(gain); gain.connect(master); oscillator.start(ctx.currentTime + delay); oscillator.stop(ctx.currentTime + delay + .16);
          animalEffectNodes.push(oscillator, gain);
        });
        animalEffectNodes.push(master);
      }
      setSoundButtonPlaying(button, 1450);
      window.setTimeout(() => { if (animalEffectContext === ctx) stopAnimalEffect(); }, 1500);
      return true;
    } catch (_) { stopAnimalEffect(); return false; }
  }

  function setSoundButtonPlaying(button, duration = 1200) {
    if (soundFeedbackButton && soundFeedbackButton !== button) soundFeedbackButton.classList.remove("is-playing");
    soundFeedbackButton = button || null;
    if (!button) return;
    button.classList.add("is-playing");
    window.setTimeout(() => { button.classList.remove("is-playing"); if (soundFeedbackButton === button) soundFeedbackButton = null; }, duration);
  }

  function playSound(src, onFailure, button = null) {
    if (!src) { if (typeof onFailure === "function") onFailure(); return; }
    if (muted) {
      feedback.textContent = "Sound is off 🔇";
      feedback.className = "pl-feedback is-try";
      return;
    }
    stopAudio();
    window.PLBackgroundMusic?.duck(2200);
    if (src.startsWith("generated:")) {
      if (!playGeneratedAnimalEffect(src.slice(10), button)) {
        feedback.textContent = "This sound needs audio support in your browser.";
        feedback.className = "pl-feedback is-try";
      }
      return;
    }
    audio = preloadAudio(src);
    if (!audio) { if (typeof onFailure === "function") onFailure(); return; }
    audio.volume = 1;
    audio.loop = false;
    try { audio.currentTime = 0; } catch (_) {}
    const activeClip = audio;
    const finishVisual = () => { button?.classList.remove("is-playing"); activeClip.removeEventListener("ended", finishVisual); };
    activeClip.addEventListener("ended", finishVisual);
    button?.classList.add("is-playing");
    activeClip.play().catch(() => {
      finishVisual();
      if (audio === activeClip) activeClip.currentTime = 0;
      if (typeof onFailure === "function") onFailure();
      else {
        feedback.textContent = "Tap Play Sound again 🔊";
        feedback.className = "pl-feedback is-try";
      }
    });
  }
  function stopAudio() {
    stopAnimalQuizTimer();
    stopAnimalEffect();
    stopUiEffect();
    soundFeedbackButton?.classList.remove("is-playing");
    soundFeedbackButton = null;
    if (game?.type === "tamil-builder") cancelTamilPlayback();
    else if (audio) { audio.pause(); try { audio.currentTime = 0; } catch (_) {} audio = null; }
    if (game?.type === "vehicle-sound") stopVehicleSound();
    if (game?.type === "vocabulary-quest") {
      window.clearTimeout(speechStartTimer);
      window.clearTimeout(voiceLoadTimer);
      activeUtterance = null;
      window.speechSynthesis?.cancel();
    }
  }

  function showComplete() {
    clearPauseState();
    shell.dataset.screen = "complete";
    clearEventFeedback();
    feedback.textContent = "";
    feedback.className = "pl-feedback";
    const safeAttempts = Math.max(score, totalAttempts);
    const accuracy = safeAttempts ? Math.round((score / safeAttempts) * 100) : 0;
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const progressResult = saveCompletedProgress(accuracy, stars);
    const improvementText = progressResult.previousBestAccuracy === 0
      ? "First completed accuracy saved!"
      : progressResult.accuracyImprovement > 0
        ? `New best accuracy — improved by ${progressResult.accuracyImprovement}%!`
        : progressResult.accuracyImprovement === 0
          ? "You matched your best accuracy!"
          : `${progressResult.bestAccuracy - accuracy}% away from your best accuracy.`;
    const newlyEarned = new Set(progressResult.earnedAchievements);
    const achievementMarkup = progressResult.achievements.length
      ? `<div class="pl-result-achievements" aria-label="Unlocked achievements">${achievementCatalog.filter((achievement) => progressResult.achievements.includes(achievement.id)).map((achievement) => `<span class="${newlyEarned.has(achievement.id) ? "is-new" : ""}"><i aria-hidden="true">${achievement.icon}</i><b>${achievement.label}</b>${newlyEarned.has(achievement.id) ? "<em>NEW</em>" : ""}</span>`).join("")}</div>`
      : "";
    level.textContent = "Complete"; if (hudLevel) hudLevel.textContent = "✓"; scoreEl.textContent = `Score: ${score}`; next.hidden = true;
    if (game.type === "pop" || game.type === "pop-number") shell.style.setProperty("--question-progress", "100%");
    const presentation = applyGamePresentation();
    const resultArt = game.introImage || `assets/launcher-card-${game.number}-${game.number==='02'?'puzzle':game.number==='03'?'abc':game.number==='04'?'elephant':game.number==='05'?'cow':game.number==='06'?'letter':game.number==='07'?'balloons':game.number==='10'?'memory-match':'numbers'}.webp`;
    const completionMessages = {
      "puzzle-desk":"Puzzle completed — every piece found its place!",
      "letter-sky":"Wonderful letter work — you found them all!",
      "sound-stage":"Super listening — every sound was matched!",
      "counting-scene":"Amazing counting — your number skills shine!",
      "memory-table":"Memory master — all the matches are complete!",
      "sorting-yard":"Everything is sorted into the right place!",
      "adventure-map":"Mission complete — you reached the finish!",
      "creative-workshop":"Creative challenge complete — beautiful work!",
      "explorer-scene":"Discovery complete — what a brilliant explorer!"
    };
    board.innerHTML = `<section class="pl-complete pl-unique-complete result-${presentation.layout} variant-${presentation.variant}">
      <div class="pl-result-scene"><span class="pl-result-icon" aria-hidden="true">${presentation.icon}</span><div class="pl-result-frame"><img src="${resultArt}" alt="${game.title} celebration"></div><div class="pl-result-tokens" aria-hidden="true">${presentation.tokens.map((token) => `<i>${token}</i>`).join("")}</div></div>
      <div class="pl-result-copy"><span class="pl-result-badge">🏆 ${presentation.label.toUpperCase()} COMPLETE</span><h1>${game.title} Complete!</h1><div class="pl-stars" aria-label="${stars} stars">${"⭐".repeat(stars)}${"☆".repeat(3-stars)}</div><h2>${completionMessages[presentation.layout]}</h2><div class="pl-result-metrics" aria-label="Game result details"><div><strong>${score}/${game.questions.length}</strong><span>Completed</span></div><div><strong>${wrongAttempts}</strong><span>Wrong tries</span></div><div><strong>${accuracy}%</strong><span>Accuracy</span></div><div><strong>${progressResult.bestAccuracy}%</strong><span>Best accuracy</span></div></div><p class="pl-result-improvement">${improvementText}</p>${achievementMarkup}<p class="pl-completed-count">Completed ${game.questions.length} activities • Progress saved</p><div class="pl-result-actions"><button class="pl-play-again" type="button">↻ Play ${game.title} Again</button><button class="pl-complete-home" type="button">⌂ Home</button></div></div>
    </section>`;
    celebrate();
    playUiEffect("complete");
    board.querySelector(".pl-play-again").addEventListener("click", ()=>{if(game.type==="pop")game={...game,questions:shuffle(game.questions)};resetSessionProgress();renderQuestion();});
    board.querySelector(".pl-complete-home").addEventListener("click", () => showLauncher());
  }

  next.addEventListener("click", () => { if (paused || !answered) return; if (++questionIndex >= game.questions.length) showComplete(); else renderQuestion(); });
  shell.querySelector(".pl-home").addEventListener("click", () => showLauncher());
  pauseButton.addEventListener("click", () => setPaused(!paused));
  hintButton.addEventListener("click", showHint);
  pauseOverlay.querySelector(".pl-pause-resume").addEventListener("click", () => setPaused(false));
  pauseOverlay.querySelector(".pl-pause-home").addEventListener("click", () => showLauncher());
  soundButton.addEventListener("click", () => {
    muted = !muted;
    if (window.PLBackgroundMusic) window.PLBackgroundMusic.setEnabled(!muted);
    else localStorage.setItem("match-word-music-enabled",String(!muted));
    syncSoundPreference();
    if (muted) stopAudio();
  });
  document.querySelectorAll("[data-game-id]").forEach(card => card.addEventListener("click", () => openGame(card.dataset.gameId)));
  window.PLPlayLearn = { start: startCurrentGame, answer };
  shell.addEventListener("click", (event) => {
    const difficultyButton = event.target.closest("[data-difficulty-choice]");
    const startButton = event.target.closest(".pl-start");
    const answerButton = event.target.closest("[data-answer]");
    if (difficultyButton) setDifficulty(difficultyButton.dataset.difficultyChoice);
    else if (startButton) startCurrentGame();
    else if (!paused && answerButton && answerButton.dataset.suppressPuzzleClick !== "true") answer(answerButton);
  }, { capture: true });
  document.addEventListener("keydown", (event) => {
    if (shell.hidden || shell.dataset.screen !== "gameplay" || event.key !== "Escape") return;
    event.preventDefault();
    setPaused(!paused);
  });
  window.addEventListener("popstate", () => {
    if (!shell.hidden) showLauncher(false);
  });
  syncSoundPreference();
})();

const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9224";
const appUrl = process.env.APP_URL || "http://127.0.0.1:4191/index.html";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function openTarget() {
  const response = await fetch(`${endpoint}/json/new?${encodeURIComponent(appUrl)}`, { method: "PUT" });
  if (!response.ok) throw new Error(`Could not create audit tab: ${response.status}`);
  return response.json();
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result || {});
    } else if (message.method) events.push(message);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const messageId = ++id;
    pending.set(messageId, { resolve, reject });
    socket.send(JSON.stringify({ id: messageId, method, params }));
  });
  return { socket, send, events };
}

async function evaluate(send, expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Runtime evaluation failed");
  return result.result?.value;
}

async function waitForLauncher(send, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const state = await evaluate(send, `({ready:document.readyState,cards:document.querySelectorAll('.game-card').length,url:location.href})`);
    if (state?.cards) return state;
    await sleep(120);
  }
  return evaluate(send, `({ready:document.readyState,cards:document.querySelectorAll('.game-card').length,url:location.href,body:document.body?.innerText?.slice(0,120)})`);
}

async function waitForSelector(send, selector, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(send, `Boolean(document.querySelector(${JSON.stringify(selector)}))`)) return true;
    await sleep(100);
  }
  return false;
}

const inspectionExpression = (selector, isWordGame) => `
  (async () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const existingWordExperience = ${isWordGame} ? document.querySelector('.word-experience') : null;
    const card = document.querySelector(${JSON.stringify(selector)});
    if (!existingWordExperience && !card) return { launchMissing:true };
    if (!existingWordExperience) card.click();
    await wait(existingWordExperience ? 35 : 90);
    const activeRoot = document.querySelector('.word-experience:not([hidden]),.pl-game-shell-polished:not([hidden])');
    await Promise.all([...(activeRoot?.querySelectorAll('img') || [])].map(img => img.decode?.().catch(() => {})));
    const rect = (el) => el ? el.getBoundingClientRect() : null;
    const intersects = (a,b) => Boolean(a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
    const visible = (el) => Boolean(el && !el.hidden && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
    const base = {
      viewport: [innerWidth, innerHeight],
      pageOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      brokenImages: [...document.images].filter(img => visible(img) && img.complete && !img.naturalWidth).map(img => img.getAttribute('src')),
    };
    if (${isWordGame}) {
      const views = [...document.querySelectorAll('.word-experience .word-view')];
      const intro = {
        ...base,
        screen:'home',
        bodyWordMode:document.body.classList.contains('word-mode'),
        experienceHidden:document.querySelector('.word-experience')?.hidden,
        experienceDisplay:document.querySelector('.word-experience') ? getComputedStyle(document.querySelector('.word-experience')).display : null,
        viewStates:views.map(v => ({name:v.dataset.wordView,hidden:v.hidden,display:getComputedStyle(v).display,active:v.classList.contains('is-active')})),
        visibleViews: views.filter(visible).map(v => v.dataset.wordView),
        leakedHiddenViews: views.filter(v => v.hidden && getComputedStyle(v).display !== 'none').map(v => v.dataset.wordView),
        titleTextOverflow: (() => { const text=document.querySelector('.word-top-title strong'); return Boolean(text && text.scrollWidth > text.clientWidth + 2); })(),
      };
      document.querySelector('.word-main-play[data-word-action="levels"]')?.click();
      await wait(55);
      const levels = {
        visibleViews: views.filter(visible).map(v => v.dataset.wordView),
        leakedHiddenViews: views.filter(v => v.hidden && getComputedStyle(v).display !== 'none').map(v => v.dataset.wordView),
      };
      document.querySelector('.word-level-card:not(.locked)')?.click();
      await wait(80);
      const choices = [...document.querySelectorAll('.word-choice')];
      const choiceRects = choices.map(rect);
      const headerControls = [
        document.querySelector('.word-play-header .word-back-button'),
        document.querySelector('.word-hearts'),
        document.querySelector('.word-progress-pill'),
        document.querySelector('.word-hint-button'),
        document.querySelector('.word-pause-button')
      ].map(rect);
      const play = {
        visibleViews: views.filter(visible).map(v => v.dataset.wordView),
        leakedHiddenViews: views.filter(v => v.hidden && getComputedStyle(v).display !== 'none').map(v => v.dataset.wordView),
        choices: choices.length,
        choicesClipped: choiceRects.some(r => r && (r.left < -1 || r.right > innerWidth + 1)),
        choiceColumns: new Set(choiceRects.map(r => r && Math.round(r.left))).size,
        headerControlsClipped: headerControls.some(r => r && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)),
        headerControlOverlap: headerControls.some((a,index) => headerControls.slice(index + 1).some(b => intersects(a,b))),
      };
      return { intro, levels, play };
    }
    const shell = document.querySelector('.pl-game-shell-polished');
    if (!shell) return { shellMissing:true, bodyClasses:document.body.className, launcherHidden:document.querySelector('#startScreen')?.hidden };
    const home = rect(shell?.querySelector('.pl-home'));
    const sound = rect(shell?.querySelector('.pl-sound'));
    const title = rect(shell?.querySelector('.pl-hud-title'));
    const titleText = shell?.querySelector('.pl-hud-title b');
    const media = rect(shell?.querySelector('.pl-intro-media-card'));
    const start = rect(shell?.querySelector('.pl-start'));
    const intro = {
      ...base,
      screen: shell?.dataset.screen,
      shellHidden:shell.hidden,
      gameNumber: shell?.dataset.gameNumber,
      controlsClipped: [home,sound].some(r => r && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)),
      titleControlOverlap: intersects(title,home) || intersects(title,sound),
      titleTextOverflow:Boolean(titleText && titleText.scrollWidth > titleText.clientWidth + 2),
      centerDelta: media && start ? Math.round(Math.abs((media.left + media.width/2) - (start.left + start.width/2))) : null,
      startBelowCard: media && start ? start.top >= media.bottom - 2 : null,
    };
    shell?.querySelector('.pl-start')?.click();
    for (let attempt = 0; attempt < 40 && shell?.dataset.screen !== 'gameplay'; attempt += 1) await wait(50);
    const board = shell?.querySelector('.pl-board');
    const gameplay = {
      screen: shell?.dataset.screen,
      shellHidden:shell?.hidden,
      boardChildren:board?.children?.length || 0,
      boardEmpty: !board?.textContent?.trim() && !board?.querySelector('img,canvas,svg,button'),
      pageOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      brokenImages: [...(board?.querySelectorAll('img') || [])].filter(img => img.complete && !img.naturalWidth).map(img => img.getAttribute('src')),
      answerControls: board?.querySelectorAll('button,[draggable="true"],canvas').length || 0,
    };
    shell?.querySelector('.pl-home')?.click();
    await wait(35);
    return { intro, gameplay };
  })()
`;

function collectIssues(result, label) {
  const issues = [];
  if (result?.launchMissing) return [`${label}: launch card missing`];
  if (result?.shellMissing) return [`${label}: game shell missing`];
  for (const [stage, state] of Object.entries(result || {})) {
    if (!state || typeof state !== "object") continue;
    if (state.pageOverflowX) issues.push(`${label} ${stage}: horizontal overflow`);
    if (state.controlsClipped) issues.push(`${label} ${stage}: header control clipped`);
    if (state.titleControlOverlap) issues.push(`${label} ${stage}: title/control overlap`);
    if (state.titleTextOverflow) issues.push(`${label} ${stage}: title text overflows capsule`);
    if (state.centerDelta != null && state.centerDelta > 3) issues.push(`${label} ${stage}: intro axes differ by ${state.centerDelta}px`);
    if (state.startBelowCard === false) issues.push(`${label} ${stage}: start button is not below card`);
    if (state.boardEmpty) issues.push(`${label} ${stage}: empty board`);
    if (Array.isArray(state.brokenImages) && state.brokenImages.length) issues.push(`${label} ${stage}: broken images ${state.brokenImages.join(", ")}`);
    if (Array.isArray(state.leakedHiddenViews) && state.leakedHiddenViews.length) issues.push(`${label} ${stage}: hidden views displayed ${state.leakedHiddenViews.join(", ")}`);
    if (Array.isArray(state.visibleViews) && state.visibleViews.length !== 1) issues.push(`${label} ${stage}: visible views ${state.visibleViews.join(", ")}`);
    if (stage === "play" && !state.choices) issues.push(`${label} ${stage}: no choices`);
    if (stage === "play" && state.choices !== 6) issues.push(`${label} ${stage}: expected 6 choices, found ${state.choices}`);
    if (stage === "play" && state.choicesClipped) issues.push(`${label} ${stage}: answer choice clipped horizontally`);
    if (stage === "play" && state.headerControlsClipped) issues.push(`${label} ${stage}: status control clipped`);
    if (stage === "play" && state.headerControlOverlap) issues.push(`${label} ${stage}: status controls overlap`);
    if (stage === "play" && /@(390x844|490x900)$/.test(label) && state.choiceColumns !== 2) issues.push(`${label} ${stage}: expected 2 mobile choice columns, found ${state.choiceColumns}`);
    if (stage === "gameplay" && !state.answerControls) issues.push(`${label} ${stage}: no interactive controls`);
  }
  return issues;
}

(async () => {
  const target = await openTarget();
  const { socket, send, events } = await connect(target.webSocketDebuggerUrl);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  const requestedViewport = process.env.AUDIT_VIEWPORT;
  const viewports = requestedViewport === "mobile"
    ? [{ width:390, height:844, name:"mobile" }]
    : requestedViewport === "phone490"
      ? [{ width:490, height:900, name:"phone490" }]
    : requestedViewport === "desktop"
      ? [{ width:1366, height:900, name:"desktop" }]
      : [{ width:390, height:844, name:"mobile" }, { width:1366, height:900, name:"desktop" }];
  const allIssues = [];
  const checked = [];
  for (const viewport of viewports) {
    await send("Emulation.setDeviceMetricsOverride", { width:viewport.width, height:viewport.height, deviceScaleFactor:1, mobile:viewport.width < 600 });
    const initialNavigation = await send("Page.navigate", { url:appUrl });
    const launcherState = await waitForLauncher(send);
    if (!launcherState.cards) throw new Error(`Launcher did not load: ${JSON.stringify({initialNavigation,launcherState})}`);
    const cards = await evaluate(send, `([...document.querySelectorAll('.game-card')].map(card => ({number:card.querySelector('.game-number')?.textContent?.trim(), id:card.dataset.gameId || null, custom:card.dataset.launch || null})))`);
    const requestedGame = process.env.AUDIT_GAME;
    const fromGame = Number(process.env.AUDIT_FROM || 1);
    const toGame = Number(process.env.AUDIT_TO || 90);
    const eligible = cards.filter(card => card.number && card.number !== "08" && (card.id || card.custom) && Number(card.number) >= fromGame && Number(card.number) <= toGame && (!requestedGame || card.number === requestedGame));
    for (const card of eligible) {
      if (card.custom === "match-word") {
        await send("Page.navigate", { url:`${appUrl}?game=fruits&type=word` });
        await waitForSelector(send, ".word-experience");
      } else {
        await waitForLauncher(send);
        await waitForSelector(send, ".pl-game-shell-polished");
      }
      const selector = card.custom ? `[data-launch="${card.custom}"]` : `[data-game-id="${card.id}"]`;
      const label = `${card.number}-${card.id || card.custom}@${viewport.name}`;
      try {
        const result = await evaluate(send, inspectionExpression(selector, card.custom === "match-word"));
        allIssues.push(...collectIssues(result, label));
        checked.push(label);
      } catch (error) {
        allIssues.push(`${label}: ${error.message}`);
      }
      if (card.custom === "match-word") {
        await send("Page.navigate", { url:appUrl });
        await waitForLauncher(send);
      }
    }
  }
  const consoleIssues = events.filter(event => event.method === "Runtime.exceptionThrown" || (event.method === "Log.entryAdded" && ["error","warning"].includes(event.params?.entry?.level))).map(event => {
    const entry = event.params?.entry;
    return [entry?.text || event.params?.exceptionDetails?.text || event.method, entry?.url].filter(Boolean).join(" — ");
  });
  console.log(JSON.stringify({ checked:checked.length, eligibleGames:checked.length / viewports.length, viewports:viewports.map(v => `${v.width}x${v.height}`), issues:allIssues, consoleIssues:[...new Set(consoleIssues)] }, null, 2));
  socket.close();
})().catch((error) => { console.error(error.stack || error); process.exitCode = 1; });

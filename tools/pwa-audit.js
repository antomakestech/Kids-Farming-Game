const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9230";
const appUrl = process.env.APP_URL || "http://127.0.0.1:4197/index.html";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function openTarget() {
  const response = await fetch(`${endpoint}/json/new?${encodeURIComponent(appUrl)}`, { method:"PUT" });
  if (!response.ok) throw new Error(`Could not create PWA audit tab: ${response.status}`);
  return response.json();
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once:true });
    socket.addEventListener("error", reject, { once:true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const task = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) task.reject(new Error(message.error.message));
    else task.resolve(message.result || {});
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const messageId = ++id;
    pending.set(messageId, { resolve, reject });
    socket.send(JSON.stringify({ id:messageId, method, params }));
  });
  return { socket, send };
}

async function evaluate(send, expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise:true, returnByValue:true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Runtime evaluation failed");
  return result.result?.value;
}

async function waitForCards(send, timeout = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const count = await evaluate(send, "document.querySelectorAll('.game-card').length");
    if (count === 90) return count;
    await sleep(150);
  }
  return evaluate(send, "document.querySelectorAll('.game-card').length");
}

(async () => {
  const target = await openTarget();
  const { socket, send } = await connect(target.webSocketDebuggerUrl);
  try {
    await send("Runtime.enable");
    await send("Page.enable");
    await send("Network.enable");
    const onlineCards = await waitForCards(send);
    const removedStripCount = await evaluate(send, "document.querySelectorAll('.launcher-progress-strip, .launcher-streak-badge, .launcher-learning-progress').length");
    const install = await evaluate(send, `Promise.race([
      (async () => {
        const started = Date.now();
        while (!window.PLPWA?.registered && Date.now() - started < 5000) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        const registration = await navigator.serviceWorker.ready;
        await new Promise((resolve) => setTimeout(resolve, 400));
        return {
          supported:true,
          active:Boolean(registration.active),
          controlled:Boolean(navigator.serviceWorker.controller),
          caches:await caches.keys(),
          manifest:(await fetch('manifest.webmanifest')).ok,
          pwa:window.PLPWA || null
        };
      })(),
      new Promise((resolve) => setTimeout(() => resolve({supported:true,timeout:true}), 10000))
    ])`);
    await send("Network.emulateNetworkConditions", { offline:true, latency:0, downloadThroughput:0, uploadThroughput:0 });
    await send("Page.reload", { ignoreCache:true });
    const offlineCards = await waitForCards(send);
    await send("Network.emulateNetworkConditions", { offline:false, latency:0, downloadThroughput:-1, uploadThroughput:-1 });
    const result = { onlineCards, removedStripCount, install, offlineCards, offlineReady:offlineCards === 90 };
    console.log(JSON.stringify(result, null, 2));
    if (onlineCards !== 90 || removedStripCount !== 0 || !install?.active || !install?.manifest || offlineCards !== 90) process.exitCode = 1;
  } finally {
    try { await send("Network.emulateNetworkConditions", { offline:false, latency:0, downloadThroughput:-1, uploadThroughput:-1 }); } catch (_) {}
    socket.close();
    await fetch(`${endpoint}/json/close/${target.id}`).catch(() => {});
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

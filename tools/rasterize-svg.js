const fs = require("fs");

const [sourceUrl, outputPath, widthText, heightText] = process.argv.slice(2);
const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9230";
const width = Number(widthText);
const height = Number(heightText);

if (!sourceUrl || !outputPath || !width || !height) {
  throw new Error("Usage: node tools/rasterize-svg.js <url> <output> <width> <height>");
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const callbacks = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) callbacks.reject(new Error(message.error.message));
    else callbacks.resolve(message.result || {});
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const messageId = ++id;
    pending.set(messageId, { resolve, reject });
    socket.send(JSON.stringify({ id: messageId, method, params }));
  });
  return { socket, send };
}

(async () => {
  const targetResponse = await fetch(`${endpoint}/json/new?${encodeURIComponent(sourceUrl)}`, { method: "PUT" });
  if (!targetResponse.ok) throw new Error(`Could not create browser target: ${targetResponse.status}`);
  const target = await targetResponse.json();
  const { socket, send } = await connect(target.webSocketDebuggerUrl);
  try {
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
    await send("Page.navigate", { url: sourceUrl });
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const capture = await send("Page.captureScreenshot", {
      format: "webp",
      quality: 88,
      fromSurface: true,
      captureBeyondViewport: false,
      clip: { x: 0, y: 0, width, height, scale: 1 }
    });
    fs.writeFileSync(outputPath, Buffer.from(capture.data, "base64"));
    console.log(JSON.stringify({ outputPath, width, height, bytes: fs.statSync(outputPath).size }));
  } finally {
    socket.close();
    await fetch(`${endpoint}/json/close/${target.id}`).catch(() => {});
  }
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});

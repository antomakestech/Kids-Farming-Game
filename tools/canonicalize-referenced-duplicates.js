const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const assetsRoot = path.join(root, "assets");
const apply = process.argv.includes("--apply");
const protectedPattern = /(?:^|[\\/-])(?:game-bg-08|launcher-card-08|word-basket)(?:[.\\/-]|$)/i;
const textExtensions = new Set([".html", ".css", ".js", ".json", ".md", ".txt"]);

function walk(directory, predicate, output = []) {
  for (const entry of fs.readdirSync(directory, {withFileTypes:true})) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute, predicate, output);
    else if (predicate(absolute)) output.push(absolute);
  }
  return output;
}

const sourceFiles = walk(root, (file) => !file.startsWith(assetsRoot + path.sep) && textExtensions.has(path.extname(file).toLowerCase()));
const sources = new Map(sourceFiles.map((file) => [file, fs.readFileSync(file, "utf8")]));
const assets = walk(assetsRoot, () => true);
const groups = new Map();
for (const file of assets) {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  groups.set(hash, [...(groups.get(hash) || []), file]);
}

function occurrenceCount(relative) {
  const helperPath = relative.replace(/^assets\//, "");
  let count = 0;
  for (const source of sources.values()) {
    count += source.split(relative).length - 1;
    count += [...source.matchAll(/\basset\(["']([^"']+)["']\)/g)].filter((match) => match[1] === helperPath).length;
  }
  return count;
}

const plans = [];
for (const group of groups.values()) {
  if (group.length < 2) continue;
  const records = group.map((file) => {
    const relative = path.relative(root, file).replaceAll("\\", "/");
    return {file, relative, count:occurrenceCount(relative), size:fs.statSync(file).size};
  });
  if (records.some((record) => protectedPattern.test(record.relative))) continue;
  const referenced = records.filter((record) => record.count > 0);
  if (referenced.length < 2) continue;
  referenced.sort((left, right) => right.count - left.count || Number(!/-2\.[^.]+$/i.test(left.relative)) - Number(!/-2\.[^.]+$/i.test(right.relative)) || left.relative.localeCompare(right.relative));
  const canonical = referenced[0];
  referenced.slice(1).forEach((duplicate) => plans.push({canonical, duplicate}));
}

const affectedFiles = new Set();
for (const plan of plans) {
  const duplicateHelper = plan.duplicate.relative.replace(/^assets\//, "");
  const canonicalHelper = plan.canonical.relative.replace(/^assets\//, "");
  for (const [file, original] of sources) {
    let updated = original.replaceAll(plan.duplicate.relative, plan.canonical.relative);
    updated = updated.replaceAll(`asset("${duplicateHelper}")`, `asset("${canonicalHelper}")`);
    updated = updated.replaceAll(`asset('${duplicateHelper}')`, `asset('${canonicalHelper}')`);
    if (updated !== original) {
      sources.set(file, updated);
      affectedFiles.add(file);
    }
  }
}

console.log(JSON.stringify({
  mode:apply ? "apply" : "dry-run",
  canonicalizedReferences:plans.length,
  affectedSourceFiles:affectedFiles.size,
  recoverableMB:Number((plans.reduce((sum, plan) => sum + plan.duplicate.size, 0) / 1048576).toFixed(2)),
  sample:plans.slice(0, 25).map((plan) => ({from:plan.duplicate.relative, to:plan.canonical.relative}))
}, null, 2));

if (apply) {
  for (const file of affectedFiles) fs.writeFileSync(file, sources.get(file), "utf8");
  console.log(`Updated ${affectedFiles.size} source files.`);
}

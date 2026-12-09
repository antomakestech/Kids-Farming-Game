const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const assetsRoot = path.join(root, "assets");
const apply = process.argv.includes("--apply");
const backupArg = process.argv.find((argument) => argument.startsWith("--backup="));
const backupRoot = backupArg ? path.resolve(backupArg.slice("--backup=".length)) : null;
const codexRoot = path.resolve(root, "..", "..", "..", "..");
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
const sourceText = sourceFiles.map((file) => fs.readFileSync(file, "utf8").replaceAll("\\", "/")).join("\n");
const generatedReferences = [...sourceText.matchAll(/\basset\(["']([^"']+)["']\)/g)].map((match) => `assets/${match[1]}`).join("\n");
const referenceText = `${sourceText}\n${generatedReferences}`;

const candidates = walk(assetsRoot, (file) => file.toLowerCase().endsWith(".png"))
  .map((file) => {
    const relative = path.relative(root, file).replaceAll("\\", "/");
    const webp = file.replace(/\.png$/i, ".webp");
    return {file, relative, webp, size:fs.statSync(file).size};
  })
  .filter((item) => fs.existsSync(item.webp) && !referenceText.includes(item.relative) && !protectedPattern.test(item.relative))
  .sort((left, right) => right.size - left.size);

const bytes = candidates.reduce((sum, candidate) => sum + candidate.size, 0);
console.log(JSON.stringify({
  mode:apply ? "apply" : "dry-run",
  supersededPngs:candidates.length,
  recoverableMB:Number((bytes / 1048576).toFixed(2)),
  sample:candidates.slice(0, 30).map(({relative, webp, size}) => ({
    relative,
    active:path.relative(root, webp).replaceAll("\\", "/"),
    MB:Number((size / 1048576).toFixed(2))
  }))
}, null, 2));

if (!apply) process.exit(0);
if (!backupRoot) throw new Error("--backup=<absolute backup folder> is required with --apply");
if (!backupRoot.toLowerCase().startsWith(codexRoot.toLowerCase())) throw new Error("Backup folder must remain inside the Codex workspace");

for (const candidate of candidates) {
  const destination = path.join(backupRoot, path.relative(assetsRoot, candidate.file));
  fs.mkdirSync(path.dirname(destination), {recursive:true});
  fs.renameSync(candidate.file, destination);
}
console.log(`Archived ${candidates.length} superseded PNG files to ${backupRoot}`);

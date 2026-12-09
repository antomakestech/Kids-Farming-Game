from __future__ import annotations

import json
import shutil
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
BACKUP = ROOT.parent / f"{ROOT.name}-performance-backup-20261201"
SOURCE_FILES = [ROOT / "index.html", ROOT / "script.js", ROOT / "style.css"]
SOURCE_FILES.extend((ROOT / "games").rglob("*.js"))
SOURCE_FILES.extend((ROOT / "games").rglob("*.css"))

PROTECTED = {
    "assets/level-2-bg.png",          # Game 08 gameplay background
    "assets/launcher-card-08-basket.png",
    "assets/basket-target.png",
}

PNG_TO_WEBP = {
    "assets/game-bg-01.png": "assets/game-bg-01-optimized.webp",
    "assets/intro-shape-match.png": "assets/intro-shape-match-optimized.webp",
    "assets/match-word-portrait-bg.png": "assets/match-word-portrait-bg-optimized.webp",
    "assets/start-bg-play-learn.png": "assets/start-bg-play-learn-optimized.webp",
}


def runtime_text() -> str:
    return "\n".join(path.read_text(encoding="utf-8", errors="ignore") for path in SOURCE_FILES)


def backup(path: Path) -> None:
    target = BACKUP / path.relative_to(ROOT)
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        shutil.copy2(path, target)


def save_webp(source: Path, target: Path, quality: int = 82) -> int:
    with Image.open(source) as image:
        image.load()
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "WEBP", quality=quality, method=6, optimize=True)
    return target.stat().st_size


def replace_references(old: str, new: str) -> int:
    replacements = 0
    for path in SOURCE_FILES:
        text = path.read_text(encoding="utf-8", errors="ignore")
        count = text.count(old)
        if count:
            path.write_text(text.replace(old, new), encoding="utf-8", newline="\n")
            replacements += count
    return replacements


def main() -> None:
    before_total = sum(path.stat().st_size for path in ASSETS.rglob("*") if path.is_file())
    source_text = runtime_text()
    report: list[dict[str, object]] = []

    # Convert the few referenced PNGs that are still above 2 MB. Originals are
    # moved out of the deployable project only after all references are updated.
    for old, new in PNG_TO_WEBP.items():
        source = ROOT / old
        target = ROOT / new
        if old in PROTECTED or not source.exists() or old not in source_text:
            continue
        backup(source)
        old_size = source.stat().st_size
        new_size = save_webp(source, target)
        refs = replace_references(old, new)
        if refs:
            source.unlink()
            report.append({"asset": old, "new": new, "before": old_size, "after": new_size, "refs": refs})
        else:
            target.unlink(missing_ok=True)

    # Recompress only runtime-referenced WebP files over 2 MB. If Pillow cannot
    # make a file at least 5% smaller, the original remains byte-for-byte intact.
    source_text = runtime_text()
    for source in ASSETS.rglob("*.webp"):
        rel = source.relative_to(ROOT).as_posix()
        if rel in PROTECTED or rel not in source_text or source.stat().st_size <= 2 * 1024 * 1024:
            continue
        backup(source)
        old_size = source.stat().st_size
        temp = source.with_suffix(".optimized.tmp.webp")
        new_size = save_webp(source, temp)
        if new_size <= old_size * 0.95:
            temp.replace(source)
            report.append({"asset": rel, "new": rel, "before": old_size, "after": new_size, "refs": None})
        else:
            temp.unlink(missing_ok=True)

    # Heavy files with no runtime reference are not shipped. Keep them in the
    # sibling backup so source artwork can still be recovered later.
    source_text = runtime_text()
    archived: list[str] = []
    for source in list(ASSETS.rglob("*")):
        if not source.is_file() or source.stat().st_size <= 2 * 1024 * 1024:
            continue
        rel = source.relative_to(ROOT).as_posix()
        asset_relative = rel.removeprefix("assets/")
        if rel in PROTECTED or rel in source_text or asset_relative in source_text:
            continue
        backup(source)
        source.unlink()
        archived.append(rel)

    after_total = sum(path.stat().st_size for path in ASSETS.rglob("*") if path.is_file())
    output = {
        "optimized": len(report),
        "beforeMB": round(before_total / 1024 / 1024, 2),
        "afterMB": round(after_total / 1024 / 1024, 2),
        "savedMB": round((before_total - after_total) / 1024 / 1024, 2),
        "backup": str(BACKUP),
        "archivedUnused": archived,
        "files": [
            {
                **entry,
                "beforeMB": round(int(entry["before"]) / 1024 / 1024, 2),
                "afterMB": round(int(entry["after"]) / 1024 / 1024, 2),
            }
            for entry in report
        ],
    }
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()

from __future__ import annotations

import re
from pathlib import Path

from PIL import Image, ImageChops


ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "games" / "game-backgrounds.js"
PROTECTED_GAME = "08"


def convert_lossless(source: Path) -> tuple[Path, int, int]:
    target = source.with_suffix(".webp")
    with Image.open(source) as original:
        original.load()
        original.save(target, "WEBP", lossless=True, method=4)
        with Image.open(target) as converted:
            converted.load()
            if original.size != converted.size:
                raise RuntimeError(f"Dimension mismatch: {source}")
            left = original.convert("RGBA")
            right = converted.convert("RGBA")
            if ImageChops.difference(left, right).getbbox() is not None:
                raise RuntimeError(f"Pixel mismatch: {source}")
    return target, source.stat().st_size, target.stat().st_size


def main() -> None:
    config = CONFIG.read_text(encoding="utf-8")
    entry_pattern = re.compile(r'(?P<prefix>\s*"(?P<number>\d{2})"\s*:\s*Object\.freeze\(\{)(?P<body>.*?)(?P<suffix>\}\),?)', re.S)
    asset_pattern = re.compile(r'assets/game-bg-[^"\s]+\.png')
    converted_paths: dict[str, str] = {}
    totals = {"before": 0, "after": 0, "files": 0}

    def update_entry(match: re.Match[str]) -> str:
        number = match.group("number")
        body = match.group("body")
        if number == PROTECTED_GAME:
            return match.group(0)
        for relative in dict.fromkeys(asset_pattern.findall(body)):
            if relative not in converted_paths:
                source = ROOT / relative
                if not source.exists():
                    raise FileNotFoundError(source)
                target, before, after = convert_lossless(source)
                target_relative = target.relative_to(ROOT).as_posix()
                converted_paths[relative] = target_relative
                totals["before"] += before
                totals["after"] += after
                totals["files"] += 1
                print(f"{number}: {relative} -> {target_relative} ({before} -> {after})", flush=True)
            body = body.replace(relative, converted_paths[relative])
        return f'{match.group("prefix")}{body}{match.group("suffix")}'

    updated = entry_pattern.sub(update_entry, config)
    if updated == config:
        raise RuntimeError("No eligible background references were updated")
    CONFIG.write_text(updated, encoding="utf-8")
    saved = totals["before"] - totals["after"]
    print(
        f'Converted {totals["files"]} backgrounds; '
        f'{totals["before"] / 1048576:.2f} MB -> {totals["after"] / 1048576:.2f} MB; '
        f'saved {saved / 1048576:.2f} MB.',
        flush=True,
    )


if __name__ == "__main__":
    main()

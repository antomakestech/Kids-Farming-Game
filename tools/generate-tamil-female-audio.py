import asyncio
import json
from pathlib import Path

import edge_tts


VOICE = "ta-IN-PallaviNeural"
ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "audio" / "tamil-female"

UYIR = ["அ", "ஆ", "இ", "ஈ", "உ", "ஊ", "எ", "ஏ", "ஐ", "ஒ", "ஓ", "ஔ"]
UYIR_EXAMPLES = ["அம்மா", "ஆடு", "இலை", "ஈ", "உடல்", "ஊஞ்சல்", "எலி", "ஏணி", "ஐந்து", "ஒட்டகம்", "ஓடம்", "ஔவை"]
MEI_BASES = ["க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம", "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன"]
MEI = [f"{letter}்" for letter in MEI_BASES]
VOWEL_SIGNS = ["", "ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ"]
UYIRMEI = [f"{base}{sign}" for base in MEI_BASES for sign in VOWEL_SIGNS]
LETTERS = UYIR + MEI + UYIRMEI


async def generate(index: int, text: str, semaphore: asyncio.Semaphore) -> dict:
    target = OUTPUT / f"{index:03d}.mp3"
    if target.exists() and target.stat().st_size > 500:
        return {"index": index, "text": text, "file": target.name, "status": "existing"}
    async with semaphore:
        for attempt in range(1, 4):
            try:
                speech = edge_tts.Communicate(text, VOICE, rate="-18%", volume="+0%", pitch="+0Hz")
                await speech.save(str(target))
                if target.exists() and target.stat().st_size > 500:
                    return {"index": index, "text": text, "file": target.name, "status": "generated"}
            except Exception as error:
                if attempt == 3:
                    return {"index": index, "text": text, "file": target.name, "status": "failed", "error": str(error)}
                await asyncio.sleep(attempt * 0.8)
    return {"index": index, "text": text, "file": target.name, "status": "failed", "error": "empty audio"}


async def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(6)
    results = await asyncio.gather(*(generate(index, text, semaphore) for index, text in enumerate(LETTERS)))
    example_results = []
    for index, text in enumerate(UYIR_EXAMPLES):
        target = OUTPUT / f"example-{index:03d}.mp3"
        if target.exists() and target.stat().st_size > 500:
            example_results.append({"index": index, "text": text, "file": target.name, "status": "existing"})
            continue
        async with semaphore:
            speech = edge_tts.Communicate(text, VOICE, rate="-18%", volume="+0%", pitch="+0Hz")
            await speech.save(str(target))
        example_results.append({"index": index, "text": text, "file": target.name, "status": "generated"})
    manifest = {
        "voice": VOICE,
        "locale": "ta-IN",
        "gender": "Female",
        "count": len(results),
        "clips": results,
        "exampleCount": len(example_results),
        "examples": example_results,
    }
    (OUTPUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    failed = [item for item in results if item["status"] == "failed"]
    print(f"Tamil clips: {len(results) - len(failed)}/{len(results)} ready")
    print(f"Tamil examples: {len(example_results)}/{len(UYIR_EXAMPLES)} ready")
    if failed:
        for item in failed:
            print(f"FAILED {item['index']:03d} {item['text']}: {item['error']}")
        raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())

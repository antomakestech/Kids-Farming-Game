# Play & Learn background audit

Date: 2026-11-25

## Implementation

- Dedicated background configuration: `games/game-backgrounds.js`.
- Game 08 is intentionally absent from the configuration and from every new selector.
- Dedicated assets are preloaded only when their game opens.
- Each eligible shell now resolves to exactly one artwork URL. Mobile no longer stacks a second desktop copy or a blurred/tinted duplicate behind it.
- Landscape-only mobile scenes use one proportional `cover` layer with game-specific positioning; they are never stretched.
- Games with no supplied dedicated background use their existing neutral game palette. Launcher thumbnails are never promoted into full-screen backgrounds.
- Shared shell `::before` and `::after` mascot layers are disabled for eligible games. Game 08 remains outside this system.

## Browser verification

- Current regression checks: Game 06 at 1440px and 390px, Game 01 at 390px, and missing-asset Game 11 at desktop/mobile.
- Checks: one computed artwork URL for supplied games, zero artwork URLs for missing games, responsive cover sizing, no shell mascot pseudo-elements, no horizontal overflow, and no console errors.
- Screen-state check: intro and gameplay use the same single shell background rule; intro/complete no longer create separate stacks.
- Game 08 isolation: no background config entry; the polished eligible-game shell remained hidden and its existing `assets/reference-game-bg.png` screen remained unchanged.

## Per-game status

| Game | Assigned background | Desktop verification | Mobile verification |
|---:|---|---|---|
| 01 | `assets/game-bg-01.png` | Assigned, single artwork rule | Pass: 390 — `assets/match-word-portrait-bg.png` |
| 02 | `assets/game-bg-02.png` | Assigned, single artwork rule | Assigned, single `cover` artwork rule |
| 03 | `assets/game-bg-03.png` | Assigned, single artwork rule | Assigned, single `cover` artwork rule |
| 04 | `assets/game-bg-04.png` | Assigned, single artwork rule | Assigned, single `cover` artwork rule |
| 05 | `assets/game-bg-05.png` | Assigned, single artwork rule | Assigned, single `cover` artwork rule |
| 06 | `assets/game-bg-06.png` | Pass: 1440 | Pass: 390 — single `cover` artwork |
| 07 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 09 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 10 | `assets/game-bg-10.png` | Assigned, single artwork rule | Assigned, single `cover` artwork rule |
| 11 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 12 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 13 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 14 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 15 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 16 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 17 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 18 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 19 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 20 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 21 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 22 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 23 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 24 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 25 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 26 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 27 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 28 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 29 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 30 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 31 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 32 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 33 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 34 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 35 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 36 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 37 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 38 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 39 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 40 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 41 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 42 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 43 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 44 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 45 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 46 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 47 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 48 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 49 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 50 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 51 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 52 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 53 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 54 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 55 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 56 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 57 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 58 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 59 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 60 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 61 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 62 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 63 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 64 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 65 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 66 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 67 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 68 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 69 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 70 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 71 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 72 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 73 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 74 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 75 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 76 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 77 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 78 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 79 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 80 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 81 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 82 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 83 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 84 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 85 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 86 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 87 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 88 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 89 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |
| 90 | **Missing dedicated asset** | Not asset-verifiable; neutral fallback only | Opened at 390px: no reused launcher art, overflow, or clipped header controls |

## Missing supplied assets

Dedicated backgrounds are still required for Games 07, 09, and 11–90. They were deliberately not replaced with unrelated themes.


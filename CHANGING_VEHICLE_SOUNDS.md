# Changing Vehicle Sounds in the Game

## Current Audio Setup

### Existing Pre-recorded WAV Files
Located at: `assets/audio/vehicles/`
- `car-horn.wav` - Car horn sound
- `train-whistle.wav` - Train whistle sound  
- `airplane-engine.wav` - Airplane engine sound

These are used by `playVehicleSound()` in `games/play-learn-games.js` (lines 1608-1614):
```javascript
const sounds = {
  car:"assets/audio/vehicles/car-horn.wav",
  train:"assets/audio/vehicles/train-whistle.wav",
  airplane:"assets/audio/vehicles/airplane-engine.wav"
};
```

### Generated Tones (Web Audio API)
The other 7 vehicle types use synthesized sounds generated in `playGeneratedVehicleSound()` (lines 1532-1605):
- ambulance, fire-engine, truck, scooter, ship, tractor, rocket

These are generated using oscillator patterns, not pre-recorded audio.

## Where to Find Vehicle Sounds on the Web

### Free Sound Effect Libraries

#### 1. **FreeSound (freesound.org)**
- Search: "car horn", "train whistle", "ambulance siren", etc.
- License: Check each sound's license (Creative Commons 0, Attribution, etc.)
- Example searches:
  - https://freesound.org/search/?q=car+horn
  - https://freesound.org/search/?q=train+whistle
  - https://freesound.org/search/?q=ambulance+siren

#### 2. **BBC Sound Effects (BBC SDX)**
- High-quality, broadcast-quality effects
- Free for educational/non-commercial use
- Requires registration: https://www.bbcsounds.com/

#### 3. **Freesfx (freesfx.co.uk)**
- Free sound effects for educational use
- No attribution required for personal projects
- https://www.freesfx.co.uk/

#### 4. **Pixabay Sound (pixabay.com/sound-effects/)**
- Free for commercial use, no attribution required
- https://pixabay.com/sound-effects/search/vehicle/

#### 5. **Partners in Rhyme (partnerinrhyme.com/sound-effects/)**
- Free sound effects for personal/educational use
- https://www.partnerinrhyme.com/sound-effects/

#### 6. **Zapsplat (zapsplat.com/audio/search/vehicle-sounds/)**
- Mix of free and premium
- Free version requires attribution
- https://www.zapsplat.com/audio/search/?q=vehicle

#### 7. **Foley/Record Your Own**
- Use a smartphone to record real vehicle sounds
- Car horns, engine sounds, horns from parking lots, etc.
- Best quality for your specific needs

## How to Replace the Sounds

### Step 1: Download New Audio Files
1. Choose a sound effects library above
2. Download WAV or MP3 files
3. Rename them to match the existing filenames (optional but recommended):
   - `car-horn.wav` → car sound
   - `train-whistle.wav` → train sound
   - `airplane-engine.wav` → airplane sound
   - Add new: `ambulance-siren.wav`, `fire-engine-siren.wav`, etc.

### Step 2: Place Files in Project
```
kids-farming-game/
└── assets/
    └── audio/
        └── vehicles/
            ├── car-horn.wav          (replace existing)
            ├── train-whistle.wav     (replace existing)
            ├── airplane-engine.wav   (replace existing)
            ├── ambulance-siren.wav   (new)
            ├── fire-engine-siren.wav (new)
            ├── truck-horn.wav        (new)
            ├── scooter-engine.wav    (new)
            ├── ship-foghorn.wav      (new)
            ├── tractor-chug.wav      (new)
            └── rocket-launch.wav     (new)
```

### Step 3: Update `playVehicleSound()` Function
Edit `games/play-learn-games.js` lines 1607-1615:

```javascript
function playVehicleSound(kind, button = null) {
  const sounds = {
    car:"assets/audio/vehicles/car-horn.wav",
    train:"assets/audio/vehicles/train-whistle.wav",
    airplane:"assets/audio/vehicles/airplane-engine.wav",
    ambulance:"assets/audio/vehicles/ambulance-siren.wav",
    "fire-engine":"assets/audio/vehicles/fire-engine-siren.wav",
    truck:"assets/audio/vehicles/truck-horn.wav",
    scooter:"assets/audio/vehicles/scooter-engine.wav",
    ship:"assets/audio/vehicles/ship-foghorn.wav",
    tractor:"assets/audio/vehicles/tractor-chug.wav",
    rocket:"assets/audio/vehicles/rocket-launch.wav"
  };
  if (sounds[kind]) playSound(sounds[kind], null, button);
  else playGeneratedVehicleSound(kind, button);
}
```

### Step 4: Test the Changes
1. Refresh the browser
2. Click the Vehicle Sound Match card
3. Tap "Play Sound" for each vehicle type
4. Verify all sounds play correctly

## Alternative: Keep Generated Tones, Just Change Parameters

If you don't want to use pre-recorded audio, you can modify the existing generated sound parameters in `playGeneratedVehicleSound()` (lines 1532-1605):

### Example: Change Truck Sound
Current (lines 1585-1586):
```javascript
} else if (kind === "truck") {
  tone(105,0,1.18,"sawtooth",82,.2); tone(145,0,1.18,"square",112,.13);
}
```

Modify the frequencies, durations, or wave types:
```javascript
} else if (kind === "truck") {
  // Deeper truck sound
  tone(80,0,1.3,"sawtooth",65,.25); tone(130,0,1.3,"square",95,.15);
  // Or add a second layer
  tone(50,0,0.8,"sine",40,.1);
}
```

### Example: Change Ambulance Siren
Current (lines 1581-1583):
```javascript
if (kind === "ambulance") {
  [0,.42,.84].forEach((start, index) => tone(index % 2 ? 900 : 620, start, .4, "sine", index % 2 ? 620 : 900, .24));
}
```

Modify the frequency sweep:
```javascript
if (kind === "ambulance") {
  // slower, deeper siren
  [0,1,2,3].forEach((start, index) => tone(index * 100 + 500, start, .5, "sine", index * 100 + 200, .3));
}
```

### Example: Add New Vehicle Type
Add a new vehicle type "bus" with generated sound:
```javascript
else if (kind === "bus") {
  // Bus engine idle + horn
  tone(150,0,2,"sine",100,.15);  // engine idle
  tone(440,0,0.5,"sine",330,.1); // short horn
}
```

Then add to `playVehicleSound()`:
```javascript
const sounds = {
  // ... existing
  bus:"assets/audio/vehicles/bus-horn.wav"  // or leave out to use generated
};
```

## Licensing Considerations

### If Using Free Sound Libraries:
- **Creative Commons 0 (CC0)**: Free for any use, no attribution needed
- **Creative Commons Attribution (CC BY)**: Must credit the author
- **Creative Commons Attribution-ShareAlike (CC BY-SA)**: Must credit and share alike
- **Educational/Non-commercial licenses**: May restrict commercial use

### Recommended Approach:
1. **Use CC0 sounds** for simplest licensing
2. **Keep attribution** if required, in a credits screen
3. **Test in context** to ensure sounds are appropriate for kids' game
4. **Avoid copyrighted material** (commercial movie/TV sound effects)

## Quick Test Workflow

1. **Choose sounds** from free library (CC0 preferred)
2. **Download** as WAV format (better quality for Web Audio API)
3. **Place** in `assets/audio/vehicles/`
4. **Update** `playVehicleSound()` sound map
5. **Refresh** browser and test
6. **Verify** all 10 vehicle sounds play correctly

## Browser Audio Context Note

Remember that AudioContext requires user interaction to start (autoplay policy):
- The game requires tapping "Play Sound" first - this satisfies the policy
- Ensure new sounds also require user initiation
- Test on both desktop and mobile browsers

## File Reference Summary

| Sound Type | Current Method | Change Method |
|------------|---------------|---------------|
| Car horn | `playSound(WAV)` | Replace WAV file |
| Train whistle | `playSound(WAV)` | Replace WAV file |
| Airplane engine | `playSound(WAV)` | Replace WAV file |
| Ambulance siren | Generated tones | Replace WAV OR modify tones |
| Fire engine | Generated tones | Replace WAV OR modify tones |
| Truck horn | Generated tones | Replace WAV OR modify tones |
| Scooter engine | Generated tones | Replace WAV OR modify tones |
| Ship foghorn | Generated tones | Replace WAV OR modify tones |
| Tractor chug | Generated tones | Replace WAV OR modify tones |
| Rocket launch | Generated tones | Replace WAV OR modify tones |

---

**Want to**: 
- ✅ Replace all sounds with real recordings? → Download WAVs, replace files, update `playVehicleSound()` map
- ✅ Modify existing synthesized sounds? → Edit `playGeneratedVehicleSound()` tone parameters
- ✅ Add new vehicle types? → Add to both data and audio functions
- ✅ Find specific sound effects? → Check the web libraries listed above
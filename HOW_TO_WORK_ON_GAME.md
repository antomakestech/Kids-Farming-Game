# How to Work on the Vehicle Sound Match Game

## Quick Start
1. **Server is running**: http://127.0.0.1:4176/index.html
2. **Click the Vehicle Sound Match card** (Game #89, cyan color in the launcher)
3. **Test the game** - tap "Play Sound" and select matching vehicle pictures

## Game Architecture

### Data Definition (`games/game-data-82-90.js`, lines 147-163)
The 10 questions are defined as an array of objects:
```javascript
data["vehicle-sound-match"] = {
  number:"89", title:"Vehicle Sound Match", color:"cyan", type:"vehicle-sound",
  intro:"Tap Play Sound, listen carefully, then choose the matching vehicle. Sounds never autoplay.",
  introImage:asset("launcher-card-89-vehicle-sounds-v2.webp"),
  questions:[
    {prompt:"Which vehicle makes this short horn sound?",correct:"Car",sound:"car",choices:[["Car",asset("category-packs/transport/car.svg")],["Train",...],["Scooter",...],["Ship",...]]},
    {prompt:"Which vehicle makes this whistle sound?",correct:"Train",sound:"train",choices:[...]},
    {prompt:"Which vehicle makes this flying engine sound?",correct:"Aeroplane",sound:"airplane",choices:[...]},
    {prompt:"Which emergency vehicle makes this rising siren?",correct:"Ambulance",sound:"ambulance",choices:[...]},
    {prompt:"Which emergency vehicle makes this two-tone siren?",correct:"Fire Engine",sound:"fire-engine",choices:[...]},
    {prompt:"Which big road vehicle makes this deep horn?",correct:"Truck",sound:"truck",choices:[...]},
    {prompt:"Which two-wheeler makes this small engine sound?",correct:"Scooter",sound:"scooter",choices:[...]},
    {prompt:"Which water vehicle makes this deep foghorn?",correct:"Ship",sound:"ship",choices:[...]},
    {prompt:"Which farm vehicle makes this chugging engine sound?",correct:"Tractor",sound:"tractor",choices:[...]},
    {prompt:"Which space vehicle makes this powerful launch sound?",correct:"Rocket",sound:"rocket",choices:[...]}
  ]
};
```

Each question has:
- `prompt`: Text shown above the choices
- `correct`: The correct vehicle name (matches `sound` key)
- `sound`: Identifier used in audio playback functions
- `choices`: Array of `[name, image]` pairs for the 4 answer buttons

### Audio Playback (`games/play-learn-games.js`)

#### Pre-existing WAV files (lines 1608-1614)
```javascript
function playVehicleSound(kind, button = null) {
  const sounds = {
    car:"assets/audio/vehicles/car-horn.wav",
    train:"assets/audio/vehicles/train-whistle.wav",
    airplane:"assets/audio/vehicles/airplane-engine.wav"
  };
  if (sounds[kind]) playSound(sounds[kind], null, button);
  else playGeneratedVehicleSound(kind, button);
}
```
- Only 3 vehicle types have pre-recorded WAV files: car, train, airplane
- All others use Web Audio API generated tones

#### Generated Sounds (`playGeneratedVehicleSound`, lines 1532-1605)
Uses Web Audio API to synthesize vehicle sounds:
- **ambulance**: rising siren frequency sweep
- **fire-engine**: two-tone siren with square waves
- **truck**: sawtooth + square horn frequencies
- **scooter**: rising sawtooth frequencies
- **ship**: deep foghorn (low sine + triangle)
- **tractor**: chugging sawtooth pattern
- **rocket**: noise + sawtooth launch
- **default**: simple 220Hz sine tone

### Rendering (`renderVehicleSound`, lines 1617-1625)
```javascript
function renderVehicleSound(q) {
  board.innerHTML = `<section class="pl-vehicle-sound" aria-label="Vehicle sound match">
    <p class="pl-instruction">${q.prompt}</p>
    <button class="pl-vehicle-play" type="button" aria-label="Play vehicle sound">🔊 <b>Play Sound</b><small>Tap to replay</small></button>
    <div class="pl-vehicle-choices" role="group" aria-label="Vehicle picture choices">${q.choices.map(([name, image]) => `<button type="button" data-answer="${name}" aria-label="${name}"><img src="${image}" alt=""><b>${name}</b></button>`).join("")}</div>
  </section>`;
  board.querySelector(".pl-vehicle-play").addEventListener("click", (event) => playVehicleSound(q.sound, event.currentTarget));
  wireAnswers(q.correct, (button) => button.classList.add("is-vehicle-picked"));
}
```
- Creates the game board with prompt, play button, and 4 choice buttons
- `wireAnswers()` handles correct/incorrect feedback
- Correct answer gets class `is-vehicle-picked`

### CSS Styling (`play-learn-games.css`, lines 1003-1117)
Key classes:
- `.pl-vehicle-sound` - Main container with gradient background
- `.pl-vehicle-play` - Play button (flex row with sound icon)
- `.pl-vehicle-choices` - Grid of 4 choice buttons
- Default: 3-column grid (`grid-template-columns: repeat(3, minmax(0, 1fr))`)
- Game #89 specific: 4-column grid (`grid-template-columns: repeat(4, minmax(0, 1fr))`)
- `.pl-vehicle-choices button` - Individual choice styling with vehicle image
- `.pl-vehicle-choices button.is-vehicle-picked` - Correct answer green gradient
- `.pl-vehicle-choices button.is-wrong` - Wrong answer shake animation

## How to Make Changes

### 1. Add a New Vehicle Sound Question
Edit `games/game-data-82-90.js` within `data["vehicle-sound-match"].questions`:

```javascript
{prompt:"Which vehicle makes this sound?",correct:"YourVehicle",sound:"vehicle-kind",choices:[
  ["YourVehicle",asset("category-packs/transport/your-vehicle.svg")],
  ["OtherVehicle",asset("category-packs/transport/other-vehicle.svg")],
  ["AnotherVehicle",asset("category-packs/transport/another-vehicle.svg")],
  ["YetAnother",asset("category-packs/transport/yet-another.svg")]
]}
```

**Important**: The `sound` key must match either:
- A key in the `sounds` map in `playVehicleSound()` (for pre-existing WAV files)
- A kind string used in `playGeneratedVehicleSound()` (for generated tones)

### 2. Add a New Vehicle Sound Type
#### Option A: Add to `playVehicleSound()` sounds map
```javascript
function playVehicleSound(kind, button = null) {
  const sounds = {
    car:"assets/audio/vehicles/car-horn.wav",
    train:"assets/audio/vehicles/train-whistle.wav",
    airplane:"assets/audio/vehicles/airplane-engine.wav",
    yournewsound:"assets/audio/vehicles/your-sound.wav"  // add this
  };
  if (sounds[kind]) playSound(sounds[kind], null, button);
  else playGeneratedVehicleSound(kind, button);
}
```
Then add `your-sound.wav` to `assets/audio/vehicles/`.

#### Option B: Add to `playGeneratedVehicleSound()` 
Add an `else if (kind === "your-vehicle")` block after the existing conditions:
```javascript
if (kind === "ambulance") { ... }
else if (kind === "fire-engine") { ... }
else if (kind === "truck") { ... }
else if (kind === "scooter") { ... }
else if (kind === "ship") { ... }
else if (kind === "tractor") { ... }
else if (kind === "rocket") { ... }
else if (kind === "your-vehicle") { // add this
  // Your tone generation code here
}
```
Use the existing tone/noise pattern styles as reference.

### 3. Add a New Vehicle Picture
1. Add SVG/WebP image to `assets/category-packs/transport/`
2. Reference it in the choices array with `asset("category-packs/transport/your-image.svg")`

### 4. Modify CSS Styling
- **Change grid layout**: Modify `.pl-game-shell-polished[data-game-number="89"] .pl-vehicle-choices` in `play-learn-games.css`
- **Change colors**: Update the gradient colors in `.pl-vehicle-choices button` and `.pl-vehicle-choices button.is-vehicle-picked`
- **Change responsiveness**: Adjust the media query at line 1093-1094

### 5. Test Your Changes
1. Refresh the browser (or restart the server)
2. Click the Vehicle Sound Match card
3. Test all new sounds and choices
4. Verify correct/incorrect feedback works

## File Quick Reference

| File | Purpose |
|------|---------|
| `games/game-data-82-90.js` | Question data (10 vehicle sound rounds) |
| `games/play-learn-games.js` | Game logic (audio, rendering, feedback) |
| `games/play-learn-games.css` | Visual styling and layout |
| `assets/audio/vehicles/` | Pre-recorded WAV audio files |
| `assets/category-packs/transport/` | Vehicle icon images (SVG/WebP) |
| `launcher-final.css` | Launcher card styling (color accent: cyan) |

## Common Customization Ideas
- Add more vehicle types (bus, taxi, motorcycle, bicycle)
- Change the number of rounds (currently 10)
- Modify the prompt text or intro message
- Add speech synthesis to read the prompts aloud
- Change the color theme (currently cyan for game #89)
- Add difficulty levels (easier/harder vehicle selections)
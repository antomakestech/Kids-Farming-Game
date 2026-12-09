# Working on Game: Vehicle Sound Match (#89)

## Game Overview
**Vehicle Sound Match** is an audio-based matching game where players listen to vehicle sounds and choose the correct vehicle picture. It's the 89th game in the "Play & Learn" collection.

### Game Flow
1. Player taps "Play Sound" button to hear a vehicle sound
2. Player selects the matching vehicle from 4 picture choices
3. Correct answer is confirmed, incorrect gets feedback
4. New round with a different vehicle sound

### Key Files

#### 1. `games/game-data-82-90.js` (lines 147-163)
Contains the 10 vehicle sound questions:
- Each question has a prompt, correct answer, sound identifier, and 4 picture choices
- Vehicles included: Car, Train, Airplane, Ambulance, Fire Engine, Truck, Scooter, Ship, Tractor, Rocket
- Choices map vehicle name to image asset path

#### 2. `games/play-learn-games.js`
**Key functions** (lines 1522-1625):

- `stopVehicleSound()` - Stops any currently playing generated audio
- `playGeneratedVehicleSound(kind, button)` - Generates vehicle sounds using Web Audio API:
  - **ambulance**: rising siren (900Hz → 620Hz)
  - **fire-engine**: two-tone siren (510Hz/690Hz with square waves)
  - **truck**: sawtooth + square horn sounds (105Hz, 145Hz)
  - **scooter**: rising sawtooth frequencies (120Hz → 190Hz)
  - **ship**: deep foghorn (64Hz → 96Hz)
  - **tractor**: chugging sawtooth pattern (78Hz)
  - **rocket**: noise + sawtooth launch sound
  - **default**: simple 220Hz sine tone
- `playVehicleSound(kind, button)` - Plays either pre-existing WAV files or generated sounds
  - Pre-existing: `car-horn.wav`, `train-whistle.wav`, `airplane-engine.wav`
  - Generated: all other vehicle sounds
- `renderVehicleSound(q)` - Renders the game board with prompt, play button, and 4 choice buttons

#### 3. `games/play-learn-games.css` (lines 1003-1117)
Styling for the vehicle sound match interface:
- `.pl-vehicle-sound` - Main container
- `.pl-vehicle-play` - Play sound button
- `.pl-vehicle-choices` - Grid of 4 vehicle picture choices
- `.pl-vehicle-choices button.is-vehicle-picked` - Correct answer styling
- `.pl-vehicle-choices button.is-wrong` - Wrong answer styling (shake animation)

### Assets
- **Audio**: `assets/audio/vehicles/car-horn.wav`, `train-whistle.wav`, `airplane-engine.wav`
- **Images**: `assets/category-packs/transport/car.svg`, `train.svg`, `airplane.svg`, `ambulance-2.svg`, `fire-engine-2.svg`, `truck.svg`, `scooter-2.svg`, `ship-2-optimized.webp`, `tractor-2.svg`, `rocket-2.svg`
- **Launcher card**: `launcher-card-89-vehicle-sounds-v2.webp`

### How to Make Changes

#### Adding New Vehicle Sounds
1. **Add a new question** in `games/game-data-82-90.js` within the `data["vehicle-sound-match"]` object:
   ```javascript
   {prompt:"Which vehicle makes this sound?",correct:"YourVehicle",sound:"vehicle-kind",choices:[...]}
   ```
   - `sound` key maps to the sound identifier used in `playVehicleSound()` or `playGeneratedVehicleSound()`

2. **Add generated sound** in `play-learn-games.js` `playGeneratedVehicleSound()` function:
   - Add an `else if (kind === "your-vehicle")` block with tone/noise patterns
   - Or add a pre-existing WAV file to `assets/audio/vehicles/` and reference it in `playVehicleSound()` sounds map

#### Adding New Vehicle Pictures
1. Add image asset to `assets/category-packs/transport/`
2. Add the choice in the question data with `[name, image]` format

#### Modifying Game Logic
- **Feedback**: Controlled by `wireAnswers()` function (check `play-learn-games.js` for how correct/incorrect is handled)
- **Rounds**: 10 questions total, configured in the data
- **Styling**: Update `.pl-vehicle-sound` etc. in `play-learn-games.css`

#### Changing Number of Choices
- Currently 4 choices per round (hardcoded in `renderVehicleSound()`)
- CSS has responsive settings: 3 columns default, 4 columns for game-number="89" (line 1093)

### Testing Locally
1. Start the preview server: `node preview-server.js`
2. Open: `http://127.0.0.1:4176/index.html`
3. Click the "Vehicle Sound Match" card (game #89, cyan color)
4. Test playing sounds and selecting answers

### Code Structure Recommendations
- **Keep generated sound patterns** consistent with real vehicle sounds
- **Pre-existing WAV files** are better for realistic sounds (car, train, airplane)
- **Generated tones** are good for distinctive vehicle types (ambulance siren, fire engine, tractor chug)
- **CSS changes** should maintain accessibility and responsive behavior
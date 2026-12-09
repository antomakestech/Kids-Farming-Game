(() => {
  const makeLevels = (total) => [
    { level: 1, count: Math.min(6, total), score: 10 },
    { level: 2, count: Math.min(8, total), score: 15 },
    { level: 3, count: Math.min(10, total), score: 20 }
  ];
  const makeItems = (items) => items.map((item) => ({ ...item, targetSrc: item.src }));

  window.GAME_CONFIGS['animal-young-ones'] = {
    gameName: 'Animal Young Ones',
    itemSingular: 'young one',
    itemPlural: 'young ones',
    matchTitle: 'Match young ones',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all young ones. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'cat-kitten', label: 'Cat Kitten', src: 'assets/category-packs/animal-young-ones/cat-kitten-2.svg' },
      { id: 'chicken-chick', label: 'Chicken Chick', src: 'assets/category-packs/animal-young-ones/chicken-chick-2.svg' },
      { id: 'cow-calf', label: 'Cow Calf', src: 'assets/category-packs/animal-young-ones/cow-calf-2.svg' },
      { id: 'deer-fawn', label: 'Deer Fawn', src: 'assets/category-packs/animal-young-ones/deer-fawn-2.svg' },
      { id: 'duck-duckling', label: 'Duck Duckling', src: 'assets/category-packs/animal-young-ones/duck-duckling.svg' },
      { id: 'goat-kid', label: 'Goat Kid', src: 'assets/category-packs/animal-young-ones/goat-kid-2.svg' },
      { id: 'goose-goosling', label: 'Goose Goosling', src: 'assets/category-packs/animal-young-ones/goose-goosling-2.svg' },
      { id: 'hippopotamus-calf', label: 'Hippopotamus Calf', src: 'assets/category-packs/animal-young-ones/hippopotamus-calf-2.svg' },
      { id: 'kangaroo-joey', label: 'Kangaroo Joey', src: 'assets/category-packs/animal-young-ones/kangaroo-joey-2.svg' },
      { id: 'wolf-pup', label: 'Wolf Pup', src: 'assets/category-packs/animal-young-ones/wolf-pup-2.svg' }
    ])
  };

  window.GAME_CONFIGS['colours'] = {
    gameName: 'Colour Match',
    itemSingular: 'colour',
    itemPlural: 'colours',
    matchTitle: 'Match colours',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all colours. Final score: {score}.',
    levels: makeLevels(11),
    items: makeItems([
      { id: 'black', label: 'Black', src: 'assets/category-packs/colours/black-2.svg' },
      { id: 'blue', label: 'Blue', src: 'assets/category-packs/colours/blue-2.svg' },
      { id: 'brown', label: 'Brown', src: 'assets/category-packs/colours/brown-2.svg' },
      { id: 'gray', label: 'Gray', src: 'assets/category-packs/colours/gray-2.svg' },
      { id: 'green', label: 'Green', src: 'assets/category-packs/colours/green-2.svg' },
      { id: 'orange', label: 'Orange', src: 'assets/category-packs/colours/orange-2.svg' },
      { id: 'pink', label: 'Pink', src: 'assets/category-packs/colours/pink-2.svg' },
      { id: 'purple', label: 'Purple', src: 'assets/category-packs/colours/purple-2.svg' },
      { id: 'red', label: 'Red', src: 'assets/category-packs/colours/red-2.svg' },
      { id: 'white', label: 'White', src: 'assets/category-packs/colours/white-2.svg' },
      { id: 'yellow', label: 'Yellow', src: 'assets/category-packs/colours/yellow-2.svg' }
    ])
  };

  window.GAME_CONFIGS['festivals'] = {
    gameName: 'Festival Match',
    itemSingular: 'festival',
    itemPlural: 'festivals',
    matchTitle: 'Match festivals',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all festivals. Final score: {score}.',
    levels: makeLevels(9),
    items: makeItems([
      { id: 'christmas', label: 'Christmas', src: 'assets/category-packs/festivals/christmas-2.svg' },
      { id: 'diwali', label: 'Diwali', src: 'assets/category-packs/festivals/diwali-2.svg' },
      { id: 'easter', label: 'Easter', src: 'assets/category-packs/festivals/easter-2.svg' },
      { id: 'eid', label: 'Eid', src: 'assets/category-packs/festivals/eid-2.svg' },
      { id: 'holi', label: 'Holi', src: 'assets/category-packs/festivals/holi-2.svg' },
      { id: 'navaratri', label: 'Navaratri', src: 'assets/category-packs/festivals/navaratri-2.svg' },
      { id: 'new-year', label: 'New Year', src: 'assets/category-packs/festivals/new-year-2.svg' },
      { id: 'rakhi', label: 'Rakhi', src: 'assets/category-packs/festivals/rakhi-2.svg' },
      { id: 'thanksgiving', label: 'Thanksgiving', src: 'assets/category-packs/festivals/thanksgiving-2.svg' }
    ])
  };

  window.GAME_CONFIGS['food'] = {
    gameName: 'Food Match',
    itemSingular: 'food',
    itemPlural: 'foods',
    matchTitle: 'Match foods',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all foods. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'butter', label: 'Butter', src: 'assets/category-packs/food/butter-2.svg' },
      { id: 'cheese', label: 'Cheese', src: 'assets/category-packs/food/cheese-2.svg' },
      { id: 'donut', label: 'Donut', src: 'assets/category-packs/food/donut-2.svg' },
      { id: 'egg', label: 'Egg', src: 'assets/category-packs/food/egg-2.svg' },
      { id: 'lasagna', label: 'Lasagna', src: 'assets/category-packs/food/lasagna-2.svg' },
      { id: 'noodles', label: 'Noodles', src: 'assets/category-packs/food/noodles-2.svg' },
      { id: 'orange-juice', label: 'Orange Juice', src: 'assets/category-packs/food/orange-juice-2.svg' },
      { id: 'pizza', label: 'Pizza', src: 'assets/category-packs/food/pizza-2.svg' },
      { id: 'sandwich', label: 'Sandwich', src: 'assets/category-packs/food/sandwich-2.svg' },
      { id: 'sushi', label: 'Sushi', src: 'assets/category-packs/food/sushi-2.svg' }
    ])
  };

  window.GAME_CONFIGS['national-symbols'] = {
    gameName: 'National Symbols Match',
    itemSingular: 'symbol',
    itemPlural: 'symbols',
    matchTitle: 'Match symbols',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all symbols. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'national-animal', label: 'National Animal', src: 'assets/category-packs/national-symbols/national-animal-2.svg' },
      { id: 'national-aquatic-animal', label: 'National Aquatic Animal', src: 'assets/category-packs/national-symbols/national-aquatic-animal-2.svg' },
      { id: 'national-flag', label: 'National Flag', src: 'assets/category-packs/national-symbols/national-flag-2.svg' },
      { id: 'national-flower', label: 'National Flower', src: 'assets/category-packs/national-symbols/national-flower-2.svg' },
      { id: 'national-fruit', label: 'National Fruit', src: 'assets/category-packs/national-symbols/national-fruit-2.svg' },
      { id: 'national-heritage-animal', label: 'National Heritage Animal', src: 'assets/category-packs/national-symbols/national-heritage-animal-2.svg' },
      { id: 'national-reptile', label: 'National Reptile', src: 'assets/category-packs/national-symbols/national-reptile-2.svg' },
      { id: 'national-tree', label: 'National Tree', src: 'assets/category-packs/national-symbols/national-tree-2.svg' },
      { id: 'peacock', label: 'Peacock', src: 'assets/category-packs/national-symbols/peacock-2.svg' },
      { id: 'state-emblem', label: 'State Emblem', src: 'assets/category-packs/national-symbols/state-emblem-2.svg' }
    ])
  };

  window.GAME_CONFIGS['body-parts'] = {
    gameName: 'Body Parts Match',
    itemSingular: 'body part',
    itemPlural: 'body parts',
    matchTitle: 'Match body parts',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all body parts. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'arm', label: 'Arm', src: 'assets/category-packs/body-parts/arm-2.svg' },
      { id: 'foot', label: 'Foot', src: 'assets/category-packs/body-parts/foot-2.svg' },
      { id: 'hand', label: 'Hand', src: 'assets/category-packs/body-parts/hand-2.svg' },
      { id: 'head', label: 'Head', src: 'assets/category-packs/body-parts/head-2.svg' },
      { id: 'leg', label: 'Leg', src: 'assets/category-packs/body-parts/leg-2.svg' },
      { id: 'listen', label: 'Listen', src: 'assets/category-packs/body-parts/listen-2.svg' },
      { id: 'look', label: 'Look', src: 'assets/category-packs/body-parts/look-2.svg' },
      { id: 'shoulder-pain', label: 'Shoulder Pain', src: 'assets/category-packs/body-parts/shoulder-pain-2.svg' },
      { id: 'smell', label: 'Smell', src: 'assets/category-packs/body-parts/smell-2.svg' },
      { id: 'taste', label: 'Taste', src: 'assets/category-packs/body-parts/taste-2.svg' }
    ])
  };

  window.GAME_CONFIGS['prepositions'] = {
    gameName: 'Preposition Match',
    itemSingular: 'position',
    itemPlural: 'positions',
    matchTitle: 'Match positions',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all positions. Final score: {score}.',
    levels: makeLevels(15),
    items: makeItems([
      { id: 'across', label: 'Across', src: 'assets/category-packs/prepositions/across-2.svg' },
      { id: 'at', label: 'AT', src: 'assets/category-packs/prepositions/at-2.svg' },
      { id: 'behind', label: 'Behind', src: 'assets/category-packs/prepositions/behind-2.svg' },
      { id: 'below', label: 'Below', src: 'assets/category-packs/prepositions/below-2.svg' },
      { id: 'beside', label: 'Beside', src: 'assets/category-packs/prepositions/beside-2.svg' },
      { id: 'between', label: 'Between', src: 'assets/category-packs/prepositions/between-2.svg' },
      { id: 'in-front-of', label: 'In Front Of', src: 'assets/category-packs/prepositions/in-front-of-2.svg' },
      { id: 'in', label: 'In', src: 'assets/category-packs/prepositions/in-2.svg' },
      { id: 'inside', label: 'Inside', src: 'assets/category-packs/prepositions/inside-2.svg' },
      { id: 'into', label: 'Into', src: 'assets/category-packs/prepositions/into-2.svg' },
      { id: 'near', label: 'Near', src: 'assets/category-packs/prepositions/near-2.svg' },
      { id: 'on', label: 'On', src: 'assets/category-packs/prepositions/on-2.svg' },
      { id: 'out-of', label: 'Out Of', src: 'assets/category-packs/prepositions/out-of-2.svg' },
      { id: 'outside', label: 'Outside', src: 'assets/category-packs/prepositions/outside-2.svg' },
      { id: 'over', label: 'Over', src: 'assets/category-packs/prepositions/over-2.svg' }
    ])
  };

  window.GAME_CONFIGS['seasons'] = {
    gameName: 'Season Match',
    itemSingular: 'season',
    itemPlural: 'seasons',
    matchTitle: 'Match seasons',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all seasons. Final score: {score}.',
    levels: makeLevels(6),
    items: makeItems([
      { id: 'autumn-season', label: 'Autumn Season', src: 'assets/category-packs/seasons/autumn-season-2.svg' },
      { id: 'dry-season', label: 'Dry Season', src: 'assets/category-packs/seasons/dry-season-2.svg' },
      { id: 'rainy-season', label: 'Rainy Season', src: 'assets/category-packs/seasons/rainy-season-2.svg' },
      { id: 'spring-season', label: 'Spring Season', src: 'assets/category-packs/seasons/spring-season-2.svg' },
      { id: 'summer-season', label: 'Summer Season', src: 'assets/category-packs/seasons/summer-season-2.svg' },
      { id: 'winter-season', label: 'Winter Season', src: 'assets/category-packs/seasons/winter-season-2.svg' }
    ])
  };

  window.GAME_CONFIGS['sports-indoor'] = {
    gameName: 'Indoor Sports Match',
    itemSingular: 'sport',
    itemPlural: 'sports',
    matchTitle: 'Match sports',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all sports. Final score: {score}.',
    levels: makeLevels(12),
    items: makeItems([
      { id: 'badminton', label: 'Badminton', src: 'assets/category-packs/sports-indoor/badminton-2.svg' },
      { id: 'basketball', label: 'Basketball', src: 'assets/category-packs/sports-indoor/basketball-2.svg' },
      { id: 'billiards', label: 'Billiards', src: 'assets/category-packs/sports-indoor/billiards-2.svg' },
      { id: 'boxing', label: 'Boxing', src: 'assets/category-packs/sports-indoor/boxing-2.svg' },
      { id: 'carom', label: 'Carom', src: 'assets/category-packs/sports-indoor/carom-2.svg' },
      { id: 'chess', label: 'Chess', src: 'assets/category-packs/sports-indoor/chess-2.svg' },
      { id: 'gymnastic', label: 'Gymnastic', src: 'assets/category-packs/sports-indoor/gymnastic-2.svg' },
      { id: 'ice-skating', label: 'Ice Skating', src: 'assets/category-packs/sports-indoor/ice-skating-2.svg' },
      { id: 'rugby', label: 'Rugby', src: 'assets/category-packs/sports-indoor/rugby-2.svg' },
      { id: 'table-tennis', label: 'Table Tennis', src: 'assets/category-packs/sports-indoor/table-tennis-2.svg' },
      { id: 'weight-lifting', label: 'Weight Lifting', src: 'assets/category-packs/sports-indoor/weight-lifting-2.svg' },
      { id: 'wrestler', label: 'Wrestler', src: 'assets/category-packs/sports-indoor/wrestler-2.svg' }
    ])
  };

  window.GAME_CONFIGS['sports-outdoor'] = {
    gameName: 'Outdoor Sports Match',
    itemSingular: 'sport',
    itemPlural: 'sports',
    matchTitle: 'Match sports',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all sports. Final score: {score}.',
    levels: makeLevels(9),
    items: makeItems([
      { id: 'baseball', label: 'Baseball', src: 'assets/category-packs/sports-outdoor/baseball-2.svg' },
      { id: 'cricket', label: 'Cricket', src: 'assets/category-packs/sports-outdoor/cricket-2.svg' },
      { id: 'football', label: 'Football', src: 'assets/category-packs/sports-outdoor/football.svg' },
      { id: 'golf', label: 'Golf', src: 'assets/category-packs/sports-outdoor/golf-2.svg' },
      { id: 'hockey', label: 'Hockey', src: 'assets/category-packs/sports-outdoor/hockey-2.svg' },
      { id: 'karate', label: 'Karate', src: 'assets/category-packs/sports-outdoor/karate-2.svg' },
      { id: 'marathon', label: 'Marathon', src: 'assets/category-packs/sports-outdoor/marathon-2.svg' },
      { id: 'pole-vault', label: 'Pole Vault', src: 'assets/category-packs/sports-outdoor/pole-vault-2.svg' },
      { id: 'swimming', label: 'Swimming', src: 'assets/category-packs/sports-outdoor/swimming-2.svg' }
    ])
  };

  window.GAME_CONFIGS['things'] = {
    gameName: 'Things Match',
    itemSingular: 'thing',
    itemPlural: 'things',
    matchTitle: 'Match things',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all things. Final score: {score}.',
    levels: makeLevels(20),
    items: makeItems([
      { id: 'bird', label: 'Bird', src: 'assets/category-packs/things/bird.svg' },
      { id: 'cactus', label: 'Cactus', src: 'assets/category-packs/things/cactus-2.svg' },
      { id: 'cat', label: 'Cat', src: 'assets/category-packs/things/cat-2.svg' },
      { id: 'coral', label: 'Coral', src: 'assets/category-packs/things/coral-2.svg' },
      { id: 'daisy', label: 'Daisy', src: 'assets/category-packs/things/daisy-2.svg' },
      { id: 'dog', label: 'Dog', src: 'assets/category-packs/things/dog-2.svg' },
      { id: 'goldfish', label: 'Goldfish', src: 'assets/category-packs/things/goldfish-2.svg' },
      { id: 'lily', label: 'Lily', src: 'assets/category-packs/things/lily-2.svg' },
      { id: 'mushroom', label: 'Mushroom', src: 'assets/category-packs/things/mushroom-2.svg' },
      { id: 'sunflower', label: 'Sunflower', src: 'assets/category-packs/things/sunflower.svg' },
      { id: 'chair', label: 'Chair', src: 'assets/category-packs/things/chair.svg' },
      { id: 'computer', label: 'Computer', src: 'assets/category-packs/things/computer-2.svg' },
      { id: 'door', label: 'Door', src: 'assets/category-packs/things/door-2.svg' },
      { id: 'house', label: 'House', src: 'assets/category-packs/things/house.svg' },
      { id: 'knife', label: 'Knife', src: 'assets/category-packs/things/knife-2.svg' },
      { id: 'lamp', label: 'Lamp', src: 'assets/category-packs/things/lamp.svg' },
      { id: 'rock', label: 'Rock', src: 'assets/category-packs/things/rock-2.svg' },
      { id: 'spoon', label: 'Spoon', src: 'assets/category-packs/things/spoon-2.svg' },
      { id: 'table', label: 'Table', src: 'assets/category-packs/things/table-2.svg' },
      { id: 'window', label: 'Window', src: 'assets/category-packs/things/window-2.svg' }
    ])
  };

  window.GAME_CONFIGS['transport'] = {
    gameName: 'Transport Match',
    itemSingular: 'transport',
    itemPlural: 'transport',
    matchTitle: 'Match transport',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all transport. Final score: {score}.',
    levels: makeLevels(13),
    items: makeItems([
      { id: 'airplane', label: 'Airplane', src: 'assets/category-packs/transport/airplane.svg' },
      { id: 'airship', label: 'Airship', src: 'assets/category-packs/transport/airship-2.svg' },
      { id: 'ambulance', label: 'Ambulance', src: 'assets/category-packs/transport/ambulance-2.svg' },
      { id: 'car', label: 'Car', src: 'assets/category-packs/transport/car.svg' },
      { id: 'fire-engine', label: 'Fire Engine', src: 'assets/category-packs/transport/fire-engine-2.svg' },
      { id: 'rocket', label: 'Rocket', src: 'assets/category-packs/transport/rocket-2.svg' },
      { id: 'scooter', label: 'Scooter', src: 'assets/category-packs/transport/scooter-2.svg' },
      { id: 'ship', label: 'Ship', src: 'assets/category-packs/transport/ship-2-optimized.webp' },
      { id: 'taxi', label: 'Taxi', src: 'assets/category-packs/transport/taxi-2.svg' },
      { id: 'tractor', label: 'Tractor', src: 'assets/category-packs/transport/tractor-2.svg' },
      { id: 'train', label: 'Train', src: 'assets/category-packs/transport/train.svg' },
      { id: 'truck', label: 'Truck', src: 'assets/category-packs/transport/truck.svg' },
      { id: 'van', label: 'Van', src: 'assets/category-packs/transport/van-2.svg' }
    ])
  };

  window.GAME_CONFIGS['dresses'] = {
    gameName: 'Dress Match',
    itemSingular: 'dress',
    itemPlural: 'dresses',
    matchTitle: 'Match dresses',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all dresses. Final score: {score}.',
    levels: makeLevels(20),
    items: makeItems([
      { id: 'blazer', label: 'Blazer', src: 'assets/category-packs/dresses/blazer-2.svg' },
      { id: 'bomber-jacket', label: 'Bomber Jacket', src: 'assets/category-packs/dresses/bomber-jacket-2.svg' },
      { id: 'button-down-shirt', label: 'Button Down Shirt', src: 'assets/category-packs/dresses/button-down-shirt-2.svg' },
      { id: 'dress-pants', label: 'Dress Pants', src: 'assets/category-packs/dresses/dress-pants-2.svg' },
      { id: 'khakis', label: 'Khakis', src: 'assets/category-packs/dresses/khakis-2.svg' },
      { id: 'raincoat', label: 'Raincoat', src: 'assets/category-packs/dresses/raincoat-2.svg' },
      { id: 'suit', label: 'Suit', src: 'assets/category-packs/dresses/suit-2.svg' },
      { id: 't-shirt', label: 'T Shirt', src: 'assets/category-packs/dresses/t-shirt-2.svg' },
      { id: 'tank-top', label: 'Tank Top', src: 'assets/category-packs/dresses/tank-top-2.svg' },
      { id: 'tuxedo', label: 'Tuxedo', src: 'assets/category-packs/dresses/tuxedo-2.svg' },
      { id: 'a-line', label: 'A Line', src: 'assets/category-packs/dresses/a-line-2.svg' },
      { id: 'apron', label: 'Apron', src: 'assets/category-packs/dresses/apron-2.svg' },
      { id: 'bodycon', label: 'Bodycon', src: 'assets/category-packs/dresses/bodycon-2.svg' },
      { id: 'empire', label: 'Empire', src: 'assets/category-packs/dresses/empire-2.svg' },
      { id: 'halter', label: 'Halter', src: 'assets/category-packs/dresses/halter-2.svg' },
      { id: 'sheath', label: 'Sheath', src: 'assets/category-packs/dresses/sheath-2.svg' },
      { id: 'shift', label: 'Shift', src: 'assets/category-packs/dresses/shift-2.svg' },
      { id: 'strapless', label: 'Strapless', src: 'assets/category-packs/dresses/strapless-2.svg' },
      { id: 'tent', label: 'Tent', src: 'assets/category-packs/dresses/tent-2.svg' },
      { id: 'wrap', label: 'Wrap', src: 'assets/category-packs/dresses/wrap-2.svg' }
    ])
  };

  window.GAME_CONFIGS['home-types'] = {
    gameName: 'Home Types Match',
    itemSingular: 'home',
    itemPlural: 'homes',
    matchTitle: 'Match homes',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all homes. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'apartment', label: 'Apartment', src: 'assets/category-packs/home-types/apartment-2.svg' },
      { id: 'bungalow', label: 'Bungalow', src: 'assets/category-packs/home-types/bungalow-2.svg' },
      { id: 'cabin', label: 'Cabin', src: 'assets/category-packs/home-types/cabin-2.svg' },
      { id: 'cottage', label: 'Cottage', src: 'assets/category-packs/home-types/cottage-2.svg' },
      { id: 'hut', label: 'Hut', src: 'assets/category-packs/home-types/hut-2.svg' },
      { id: 'igloo', label: 'Igloo', src: 'assets/category-packs/home-types/igloo-2.svg' },
      { id: 'mansion', label: 'Mansion', src: 'assets/category-packs/home-types/mansion-2.svg' },
      { id: 'mobile-home', label: 'Mobile Home', src: 'assets/category-packs/home-types/mobile-home-2.svg' },
      { id: 'tent', label: 'Tent', src: 'assets/category-packs/home-types/tent-2.svg' },
      { id: 'treehouse', label: 'Treehouse', src: 'assets/category-packs/home-types/treehouse-2.svg' }
    ])
  };

  window.GAME_CONFIGS['nature-types'] = {
    gameName: 'Nature Types Match',
    itemSingular: 'nature type',
    itemPlural: 'nature types',
    matchTitle: 'Match nature types',
    targetNoun: 'picture spot',
    targetTheme: 'home',
    matchedVerb: 'matched',
    levelCompleteText: 'Nice work. Score: {score}. Ready for the next level?',
    finalCompleteText: 'You matched all nature types. Final score: {score}.',
    levels: makeLevels(10),
    items: makeItems([
      { id: 'city', label: 'City', src: 'assets/category-packs/nature-types/city-2.svg' },
      { id: 'cloud', label: 'Cloud', src: 'assets/category-packs/nature-types/cloud-2.svg' },
      { id: 'desert', label: 'Desert', src: 'assets/category-packs/nature-types/desert-2.svg' },
      { id: 'forest', label: 'Forest', src: 'assets/category-packs/nature-types/forest-2-optimized.webp' },
      { id: 'island', label: 'Island', src: 'assets/category-packs/nature-types/island-2.svg' },
      { id: 'ocean', label: 'Ocean', src: 'assets/category-packs/nature-types/ocean-2.svg' },
      { id: 'rainy', label: 'Rainy', src: 'assets/category-packs/nature-types/rainy-2.svg' },
      { id: 'river', label: 'River', src: 'assets/category-packs/nature-types/river-2.svg' },
      { id: 'sky', label: 'Sky', src: 'assets/category-packs/nature-types/sky-2.svg' },
      { id: 'village', label: 'Village', src: 'assets/category-packs/nature-types/village-2.svg' }
    ])
  };
})();

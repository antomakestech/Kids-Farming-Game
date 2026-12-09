const sharedLevels = [
  { level: 1, count: 6, score: 10 },
  { level: 2, count: 8, score: 15 },
  { level: 3, count: 10, score: 20 }
];

const fruitLevels = [
  { level: 1, count: 6, score: 10, targets: ["strawberry", "cherry", "banana", "apple", "grapes", "orange"] },
  { level: 2, count: 8, score: 15, targets: ["guava", "kiwi", "pineapple", "watermelon", "pear", "avocado", "grapes", "orange"] },
  { level: 3, count: 10, score: 20, targets: ["pear", "avocado", "watermelon", "pineapple", "kiwi", "guava", "apple", "banana", "cherry", "strawberry"] }
];

window.GAME_CONFIGS = {
  fruits: {
    gameName: "Farm Fruit Match",
    itemSingular: "fruit",
    itemPlural: "fruits",
    matchTitle: "Match the fruits",
    targetNoun: "basket",
    targetTheme: "basket",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next level?",
    finalCompleteText: "You completed all levels. Final score: {score}.",
    levels: fruitLevels,
    items: [
      { id: "strawberry", label: "Strawberry", src: "assets/fruits-transparent/strawberry.svg" },
      { id: "cherry", label: "Cherry", src: "assets/fruits-transparent/cherry.svg" },
      { id: "banana", label: "Banana", src: "assets/fruits-transparent/banana.svg" },
      { id: "apple", label: "Apple", src: "assets/fruits-transparent/apple.svg" },
      { id: "grapes", label: "Grapes", src: "assets/fruits-transparent/grapes.svg" },
      { id: "orange", label: "Orange", src: "assets/fruits-transparent/orange.svg" },
      { id: "guava", label: "Guava", src: "assets/fruits-transparent/guava.svg" },
      { id: "kiwi", label: "Kiwi", src: "assets/fruits-transparent/kiwi.svg" },
      { id: "pineapple", label: "Pineapple", src: "assets/fruits-transparent/pineapple.svg" },
      { id: "watermelon", label: "Watermelon", src: "assets/fruits-transparent/watermelon.svg" },
      { id: "pear", label: "Pear", src: "assets/fruits-transparent/pear.svg" },
      { id: "avocado", label: "Avocado", src: "assets/fruits-transparent/avocado.svg" }
    ]
  },

  vegetables: {
    gameName: "Vegetable Garden Match",
    itemSingular: "vegetable",
    itemPlural: "vegetables",
    matchTitle: "Match the vegetables",
    targetNoun: "basket",
    targetTheme: "basket",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next vegetable level?",
    finalCompleteText: "You matched all vegetables. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "cauliflower", label: "Cauliflower", src: "assets/vegetables/cauliflower.svg" },
      { id: "iceberg-lettuce", label: "Iceberg Lettuce", src: "assets/vegetables/iceberg-lettuce.svg" },
      { id: "radish", label: "Radish", src: "assets/vegetables/radish.svg" },
      { id: "carrot", label: "Carrot", src: "assets/vegetables/carrot.svg" },
      { id: "potato", label: "Potato", src: "assets/vegetables/potato.svg" },
      { id: "broccoli", label: "Broccoli", src: "assets/vegetables/broccoli.svg" },
      { id: "daikon", label: "Daikon", src: "assets/vegetables/daikon.svg" },
      { id: "watercress", label: "Watercress", src: "assets/vegetables/watercress.svg" },
      { id: "romaine-lettuce", label: "Romaine Lettuce", src: "assets/vegetables/romaine-lettuce.svg" },
      { id: "cucumber", label: "Cucumber", src: "assets/vegetables/cucumber.svg" }
    ]
  },

  insects: {
    gameName: "Insect Garden Match",
    itemSingular: "insect",
    itemPlural: "insects",
    matchTitle: "Match the insects",
    targetNoun: "leaf spot",
    targetTheme: "leaf",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next insect level?",
    finalCompleteText: "You matched all insects. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "fly", label: "Fly", src: "assets/insects/fly.svg" },
      { id: "butterfly", label: "Butterfly", src: "assets/insects/butterfly.svg" },
      { id: "wasp", label: "Wasp", src: "assets/insects/wasp.svg" },
      { id: "honey-bee", label: "Honey Bee", src: "assets/insects/honey-bee.svg" },
      { id: "cockroach", label: "Cockroach", src: "assets/insects/cockroach.svg" },
      { id: "mosquito", label: "Mosquito", src: "assets/insects/mosquito.svg" },
      { id: "dragonfly", label: "Dragonfly", src: "assets/insects/dragonfly.svg" },
      { id: "ladybug", label: "Ladybug", src: "assets/insects/ladybug.svg" },
      { id: "beetle", label: "Beetle", src: "assets/insects/beetle.svg" },
      { id: "ant", label: "Ant", src: "assets/insects/ant.svg" },
      { id: "spider", label: "Spider", src: "assets/insects/spider.svg" }
    ]
  },

  domestic: {
    gameName: "Domestic Animal Match",
    itemSingular: "animal",
    itemPlural: "animals",
    matchTitle: "Match animals",
    targetNoun: "animal spot",
    targetTheme: "home",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next animal level?",
    finalCompleteText: "You matched all domestic animals. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "goat", label: "Goat", src: "assets/animals/domestic/goat.svg", targetSrc: "assets/animals/domestic/goat.svg" },
      { id: "horse", label: "Horse", src: "assets/animals/domestic/horse.svg", targetSrc: "assets/animals/domestic/horse.svg" },
      { id: "pig", label: "Pig", src: "assets/animals/domestic/pig.svg", targetSrc: "assets/animals/domestic/pig.svg" },
      { id: "sheep", label: "Sheep", src: "assets/animals/domestic/sheep.svg", targetSrc: "assets/animals/domestic/sheep.svg" },
      { id: "cat", label: "Cat", src: "assets/animals/domestic/cat.svg", targetSrc: "assets/animals/domestic/cat.svg" },
      { id: "dog", label: "Dog", src: "assets/animals/domestic/dog.png", targetSrc: "assets/animals/domestic/dog.png" },
      { id: "rabbit", label: "Rabbit", src: "assets/animals/domestic/rabbit.svg", targetSrc: "assets/animals/domestic/rabbit.svg" },
      { id: "cow", label: "Cow", src: "assets/animals/domestic/cow.svg", targetSrc: "assets/animals/domestic/cow.svg" },
      { id: "buffalo", label: "Buffalo", src: "assets/animals/domestic/buffalo.svg", targetSrc: "assets/animals/domestic/buffalo.svg" },
      { id: "donkey", label: "Donkey", src: "assets/animals/domestic/donkey.svg", targetSrc: "assets/animals/domestic/donkey.svg" },
      { id: "bull", label: "Bull", src: "assets/animals/domestic/bull.svg", targetSrc: "assets/animals/domestic/bull.svg" }
    ]
  },

  wild: {
    gameName: "Wild Animal Match",
    itemSingular: "animal",
    itemPlural: "animals",
    matchTitle: "Match wild animals",
    targetNoun: "habitat",
    targetTheme: "cave",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next wild level?",
    finalCompleteText: "You matched all wild animals. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "crocodile", label: "Crocodile", src: "assets/animals/wild/crocodile.svg" },
      { id: "tiger", label: "Tiger", src: "assets/animals/wild/tiger.svg" },
      { id: "elephant", label: "Elephant", src: "assets/animals/wild/elephant.svg" },
      { id: "hippo", label: "Hippo", src: "assets/animals/wild/hippo.svg" },
      { id: "giraffe", label: "Giraffe", src: "assets/animals/wild/giraffe.svg" },
      { id: "lion", label: "Lion", src: "assets/animals/wild/lion.svg" },
      { id: "monkey", label: "Monkey", src: "assets/animals/wild/monkey.svg" },
      { id: "zebra", label: "Zebra", src: "assets/animals/wild/zebra.svg" },
      { id: "deer", label: "Deer", src: "assets/animals/wild/deer.svg" },
      { id: "fox", label: "Fox", src: "assets/animals/wild/fox.svg" },
      { id: "camel", label: "Camel", src: "assets/animals/wild/camel.svg" },
      { id: "panther", label: "Panther", src: "assets/animals/wild/panther.svg" }
    ]
  },

  water: {
    gameName: "Water Animal Match",
    itemSingular: "animal",
    itemPlural: "animals",
    matchTitle: "Match water animals",
    targetNoun: "pond",
    targetTheme: "pond",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next water level?",
    finalCompleteText: "You matched all water animals. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "fish", label: "Fish", src: "assets/animals/water/fish.svg" },
      { id: "turtle", label: "Turtle", src: "assets/animals/water/turtle.svg" },
      { id: "walrus", label: "Walrus", src: "assets/animals/water/walrus.svg" },
      { id: "jellyfish", label: "Jellyfish", src: "assets/animals/water/jellyfish.svg" },
      { id: "seahorse", label: "Seahorse", src: "assets/animals/water/seahorse.svg" },
      { id: "shark", label: "Shark", src: "assets/animals/water/shark.svg" },
      { id: "otter", label: "Otter", src: "assets/animals/water/otter.svg" },
      { id: "whale", label: "Whale", src: "assets/animals/water/whale.svg" },
      { id: "lobster", label: "Lobster", src: "assets/animals/water/lobster.svg" },
      { id: "octopus", label: "Octopus", src: "assets/animals/water/octopus.svg" },
      { id: "crab", label: "Crab", src: "assets/animals/water/crab.svg" },
      { id: "squid", label: "Squid", src: "assets/animals/water/squid.svg" }
    ]
  },

  homes: {
    gameName: "Animal Homes Match",
    itemSingular: "home",
    itemPlural: "homes",
    matchTitle: "Match animal homes",
    targetNoun: "home spot",
    targetTheme: "home",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next homes level?",
    finalCompleteText: "You matched all animal homes. Final score: {score}.",
    levels: sharedLevels,
    items: [
      { id: "dog-kennel", label: "Dog Kennel", src: "assets/animal-homes/dog-kennel.svg", targetSrc: "assets/animal-homes/dog-kennel.svg" },
      { id: "cow-shed", label: "Cow Shed", src: "assets/animal-homes/cow-shed.svg", targetSrc: "assets/animal-homes/cow-shed.svg" },
      { id: "hutch", label: "Hutch", src: "assets/animal-homes/hutch.svg", targetSrc: "assets/animal-homes/hutch.svg" },
      { id: "sheep-pen", label: "Sheep Pen", src: "assets/animal-homes/sheep-pen.svg", targetSrc: "assets/animal-homes/sheep-pen.svg" },
      { id: "tiger-cave", label: "Tiger Cave", src: "assets/animal-homes/tiger-cave.svg", targetSrc: "assets/animal-homes/tiger-cave.svg" },
      { id: "bird-nest", label: "Bird Nest", src: "assets/animal-homes/bird-nest.svg", targetSrc: "assets/animal-homes/bird-nest.svg" },
      { id: "bird-cage", label: "Bird Cage", src: "assets/animal-homes/bird-cage.svg", targetSrc: "assets/animal-homes/bird-cage.svg" },
      { id: "duck-shelter", label: "Duck Shelter", src: "assets/animal-homes/duck-shelter.svg", targetSrc: "assets/animal-homes/duck-shelter.svg" },
      { id: "beehive", label: "Beehive", src: "assets/animal-homes/beehive.svg", targetSrc: "assets/animal-homes/beehive.svg" },
      { id: "anthill", label: "Anthill", src: "assets/animal-homes/anthill.svg", targetSrc: "assets/animal-homes/anthill.svg" }
    ]
  }
};

(() => {
  const stripTargets = (items) => items.map(({ id, label, src }) => ({ id, label, src, targetSrc: src }));
  const domesticAnimals = stripTargets(window.GAME_CONFIGS.domestic.items);
  const wildAnimals = stripTargets(window.GAME_CONFIGS.wild.items);
  const waterAnimals = stripTargets(window.GAME_CONFIGS.water.items);

  window.GAME_CONFIGS.mixed = {
    gameName: "Mixed Animal Match",
    itemSingular: "animal",
    itemPlural: "animals",
    matchTitle: "Match mixed animals",
    targetNoun: "animal spot",
    targetTheme: "home",
    matchedVerb: "matched",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next mixed animal level?",
    finalCompleteText: "You matched all mixed animals. Final score: {score}.",
    levels: sharedLevels,
    items: [
      domesticAnimals[5],
      wildAnimals[1],
      waterAnimals[0],
      domesticAnimals[1],
      wildAnimals[2],
      waterAnimals[1],
      domesticAnimals[2],
      wildAnimals[5],
      waterAnimals[4],
      domesticAnimals[7]
    ]
  };

  window.GAME_CONFIGS["find-domestic"] = {
    gameName: "Find Domestic Animals",
    itemSingular: "animal",
    itemPlural: "animals",
    matchTitle: "Find domestic animals",
    targetNoun: "animal spot",
    targetTheme: "home",
    matchedVerb: "found",
    levelCompleteText: "Nice work. Score: {score}. Ready for the next domestic animal level?",
    finalCompleteText: "You found all domestic animals. Final score: {score}.",
    levels: sharedLevels,
    items: domesticAnimals
  };
})();

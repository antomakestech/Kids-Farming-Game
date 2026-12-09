window.GAME_CONFIG = {
  gameName: "Farm Fruit Match",
  itemSingular: "fruit",
  itemPlural: "fruits",
  matchTitle: "Match the fruits",
  targetNoun: "basket",
  matchedVerb: "matched",
  levelCompleteText: "Nice work. Score: {score}. Ready for the next level?",
  finalCompleteText: "You completed all levels. Final score: {score}.",
  levels: [
    { level: 1, count: 6, score: 10, targets: ["strawberry", "cherry", "banana", "apple", "grapes", "orange"] },
    { level: 2, count: 8, score: 15, targets: ["guava", "kiwi", "pineapple", "watermelon", "pear", "avocado", "grapes", "orange"] },
    { level: 3, count: 10, score: 20, targets: ["pear", "avocado", "watermelon", "pineapple", "kiwi", "guava", "apple", "banana", "cherry", "strawberry"] }
  ],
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
};

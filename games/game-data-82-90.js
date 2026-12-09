/* New, isolated data pack for Games 82–90. Earlier game definitions stay untouched. */
(() => {
  const data = window.PLAY_LEARN_GAME_DATA || (window.PLAY_LEARN_GAME_DATA = {});
  const asset = (path) => `assets/${path}`;

  const uyir = ["அ", "ஆ", "இ", "ஈ", "உ", "ஊ", "எ", "ஏ", "ஐ", "ஒ", "ஓ", "ஔ"];
  const uyirExamples = ["அம்மா", "ஆடு", "இலை", "ஈ", "உடல்", "ஊஞ்சல்", "எலி", "ஏணி", "ஐந்து", "ஒட்டகம்", "ஓடம்", "ஔவை"];
  const meiBases = ["க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம", "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன"];
  const mei = meiBases.map((letter) => `${letter}்`);
  const vowelSigns = ["", "ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ"];
  const uyirmeiRows = meiBases.map((base) => vowelSigns.map((sign) => `${base}${sign}`));
  const tamilQuestions = [];
  uyir.forEach((letter, index) => tamilQuestions.push({
    stage: "Level 1 · உயிர் எழுத்துகள்", typeLabel: "உயிர்", prompt: "Find this உயிர் எழுத்து:", target: letter,
    choices: [letter, uyir[(index + 1) % uyir.length], uyir[(index + 4) % uyir.length], uyir[(index + 7) % uyir.length]],
    example: uyirExamples[index], exampleAudio: asset(`audio/tamil-female/example-${String(index).padStart(3, "0")}.mp3`), speak: letter, audio: asset(`audio/tamil-female/${String(index).padStart(3, "0")}.mp3`), chart: uyir
  }));
  mei.forEach((letter, index) => tamilQuestions.push({
    stage: "Level 2 · மெய் எழுத்துகள்", typeLabel: "மெய்", prompt: "Find this மெய் எழுத்து (with pulli):", target: letter,
    choices: [letter, mei[(index + 2) % mei.length], mei[(index + 7) % mei.length], mei[(index + 12) % mei.length]],
    speak: letter, audio: asset(`audio/tamil-female/${String(uyir.length + index).padStart(3, "0")}.mp3`), chart: mei
  }));
  uyirmeiRows.forEach((row, consonantIndex) => {
    row.forEach((target, vowelIndex) => {
      tamilQuestions.push({
        stage: "Level 3 · உயிர்மெய் எழுத்துகள்", typeLabel: "உயிர்மெய்",
        prompt: `Join ${mei[consonantIndex]} + ${uyir[vowelIndex]}. Choose the உயிர்மெய்:`, target,
        choices: [target, row[(vowelIndex + 1) % row.length], row[(vowelIndex + 4) % row.length], row[(vowelIndex + 7) % row.length]],
        speak: target, audio: asset(`audio/tamil-female/${String(uyir.length + mei.length + (consonantIndex * row.length) + vowelIndex).padStart(3, "0")}.mp3`), chart: row
      });
    });
  });

  const vocabulary = [
    {english:"Dog", tamil:"நாய்", image:asset("animals/domestic/dog.svg"), category:"Animal"},
    {english:"Cat", tamil:"பூனை", image:asset("animals/domestic/cat.svg"), category:"Animal"},
    {english:"Cow", tamil:"பசு", image:asset("animals/domestic/cow.svg"), category:"Animal"},
    {english:"Lion", tamil:"சிங்கம்", image:asset("animals/wild/lion.svg"), category:"Animal"},
    {english:"Elephant", tamil:"யானை", image:asset("animals/wild/elephant.svg"), category:"Animal"},
    {english:"Bird", tamil:"பறவை", image:asset("category-packs/things/bird.svg"), category:"Bird"},
    {english:"Apple", tamil:"ஆப்பிள்", image:asset("fruits-transparent/apple.svg"), category:"Fruit"},
    {english:"Banana", tamil:"வாழைப்பழம்", image:asset("fruits-transparent/banana.svg"), category:"Fruit"},
    {english:"Grapes", tamil:"திராட்சை", image:asset("fruits-transparent/grapes.svg"), category:"Fruit"},
    {english:"Guava", tamil:"கொய்யாப்பழம்", image:asset("fruits-transparent/guava.svg"), category:"Fruit"},
    {english:"Carrot", tamil:"கேரட்", image:asset("vegetables/carrot.svg"), category:"Vegetable"},
    {english:"Potato", tamil:"உருளைக்கிழங்கு", image:asset("vegetables/potato.svg"), category:"Vegetable"},
    {english:"Red", tamil:"சிவப்பு", color:"#ed3a45", category:"Colour"},
    {english:"Blue", tamil:"நீலம்", color:"#2689ef", category:"Colour"},
    {english:"Green", tamil:"பச்சை", color:"#42ad50", category:"Colour"},
    {english:"Yellow", tamil:"மஞ்சள்", color:"#f4bf27", category:"Colour"},
    {english:"Car", tamil:"கார்", image:asset("category-packs/transport/car.svg"), category:"Transport"},
    {english:"Train", tamil:"ரயில்", image:asset("category-packs/transport/train.svg"), category:"Transport"},
    {english:"Aeroplane", tamil:"விமானம்", image:asset("category-packs/transport/airplane.svg"), category:"Transport"},
    {english:"Ship", tamil:"கப்பல்", image:asset("category-packs/transport/ship-2-optimized.webp"), category:"Transport"}
  ];

  data["tamil-letter-builder"] = {
    number:"82", title:"Tamil Letter Builder", color:"teal", type:"tamil-builder",
    intro:"Build Tamil letters across Uyir, Mei and Uyirmei in a balanced 10-round practice session.",
    introImage:asset("launcher-card-82-tamil-builder.webp"),
    questionBank:tamilQuestions,
    questions:[0,4,8,12,18,24,30,94,169,245].map((index) => tamilQuestions[index])
  };
  data["english-tamil-vocabulary-quest"] = {
    number:"83", title:"English–Tamil Vocabulary Quest", color:"orange", type:"vocabulary-quest",
    intro:"Name familiar animals, birds, fruits, vegetables, colours and vehicles in English and Tamil. Tap either speaker to hear a word.",
    introImage:asset("launcher-card-83-vocabulary-quest.webp"), vocabulary,
    questionBank:vocabulary.map((item, index) => ({item, targetLanguage:index % 2 === 0 ? "Tamil" : "English"})),
    questions:[0,1,5,6,8,10,12,14,16,18].map((index, round) => ({item:vocabulary[index], targetLanguage:round % 2 === 0 ? "Tamil" : "English"}))
  };
  data["home-objects-detective"] = {
    number:"84", title:"Home Objects Detective", color:"purple", type:"home-detective",
    intro:"Look around each cozy room and tap the household object named in the clue.",
    introImage:asset("launcher-card-84-home-detective.webp"),
    questions:[
      {room:"Kitchen", roomIcon:"🍳", prompt:"Find the cup", correct:"Cup", objects:[["Cup","🥤"],["Spoon","🥄"],["Chair","🪑"],["Lamp","💡"],["Window","🪟"],["Plant","🪴"]]},
      {room:"Kitchen", roomIcon:"🍳", prompt:"Find the spoon", correct:"Spoon", objects:[["Cup","🥤"],["Spoon","🥄"],["Plate","🍽️"],["Fridge","🧊"],["Kettle","🫖"],["Chair","🪑"]]},
      {room:"Living Room", roomIcon:"🛋️", prompt:"Find the lamp", correct:"Lamp", objects:[["Sofa","🛋️"],["Lamp","💡"],["Clock","🕒"],["Book","📘"],["Rug","🟫"],["Plant","🪴"]]},
      {room:"Living Room", roomIcon:"🛋️", prompt:"Find the sofa", correct:"Sofa", objects:[["Sofa","🛋️"],["Lamp","💡"],["Window","🪟"],["Table","🪑"],["Book","📘"],["Clock","🕒"]]},
      {room:"Bedroom", roomIcon:"🛏️", prompt:"Find the pillow", correct:"Pillow", objects:[["Bed","🛏️"],["Pillow","🛌"],["Teddy","🧸"],["Lamp","💡"],["Clock","🕒"],["Wardrobe","🚪"]]},
      {room:"Bedroom", roomIcon:"🛏️", prompt:"Find the teddy", correct:"Teddy", objects:[["Bed","🛏️"],["Pillow","🛌"],["Teddy","🧸"],["Lamp","💡"],["Book","📕"],["Wardrobe","🚪"]]},
      {room:"Bathroom", roomIcon:"🛁", prompt:"Find the toothbrush", correct:"Toothbrush", objects:[["Toothbrush","🪥"],["Soap","🧼"],["Towel","🧻"],["Mirror","🪞"],["Sink","🚰"],["Shower","🚿"]]},
      {room:"Bathroom", roomIcon:"🛁", prompt:"Find the towel", correct:"Towel", objects:[["Toothbrush","🪥"],["Soap","🧼"],["Towel","🧻"],["Mirror","🪞"],["Sink","🚰"],["Shower","🚿"]]}
    ]
  };
  data["hospital-tools-mission"] = {
    number:"85", title:"Hospital Tools Mission", color:"blue", type:"choice-adventure",
    intro:"Meet friendly hospital tools and learn how they help doctors care for people.",
    introImage:asset("launcher-card-85-hospital-tools.webp"),
    questions:[
      {prompt:"Which tool can help check for a fever?", correct:"Thermometer", choices:["Thermometer","Bandage","Stethoscope","Wheelchair"], icons:{Thermometer:"🌡️",Bandage:"🩹",Stethoscope:"🩺",Wheelchair:"♿"}, sceneIcon:"🏥"},
      {prompt:"Which tool helps a doctor listen to a heartbeat?", correct:"Stethoscope", choices:["Stethoscope","Thermometer","Crayon","Bandage"], icons:{Stethoscope:"🩺",Thermometer:"🌡️",Crayon:"🖍️",Bandage:"🩹"}, sceneIcon:"💙"},
      {prompt:"What can cover a small scrape?", correct:"Bandage", choices:["Bandage","Wheelchair","Thermometer","Pillow"], icons:{Bandage:"🩹",Wheelchair:"♿",Thermometer:"🌡️",Pillow:"🛏️"}, sceneIcon:"🧸"},
      {prompt:"What helps someone who needs support moving around?", correct:"Wheelchair", choices:["Wheelchair","Stethoscope","Spoon","Bandage"], icons:{Wheelchair:"♿",Stethoscope:"🩺",Spoon:"🥄",Bandage:"🩹"}, sceneIcon:"🤝"},
      {prompt:"Which item helps keep hands clean before care?", correct:"Soap", choices:["Soap","Toy","Thermometer","Wheelchair"], icons:{Soap:"🧼",Toy:"🧸",Thermometer:"🌡️",Wheelchair:"♿"}, sceneIcon:"✨"},
      {prompt:"Which tool can help a nurse listen to your chest?", correct:"Stethoscope", choices:["Stethoscope","Bandage","Towel","Book"], icons:{Stethoscope:"🩺",Bandage:"🩹",Towel:"🧻",Book:"📘"}, sceneIcon:"💗"},
      {prompt:"What can help protect a tiny cut?", correct:"Bandage", choices:["Bandage","Soap","Cup","Wheelchair"], icons:{Bandage:"🩹",Soap:"🧼",Cup:"🥤",Wheelchair:"♿"}, sceneIcon:"🌟"},
      {prompt:"Which tool shows a number for body temperature?", correct:"Thermometer", choices:["Thermometer","Stethoscope","Bandage","Shoe"], icons:{Thermometer:"🌡️",Stethoscope:"🩺",Bandage:"🩹",Shoe:"👟"}, sceneIcon:"🌡️"}
    ]
  };
  data["school-supplies-quest"] = {
    number:"86", title:"School Supplies Quest", color:"pink", type:"choice-adventure",
    intro:"Discover what familiar school supplies are for. This is an object-identifying mission—not a packing game.",
    introImage:asset("launcher-card-86-school-supplies.webp"),
    questions:[
      {prompt:"Which supply helps draw a straight line?", correct:"Ruler", choices:["Ruler","Eraser","Crayon","Book"], icons:{Ruler:"📏",Eraser:"🧽",Crayon:"🖍️",Book:"📘"}, sceneIcon:"📚"},
      {prompt:"Which supply can rub out a pencil mark?", correct:"Eraser", choices:["Eraser","Scissors","Ruler","Crayon"], icons:{Eraser:"🧽",Scissors:"✂️",Ruler:"📏",Crayon:"🖍️"}, sceneIcon:"✏️"},
      {prompt:"Which supply do you write words in?", correct:"Notebook", choices:["Notebook","Scissors","Ruler","Glue"], icons:{Notebook:"📓",Scissors:"✂️",Ruler:"📏",Glue:"🧴"}, sceneIcon:"📝"},
      {prompt:"Which supply adds bright colors to a drawing?", correct:"Crayons", choices:["Crayons","Eraser","Ruler","Pencil sharpener"], icons:{Crayons:"🖍️",Eraser:"🧽",Ruler:"📏","Pencil sharpener":"✏️"}, sceneIcon:"🎨"},
      {prompt:"Which supply can carefully cut paper with adult guidance?", correct:"Scissors", choices:["Scissors","Notebook","Crayons","Eraser"], icons:{Scissors:"✂️",Notebook:"📓",Crayons:"🖍️",Eraser:"🧽"}, sceneIcon:"✂️"},
      {prompt:"Which tool makes a pencil point sharp?", correct:"Pencil sharpener", choices:["Pencil sharpener","Ruler","Book","Glue"], icons:{"Pencil sharpener":"✏️",Ruler:"📏",Book:"📘",Glue:"🧴"}, sceneIcon:"✏️"},
      {prompt:"Which supply holds many pages to read?", correct:"Book", choices:["Book","Crayons","Ruler","Scissors"], icons:{Book:"📘",Crayons:"🖍️",Ruler:"📏",Scissors:"✂️"}, sceneIcon:"📖"},
      {prompt:"Which supply can stick paper pieces together?", correct:"Glue", choices:["Glue","Eraser","Notebook","Ruler"], icons:{Glue:"🧴",Eraser:"🧽",Notebook:"📓",Ruler:"📏"}, sceneIcon:"✂️"}
    ]
  };
  data["domestic-wild-animal-sort"] = {
    number:"87", title:"Domestic vs Wild Animal Sort", color:"green", type:"animal-sort",
    intro:"Look at each familiar animal, then sort it into Domestic Animals or Wild Animals.",
    introImage:asset("launcher-card-87-animal-sort.webp"),
    questions:[
      {prompt:"Sort these animals into the right group.", categories:["Domestic Animals","Wild Animals"], items:[
        {id:"dog",label:"Dog",image:asset("animals/domestic/dog.svg"),category:"Domestic Animals"},{id:"lion",label:"Lion",image:asset("animals/wild/lion.svg"),category:"Wild Animals"},{id:"cow",label:"Cow",image:asset("animals/domestic/cow.svg"),category:"Domestic Animals"},{id:"elephant",label:"Elephant",image:asset("animals/wild/elephant.svg"),category:"Wild Animals"}]},
      {prompt:"Sort these animals into the right group.", categories:["Domestic Animals","Wild Animals"], items:[
        {id:"cat",label:"Cat",image:asset("animals/domestic/cat.svg"),category:"Domestic Animals"},{id:"tiger",label:"Tiger",image:asset("animals/wild/tiger.svg"),category:"Wild Animals"},{id:"goat",label:"Goat",image:asset("animals/domestic/goat.svg"),category:"Domestic Animals"},{id:"monkey",label:"Monkey",image:asset("animals/wild/monkey.svg"),category:"Wild Animals"}]},
      {prompt:"Sort these animals into the right group.", categories:["Domestic Animals","Wild Animals"], items:[
        {id:"rabbit",label:"Rabbit",image:asset("animals/domestic/rabbit.svg"),category:"Domestic Animals"},{id:"zebra",label:"Zebra",image:asset("animals/wild/zebra.svg"),category:"Wild Animals"},{id:"sheep",label:"Sheep",image:asset("animals/domestic/sheep.svg"),category:"Domestic Animals"},{id:"giraffe",label:"Giraffe",image:asset("animals/wild/giraffe.svg"),category:"Wild Animals"}]},
      {prompt:"Sort these animals into the right group.", categories:["Domestic Animals","Wild Animals"], items:[
        {id:"horse",label:"Horse",image:asset("animals/domestic/horse.svg"),category:"Domestic Animals"},{id:"crocodile",label:"Crocodile",image:asset("animals/wild/crocodile.svg"),category:"Wild Animals"},{id:"pig",label:"Pig",image:asset("animals/domestic/pig.svg"),category:"Domestic Animals"},{id:"fox",label:"Fox",image:asset("animals/wild/fox.svg"),category:"Wild Animals"}]}
    ]
  };
  data["color-the-bird"] = {
    number:"88", title:"Color the Bird", color:"red", type:"paint-bird",
    intro:"Follow each colourful mission: choose a colour, then paint the bird’s body, wings, beak and tail.",
    introImage:asset("launcher-card-88-color-bird.webp"), questions:[
      {theme:"Sunny Parrot",prompt:"Paint a sunny parrot: yellow body, blue wings, orange beak and red tail.",targetColors:{body:"#ffbd33",wing:"#2488f4",beak:"#ff8a24",tail:"#f64c4c"}},
      {theme:"Garden Bird",prompt:"Paint a garden bird: green body, yellow wings, orange beak and pink tail.",targetColors:{body:"#38ad52",wing:"#ffbd33",beak:"#ff8a24",tail:"#ff71b9"}},
      {theme:"Berry Bird",prompt:"Paint a berry bird: red body, purple wings, yellow beak and blue tail.",targetColors:{body:"#f64c4c",wing:"#9b55dc",beak:"#ffbd33",tail:"#2488f4"}},
      {theme:"Ocean Bird",prompt:"Paint an ocean bird: blue body, green wings, yellow beak and purple tail.",targetColors:{body:"#2488f4",wing:"#38ad52",beak:"#ffbd33",tail:"#9b55dc"}},
      {theme:"Candy Bird",prompt:"Paint a candy bird: pink body, purple wings, orange beak and yellow tail.",targetColors:{body:"#ff71b9",wing:"#9b55dc",beak:"#ff8a24",tail:"#ffbd33"}},
      {theme:"Forest Bird",prompt:"Paint a forest bird: green body, blue wings, yellow beak and red tail.",targetColors:{body:"#38ad52",wing:"#2488f4",beak:"#ffbd33",tail:"#f64c4c"}},
      {theme:"Festival Bird",prompt:"Paint a festival bird: purple body, pink wings, orange beak and green tail.",targetColors:{body:"#9b55dc",wing:"#ff71b9",beak:"#ff8a24",tail:"#38ad52"}},
      {theme:"Fire Bird",prompt:"Paint a fire bird: orange body, red wings, yellow beak and purple tail.",targetColors:{body:"#ff8a24",wing:"#f64c4c",beak:"#ffbd33",tail:"#9b55dc"}},
      {theme:"Rainbow Bird",prompt:"Paint a rainbow bird: blue body, pink wings, orange beak and green tail.",targetColors:{body:"#2488f4",wing:"#ff71b9",beak:"#ff8a24",tail:"#38ad52"}},
      {theme:"Royal Bird",prompt:"Paint a royal bird: purple body, blue wings, yellow beak and red tail.",targetColors:{body:"#9b55dc",wing:"#2488f4",beak:"#ffbd33",tail:"#f64c4c"}}
    ]
  };
  data["vehicle-sound-match"] = {
    number:"89", title:"Vehicle Sound Match", color:"cyan", type:"vehicle-sound",
    intro:"Tap Play Sound, listen carefully, then choose the matching vehicle. Sounds never autoplay.",
    introImage:asset("launcher-card-89-vehicle-sounds-v2.webp"),
    questions:[
      {prompt:"Which vehicle makes this short horn sound?",correct:"Car",sound:"car",choices:[["Car",asset("category-packs/transport/car.svg")],["Train",asset("category-packs/transport/train.svg")],["Scooter",asset("category-packs/transport/scooter-2.svg")],["Ship",asset("category-packs/transport/ship-2-optimized.webp")]]},
      {prompt:"Which vehicle makes this whistle sound?",correct:"Train",sound:"train",choices:[["Train",asset("category-packs/transport/train.svg")],["Car",asset("category-packs/transport/car.svg")],["Truck",asset("category-packs/transport/truck.svg")],["Aeroplane",asset("category-packs/transport/airplane.svg")]]},
      {prompt:"Which vehicle makes this flying engine sound?",correct:"Aeroplane",sound:"airplane",choices:[["Aeroplane",asset("category-packs/transport/airplane.svg")],["Rocket",asset("category-packs/transport/rocket-2.svg")],["Train",asset("category-packs/transport/train.svg")],["Ship",asset("category-packs/transport/ship-2-optimized.webp")]]},
      {prompt:"Which medical emergency vehicle makes this rising siren?",correct:"Ambulance",sound:"ambulance",choices:[["Ambulance",asset("category-packs/transport/ambulance-2.svg")],["Fire Engine",asset("category-packs/transport/fire-engine-2.svg")],["Car",asset("category-packs/transport/car.svg")],["Truck",asset("category-packs/transport/truck.svg")]]},
      {prompt:"Which emergency vehicle makes this two-tone siren?",correct:"Fire Engine",sound:"fire-engine",choices:[["Fire Engine",asset("category-packs/transport/fire-engine-2.svg")],["Ambulance",asset("category-packs/transport/ambulance-2.svg")],["Train",asset("category-packs/transport/train.svg")],["Scooter",asset("category-packs/transport/scooter-2.svg")]]},
      {prompt:"Which big road vehicle makes this deep horn?",correct:"Truck",sound:"truck",choices:[["Truck",asset("category-packs/transport/truck.svg")],["Car",asset("category-packs/transport/car.svg")],["Tractor",asset("category-packs/transport/tractor-2.svg")],["Ship",asset("category-packs/transport/ship-2-optimized.webp")]]},
      {prompt:"Which two-wheeler makes this small engine sound?",correct:"Scooter",sound:"scooter",choices:[["Scooter",asset("category-packs/transport/scooter-2.svg")],["Car",asset("category-packs/transport/car.svg")],["Truck",asset("category-packs/transport/truck.svg")],["Train",asset("category-packs/transport/train.svg")]]},
      {prompt:"Which water vehicle makes this deep foghorn?",correct:"Ship",sound:"ship",choices:[["Ship",asset("category-packs/transport/ship-2-optimized.webp")],["Aeroplane",asset("category-packs/transport/airplane.svg")],["Train",asset("category-packs/transport/train.svg")],["Rocket",asset("category-packs/transport/rocket-2.svg")]]},
      {prompt:"Which farm vehicle makes this chugging engine sound?",correct:"Tractor",sound:"tractor",choices:[["Tractor",asset("category-packs/transport/tractor-2.svg")],["Truck",asset("category-packs/transport/truck.svg")],["Scooter",asset("category-packs/transport/scooter-2.svg")],["Car",asset("category-packs/transport/car.svg")]]},
      {prompt:"Which space vehicle makes this powerful launch sound?",correct:"Rocket",sound:"rocket",choices:[["Rocket",asset("category-packs/transport/rocket-2.svg")],["Aeroplane",asset("category-packs/transport/airplane.svg")],["Ship",asset("category-packs/transport/ship-2-optimized.webp")],["Train",asset("category-packs/transport/train.svg")]]}
    ]
  };
  data["fruit-basket-sort"] = {
    number:"90", title:"Fruit Basket Sort", color:"gold", type:"fruit-basket-sort",
    intro:"Tap a fruit and place it in the basket that matches the sorting clue. Sort only fruits, by a new rule each round.",
    introImage:asset("launcher-card-90-fruit-sort.webp"),
    questions:[
      {prompt:"Sort by color: put red fruits in Red and the rest in Other.",categories:["Red","Other"],items:[
        {id:"apple-red",label:"Apple",image:asset("fruits-transparent/apple.svg"),category:"Red"},{id:"strawberry-red",label:"Strawberry",image:asset("fruits-transparent/strawberry.svg"),category:"Red"},{id:"banana-other",label:"Banana",image:asset("fruits-transparent/banana.svg"),category:"Other"},{id:"grapes-other",label:"Grapes",image:asset("fruits-transparent/grapes.svg"),category:"Other"}]},
      {prompt:"Sort by color: put yellow fruits in Yellow and the rest in Other.",categories:["Yellow","Other"],items:[
        {id:"banana-yellow",label:"Banana",image:asset("fruits-transparent/banana.svg"),category:"Yellow"},{id:"pineapple-yellow",label:"Pineapple",image:asset("fruits-transparent/pineapple.svg"),category:"Yellow"},{id:"apple-other",label:"Apple",image:asset("fruits-transparent/apple.svg"),category:"Other"},{id:"grapes-other-2",label:"Grapes",image:asset("fruits-transparent/grapes.svg"),category:"Other"}]},
      {prompt:"Sort by color: put orange fruit in Orange and the rest in Other.",categories:["Orange","Other"],items:[
        {id:"orange-color",label:"Orange",image:asset("fruits-transparent/orange.svg"),category:"Orange"},{id:"banana-not-orange",label:"Banana",image:asset("fruits-transparent/banana.svg"),category:"Other"},{id:"grapes-not-orange",label:"Grapes",image:asset("fruits-transparent/grapes.svg"),category:"Other"},{id:"guava-not-orange",label:"Guava",image:asset("fruits-transparent/guava.svg"),category:"Other"}]}
    ]
  };

  /* Complete the short final-game packs with distinct missions. */
  data["home-objects-detective"].questions.push(
    {room:"Dining Room",roomIcon:"🍽️",prompt:"Find the dining table",correct:"Table",objects:[["Table","🪑"],["Plate","🍽️"],["Cup","🥤"],["Clock","🕒"],["Plant","🪴"],["Window","🪟"]]},
    {room:"Study Room",roomIcon:"📚",prompt:"Find the computer",correct:"Computer",objects:[["Computer","💻"],["Book","📘"],["Pencil","✏️"],["Lamp","💡"],["Chair","🪑"],["Clock","🕒"]]}
  );
  data["hospital-tools-mission"].questions.push(
    {prompt:"Which item can cover the nose and mouth in a clinic?",correct:"Mask",choices:["Mask","Thermometer","Wheelchair","Book"],icons:{Mask:"😷",Thermometer:"🌡️",Wheelchair:"♿",Book:"📘"},sceneIcon:"🏥"},
    {prompt:"Which box keeps basic emergency-care supplies together?",correct:"First-aid kit",choices:["First-aid kit","Crayon box","Lunch box","Toy box"],icons:{"First-aid kit":"🧰","Crayon box":"🖍️","Lunch box":"🍱","Toy box":"🧸"},sceneIcon:"➕"}
  );
  data["school-supplies-quest"].questions.push(
    {prompt:"Which supply do you use to write with graphite?",correct:"Pencil",choices:["Pencil","Glue","Ruler","Scissors"],icons:{Pencil:"✏️",Glue:"🧴",Ruler:"📏",Scissors:"✂️"},sceneIcon:"✍️"},
    {prompt:"Which supply keeps loose worksheets together?",correct:"Folder",choices:["Folder","Crayons","Eraser","Sharpener"],icons:{Folder:"📁",Crayons:"🖍️",Eraser:"🧽",Sharpener:"✏️"},sceneIcon:"📚"}
  );

  const animalSortPairs = [
    [["Donkey","animals/domestic/donkey.svg"],["Deer","animals/wild/deer.svg"],["Buffalo","animals/domestic/buffalo.svg"],["Panther","animals/wild/panther.svg"]],
    [["Bull","animals/domestic/bull.svg"],["Hippo","animals/wild/hippo.svg"],["Dog","animals/domestic/dog.svg"],["Panther","animals/wild/panther.svg"]],
    [["Cow","animals/domestic/cow.svg"],["Giraffe","animals/wild/giraffe.svg"],["Rabbit","animals/domestic/rabbit.svg"],["Tiger","animals/wild/tiger.svg"]],
    [["Goat","animals/domestic/goat.svg"],["Fox","animals/wild/fox.svg"],["Horse","animals/domestic/horse.svg"],["Elephant","animals/wild/elephant.svg"]],
    [["Sheep","animals/domestic/sheep.svg"],["Monkey","animals/wild/monkey.svg"],["Pig","animals/domestic/pig.svg"],["Zebra","animals/wild/zebra.svg"]],
    [["Cat","animals/domestic/cat.svg"],["Crocodile","animals/wild/crocodile.svg"],["Donkey","animals/domestic/donkey.svg"],["Lion","animals/wild/lion.svg"]]
  ];
  data["domestic-wild-animal-sort"].questions.push(...animalSortPairs.map((pairs, round) => ({
    prompt:`Animal sorting mission ${round + 5}: place each animal in the right group.`,categories:["Domestic Animals","Wild Animals"],
    items:pairs.map(([label,path], index)=>({id:`animal-${round + 5}-${index}`,label,image:asset(path),category:index % 2 === 0 ? "Domestic Animals" : "Wild Animals"}))
  })));

  const fruitImage = (name) => asset(`fruits-transparent/${name.toLowerCase()}.svg`);
  const fruitRound = (prompt, categories, entries, round) => ({prompt,categories,items:entries.map(([label,category],index)=>({id:`fruit-${round}-${index}`,label,image:fruitImage(label),category}))});
  data["fruit-basket-sort"].questions.push(
    fruitRound("Sort by color: put green fruits in Green and the rest in Other.",["Green","Other"],[["Guava","Green"],["Kiwi","Green"],["Apple","Other"],["Orange","Other"]],4),
    fruitRound("Sort by shape: put long fruits in Long and round fruits in Round.",["Long","Round"],[["Banana","Long"],["Pineapple","Long"],["Apple","Round"],["Orange","Round"]],5),
    fruitRound("Sort citrus fruit into Citrus and all others into Other.",["Citrus","Other"],[["Orange","Citrus"],["Apple","Other"],["Banana","Other"],["Grapes","Other"]],6),
    fruitRound("Sort small fruits into Small and large fruits into Large.",["Small","Large"],[["Cherry","Small"],["Grapes","Small"],["Watermelon","Large"],["Pineapple","Large"]],7),
    fruitRound("Sort tropical fruits into Tropical and orchard fruits into Orchard.",["Tropical","Orchard"],[["Banana","Tropical"],["Pineapple","Tropical"],["Apple","Orchard"],["Pear","Orchard"]],8),
    fruitRound("Sort fruits with a rough outside into Rough and smooth fruits into Smooth.",["Rough","Smooth"],[["Pineapple","Rough"],["Kiwi","Rough"],["Apple","Smooth"],["Cherry","Smooth"]],9),
    fruitRound("Sort fruits that grow in bunches into Bunch and the others into Single.",["Bunch","Single"],[["Grapes","Bunch"],["Banana","Bunch"],["Apple","Single"],["Watermelon","Single"]],10)
  );
})();

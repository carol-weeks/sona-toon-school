// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School: the lessons, the cast and the rules of every activity.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Shared by the Linux app (GJS) and the phone and Windows app (www/app.js).
// The teachers are new cartoon friends made for this app, plus characters from
// old books that are now in the public domain (Beatrix Potter, Lewis Carroll,
// L. Frank Baum, Carlo Collodi, Mother Goose). No company's cartoon characters
// are used.
"use strict";
var VERSION = "1.6.0";

// Level 0 is for babies and toddlers: two big choices and very simple ideas.
// The other levels use the lesson makers below, which count their own levels
// from 0 (ages 3 to 5) to 3 (grown-ups).
var LEVELS = [
  { name: "Baby and Toddler", ages: "ages 1 to 2" },
  { name: "Little Learner", ages: "ages 3 to 5" },
  { name: "Kid", ages: "ages 6 to 8" },
  { name: "Big Kid", ages: "ages 9 to 12" },
  { name: "Teen", ages: "ages 13 to 17" },
  { name: "College and Adult", ages: "ages 18 to 38" }
];

// pitch: -100 deep to 100 high. rate: times normal speed. color: main paint.
var CAST = {
  narrator: { name: "Narrator", full: "the Narrator", pitch: 0, rate: 1, color: [0.4, 0.4, 0.5], kind: "new" },
  biscuit: { name: "Biscuit", full: "Biscuit the Mystery Pup", pitch: -10, rate: 1.1, color: [0.96, 0.9, 0.78], call: "woof", kind: "new",
    hello: "Yikes! Oh, it's only you. Hi, I'm Biscuit. I get a little jumpy, but I love solving word mysteries!" },
  patch: { name: "Patch", full: "Patch the Rag Doll", pitch: 40, rate: 1, color: [0.9, 0.3, 0.35], call: "squeak", kind: "new",
    hello: "Hello, friend! I'm Patch, and this is my brother Button. We're rag dolls stuffed with stories." },
  button: { name: "Button", full: "Button the Rag Doll", pitch: 15, rate: 1, color: [0.3, 0.45, 0.85], call: "squeak", kind: "new",
    hello: "Hi! I'm Button. I sewed on my own button nose. Want to play a matching game?" },
  pip: { name: "Pip", full: "Pip the Songbird", pitch: 75, rate: 1.15, color: [1, 0.85, 0.15], call: "tweet", kind: "new",
    hello: "Tweet tweet! I'm Pip! Every letter has a song, and I know them all!" },
  jasper: { name: "Jasper", full: "Jasper Jackrabbit", pitch: 5, rate: 1.1, color: [0.86, 0.7, 0.45], call: "boing", kind: "new",
    hello: "Well hey there! Jasper Jackrabbit here. Numbers are easy as carrot pie!" },
  hubert: { name: "Hubert", full: "Hubert Bumbleton the Hunter", pitch: -30, rate: 0.9, color: [0.35, 0.55, 0.3], call: "cork", kind: "new",
    hello: "Shush shush! I'm hunting for shapes. I never catch anything, but I find lots of shapes!" },
  zuzu: { name: "Zuzu", full: "Zuzu the Whirlwind Wombat", pitch: -5, rate: 1.35, color: [0.55, 0.35, 0.2], call: "whirl", kind: "new",
    hello: "Whirra-whirra-whoosh! Zuzu here! I spin super fast. Can you answer super fast too?" },
  goose: { name: "Mother Goose", full: "Mother Goose", pitch: 25, rate: 0.95, color: [0.95, 0.95, 0.95], call: "honk", kind: "classic",
    hello: "Good day, my dear. I am Mother Goose. Come and share my rhymes." },
  peter: { name: "Peter Rabbit", full: "Peter Rabbit", pitch: 35, rate: 1.1, color: [0.35, 0.5, 0.85], call: "boing", kind: "classic",
    hello: "Hello! I'm Peter Rabbit. I know a lot about gardens. Ask me about nature!" },
  alice: { name: "Alice", full: "Alice from Wonderland", pitch: 45, rate: 1, color: [0.45, 0.7, 0.95], call: "sparkle", kind: "classic",
    hello: "Curiouser and curiouser! I'm Alice. In Wonderland, words go topsy-turvy. Let's sort them out." },
  whiterabbit: { name: "the White Rabbit", full: "the White Rabbit", pitch: 50, rate: 1.25, color: [0.97, 0.97, 0.97], call: "tick", kind: "classic",
    hello: "Oh dear, oh dear, I shall be late! I'm the White Rabbit. Help me read my watch!" },
  dorothy: { name: "Dorothy", full: "Dorothy from Oz", pitch: 40, rate: 1, color: [0.4, 0.6, 0.9], call: "sparkle", kind: "classic",
    hello: "Hi, I'm Dorothy, from Kansas. I've been all over the map. Let's explore the world!" },
  scarecrow: { name: "the Scarecrow", full: "the Scarecrow", pitch: -15, rate: 0.95, color: [0.9, 0.75, 0.35], call: "rustle", kind: "classic",
    hello: "Hello there! I'm the Scarecrow. I'm stuffed with straw, but I love a good puzzle for my brain." },
  tinman: { name: "the Tin Man", full: "the Tin Man from Oz", pitch: -20, rate: 0.95, color: [0.75, 0.78, 0.82], call: "clink", kind: "classic",
    hello: "Hello, friend! I'm the Tin Man. I went looking for a heart, and I learned that kindness and good manners come from the heart. Let's practice them together!" },
  hoot: { name: "Professor Hoot", full: "Professor Hoot the Owl", pitch: -25, rate: 0.95, color: [0.55, 0.42, 0.3], call: "hoot", kind: "new",
    hello: "Hoo, hoo! Good day, scholar. I'm Professor Hoot. Welcome to college and grown-up learning: big words, money, science, history, logic and writing." },
  melody: { name: "Melody Mouse", full: "Melody Mouse the music teacher", pitch: 55, rate: 1.05, color: [0.68, 0.68, 0.72], call: "sparkle", kind: "new",
    hello: "Squeak squeak, hello! I'm Melody Mouse, your music teacher. In my class, your computer keyboard is the instrument. Every key makes a different sound!" },
  pinocchio: { name: "Pinocchio", full: "Pinocchio", pitch: 30, rate: 1.05, color: [0.85, 0.6, 0.35], call: "knock", kind: "classic",
    hello: "Hello! I'm Pinocchio, a wooden boy. My nose grows when a tale is tall. Is it true, or a tall tale?" }
};

// ---- Small helpers --------------------------------------------------------------
function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function rint(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
function shuffle(rng, list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function sample(rng, list, n) { return shuffle(rng, list).slice(0, n); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
// A question with one right answer among choices.
function choiceQ(rng, ask, right, wrongs, extra) {
  const seen = {}; const ws = [];
  for (const w of wrongs) { const k = String(w); if (k !== String(right) && !seen[k]) { seen[k] = 1; ws.push(w); } }
  const opts = shuffle(rng, [right].concat(sample(rng, ws, (extra && extra.count ? extra.count : 4) - 1)));
  const q = { ask: ask, choices: opts.map(String), answer: opts.indexOf(right) };
  if (extra) for (const k in extra) if (k !== "count") q[k] = extra[k];
  return q;
}
function near(rng, n, spread, min) {
  const out = []; let guard = 0;
  while (out.length < 6 && guard++ < 60) { const v = n + rint(rng, -spread, spread); if (v !== n && v >= (min === undefined ? 0 : min) && out.indexOf(v) < 0) out.push(v); }
  return out;
}
function numberWord(n) {
  const ones = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? "-" + ones[n % 10] : "");
  return String(n);
}
function spellOut(w) { return w.toUpperCase().split("").join(", "); }
// The Sona apps add a short pause after each comma, so a spelled word is clear.

// ---- Letters and sounds (Pip) -----------------------------------------------------
var LETTERS = [
  ["A", "apple", "ah"], ["B", "ball", "buh"], ["C", "cat", "kuh"], ["D", "dog", "duh"], ["E", "egg", "eh"],
  ["F", "fish", "fuh"], ["G", "goat", "guh"], ["H", "hat", "huh"], ["I", "igloo", "ih"], ["J", "jam", "juh"],
  ["K", "kite", "kuh"], ["L", "lion", "luh"], ["M", "moon", "muh"], ["N", "nest", "nuh"], ["O", "octopus", "aw"],
  ["P", "pig", "puh"], ["Q", "queen", "kwuh"], ["R", "rabbit", "ruh"], ["S", "sun", "sss"], ["T", "turtle", "tuh"],
  ["U", "umbrella", "uh"], ["V", "van", "vuh"], ["W", "web", "wuh"], ["X", "fox", "ks"], ["Y", "yo-yo", "yuh"], ["Z", "zebra", "zuh"]
];
var VOWELS = "AEIOU";
function letterSound(L) {
  // Computer voices misread short vowel sounds alone, so vowels use "as in".
  if (VOWELS.indexOf(L[0]) >= 0) return L[0] + ", as in " + L[1];
  if (L[0] === "X") return "ks, as at the end of fox";
  return L[2] + ", as in " + L[1];
}
function letterPages() {
  return LETTERS.map(L => ({ title: L[0] + " is for " + cap(L[1]), pic: { kind: "letter", value: L[0] + " " + L[0].toLowerCase() },
    lines: [{ who: "pip", text: "This is the letter " + L[0] + ". Big " + L[0] + " and little " + L[0].toLowerCase() + "." },
      { who: "pip", text: (L[0] === "X" ? "X makes the sound at the end of fox. ks. fox." : L[0] + " says " + letterSound(L) + ". " + cap(L[1]) + " starts with " + L[0] + ".") },
      { who: "pip", text: "Sing it with me: " + L[0] + ", " + L[0] + ", " + L[1] + "! Tweet!" }] }));
}
function genFindLetter(rng, lv) {
  const L = pick(rng, LETTERS);
  const others = LETTERS.filter(x => x !== L).map(x => x[0]);
  if (lv === 0) return choiceQ(rng, "Find the letter " + L[0] + ". " + L[0] + " is for " + L[1] + ".", L[0], others, { count: 3, sayChoices: true, letters: true, pic: { kind: "word", value: L[1] } });
  if (lv === 1) return choiceQ(rng, "Which letter does " + L[1] + " start with?", L[0], others, { pic: { kind: "word", value: L[1] }, letters: true, explain: cap(L[1]) + " starts with " + L[0] + "." });
  const lower = L[0].toLowerCase();
  if (lv === 2) return choiceQ(rng, "Which small letter goes with capital " + L[0] + "?", lower, others.map(x => x.toLowerCase()), { letters: true, pic: { kind: "letter", value: L[0] } });
  const pairs = [["B", "D"], ["P", "Q"], ["M", "W"], ["N", "U"], ["C", "K"], ["S", "C"], ["F", "V"], ["G", "J"]];
  const w = pick(rng, [["knight", "K", "The K is silent, but it starts the spelling."], ["photo", "P", "P and H together make the fff sound."], ["cent", "C", "A C before E often says sss."], ["gem", "G", "A G before E can say juh."], ["wrist", "W", "The W is silent."], ["honest", "H", "The H is silent."], ["psychology", "P", "The P is silent."], ["xylophone", "X", "An X at the start says zzz."]]);
  void pairs;
  return choiceQ(rng, "Tricky one! Which letter does the word " + w[0] + " begin with, when you spell it?", w[1], others, { letters: true, explain: w[2] });
}
function genLetterSound(rng, lv) {
  const pool = lv === 0 ? LETTERS.filter(L => "BDFMPST".indexOf(L[0]) >= 0) : LETTERS;
  const L = pick(rng, pool);
  const extraWords = { B: ["bear", "bus", "banana"], C: ["car", "cup", "cow"], D: ["duck", "drum", "door"], F: ["frog", "fan", "foot"], G: ["gate", "girl", "gum"], H: ["horse", "hen", "house"], J: ["jet", "jelly", "juice"], K: ["king", "kitten", "key"], L: ["leaf", "lamp", "log"], M: ["mouse", "milk", "map"], N: ["nose", "nut", "nine"], P: ["pan", "pear", "pen"], R: ["rain", "ring", "robot"], S: ["sock", "seal", "star"], T: ["tent", "toe", "tiger"], V: ["vest", "vase", "violin"], W: ["wagon", "wind", "worm"], Y: ["yak", "yarn", "yellow"], Z: ["zoo", "zipper", "zero"], A: ["ant", "alligator", "astronaut"], E: ["elephant", "elbow", "engine"], I: ["insect", "ink", "itch"], O: ["ostrich", "otter", "olive"], U: ["up", "under", "uncle"], Q: ["quilt", "quack", "quiet"], X: ["box", "six", "wax"] };
  const word = pick(rng, extraWords[L[0]] || [L[1]]);
  const wrongWords = [];
  for (const o of shuffle(rng, LETTERS)) if (o[0] !== L[0] && extraWords[o[0]] && o[0] !== "X" && !(L[0] === "C" && o[0] === "K") && !(L[0] === "K" && o[0] === "C")) wrongWords.push(pick(rng, extraWords[o[0]]));
  if (L[0] === "X") return choiceQ(rng, "Which word ends with the ks sound, like fox?", word, wrongWords, { count: lv === 0 ? 3 : 4 });
  return choiceQ(rng, "Which word starts with the same sound as " + L[1] + "? " + letterSound(L) + ".", word, wrongWords, { count: lv === 0 ? 3 : 4, explain: cap(word) + " and " + L[1] + " both start with " + L[0] + "." });
}
function genAlphabetOrder(rng, lv) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (lv <= 1) {
    const i = rint(rng, 0, 24);
    return choiceQ(rng, "What letter comes after " + abc[i] + "?", abc[i + 1], abc.split(""), { count: lv === 0 ? 3 : 4, letters: true, explain: abc[i] + ", " + abc[i + 1] + "." });
  }
  const words = sample(rng, ["apple", "banana", "cherry", "grape", "lemon", "mango", "orange", "peach", "plum", "kiwi", "melon", "pear", "date", "fig", "lime"], 4);
  const sorted = words.slice().sort();
  if (lv === 2) return choiceQ(rng, "Which of these words comes first in ABC order?", sorted[0], words, { explain: cap(sorted[0]) + " comes first." });
  const w2 = sample(rng, ["planet", "plant", "plane", "plank", "plate", "place", "plaid"], 4);
  const s2 = w2.slice().sort();
  return choiceQ(rng, "Which comes first in a dictionary?", s2[0], w2, { explain: "Look past the letters that match. " + cap(s2[0]) + " comes first." });
}
// Pip's music game: you listen to sounds after the question.
function genHighLow(rng, lv) {
  if (lv <= 1 && rng() < 0.6) {
    const n = rint(rng, 2, lv === 0 ? 5 : 8);
    const listen = []; for (let i = 0; i < n; i++) listen.push(["drum", i * 520]);
    return choiceQ(rng, "Listen and count the drum beats. How many?", String(n), near(rng, n, 2, 1).map(String), { listen: listen, count: lv === 0 ? 3 : 4, explain: "There were " + n + " beats." });
  }
  const notes = ["note_c", "note_d", "note_e", "note_f", "note_g", "note_a", "note_b", "note_c2"];
  if (lv >= 2 && rng() < 0.5) {
    const k = rint(rng, 3, 4); const seq = []; for (let i = 0; i < k; i++) seq.push(rint(rng, 0, 7));
    let up = true, down = true; for (let i = 1; i < k; i++) { if (seq[i] <= seq[i - 1]) up = false; if (seq[i] >= seq[i - 1]) down = false; }
    const right = up ? "Going up" : down ? "Going down" : "Up and down";
    return choiceQ(rng, "Listen to the tune. Does it keep going up, keep going down, or go up and down?", right, ["Going up", "Going down", "Up and down"],
      { count: 3, listen: seq.map((s, i) => [notes[s], i * 450]) });
  }
  let a = rint(rng, 0, 7), b = rint(rng, 0, 7); while (b === a || (lv === 0 && Math.abs(a - b) < 3)) b = rint(rng, 0, 7);
  return choiceQ(rng, "Listen to two notes. Was the second note higher or lower?", b > a ? "Higher" : "Lower", ["Higher", "Lower"],
    { count: 2, listen: [[notes[a], 0], [notes[b], 700]] });
}

// ---- Reading (Biscuit) -------------------------------------------------------------
var WORDS = [
  ["cat", "dog", "sun", "hat", "pig", "bed", "cup", "fox", "bus", "hen", "map", "box", "bat", "jam", "net", "log", "mud", "rug"],
  ["frog", "ship", "cake", "tree", "fish", "star", "duck", "milk", "rain", "boat", "bike", "moon", "snake", "clock", "train", "sheep", "plant", "bread"],
  ["elephant", "rainbow", "castle", "giraffe", "library", "mountain", "butterfly", "umbrella", "dinosaur", "pumpkin", "volcano", "kangaroo", "telescope", "sandwich"],
  ["necessary", "rhythm", "separate", "definitely", "conscience", "occasion", "embarrass", "accommodate", "privilege", "mischievous", "beautiful", "restaurant", "February", "Wednesday"]
];
var SIGHT = [["the", ["teh", "hte", "th"]], ["said", ["sed", "siad", "sayd"]], ["was", ["wuz", "waz", "saw"]], ["they", ["thay", "tehy", "thei"]],
  ["come", ["cum", "coem", "kome"]], ["there", ["thare", "ther", "theer"]], ["because", ["becuz", "becaus", "becose"]], ["friend", ["freind", "frend", "frient"]],
  ["people", ["peeple", "pepole", "peopel"]], ["once", ["wunce", "onse", "wonce"]], ["could", ["cud", "coud", "culd"]], ["where", ["wear", "were", "whare"]]];
var CLUES = [
  ["giraffe", "an animal with a very long neck"], ["library", "a place where you can borrow books"], ["volcano", "a mountain that can spill out hot lava"],
  ["telescope", "a tool for looking at faraway stars"], ["umbrella", "you hold it over your head in the rain"], ["kangaroo", "an animal that hops and carries its baby in a pouch"],
  ["pumpkin", "a big orange vegetable you can carve"], ["castle", "a big stone home for kings and queens"], ["butterfly", "an insect with bright, colorful wings"],
  ["sandwich", "food between two slices of bread"], ["dinosaur", "a giant reptile that lived long, long ago"], ["rainbow", "colors in the sky after rain"]
];
var VOCAB = [
  ["enormous", "very big", ["very small", "very fast", "very old"]], ["timid", "shy and easily scared", ["brave and loud", "very tall", "sleepy"]],
  ["ancient", "very old", ["brand new", "very shiny", "very quiet"]], ["gleeful", "full of joy", ["full of anger", "very hungry", "worried"]],
  ["fragile", "easy to break", ["very heavy", "hard to find", "very sticky"]], ["generous", "happy to share", ["unwilling to share", "very clever", "fast"]],
  ["peculiar", "strange or unusual", ["ordinary", "delicious", "angry"]], ["reluctant", "not wanting to do something", ["very eager", "very tired", "lucky"]],
  ["meticulous", "very careful about details", ["careless", "very loud", "forgetful"]], ["ubiquitous", "found everywhere", ["very rare", "invisible", "dangerous"]],
  ["ephemeral", "lasting a very short time", ["lasting forever", "very heavy", "very bright"]], ["candid", "honest and direct", ["secretive", "sweet", "sleepy"]],
  ["benevolent", "kind and well-meaning", ["cruel", "nervous", "boastful"]], ["resilient", "able to bounce back after trouble", ["easily broken", "very proud", "lazy"]]
];
function soundOut(w) {
  // First sound plus the rest, which computer voices say clearly: "kuh, at".
  const first = LETTERS.find(L => L[0] === w[0].toUpperCase());
  if (!first || VOWELS.indexOf(first[0]) >= 0) return w.split("").join(", ");
  return first[2] + ", " + w.slice(1);
}
function genMysteryWord(rng, lv) {
  if (lv === 0) {
    const w = pick(rng, WORDS[0]);
    return choiceQ(rng, "Mystery word! Listen to Biscuit sound it out: " + soundOut(w) + ". Which word is it?", w, WORDS[0], { count: 3, pic: { kind: "word", value: w }, sayChoices: true, explain: soundOut(w) + ". " + w + "!" });
  }
  if (lv === 1) {
    const w = pick(rng, WORDS[1]);
    return choiceQ(rng, "Mystery word! Biscuit spells a word: " + spellOut(w) + ". What word is it?", w, WORDS[1], { explain: spellOut(w) + " spells " + w + "." });
  }
  if (lv === 2) {
    const c = pick(rng, CLUES);
    return choiceQ(rng, "Biscuit found a clue: it's " + c[1] + ". What is the mystery word?", c[0], CLUES.map(x => x[0]));
  }
  const v = pick(rng, VOCAB);
  return choiceQ(rng, "Case file: what does the word " + v[0] + " mean?", v[1], v[2], { explain: cap(v[0]) + " means " + v[1] + "." });
}
function genSpelling(rng, lv) {
  if (lv <= 1) {
    const s = pick(rng, SIGHT.slice(0, lv === 0 ? 6 : 12));
    const q = choiceQ(rng, "Which is the right way to spell " + s[0] + "?", s[0], s[1], { count: lv === 0 ? 3 : 4, explain: s[0] + " is spelled " + spellOut(s[0]) + "." });
    q.spellChoices = true; return q;
  }
  const w = pick(rng, WORDS[lv]);
  return { type: "type", ask: "Spell the word " + w + ". Type it, then press Enter.", answerText: w, explain: w + " is spelled " + spellOut(w) + "." };
}
function genRhyme(rng, lv) {
  const fam = [["cat", "hat", "bat", "mat", "rat"], ["dog", "log", "frog", "fog", "hog"], ["sun", "fun", "run", "bun", "one"], ["bee", "tree", "sea", "knee", "three"],
    ["cake", "lake", "snake", "bake", "rake"], ["star", "car", "jar", "far", "guitar"], ["moon", "spoon", "balloon", "tune", "June"], ["bear", "chair", "hair", "pear", "square"],
    ["light", "kite", "night", "bright", "white"], ["boat", "goat", "coat", "note", "float"]];
  const f = pick(rng, fam); const target = f[0]; const right = pick(rng, f.slice(1));
  const wrong = []; for (const g of fam) if (g !== f) wrong.push(pick(rng, g));
  return choiceQ(rng, lv === 0 ? "Which word rhymes with " + target + "?" : "Mother Goose needs a rhyme for " + target + ". Which one rhymes?", right, wrong, { count: lv === 0 ? 3 : 4, explain: cap(target) + " and " + right + " rhyme!" });
}
var RHYMES = [
  ["Twinkle, Twinkle, Little Star", ["Twinkle, twinkle, little star,", "How I wonder what you are!", "Up above the world so high,", "Like a diamond in the sky."]],
  ["Humpty Dumpty", ["Humpty Dumpty sat on a wall,", "Humpty Dumpty had a great fall.", "All the king's horses and all the king's men", "Couldn't put Humpty together again."]],
  ["Jack and Jill", ["Jack and Jill went up the hill", "To fetch a pail of water.", "Jack fell down and broke his crown,", "And Jill came tumbling after."]],
  ["Hey Diddle Diddle", ["Hey diddle diddle, the cat and the fiddle,", "The cow jumped over the moon.", "The little dog laughed to see such sport,", "And the dish ran away with the spoon."]],
  ["Little Miss Muffet", ["Little Miss Muffet sat on a tuffet,", "Eating her curds and whey.", "Along came a spider, who sat down beside her,", "And frightened Miss Muffet away."]],
  ["Baa, Baa, Black Sheep", ["Baa, baa, black sheep, have you any wool?", "Yes sir, yes sir, three bags full.", "One for the master, one for the dame,", "And one for the little boy who lives down the lane."]],
  ["Hickory Dickory Dock", ["Hickory, dickory, dock,", "The mouse ran up the clock.", "The clock struck one, the mouse ran down,", "Hickory, dickory, dock."]],
  ["Mary Had a Little Lamb", ["Mary had a little lamb,", "Its fleece was white as snow.", "And everywhere that Mary went,", "The lamb was sure to go."]],
  ["Little Bo Peep", ["Little Bo Peep has lost her sheep,", "And doesn't know where to find them.", "Leave them alone, and they'll come home,", "Wagging their tails behind them."]],
  ["Old King Cole", ["Old King Cole was a merry old soul,", "And a merry old soul was he.", "He called for his pipe, and he called for his bowl,", "And he called for his fiddlers three."]],
  ["Rain, Rain, Go Away", ["Rain, rain, go away,", "Come again another day.", "Little children want to play,", "Rain, rain, go away."]],
  ["Hot Cross Buns", ["Hot cross buns! Hot cross buns!", "One a penny, two a penny,", "Hot cross buns!"]]
];
function rhymePages() {
  return RHYMES.map(r => ({ title: r[0], pic: { kind: "cast", value: "goose" }, music: "rhyme", lines: r[1].map(t => ({ who: "goose", text: t })) }));
}
function genFinishRhyme(rng, lv) {
  void lv;
  const r = pick(rng, RHYMES.filter(x => x[1].length >= 4));
  const i = pick(rng, [1, 3]);
  const line = r[1][i].replace(/[.,!?;]+$/, "");
  const words = line.split(" "); const last = words.pop().replace(/[^A-Za-z']/g, "");
  const wrong = []; for (const o of RHYMES) if (o !== r) wrong.push(o[1][o[1].length - 1].replace(/[.,!?;]+$/, "").split(" ").pop().replace(/[^A-Za-z']/g, ""));
  return choiceQ(rng, "From " + r[0] + ". " + r[1][i - 1] + " " + words.join(" ") + ", what?", last, wrong, { explain: r[1][i - 1] + " " + r[1][i] });
}

// ---- Math (Jasper) -------------------------------------------------------------------
var THINGS = ["carrots", "apples", "stars", "balloons", "cookies", "ducks", "buttons", "acorns"];
function genQuickMath(rng, lv) {
  if (lv === 0) {
    if (rng() < 0.4) {
      const n = rint(rng, 1, 6), t = pick(rng, THINGS);
      return choiceQ(rng, "Count the " + t + " with Jasper: " + Array(n).fill(t.replace(/s$/, "")).join(", ") + ". How many " + t + "?", String(n), near(rng, n, 2, 1).map(String), { count: 3, pic: { kind: "count", value: n, thing: t } });
    }
    const a = rint(rng, 0, 4), b = rint(rng, 1, 5 - a);
    return choiceQ(rng, a + " plus " + b + ". How many altogether?", String(a + b), near(rng, a + b, 2).map(String), { count: 3, pic: { kind: "sum", a: a, b: b, op: "+" }, explain: a + " plus " + b + " is " + (a + b) + "." });
  }
  if (lv === 1) {
    if (rng() < 0.5) { const a = rint(rng, 2, 12), b = rint(rng, 1, 8); return choiceQ(rng, "What is " + a + " plus " + b + "?", String(a + b), near(rng, a + b, 3).map(String), { pic: { kind: "sum", a: a, b: b, op: "+" }, explain: a + " plus " + b + " is " + (a + b) + "." }); }
    const a = rint(rng, 5, 20), b = rint(rng, 1, a); return choiceQ(rng, "What is " + a + " minus " + b + "?", String(a - b), near(rng, a - b, 3).map(String), { pic: { kind: "sum", a: a, b: b, op: "-" }, explain: a + " minus " + b + " is " + (a - b) + "." });
  }
  if (lv === 2) {
    const k = rint(rng, 0, 3);
    if (k === 0) { const a = rint(rng, 2, 12), b = rint(rng, 2, 12); return choiceQ(rng, "What is " + a + " times " + b + "?", String(a * b), near(rng, a * b, 8, 1).concat([a * (b + 1), (a + 1) * b]).map(String), { pic: { kind: "sum", a: a, b: b, op: "×" }, explain: a + " times " + b + " is " + (a * b) + "." }); }
    if (k === 1) { const b = rint(rng, 2, 12), c = rint(rng, 2, 12); return choiceQ(rng, "What is " + (b * c) + " divided by " + b + "?", String(c), near(rng, c, 3, 1).map(String), { pic: { kind: "sum", a: b * c, b: b, op: "÷" }, explain: b + " times " + c + " is " + (b * c) + ", so the answer is " + c + "." }); }
    if (k === 2) { const a = rint(rng, 15, 89), b = rint(rng, 11, 99 - a > 11 ? 99 - a : 12); return choiceQ(rng, "What is " + a + " plus " + b + "?", String(a + b), [a + b + 10, a + b - 10, a + b + 1, a + b - 1].map(String), { explain: a + " plus " + b + " is " + (a + b) + "." }); }
    const d = pick(rng, [2, 3, 4]), n = rint(rng, 1, d - 1), whole = d * rint(rng, 2, 6);
    return choiceQ(rng, "What is " + n + " " + (d === 2 ? "half" : d === 3 ? "third" : "quarter") + (n > 1 ? "s" : "") + " of " + whole + "?", String(whole / d * n), near(rng, whole / d * n, 4, 1).map(String), { explain: whole + " split into " + d + " equal parts is " + (whole / d) + " each. " + n + " of them is " + (whole / d * n) + "." });
  }
  const k = rint(rng, 0, 4);
  if (k === 0) { const p = pick(rng, [10, 20, 25, 50, 75]), base = pick(rng, [40, 80, 120, 200, 60]); const r = base * p / 100; return choiceQ(rng, "What is " + p + " percent of " + base + "?", String(r), near(rng, r, 10, 1).map(String), { explain: p + " percent means " + p + " out of 100. The answer is " + r + "." }); }
  if (k === 1) { const x = rint(rng, 2, 12), a = rint(rng, 2, 9), b = rint(rng, 1, 20); return choiceQ(rng, "Solve for x: " + a + " x plus " + b + " equals " + (a * x + b) + ".", "x = " + x, near(rng, x, 4, 0).map(v => "x = " + v), { explain: "Take away " + b + " to get " + (a * x) + ", then divide by " + a + ". x is " + x + "." }); }
  if (k === 2) { const a = rint(rng, 2, 9), b = rint(rng, 2, 9), c = rint(rng, 2, 9); return choiceQ(rng, "Remember the order of operations. What is " + a + " plus " + b + " times " + c + "?", String(a + b * c), [String((a + b) * c), String(a + b + c), String(a * b + c)], { explain: "Multiply first: " + b + " times " + c + " is " + (b * c) + ". Then add " + a + " to get " + (a + b * c) + "." }); }
  if (k === 3) { const a = rint(rng, -12, 12), b = rint(rng, -12, 12); return choiceQ(rng, "What is " + negWord(a) + " plus " + negWord(b) + "?", String(a + b), near(rng, a + b, 5, -40).map(String), { explain: "The answer is " + negWord(a + b) + "." }); }
  const n = rint(rng, 2, 15); return choiceQ(rng, "What is " + n + " squared, which is " + n + " times " + n + "?", String(n * n), [n * 2, n * n + n, n * n - 1, (n + 1) * (n + 1)].map(String), { explain: n + " times " + n + " is " + (n * n) + "." });
}
function negWord(n) { return n < 0 ? "negative " + (-n) : String(n); }
function genWordProblem(rng, lv) {
  const who = pick(rng, ["Jasper", "Biscuit", "Patch", "Button", "Pip", "Peter Rabbit", "Dorothy", "Zuzu"]);
  if (lv === 0) { const a = rint(rng, 1, 3), b = rint(rng, 1, 2), t = pick(rng, THINGS); return choiceQ(rng, who + " has " + a + " " + t + ". A friend gives " + b + " more. How many " + t + " now?", String(a + b), near(rng, a + b, 2, 1).map(String), { count: 3, pic: { kind: "sum", a: a, b: b, op: "+" } }); }
  if (lv === 1) {
    const t = pick(rng, THINGS);
    if (rng() < 0.5) { const a = rint(rng, 6, 15), b = rint(rng, 1, 5); return choiceQ(rng, who + " had " + a + " " + t + " and ate or gave away " + b + ". How many are left?", String(a - b), near(rng, a - b, 3).map(String)); }
    const a = rint(rng, 3, 9), b = rint(rng, 3, 9); return choiceQ(rng, who + " picked " + a + " " + t + " in the morning and " + b + " in the afternoon. How many in all?", String(a + b), near(rng, a + b, 3).map(String));
  }
  if (lv === 2) {
    if (rng() < 0.5) { const bags = rint(rng, 3, 9), each = rint(rng, 3, 12); return choiceQ(rng, who + " has " + bags + " baskets with " + each + " carrots in each. How many carrots?", String(bags * each), near(rng, bags * each, 9, 1).map(String), { explain: bags + " times " + each + " is " + (bags * each) + "." }); }
    const friends = rint(rng, 2, 8), each = rint(rng, 2, 9); return choiceQ(rng, who + " shares " + (friends * each) + " cookies equally with " + friends + " friends. How many does each friend get?", String(each), near(rng, each, 3, 1).map(String), { explain: (friends * each) + " divided by " + friends + " is " + each + "." });
  }
  const price = rint(rng, 4, 20) * 5, off = pick(rng, [10, 20, 25, 50]); const pay = price - price * off / 100;
  if (rng() < 0.5) return choiceQ(rng, "A toy costs " + price + " dollars. It is " + off + " percent off. How much does it cost now?", pay + " dollars", near(rng, pay, 10, 1).map(v => v + " dollars"), { explain: off + " percent of " + price + " is " + (price * off / 100) + ". Take that away to get " + pay + "." });
  const speed = rint(rng, 3, 12) * 10, hours = rint(rng, 2, 5);
  return choiceQ(rng, "A train goes " + speed + " miles each hour. How far does it go in " + hours + " hours?", (speed * hours) + " miles", [speed + hours, speed * (hours + 1), speed * (hours - 1)].map(v => v + " miles"), { explain: speed + " times " + hours + " is " + (speed * hours) + "." });
}
function genCompare(rng, lv) {
  const top = [5, 20, 100, 1000][lv];
  let a = rint(rng, 0, top), b = rint(rng, 0, top); while (b === a) b = rint(rng, 0, top);
  if (lv === 3 && rng() < 0.5) {
    const fr = [["one half", 0.5], ["one third", 1 / 3], ["one quarter", 0.25], ["two thirds", 2 / 3], ["three quarters", 0.75], ["three fifths", 0.6], ["two fifths", 0.4]];
    const two = sample(rng, fr, 2); const big = two[0][1] > two[1][1] ? two[0] : two[1];
    return choiceQ(rng, "Which is bigger: " + two[0][0] + ", or " + two[1][0] + "?", big[0], [two[0][0], two[1][0]], { count: 2 });
  }
  return choiceQ(rng, "Which number is bigger: " + a + " or " + b + "?", String(Math.max(a, b)), [String(a), String(b)], { count: 2, pic: { kind: "two", a: a, b: b } });
}

// ---- Shapes and colors (Hubert) ----------------------------------------------------------
var SHAPES = [["circle", 0], ["triangle", 3], ["square", 4], ["rectangle", 4], ["pentagon", 5], ["hexagon", 6], ["octagon", 8], ["star", 10], ["heart", 0], ["oval", 0]];
function genShapes(rng, lv) {
  if (lv === 0) {
    const s = pick(rng, SHAPES.slice(0, 4).concat([SHAPES[7], SHAPES[8]]));
    const hint = { circle: "It is round like a ball, with no corners.", triangle: "It has three sides and three corners, like a slice of pizza.", square: "It has four sides that are all the same, like a window.", rectangle: "It has four sides, two long and two short, like a door.", star: "It has five points, like in the night sky.", heart: "It means love, like on a valentine." }[s[0]];
    return choiceQ(rng, "Hubert found a shape! " + hint + " What shape is it?", s[0], ["circle", "triangle", "square", "rectangle", "star", "heart"], { count: 3, pic: { kind: "shape", value: s[0] } });
  }
  if (lv === 1) {
    if (rng() < 0.5) { const mix = pick(rng, [["red", "yellow", "orange"], ["blue", "yellow", "green"], ["red", "blue", "purple"], ["red", "white", "pink"], ["black", "white", "gray"]]);
      return choiceQ(rng, "Hubert spilled his paint! If you mix " + mix[0] + " and " + mix[1] + ", what color do you get?", mix[2], ["orange", "green", "purple", "pink", "gray", "brown"], { pic: { kind: "paint", a: mix[0], b: mix[1] } }); }
    const s = pick(rng, SHAPES.filter(x => x[1] >= 3 && x[1] <= 8));
    return choiceQ(rng, "How many sides does a " + s[0] + " have?", String(s[1]), ["3", "4", "5", "6", "8"], { pic: { kind: "shape", value: s[0] } });
  }
  if (lv === 2) {
    const k = rint(rng, 0, 2);
    if (k === 0) { const w = rint(rng, 2, 12), h = rint(rng, 2, 9); return choiceQ(rng, "A rectangle is " + w + " long and " + h + " wide. What is its area?", String(w * h), [w + h, 2 * (w + h), w * h + w].map(String), { pic: { kind: "rect", w: w, h: h }, explain: "Area is length times width: " + (w * h) + "." }); }
    if (k === 1) { const w = rint(rng, 2, 12), h = rint(rng, 2, 9); return choiceQ(rng, "A rectangle is " + w + " long and " + h + " wide. What is its perimeter, the distance all the way around?", String(2 * (w + h)), [w * h, w + h, 2 * w + h].map(String), { pic: { kind: "rect", w: w, h: h }, explain: "Add all four sides: " + (2 * (w + h)) + "." }); }
    const s = pick(rng, [["hexagon", 6], ["pentagon", 5], ["octagon", 8], ["triangle", 3], ["square", 4]]);
    return choiceQ(rng, "Which shape has " + s[1] + " sides?", s[0], ["hexagon", "pentagon", "octagon", "triangle", "square"], { explain: "A " + s[0] + " has " + s[1] + " sides." });
  }
  const k = rint(rng, 0, 3);
  if (k === 0) { const a = rint(rng, 30, 80), b = rint(rng, 30, 80); return choiceQ(rng, "A triangle has angles of " + a + " and " + b + " degrees. What is the third angle?", String(180 - a - b), near(rng, 180 - a - b, 15, 1).map(String), { explain: "A triangle's angles add up to 180 degrees." }); }
  if (k === 1) { const r = rint(rng, 2, 10); return choiceQ(rng, "A circle has a radius of " + r + ". About how long is the distance across, the diameter?", String(2 * r), [r, r * r, 3 * r].map(String), { explain: "The diameter is twice the radius." }); }
  if (k === 2) { const n = pick(rng, [5, 6, 8]); return choiceQ(rng, "What do the inside angles of a " + { 5: "pentagon", 6: "hexagon", 8: "octagon" }[n] + " add up to?", String((n - 2) * 180), [(n - 1) * 180, n * 90, 360].map(String), { explain: "Take the number of sides, minus 2, times 180." }); }
  const a = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return choiceQ(rng, "A right triangle has short sides of " + a[0] + " and " + a[1] + ". How long is the longest side?", String(a[2]), [a[0] + a[1], a[2] + 1, a[2] - 2].map(String), { explain: a[0] + " squared plus " + a[1] + " squared equals " + a[2] + " squared." });
}

// ---- Telling time (the White Rabbit) -----------------------------------------------------
function timeWords(h, m) {
  if (m === 0) return h + " o'clock";
  if (m === 30) return "half past " + h;
  if (m === 15) return "quarter past " + h;
  if (m === 45) return "quarter to " + (h % 12 + 1);
  return h + ":" + (m < 10 ? "0" : "") + m;
}
function handWords(h, m) {
  const mm = m === 0 ? "12" : String(m / 5);
  return "The short hour hand is " + (m >= 30 ? "between " + h + " and " + (h % 12 + 1) : (m === 0 ? "on " + h : "just past " + h)) + ". The long minute hand points to " + mm + ".";
}
function genClock(rng, lv) {
  const h = rint(rng, 1, 12);
  if (lv === 3 && rng() < 0.5) {
    const m = rint(rng, 0, 11) * 5, add = pick(rng, [15, 30, 45, 75, 90, 110]);
    const t2 = h * 60 + m + add; const h2 = ((Math.floor(t2 / 60) - 1) % 12) + 1, m2 = t2 % 60;
    const wrong = [[h2 % 12 + 1, m2], [h2, (m2 + 15) % 60], [h, m2]].map(x => timeWords(x[0], x[1]));
    return choiceQ(rng, "The White Rabbit leaves at " + timeWords(h, m) + ". The trip takes " + add + " minutes. When does he arrive?", timeWords(h2, m2), wrong, { pic: { kind: "clock", h: h, m: m } });
  }
  const mins = [[0], [0, 30], [0, 15, 30, 45, 5, 10, 20, 50], [0, 15, 30, 45, 5, 10, 20, 25, 35, 40, 50, 55]][lv];
  const m = pick(rng, mins);
  const wrong = []; for (let i = 0; i < 10; i++) wrong.push(timeWords(rint(rng, 1, 12), pick(rng, mins)));
  wrong.push(timeWords(h % 12 + 1, m), timeWords(h, (m + 30) % 60));
  return choiceQ(rng, "What time is it on the White Rabbit's watch? " + handWords(h, m), timeWords(h, m), wrong, { count: lv === 0 ? 3 : 4, pic: { kind: "clock", h: h, m: m } });
}

// ---- Fact banks: each entry is [question, right answer, wrong answers...]. ---------------
var BANKS = {
  nature: [
    [["What do bees make?", "honey", "milk", "bread"], ["Which animal says moo?", "cow", "duck", "cat"], ["What color are most leaves in summer?", "green", "purple", "blue"], ["Which one can fly?", "bird", "fish", "rabbit"],
     ["What do plants need to grow?", "water and sunlight", "candy", "toys"], ["What does a caterpillar turn into?", "a butterfly", "a frog", "a bird"], ["Where do fish live?", "in water", "in trees", "in the sky"], ["What do carrots grow in?", "the ground", "clouds", "the sea"]],
    [["What is a baby frog called?", "a tadpole", "a kitten", "a cub"], ["How many legs does a spider have?", "8", "6", "4"], ["How many legs does an insect have?", "6", "8", "10"], ["Which part of a plant drinks water from the soil?", "the roots", "the petals", "the fruit"],
     ["What is the hottest season?", "summer", "winter", "fall"], ["Which animal sleeps all winter?", "a bear", "a horse", "a chicken"], ["What gas do people breathe in to live?", "oxygen", "smoke", "helium"], ["What does a seed grow into?", "a plant", "a rock", "a cloud"]],
    [["What do plants make from sunlight?", "food, by photosynthesis", "electricity", "plastic"], ["What is the closest star to Earth?", "the Sun", "the North Star", "Mars"], ["Which animal is a mammal?", "a whale", "a shark", "a trout"], ["What are the three states of water?", "solid, liquid, gas", "hot, warm, cold", "rain, snow, wind"],
     ["What planet is known as the Red Planet?", "Mars", "Venus", "Jupiter"], ["What does a herbivore eat?", "plants", "meat", "rocks"], ["What pulls things toward the Earth?", "gravity", "magnets", "wind"], ["Which is the largest planet?", "Jupiter", "Earth", "Mercury"]],
    [["What part of a cell holds its DNA?", "the nucleus", "the cell wall", "the vacuole"], ["What gas do plants take in?", "carbon dioxide", "oxygen", "nitrogen only"], ["What is the chemical formula for water?", "H2O", "CO2", "O2"], ["What is the powerhouse of the cell?", "the mitochondria", "the ribosome", "the nucleus"],
     ["What kind of rock forms from cooled lava?", "igneous", "sedimentary", "metamorphic"], ["About how long does light from the Sun take to reach Earth?", "about 8 minutes", "about 8 seconds", "about 8 days"], ["What is the process of a liquid turning into a gas?", "evaporation", "condensation", "freezing"], ["What force keeps planets moving around the Sun?", "gravity", "friction", "magnetism"]]
  ],
  maps: [
    [["Where does the sun come up in the morning?", "in the east", "in the west", "under the bed"], ["What is a map?", "a picture of a place, seen from above", "a kind of food", "a song"], ["Is the sea wet or dry?", "wet", "dry", "fuzzy"], ["What is the opposite of up?", "down", "left", "over"],
     ["Which is bigger, a city or a house?", "a city", "a house", "they are the same"], ["Which is colder, the North Pole or a beach in summer?", "the North Pole", "a beach in summer", "they are the same"]],
    [["How many continents are there?", "7", "5", "10"], ["Which direction is the opposite of north?", "south", "east", "west"], ["What do we call a large body of salt water?", "an ocean", "a pond", "a puddle"], ["Which is the biggest ocean?", "the Pacific", "the Atlantic", "the Arctic"],
     ["Which continent is very cold and covered in ice?", "Antarctica", "Africa", "Australia"], ["Kansas, where Dorothy lives, is in which country?", "the United States", "Mexico", "Japan"], ["What does a compass help you find?", "directions", "lost toys", "the time"], ["Which continent do kangaroos come from?", "Australia", "Europe", "South America"]],
    [["What is the longest river in Africa?", "the Nile", "the Amazon", "the Mississippi"], ["What is the capital of France?", "Paris", "Rome", "Madrid"], ["The equator divides the Earth into which halves?", "north and south", "east and west", "day and night"], ["What is the largest country by land?", "Russia", "Canada", "China"],
     ["Which mountain is the tallest above sea level?", "Mount Everest", "Mount Kilimanjaro", "Mount Fuji"], ["Which ocean is between America and Europe?", "the Atlantic", "the Indian", "the Pacific"], ["What is the capital of Japan?", "Tokyo", "Beijing", "Seoul"], ["What is the largest desert that is hot?", "the Sahara", "the Gobi", "the Mojave"]],
    [["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne"], ["Lines of latitude measure distance from what?", "the equator", "the prime meridian", "the North Star"], ["Which river flows through the Amazon rainforest?", "the Amazon", "the Danube", "the Ganges"], ["What is the smallest country in the world?", "Vatican City", "Monaco", "Malta"],
     ["What is the capital of Canada?", "Ottawa", "Toronto", "Vancouver"], ["Which line marks zero degrees longitude?", "the prime meridian", "the equator", "the tropic of Cancer"], ["Which country has the most people?", "India", "Brazil", "the United States"], ["What is the deepest ocean trench?", "the Mariana Trench", "the Grand Canyon", "the Great Rift"]]
  ],
  truth: [
    [["True or tall tale? Cats can fly like birds.", "tall tale", "true"], ["True or tall tale? Ice is cold.", "true", "tall tale"], ["True or tall tale? Fish live in water.", "true", "tall tale"], ["True or tall tale? Dogs can bark.", "true", "tall tale"],
     ["True or tall tale? The moon is made of cheese.", "tall tale", "true"], ["True or tall tale? Cows lay eggs.", "tall tale", "true"], ["True or tall tale? Bananas are yellow when ripe.", "true", "tall tale"], ["True or tall tale? Snow is hot.", "tall tale", "true"]],
    [["True or tall tale? A spider is an insect.", "tall tale", "true"], ["True or tall tale? The sun is a star.", "true", "tall tale"], ["True or tall tale? Penguins can fly.", "tall tale", "true"], ["True or tall tale? Frogs start life as tadpoles.", "true", "tall tale"],
     ["True or tall tale? People have 2 lungs.", "true", "tall tale"], ["True or tall tale? Whales are fish.", "tall tale", "true"], ["True or tall tale? A week has 7 days.", "true", "tall tale"], ["True or tall tale? Plants can grow without any water at all.", "tall tale", "true"]],
    [["True or tall tale? Bats are blind.", "tall tale", "true"], ["True or tall tale? An octopus has three hearts.", "true", "tall tale"], ["True or tall tale? Lightning never strikes the same place twice.", "tall tale", "true"], ["True or tall tale? Honey can last for thousands of years.", "true", "tall tale"],
     ["True or tall tale? Goldfish only remember things for 3 seconds.", "tall tale", "true"], ["True or tall tale? Sound travels faster in water than in air.", "true", "tall tale"], ["True or tall tale? The Great Wall of China is easy to see from the Moon.", "tall tale", "true"], ["True or tall tale? A group of owls is called a parliament.", "true", "tall tale"]],
    [["True or tall tale? Humans use only 10 percent of their brains.", "tall tale", "true"], ["True or tall tale? Venus spins in the opposite direction to most planets.", "true", "tall tale"], ["True or tall tale? Bananas are berries, but strawberries are not.", "true", "tall tale"], ["True or tall tale? Glass is a slow-moving liquid.", "tall tale", "true"],
     ["True or tall tale? Water boils at a lower temperature on a high mountain.", "true", "tall tale"], ["True or tall tale? Chameleons change color mainly to hide.", "tall tale", "true"], ["True or tall tale? Some metals, like gallium, melt in your hand.", "true", "tall tale"], ["True or tall tale? Hair and nails keep growing after death.", "tall tale", "true"]]
  ],
  words: [
    [["What is the opposite of hot?", "cold", "warm", "big"], ["What is the opposite of big?", "small", "tall", "round"], ["What is the opposite of happy?", "sad", "silly", "sleepy"], ["What is the opposite of day?", "night", "noon", "sun"],
     ["What is the opposite of fast?", "slow", "quick", "loud"], ["What is the opposite of wet?", "dry", "cold", "soft"], ["What is the opposite of open?", "closed", "empty", "full"], ["What is the opposite of in?", "out", "on", "under"]],
    [["What is the opposite of brave?", "scared", "strong", "kind"], ["What is the opposite of empty?", "full", "clean", "heavy"], ["Which word means the same as happy?", "glad", "angry", "tired"], ["Which word means the same as big?", "large", "tiny", "thin"],
     ["Which word means the same as quick?", "fast", "slow", "late"], ["What is the opposite of shrink?", "grow", "drink", "fall"], ["Which word means the same as shout?", "yell", "whisper", "hum"], ["What is more than one mouse?", "mice", "mouses", "meese"]],
    [["Which word means the same as curious?", "inquisitive", "bored", "careless"], ["What is the opposite of ancient?", "modern", "old", "huge"], ["Which word is a noun, a naming word?", "rabbit", "quickly", "jump"], ["Which word is a verb, an action word?", "run", "blue", "happy"],
     ["Which word is an adjective, a describing word?", "fluffy", "teapot", "sing"], ["What is the opposite of generous?", "selfish", "kind", "rich"], ["Which word means the same as tiny?", "minuscule", "massive", "sturdy"], ["What is the past tense of grow?", "grew", "growed", "grown up"]],
    [["Which word means the same as brief?", "concise", "lengthy", "dull"], ["What is the opposite of optimistic?", "pessimistic", "hopeful", "realistic"], ["Which is an example of a simile?", "as quick as a hare", "the hare ran", "hares are mammals"], ["What does nonsensical mean?", "making no sense", "very sensible", "about the senses"],
     ["Which word is spelled correctly?", "occurrence", "occurence", "ocurrence"], ["What is the opposite of transparent?", "opaque", "clear", "glassy"], ["Which word means the same as diligent?", "hard-working", "lazy", "clever"], ["Which is an example of alliteration?", "seven silly snakes", "the big dog", "a red apple"]]
  ]
};
function bankQ(bank) {
  return function (rng, lv) {
    const e = pick(rng, BANKS[bank][lv]);
    return choiceQ(rng, e[0], e[1], e.slice(2), { count: Math.min(e.length - 1, lv === 0 ? 3 : 4) });
  };
}

// ---- Puzzles (the Scarecrow) ---------------------------------------------------------------
function genPattern(rng, lv) {
  if (lv === 0) {
    const set = pick(rng, [["red", "blue"], ["cat", "dog"], ["sun", "moon"], ["clap", "stomp"], ["big", "small"]]);
    const seq = [set[0], set[1], set[0], set[1], set[0]];
    return choiceQ(rng, "What comes next? " + seq.join(", ") + ", what?", set[1], [set[0], "tree", "star"], { count: 3 });
  }
  if (lv === 1) {
    const start = rint(rng, 1, 10), step = pick(rng, [2, 3, 5, 10]);
    const seq = [0, 1, 2, 3].map(i => start + i * step);
    return choiceQ(rng, "What number comes next? " + seq.join(", ") + ", what?", String(start + 4 * step), near(rng, start + 4 * step, 4, 1).map(String), { explain: "Add " + step + " each time." });
  }
  if (lv === 2) {
    if (rng() < 0.5) { const start = rint(rng, 1, 5), r = pick(rng, [2, 3]); const seq = [0, 1, 2, 3].map(i => start * Math.pow(r, i));
      return choiceQ(rng, "What number comes next? " + seq.join(", ") + ", what?", String(start * Math.pow(r, 4)), [seq[3] + r, seq[3] * 2 + 1, seq[3] + seq[2]].map(String), { explain: "Multiply by " + r + " each time." }); }
    const odd = pick(rng, [["apple", ["banana", "cherry", "grape"], "carrot", "it is a vegetable; the others are fruits"], ["eagle", ["robin", "sparrow", "owl"], "salmon", "it is a fish; the others are birds"], ["circle", ["square", "triangle", "hexagon"], "circle", "it has no straight sides"], ["Mars", ["Venus", "Earth", "Saturn"], "the Moon", "it is not a planet"]]);
    const all = odd[1].concat([odd[2]]); void odd[0];
    return choiceQ(rng, "Which one does not belong: " + shuffle(rng, all).join(", ") + "?", odd[2], odd[1], { explain: cap(odd[2]) + " does not belong, because " + odd[3] + "." });
  }
  const k = rint(rng, 0, 2);
  if (k === 0) return choiceQ(rng, "What comes next? 1, 1, 2, 3, 5, 8, what?", "13", ["11", "12", "16"], { explain: "Each number is the two before it added together." });
  if (k === 1) { const s = rint(rng, 1, 4); const seq = [0, 1, 2, 3].map(i => (s + i) * (s + i)); return choiceQ(rng, "What comes next? " + seq.join(", ") + ", what?", String((s + 4) * (s + 4)), [seq[3] + 4, seq[3] * 2, (s + 4) * (s + 3)].map(String), { explain: "These are square numbers." }); }
  const rid = pick(rng, [["What has keys but cannot open locks?", "a piano", "a door", "a map"], ["What gets wetter the more it dries?", "a towel", "the sun", "a sponge cake"], ["What has hands but cannot clap?", "a clock", "a glove", "a statue"], ["The more you take, the more you leave behind. What are they?", "footsteps", "cookies", "photos"]]);
  return choiceQ(rng, "Riddle! " + rid[0], rid[1], rid.slice(2), { count: 3 });
}

// ---- Manners and kindness (the Tin Man) -------------------------------------------------
var MAGIC_WORDS = [
  [["When you want a cookie, you say...", "please", "gimme", "go away"], ["When someone gives you a present, you say...", "thank you", "more", "no"], ["When you bump into someone, you say...", "sorry", "ha ha", "move"],
   ["When someone says thank you, you say...", "you're welcome", "what", "bye"], ["When you see a friend, you say...", "hello", "shoo", "nothing"], ["When someone sneezes, you can say...", "bless you", "yuck", "be quiet"],
   ["When you leave a friend's house, you say...", "goodbye, and thank you", "nothing", "I'm bored"], ["When you need help, you ask...", "can you help me, please?", "do it now!", "you have to"]],
  [["You need to walk past someone in a narrow hall. What do you say?", "excuse me", "out of my way", "nothing, just push"], ["A grown-up is talking, and you need them. What should you do?", "say excuse me, then wait", "shout their name", "pull their arm"],
   ["You want to borrow a friend's crayon. What do you say?", "may I please borrow your crayon?", "give me that", "I'm taking this"], ["You lost a game. What is a good thing to say?", "good game!", "that's not fair!", "you cheated"],
   ["A friend shares a snack with you. What do you say?", "thank you for sharing", "is that all?", "I don't like it"], ["Someone holds the door for you. What do you say?", "thank you", "finally", "nothing"],
   ["You burped at the table. What do you say?", "excuse me", "do it again", "nothing"], ["You answer the phone at home. What is polite to say?", "hello, who's calling, please?", "what do you want?", "yeah?"]],
  [["A new kid sits alone at lunch. What is the kind thing to do?", "invite them to sit with you", "ignore them", "point and whisper"], ["At a friend's dinner, you get food you don't like. What is polite?", "try a little, and say no, thank you, kindly", "say yuck loudly", "feed it to the dog"],
   ["In a group project, you disagree with an idea. What should you say?", "I see your point, but what if we tried this?", "that's a dumb idea", "nothing, then do it your way"], ["You forgot a friend's birthday. What should you do?", "say sorry, and do something kind to make it right", "pretend you didn't forget", "blame someone else"],
   ["Someone is talking to you. How do you show you're listening?", "look at them and let them finish", "look at your phone", "talk over them"], ["You win a race. What is good sportsmanship?", "shake hands and say good race", "brag and tease the others", "run off without a word"],
   ["You get a gift you don't like. What is polite?", "say thank you for thinking of me", "say I don't like it", "give it back"], ["You want to join a game that already started. What should you do?", "ask, can I play too?", "grab the ball", "tell them to start over for you"]],
  [["What does R.S.V.P. on an invitation ask you to do?", "reply to say if you will come", "bring a present", "arrive early"], ["When setting a table, where does the fork usually go?", "on the left of the plate", "on the right of the plate", "on top of the glass"],
   ["Where should your napkin go during a meal?", "on your lap", "around your neck", "on your chair"], ["What is a kind thing to say to someone whose loved one has died?", "I'm so sorry for your loss", "everyone dies eventually", "at least it's over"],
   ["After a job interview, what is good manners?", "send a short thank-you note within a day or two", "call them every hour", "say nothing at all"], ["How should you start an email to a teacher or a boss?", "with a greeting, like Hello Ms. Lee", "with no greeting at all", "with hey you"],
   ["Your phone rings during a dinner with others. What is polite?", "silence it, or excuse yourself to answer", "answer loudly at the table", "put it on speaker"], ["When you introduce two people, what helps them talk?", "say each name and something they have in common", "say nothing and walk away", "only say your own name"]]
];
var KIND_ACTS = [
  [["Sharing your toys", true], ["Hitting your friend", false], ["Hugging a friend who is sad", true], ["Grabbing a toy away", false], ["Saying please", true], ["Pushing in the line", false], ["Helping pick up toys", true], ["Yelling in someone's ear", false]],
  [["Taking turns on the swing", true], ["Laughing at someone who falls down", false], ["Helping clean up after a party", true], ["Cutting in line", false], ["Inviting someone to play", true], ["Calling someone a mean name", false], ["Saying thank you to the bus driver", true], ["Breaking a friend's toy and hiding it", false]],
  [["Including the new kid in your game", true], ["Spreading a rumor about a classmate", false], ["Holding the door for the person behind you", true], ["Leaving someone out on purpose", false], ["Standing up for someone being teased", true], ["Writing a mean comment online", false], ["Telling the truth when you made a mistake", true], ["Copying a friend's homework without asking", false]],
  [["Letting someone finish speaking before you reply", true], ["Posting a photo of a friend without asking", false], ["Offering your seat to an older person on the bus", true], ["Gossiping about a coworker", false], ["Writing a thank-you note for a gift", true], ["Ignoring a friend's messages for weeks with no word", false], ["Asking a quiet person what they think in a meeting", true], ["Taking credit for someone else's work", false]]
];
function genMagicWords(rng, lv) {
  const e = pick(rng, MAGIC_WORDS[lv]);
  return choiceQ(rng, e[0], e[1], e.slice(2), { count: 3, explain: "Good manners: " + e[1] + "." });
}
function genKind(rng, lv) {
  const e = pick(rng, KIND_ACTS[lv]);
  return { ask: "Kind, or unkind? " + e[0] + ".", choices: ["Kind", "Unkind"], answer: e[1] ? 0 : 1, explain: e[1] ? "That's kind, and it comes from the heart." : "That's unkind. It could hurt someone's feelings." };
}
var MANNERS_LESSONS = [
  ["The Magic Words", ["Please and thank you are magic words. They make people feel happy and respected.", "Say please when you ask for something. Say thank you when you get it.", "When someone thanks you, say you're welcome."]],
  ["Saying Hello and Goodbye", ["When you meet someone, smile, look at them, and say hello.", "Grown-ups may like a handshake. Friends may like a wave.", "When you leave, say goodbye, and thank you if you were a guest."]],
  ["Taking Turns", ["Taking turns means everybody gets a chance.", "Wait for your turn on the slide, in a game, and when talking.", "If you have to wait, you can count, or cheer for your friend."]],
  ["Saying Sorry", ["Everyone makes mistakes. When we hurt someone, we say sorry.", "A good sorry says what you did: I'm sorry I took your crayon.", "Then try to make it right, and try not to do it again."]],
  ["Table Manners", ["Wash your hands before you eat.", "Chew with your mouth closed, and don't talk with food in your mouth.", "Ask, please pass the bread, instead of reaching across the table. Put your napkin on your lap."]],
  ["Being a Good Listener", ["When someone talks, look at them and keep your body calm.", "Wait until they finish before you talk.", "You can nod, or ask a question, to show you care."]],
  ["Being a Good Sport", ["Games are for fun. Play fair and follow the rules.", "If you win, say good game and don't brag.", "If you lose, say good game too, and try again next time."]],
  ["Visiting a Friend's Home", ["Knock or ring the bell, and wait.", "Follow the family's rules, even if they are different from yours.", "Help clean up before you go, and say thank you for having me."]],
  ["Phone and Online Manners", ["Answer the phone with hello, and speak clearly.", "Put your phone away during meals and when someone is talking to you.", "Online, only write what you would say to a person's face. Ask before you share a photo of someone."]],
  ["Helping Others", ["Kind people notice when someone needs help.", "You can hold a door, carry a bag, or share a seat.", "Helping others is one of the best manners of all. It comes from the heart."]]
];
function mannersPages() {
  return MANNERS_LESSONS.map(m => ({ title: m[0], pic: { kind: "cast", value: "tinman" }, lines: m[1].map(t => ({ who: "tinman", text: t })) }));
}

// ---- College and Adult Learning (Professor Hoot) -----------------------------------------
// Each entry: [question, right answer, wrong answers...]. Same for every level.
var COLLEGE = {
  vocab: [["What does ameliorate mean?", "to make something better", "to make something worse", "to measure carefully"], ["What does cogent mean?", "clear and convincing", "confusing and weak", "very old"],
    ["What does pragmatic mean?", "practical and realistic", "dreamy and idealistic", "rude and loud"], ["What does esoteric mean?", "understood by only a few people", "known by everyone", "easy to see"],
    ["What does laconic mean?", "using very few words", "talking all the time", "very lazy"], ["What does obfuscate mean?", "to make something unclear on purpose", "to explain simply", "to build up"],
    ["What does quintessential mean?", "the most perfect example of something", "fifth in a series", "very rare"], ["What does juxtapose mean?", "to place side by side to compare", "to throw away", "to hide behind"],
    ["What is a paradigm?", "a model or pattern for how things are done", "a pair of coins", "a short poem"], ["What does empirical mean?", "based on observation and experiment", "based on rumor", "ruled by an emperor"],
    ["What does didactic mean?", "meant to teach", "meant to entertain only", "very dull"], ["What is a sycophant?", "someone who flatters to get ahead", "a kind of musical instrument", "a fair judge"],
    ["What does magnanimous mean?", "generous and forgiving", "very large in size", "easily angered"], ["What is a dichotomy?", "a division into two opposite parts", "a fear of dentists", "a type of rock"],
    ["What is an anachronism?", "something out of its proper time", "a word that reads the same backward", "a kind of map"], ["What does verbose mean?", "using too many words", "using action words", "speaking softly"],
    ["What does tenuous mean?", "very weak or thin", "very strong", "lasting ten years"], ["What does ubiquitous mean?", "found everywhere", "very rare", "hard to hear"]],
  roots: [["The root bio means...", "life", "book", "two"], ["The root graph means...", "write", "chart", "grape"], ["The root chron means...", "time", "color", "crown"], ["The root philo means...", "love", "fill", "wise"],
    ["The root dict means...", "say", "rule", "hard"], ["The root port means...", "carry", "door", "harbor"], ["The root spect means...", "look", "speak", "special"], ["The root aqua means...", "water", "air", "blue"],
    ["The root geo means...", "earth", "giant", "old"], ["The root psych means...", "mind", "body", "fear"], ["The prefix tele means...", "far", "tell", "near"], ["The prefix mal means...", "bad", "many", "small"],
    ["The prefix bene means...", "good", "under", "bench"], ["The prefix omni means...", "all", "one", "eat"], ["The word biography means...", "a written story of a life", "the study of plants", "a picture of the body"],
    ["The word chronology means...", "events in time order", "the study of colors", "a kind of clock"]],
  money: [["What is a budget?", "a plan for how to spend and save your money", "a type of bank", "money you owe"], ["What does APR on a credit card tell you?", "the yearly cost of borrowing", "your credit limit", "your account number"],
    ["What is compound interest?", "interest earned on both your money and past interest", "interest that is never paid", "a fee for opening an account"], ["Many experts suggest an emergency fund covering how much?", "3 to 6 months of expenses", "1 week of expenses", "10 years of expenses"],
    ["What is the difference between gross pay and net pay?", "net pay is what is left after taxes and deductions", "gross pay is always smaller", "they are the same"], ["What is inflation?", "prices rising over time, so money buys less", "prices falling every year", "a bank's profit"],
    ["What helps your credit score most?", "paying bills on time", "opening many cards at once", "only paying the minimum late"], ["What is an index fund?", "a fund that holds many stocks to follow a market index", "a single company's stock", "a savings account"],
    ["If you only pay the minimum on a credit card, what happens?", "you pay much more interest over time", "the debt disappears", "your rate drops to zero"], ["In the 50, 30, 20 budget, what is the 20 percent for?", "savings and paying off debt", "fun spending", "rent"]],
  study: [["What is spaced repetition?", "reviewing material over increasing gaps of time", "studying one subject all night", "reading the same page twice in a row"], ["What is a syllabus?", "a course plan with topics, dates and grading", "a kind of exam", "a student ID card"],
    ["What are office hours?", "times when a professor is available to help students", "the hours the library is open", "a class schedule for staff"], ["What is plagiarism?", "using someone else's work or ideas without credit", "studying in a group", "taking notes by hand"],
    ["What is a prerequisite?", "a course you must take before another", "an optional class", "a final exam"], ["What does GPA stand for?", "grade point average", "general progress assessment", "great performance award"],
    ["What is active recall?", "testing yourself to pull information from memory", "rereading notes many times", "listening to music while studying"], ["The Pomodoro technique means...", "working in short focused blocks with small breaks", "studying only at night", "never taking breaks"],
    ["What is the FAFSA in the United States?", "a form to apply for student financial aid", "a college entrance exam", "a student club"], ["What is a credit hour?", "a unit measuring the time a course is worth", "an hour of free time", "a late fee"]],
  science: [["What is a hypothesis?", "a testable prediction", "a proven law", "a final result"], ["What is a control group in an experiment?", "the group that gets no treatment, for comparison", "the group that runs the study", "the largest group"],
    ["What does correlation does not mean causation mean?", "two things happening together doesn't prove one causes the other", "numbers never lie", "every cause has one effect"], ["What is the placebo effect?", "feeling better from a fake treatment because you expect to", "a side effect of medicine", "a type of vaccine"],
    ["What is mitosis?", "cell division that makes two identical cells", "how plants make food", "a disease of the eye"], ["What is natural selection?", "living things best suited to their environment survive and reproduce more", "animals choosing their food", "a type of farming"],
    ["What is confirmation bias?", "favoring information that supports what you already believe", "checking facts twice", "a fear of change"], ["What is cognitive dissonance?", "discomfort from holding two conflicting beliefs", "a hearing problem", "a memory trick"],
    ["Newton's second law says force equals...", "mass times acceleration", "speed times time", "weight divided by height"], ["In DNA, adenine pairs with...", "thymine", "guanine", "cytosine"],
    ["What is at the base of Maslow's hierarchy of needs?", "physical needs like food, water and sleep", "self-actualization", "esteem"], ["What does entropy describe?", "the tendency toward disorder in a system", "the speed of light", "the weight of an object"]],
  history: [["What are the three branches of the United States government?", "legislative, executive and judicial", "army, navy and air force", "federal, state and city"], ["What is the Bill of Rights?", "the first ten amendments to the U.S. Constitution", "a list of taxes", "the Declaration of Independence"],
    ["What does checks and balances mean?", "each branch of government can limit the others", "the government balances its bank account", "votes are counted twice"], ["In what year was the Magna Carta signed?", "1215", "1492", "1776"],
    ["What was the Industrial Revolution?", "a shift to machines and factories, starting in the 1700s", "a war in 1812", "a revolution in France"], ["What was the Cold War?", "a long rivalry between the United States and the Soviet Union", "a war fought in Antarctica", "a war in the 1500s"],
    ["The 19th Amendment gave which right?", "women the right to vote", "free speech", "the right to bear arms"], ["The Renaissance was a time of...", "rebirth in art, science and learning in Europe", "the first moon landing", "the end of the dinosaurs"],
    ["What is a democracy?", "government where the people hold power, often through voting", "rule by one king", "rule by the army"], ["Who wrote most of the Declaration of Independence?", "Thomas Jefferson", "George Washington", "Abraham Lincoln"]],
  writing: [["What is a thesis statement?", "one sentence that states the main argument of an essay", "the title of a book", "a list of sources"], ["What is irony?", "when the opposite of what you expect happens", "a comparison using like or as", "a rhyming poem"],
    ["What is a protagonist?", "the main character of a story", "the villain", "the narrator's friend"], ["What is iambic pentameter?", "lines of five unstressed, stressed beat pairs", "a poem with five lines", "a type of essay"],
    ["Which is in passive voice?", "The cake was eaten by the dog.", "The dog ate the cake.", "The dog is eating."], ["What is an allusion?", "a reference to a well-known person, place, or work", "a false belief", "a list of words"],
    ["What do MLA and APA tell you?", "how to format papers and cite sources", "how to grade essays", "the names of two famous poets"], ["What is a metaphor?", "a comparison that says one thing is another", "a comparison using like or as", "an exaggeration"],
    ["What is the Oxford comma?", "the comma before and in a list of three or more", "a comma after a greeting", "a comma in a date"], ["What is a primary source?", "a first-hand record, like a letter or diary from the time", "a textbook summary", "an encyclopedia entry"]]
};
function collegeQ(bank) { return function (rng) { const e = pick(rng, COLLEGE[bank]); return choiceQ(rng, e[0], e[1], e.slice(2), { count: 4 }); }; }
function genStats(rng) {
  const k = rint(rng, 0, 4), nums = Array.from({ length: 5 }, () => rint(rng, 1, 20)), sorted = nums.slice().sort((a, b) => a - b);
  if (k === 0) {
    const four = nums.slice(0, 4), fifth = (5 - four.reduce((x, y) => x + y, 0) % 5) % 5 + 5 * rint(rng, 1, 3), all = four.concat([fifth]), mean = all.reduce((x, y) => x + y, 0) / 5;
    return choiceQ(rng, "What is the mean, the average, of " + all.join(", ") + "?", String(mean), near(rng, mean, 4, 0).map(String), { explain: "Add them up to get " + (mean * 5) + ", then divide by 5." });
  }
  if (k === 1) return choiceQ(rng, "What is the median, the middle number, of " + nums.join(", ") + "?", String(sorted[2]), [sorted[1], sorted[3], sorted[0], sorted[4]].map(String), { explain: "In order: " + sorted.join(", ") + ". The middle one is " + sorted[2] + "." });
  if (k === 2) return choiceQ(rng, "You flip a fair coin twice. What is the chance of getting two heads?", "1 in 4", ["1 in 2", "1 in 3", "1 in 8"], { explain: "One half times one half is one quarter." });
  if (k === 3) { const f = pick(rng, [["Attacking the person instead of their argument", "ad hominem"], ["Twisting someone's argument into a weaker one to knock it down", "straw man"], ["Saying everyone believes it, so it must be true", "bandwagon"], ["Offering only two choices when there are more", "false dilemma"], ["Saying one small step will surely lead to disaster", "slippery slope"]]);
    return choiceQ(rng, "Which logical fallacy is this? " + f[0] + ".", f[1], ["ad hominem", "straw man", "bandwagon", "false dilemma", "slippery slope"]); }
  return choiceQ(rng, "What does a large standard deviation tell you?", "the numbers are spread far from the average", ["the numbers are all the same", "the average is very large", "there are many numbers"], { explain: "Standard deviation measures how spread out numbers are." });
}

// ---- Picture Words (Button): simple words, each with a drawing. --------------------------
// [word, what it is, groups]. The drawing for each word is in draw.js (drawThing).
var PICTURE_WORDS = [
  ["apple", "a round fruit. It can be red or green, and it grows on a tree", "eat"], ["banana", "a long yellow fruit. You peel it before you eat it", "eat"],
  ["carrot", "an orange vegetable that grows under the ground. Rabbits love it", "eat"], ["cake", "a sweet treat for birthdays, sometimes with candles on top", "eat"],
  ["cookie", "a small, sweet, round treat. Some have chocolate chips", "eat"], ["egg", "it comes from a hen, and it has a shell", "eat"],
  ["cup", "you drink from it", "home"], ["book", "it has pages with words and pictures to read", "home"], ["house", "a building where a family lives", "home"],
  ["ball", "it is round, and you can bounce it, throw it, or kick it", "toy"], ["balloon", "you fill it with air, and it floats on a string", "toy fly"], ["kite", "it flies high in the sky on a long string when it is windy", "toy fly"],
  ["hat", "you wear it on your head", "wear"], ["shoe", "you wear it on your foot", "wear"], ["umbrella", "you hold it over your head to stay dry in the rain", "wear"],
  ["cat", "a soft pet with whiskers that says meow", "animal"], ["dog", "a pet that wags its tail and says woof", "animal"], ["fish", "it swims in the water and has fins", "animal swim"],
  ["bird", "it has feathers and wings, and it can fly", "animal fly"], ["duck", "a bird that swims in ponds and says quack", "animal fly swim"],
  ["sun", "it shines in the sky in the day and keeps us warm", "sky"], ["moon", "you see it glowing in the night sky", "sky"], ["star", "it twinkles in the night sky", "sky"],
  ["tree", "it is tall, with a brown trunk and green leaves", "nature"], ["flower", "it grows in the garden, with pretty petals that smell nice", "nature"],
  ["car", "it has four wheels and drives on the road", "wheels"], ["bus", "a big vehicle with wheels that carries lots of people", "wheels"], ["boat", "it floats on the water", "swim"],
  ["heart", "a shape that means love", "shape"]
];
var PICTURE_GROUPS = { eat: "Which one can you eat?", animal: "Which one is an animal?", fly: "Which one can fly?", wear: "Which one do you wear?", sky: "Which one is in the sky?", wheels: "Which one has wheels?", swim: "Which one goes in the water?", toy: "Which one is a toy?" };
function pictureWord(w) { return PICTURE_WORDS.find(x => x[0] === w); }
function aWord(w) { return (/^[aeiou]/.test(w) ? "an " : "a ") + w; }
function picturePages() {
  return PICTURE_WORDS.map(e => ({ title: cap(e[0]), pic: { kind: "thing", value: e[0] }, lines: [
    { who: "button", text: cap(e[0]) + "." }, { who: "button", text: cap(aWord(e[0])) + " is " + e[1] + "." }, { who: "button", text: "Say it with me: " + e[0] + "! " + spellOut(e[0]) + "." }] }));
}
// Hear a word and choose its picture. Every choice button shows a picture.
function genFindPicture(rng, lv) {
  const pool = lv === 0 ? PICTURE_WORDS.slice(0, 20) : PICTURE_WORDS, e = pick(rng, pool);
  return choiceQ(rng, "Find the " + e[0] + ".", e[0], pool.map(x => x[0]), { count: lv === 0 ? 3 : 4, pics: true, explain: cap(aWord(e[0])) + " is " + e[1] + "." });
}
// A riddle: what is it? The picture shows the answer for sighted players.
function genPictureRiddle(rng, lv) {
  if (lv >= 1 && rng() < 0.5) {
    const g = pick(rng, Object.keys(PICTURE_GROUPS)), yes = PICTURE_WORDS.filter(x => x[2].split(" ").indexOf(g) >= 0), no = PICTURE_WORDS.filter(x => x[2].split(" ").indexOf(g) < 0);
    const right = pick(rng, yes);
    return choiceQ(rng, PICTURE_GROUPS[g], right[0], no.map(x => x[0]), { count: lv === 1 ? 3 : 4, pics: true, explain: cap(aWord(right[0])) + " is " + right[1] + "." });
  }
  const e = pick(rng, PICTURE_WORDS);
  return choiceQ(rng, "What is it? It is " + e[1] + ".", e[0], PICTURE_WORDS.map(x => x[0]), { count: lv === 0 ? 3 : 4, pics: true, pic: { kind: "thing", value: e[0] } });
}

// ---- Music Class facts quiz (Melody Mouse), by level 0 to 3 ----------------------------------------------------
var MC_FACTS = [
  [["Which is louder?", "a drum", "a whisper", "a feather"], ["Which one do you play by hitting it?", "a drum", "a flute", "a trumpet"], ["Which one do you blow into?", "a flute", "a drum", "a piano"],
   ["Which one has keys?", "a piano", "a drum", "a guitar"], ["Which sound is high, like a bird?", "tweet", "boom", "moo"], ["Which one has strings?", "a guitar", "a drum", "a flute"]],
  [["How many strings does a regular guitar have?", "6", "4", "10"], ["Which instrument family does a trumpet belong to?", "brass", "strings", "percussion"], ["Which instrument family does a violin belong to?", "strings", "brass", "woodwinds"],
   ["What do we call the person who leads an orchestra?", "the conductor", "the drummer", "the pilot"], ["What is a song with no words called?", "an instrumental", "a poem", "a chorus"], ["What does loud mean in music?", "forte", "piano", "presto"]],
  [["How many notes are in an octave, from C up to the next C?", "8", "5", "12"], ["How many keys does a full piano have?", "88", "52", "100"], ["What does piano mean as a music word?", "soft", "loud", "fast"],
   ["What is the beat speed of music called?", "tempo", "pitch", "melody"], ["Which note lasts the longest?", "a whole note", "a half note", "a quarter note"], ["What notes make a C major chord?", "C, E and G", "C, D and E", "C, F and A"]],
  [["What does allegro mean?", "fast and lively", "slow and calm", "very soft"], ["What does adagio mean?", "slow", "fast", "loud"], ["The lines of the treble clef staff, bottom to top, are...", "E, G, B, D, F", "F, A, C, E", "G, B, D, F, A"],
   ["In 4/4 time, how many beats are in each measure?", "4", "3", "8"], ["What is the interval from C up to G called?", "a perfect fifth", "a major third", "an octave"],
   ["What is syncopation?", "accents on the off-beats", "playing very softly", "a fast ending"], ["On the circle of fifths, which key comes after C major?", "G major", "F major", "D minor"],
   ["What does crescendo mean?", "getting louder little by little", "getting slower", "stopping suddenly"], ["Who wrote the Ode to Joy?", "Ludwig van Beethoven", "Wolfgang Amadeus Mozart", "Johann Sebastian Bach"], ["What is a minor chord often said to sound like?", "sad or serious", "always happy", "very loud"]]
];
function genMusicFacts(rng, lv) { const e = pick(rng, MC_FACTS[lv]); return choiceQ(rng, e[0], e[1], e.slice(2), { count: lv === 0 ? 3 : 3 }); }
// ---- True or False (Pinocchio). Answer T for true or F for false. ----------------------
function tfQ(statement, isTrue, explain, extra) {
  const q = { ask: "True or false? " + statement, choices: ["True", "False"], answer: isTrue ? 0 : 1, tf: true };
  if (explain) q.explain = explain;
  if (extra) for (const k in extra) q[k] = extra[k];
  return q;
}
var TF_COLORS = [["The sun is", "yellow"], ["Grass is", "green"], ["The sky is", "blue"], ["Snow is", "white"], ["A banana is", "yellow"], ["A strawberry is", "red"], ["An orange is", "orange"], ["Coal is", "black"]];
var PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
// lv -1 is for babies and toddlers.
function genTrueFalse(rng, lv) {
  const yes = rng() < 0.5;
  const k = rint(rng, 0, lv < 0 ? 1 : 3);
  if (lv <= 0) {
    if (k === 0) {
      const sounds = PAIR_SETS.animals.sound, names = Object.keys(sounds), a = pick(rng, names);
      const said = yes ? sounds[a] : sounds[pick(rng, names.filter(n => n !== a && sounds[n] !== sounds[a]))];
      return tfQ("A " + a + " says " + said + ".", yes, "A " + a + " says " + sounds[a] + ".", { pic: { kind: "word", value: a } });
    }
    if (k === 1) {
      const c = pick(rng, TF_COLORS), wrong = pick(rng, ["purple", "pink", "blue", "green", "red", "brown"].filter(x => x !== c[1]));
      const col = yes ? c[1] : wrong;
      return tfQ(c[0] + " " + col + ".", yes, c[0] + " " + c[1] + ".", { pic: { kind: "paint", a: col, b: col } });
    }
    if (k === 2) { const a = rint(rng, 1, 3), b = rint(rng, 1, 2), t = a + b + (yes ? 0 : pick(rng, [-1, 1])); return tfQ(a + " and " + b + " make " + t + ".", yes, a + " and " + b + " make " + (a + b) + ".", { pic: { kind: "sum", a: a, b: b, op: "+" } }); }
    const L = pick(rng, LETTERS.filter(x => VOWELS.indexOf(x[0]) < 0 && x[0] !== "X")), o = pick(rng, LETTERS.filter(x => x[0] !== L[0] && x[0] !== "X"));
    return tfQ(cap(L[1]) + " starts with " + (yes ? L[0] : o[0]) + ".", yes, cap(L[1]) + " starts with " + L[0] + ".", { pic: { kind: "word", value: L[1] }, letters: true });
  }
  if (lv === 1) {
    if (k === 0) { const a = rint(rng, 2, 12), b = rint(rng, 1, 8), t = a + b + (yes ? 0 : pick(rng, [-2, -1, 1, 2])); return tfQ(a + " plus " + b + " equals " + t + ".", yes, a + " plus " + b + " is " + (a + b) + "."); }
    if (k === 1) { const a = rint(rng, 5, 20), b = rint(rng, 1, a), t = a - b + (yes ? 0 : pick(rng, [-1, 1])); return tfQ(a + " minus " + b + " equals " + t + ".", yes, a + " minus " + b + " is " + (a - b) + "."); }
    if (k === 2) { const f = pick(rng, PAIR_SETS.rhymes.items), o = pick(rng, PAIR_SETS.rhymes.items.filter(x => x !== f)); return tfQ(cap(f[0]) + " rhymes with " + (yes ? f[1] : o[1]) + ".", yes, cap(f[0]) + " rhymes with " + f[1] + "."); }
    const f = pick(rng, PAIR_SETS.opposites.items), o = pick(rng, PAIR_SETS.opposites.items.filter(x => x !== f));
    return tfQ("The opposite of " + f[0] + " is " + (yes ? f[1] : o[1]) + ".", yes, "The opposite of " + f[0] + " is " + f[1] + ".");
  }
  if (lv === 2) {
    if (k === 0) { const a = rint(rng, 2, 12), b = rint(rng, 2, 12), t = a * b + (yes ? 0 : pick(rng, [-a, a, -1, 1, 2])); return tfQ(a + " times " + b + " equals " + t + ".", yes, a + " times " + b + " is " + (a * b) + "."); }
    if (k === 1) { const sh = pick(rng, [["triangle", 3], ["square", 4], ["pentagon", 5], ["hexagon", 6], ["octagon", 8]]), n = yes ? sh[1] : sh[1] + pick(rng, [-1, 1, 2]); return tfQ("A " + sh[0] + " has " + n + " sides.", yes, "A " + sh[0] + " has " + sh[1] + " sides.", { pic: { kind: "shape", value: sh[0] } }); }
    if (k === 2) { const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; let i = rint(rng, 0, 25), j = rint(rng, 0, 25); while (j === i) j = rint(rng, 0, 25); const before = i < j; return tfQ(abc[i] + " comes before " + abc[j] + " in the alphabet.", before, (before ? abc[i] + " comes before " + abc[j] : abc[j] + " comes before " + abc[i]) + ".", { letters: true }); }
    const facts = [["A spider has 8 legs.", true], ["An insect has 8 legs.", false, "An insect has 6 legs."], ["The Earth goes around the Sun.", true], ["The Sun goes around the Earth.", false, "The Earth goes around the Sun."], ["Water freezes at 0 degrees Celsius.", true], ["A whale is a fish.", false, "A whale is a mammal."], ["There are 12 months in a year.", true], ["There are 30 days in February.", false, "February has 28 days, or 29 in a leap year."]];
    const f = pick(rng, facts); return tfQ(f[0], f[1], f[2]);
  }
  if (k === 0) { const pc = pick(rng, [10, 20, 25, 50]), base = pick(rng, [40, 80, 120, 200]), r = base * pc / 100, t = yes ? r : r + pick(rng, [-10, 10, 5]); return tfQ(pc + " percent of " + base + " is " + t + ".", yes, pc + " percent of " + base + " is " + r + "."); }
  if (k === 1) { const n = rint(rng, 2, 50), pr = PRIMES.indexOf(n) >= 0; return tfQ(n + " is a prime number.", pr, pr ? n + " can only be divided by 1 and itself." : n + " is not prime; it can be divided by more than 1 and itself."); }
  if (k === 2) { const a = rint(rng, -10, 10), b = rint(rng, -10, 10), t = a * b * (yes || a * b === 0 ? 1 : -1); return tfQ(negWord(a) + " times " + negWord(b) + " equals " + negWord(t) + ".", t === a * b, negWord(a) + " times " + negWord(b) + " is " + negWord(a * b) + "."); }
  const facts = [["There are 60 minutes in an hour and 3,600 seconds in an hour.", true], ["A leap year has 365 days.", false, "A leap year has 366 days."], ["Sound travels faster than light.", false, "Light is much faster than sound."], ["The heart pumps blood around the body.", true], ["A noun is an action word.", false, "A noun is a naming word. A verb is an action word."], ["The square root of 81 is 9.", true]];
  const f = pick(rng, facts); return tfQ(f[0], f[1], f[2]);
}
function tallTale(rng, lv) {
  const e = pick(rng, BANKS.truth[Math.max(0, lv)]);
  return tfQ(e[0].replace(/^True or tall tale\? /, ""), e[1] === "true");
}

// ---- Babies and toddlers: two choices, short and simple. ---------------------------------
var BABY_ANIMALS = ["cow", "duck", "cat", "dog", "pig", "sheep", "frog", "lion"];
function babyAnimal(rng) {
  const sounds = PAIR_SETS.animals.sound, a = pick(rng, BABY_ANIMALS);
  return choiceQ(rng, "Which animal says " + sounds[a] + "?", a, BABY_ANIMALS.filter(x => sounds[x] !== sounds[a]), { count: 2, pic: { kind: "word", value: sounds[a] + "!" }, explain: "The " + a + " says " + sounds[a] + "!" });
}
function babyCount(rng) {
  const n = rint(rng, 1, 3), t = pick(rng, THINGS);
  return choiceQ(rng, "Let's count the " + t + " together: " + Array.from({ length: n }, (_, i) => numberWord(i + 1)).join(", ") + ". How many " + t + "?", String(n), ["1", "2", "3"], { count: 2, pic: { kind: "count", value: n, thing: t } });
}
function babyMore(rng) {
  let a = rint(rng, 1, 4), b = rint(rng, 1, 4); while (b === a) b = rint(rng, 1, 4);
  const t = pick(rng, THINGS), big = Math.max(a, b);
  return choiceQ(rng, "Which is more: " + a + " " + t + ", or " + b + " " + t + "?", big + " " + t, [a + " " + t, b + " " + t], { count: 2, pic: { kind: "two", a: a, b: b } });
}
function babyDay(rng) {
  const e = pick(rng, [["When do we go to sleep?", "at night", "in the day"], ["When does the sun shine?", "in the day", "at night"], ["When do we see the moon and stars?", "at night", "in the day"],
    ["When do we eat breakfast?", "in the morning", "at bedtime"], ["What do we do at bedtime?", "go to sleep", "go to the park"], ["When do we wake up?", "in the morning", "at night"]]);
  return choiceQ(rng, "The White Rabbit asks: " + e[0], e[1], [e[2]], { count: 2 });
}
function babyBeats(rng) {
  const n = rint(rng, 1, 3), listen = []; for (let i = 0; i < n; i++) listen.push(["drum", i * 650]);
  return choiceQ(rng, "Listen to the drum. Boom! How many booms?", String(n), ["1", "2", "3"], { count: 2, listen: listen, explain: "There " + (n === 1 ? "was 1 boom" : "were " + n + " booms") + "." });
}
// Any question becomes a toddler question: the right answer and one other.
function toddlerize(rng, q) {
  if (q.type === "type" || q.choices.length <= 2) return q;
  const right = q.choices[q.answer], other = pick(rng, q.choices.filter((c, i) => i !== q.answer));
  const two = rng() < 0.5 ? [right, other] : [other, right];
  q.choices = two; q.answer = two.indexOf(right);
  return q;
}
function makeQuestion(act, round) {
  if (act.adult) return act.gen(round.rng, 3);
  if (round.level === 0) return toddlerize(round.rng, act.baby ? act.baby(round.rng) : act.gen(round.rng, 0));
  return act.gen(round.rng, Math.min(3, round.level - 1));
}

// ---- Subjects and activities -----------------------------------------------------------------
var SUBJECTS = [
  { id: "arcade", title: "Learning Arcade", teacher: "zuzu", music: "title", activities: [
    { id: "catch", title: "Answer Catch", type: "arcade", game: "catch", teacher: "jasper" },
    { id: "balloons", title: "Balloon Pop", type: "arcade", game: "balloons", teacher: "patch" },
    { id: "stones", title: "Stepping Stones", type: "arcade", game: "stones", teacher: "biscuit" },
    { id: "spin", title: "True or False Speed Spin", type: "arcade", game: "spin", teacher: "zuzu" },
    { id: "echo", title: "Pip's Echo", type: "arcade", game: "echo", teacher: "pip" }] },
  { id: "music", title: "Music Class", teacher: "melody", music: "pip", activities: [
    { id: "free", title: "Free Play", type: "music", mode: "free" },
    { id: "song", title: "Learn a Song", type: "music", mode: "song" },
    { id: "copy", title: "Copy the Note", type: "music", mode: "copy" },
    { id: "facts", title: "Music Facts", type: "quiz", gen: genMusicFacts }] },
  { id: "letters", title: "Letters and Sounds", teacher: "pip", music: "pip", activities: [
    { id: "abc", title: "Learn the ABCs", type: "pages", pages: letterPages },
    { id: "find", title: "Find the Letter", type: "quiz", gen: genFindLetter },
    { id: "sounds", title: "Letter Sounds", type: "quiz", gen: genLetterSound },
    { id: "order", title: "ABC Order", type: "quiz", gen: genAlphabetOrder },
    { id: "music", title: "Pip's Music Ears", type: "quiz", gen: genHighLow, baby: babyBeats }] },
  { id: "reading", title: "Reading and Spelling", teacher: "biscuit", music: "mystery", activities: [
    { id: "mystery", title: "Mystery Words", type: "quiz", gen: genMysteryWord, baby: babyAnimal },
    { id: "spell", title: "Spelling Detective", type: "quiz", gen: genSpelling, baby: rng => genFindLetter(rng, 0) },
    { id: "pairs", title: "Word Match Pairs", type: "pairs", set: "words" }] },
  { id: "math", title: "Math", teacher: "jasper", music: "jasper", activities: [
    { id: "quick", title: "Carrot Quick Math", type: "quiz", gen: genQuickMath, baby: babyCount },
    { id: "problems", title: "Word Problems", type: "quiz", gen: genWordProblem, baby: babyCount },
    { id: "compare", title: "Bigger or Smaller", type: "quiz", gen: genCompare, baby: babyMore },
    { id: "pairs", title: "Number Match Pairs", type: "pairs", set: "numbers" }] },
  { id: "stories", title: "Story Time", teacher: "patch", music: "story", activities: [
    { id: "read", title: "Read a Story", type: "stories" },
    { id: "rhymes", title: "Nursery Rhymes", type: "pages", pages: rhymePages, teacher: "goose" }] },
  { id: "manners", title: "Manners and Kindness", teacher: "tinman", music: "heart", activities: [
    { id: "magic", title: "Magic Words", type: "quiz", gen: genMagicWords },
    { id: "kind", title: "Kind or Unkind", type: "quiz", gen: genKind },
    { id: "lessons", title: "Manners Lessons", type: "pages", pages: mannersPages },
    { id: "pairs", title: "Manners Match", type: "pairs", set: "manners" }] },
  { id: "pairs", title: "Matching Pairs", teacher: "button", music: "pairs", activities: [
    { id: "animals", title: "Animal Friends", type: "pairs", set: "animals" },
    { id: "letters", title: "Big and Little Letters", type: "pairs", set: "letters" },
    { id: "rhymes", title: "Rhyme Time Pairs", type: "pairs", set: "rhymes" },
    { id: "opposites", title: "Opposite Pairs", type: "pairs", set: "opposites" }] },
  { id: "rhyme", title: "Rhymes with Mother Goose", teacher: "goose", music: "rhyme", activities: [
    { id: "rhyme", title: "Find the Rhyme", type: "quiz", gen: genRhyme },
    { id: "finish", title: "Finish the Rhyme", type: "quiz", gen: genFinishRhyme }] },
  { id: "shapes", title: "Shapes and Colors", teacher: "hubert", music: "hubert", activities: [
    { id: "shapes", title: "Shape Hunt", type: "quiz", gen: genShapes }] },
  { id: "time", title: "Telling Time", teacher: "whiterabbit", music: "tick", activities: [
    { id: "clock", title: "Read the Watch", type: "quiz", gen: genClock, baby: babyDay }] },
  { id: "nature", title: "Nature and Science", teacher: "peter", music: "garden", activities: [
    { id: "garden", title: "Garden Questions", type: "quiz", gen: bankQ("nature") }] },
  { id: "words", title: "Wonderland Words", teacher: "alice", music: "wonder", activities: [
    { id: "words", title: "Topsy-Turvy Words", type: "quiz", gen: bankQ("words") }] },
  { id: "maps", title: "Maps and the World", teacher: "dorothy", music: "road", activities: [
    { id: "world", title: "Around the World", type: "quiz", gen: bankQ("maps") }] },
  { id: "puzzles", title: "Brain Puzzles", teacher: "scarecrow", music: "puzzle", activities: [
    { id: "patterns", title: "Patterns and Riddles", type: "quiz", gen: genPattern }] },
  { id: "truth", title: "True or False", teacher: "pinocchio", music: "puppet", activities: [
    { id: "tf", title: "T or F Quick Facts", type: "quiz", gen: genTrueFalse, baby: rng => genTrueFalse(rng, -1) },
    { id: "truth", title: "Pinocchio's Tall Tales", type: "quiz", gen: tallTale, baby: rng => tallTale(rng, 0) }] },
  { id: "words4kids", title: "Picture Words", teacher: "button", music: "pairs", activities: [
    { id: "learn", title: "Learn Picture Words", type: "pages", pages: picturePages },
    { id: "find", title: "Find the Picture", type: "quiz", gen: genFindPicture },
    { id: "riddle", title: "What Is It?", type: "quiz", gen: genPictureRiddle }] },
  { id: "college", title: "College and Adult Learning", teacher: "hoot", music: "campus", activities: [
    { id: "vocab", title: "College Vocabulary", type: "quiz", gen: collegeQ("vocab"), adult: true },
    { id: "roots", title: "Word Roots", type: "quiz", gen: collegeQ("roots"), adult: true },
    { id: "money", title: "Money Smarts", type: "quiz", gen: collegeQ("money"), adult: true },
    { id: "study", title: "Study Skills and College Life", type: "quiz", gen: collegeQ("study"), adult: true },
    { id: "science", title: "Science and Psychology", type: "quiz", gen: collegeQ("science"), adult: true },
    { id: "history", title: "History and Government", type: "quiz", gen: collegeQ("history"), adult: true },
    { id: "stats", title: "Statistics and Logic", type: "quiz", gen: genStats, adult: true },
    { id: "writing", title: "Literature and Writing", type: "quiz", gen: collegeQ("writing"), adult: true }] },
  { id: "review", title: "Whirlwind Review", teacher: "zuzu", music: "whirl", activities: [
    { id: "spin", title: "Spin the Whirlwind", type: "review" }] }
];
function findSubject(id) { return SUBJECTS.find(s => s.id === id); }
function findActivity(sid, aid) { const s = findSubject(sid); return s ? s.activities.find(a => a.id === aid) : null; }
function teacherOf(sub, act) { return (act && act.teacher) || sub.teacher; }

// ---- Matching pairs --------------------------------------------------------------------------
var PAIR_SETS = {
  animals: { title: "Animal Friends", match: "same", items: ["cow", "duck", "cat", "dog", "pig", "frog", "owl", "lion", "horse", "sheep", "bee", "mouse"],
    sound: { cow: "moo", duck: "quack", cat: "meow", dog: "woof", pig: "oink", frog: "ribbit", owl: "hoo hoo", lion: "roar", horse: "neigh", sheep: "baa", bee: "buzz", mouse: "squeak" } },
  letters: { title: "Big and Little Letters", match: "pair", items: "ABCDEFGHIJKLMNOPRSTW".split("").map(L => [L, L.toLowerCase()]), sayA: L => "capital " + L, sayB: l => "small " + l.toUpperCase() },
  rhymes: { title: "Rhyme Time", match: "pair", items: [["cat", "hat"], ["dog", "frog"], ["sun", "bun"], ["bee", "tree"], ["cake", "snake"], ["star", "car"], ["moon", "spoon"], ["bear", "chair"], ["kite", "night"], ["goat", "boat"], ["mouse", "house"], ["fox", "box"]] },
  opposites: { title: "Opposites", match: "pair", items: [["hot", "cold"], ["big", "small"], ["up", "down"], ["day", "night"], ["fast", "slow"], ["happy", "sad"], ["open", "closed"], ["wet", "dry"], ["loud", "quiet"], ["full", "empty"], ["old", "new"], ["in", "out"]] },
  manners: { title: "Manners Match", match: "pair", items: [["someone sneezes", "bless you"], ["you get a present", "thank you"], ["you bump into someone", "sorry"], ["you ask for something", "please"],
    ["someone says thank you", "you're welcome"], ["you meet a friend", "hello"], ["you leave a party", "goodbye, thank you"], ["you need to get past", "excuse me"], ["you lose a game", "good game"], ["a friend is sad", "can I help?"]],
    sayA: t => "When " + t, sayB: t => "Say: " + t },
  words: { title: "Words", match: "same", items: ["cat", "sun", "frog", "star", "cake", "boat", "moon", "fish", "tree", "duck", "kite", "bus"] },
  numbers: { title: "Numbers", match: "pair", items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => [String(n), numberWord(n)]), sayA: n => "the number " + n, sayB: w => "the word " + w + ", spelled " + spellOut(w) }
};
var PAIR_COUNT = [3, 4, 6, 8, 10, 10];
// lv is the player's level, 0 (ages 1 to 2) to 5 (college and adult).
function newPairs(setId, lv, rng) {
  const set = PAIR_SETS[setId];
  let setUse = set;
  if (setId === "numbers" && lv >= 3) setUse = { match: "pair", items: [[2, 6], [3, 4], [4, 5], [5, 5], [6, 7], [7, 8], [8, 9], [9, 6], [3, 7], [12, 3], [6, 6], [11, 4]].map(p => [p[0] + " × " + p[1], String(p[0] * p[1])]), sayA: s => s.replace("×", "times"), sayB: s => s };
  const n = Math.min(PAIR_COUNT[lv], setUse.items.length);
  const chosen = sample(rng, setUse.items, n);
  const cards = [];
  chosen.forEach((it, k) => {
    if (setUse.match === "same") {
      const say = set.sound ? it + ", " + set.sound[it] : it;
      cards.push({ label: it, say: say, key: k, sound: "card" + (k % 8) }, { label: it, say: say, key: k, sound: "card" + (k % 8) });
    } else {
      cards.push({ label: it[0], say: setUse.sayA ? setUse.sayA(it[0]) : it[0], key: k, sound: "card" + (k % 8) },
        { label: it[1], say: setUse.sayB ? setUse.sayB(it[1]) : it[1], key: k, sound: "card" + (k % 8) });
    }
  });
  const deal = shuffle(rng, cards).map(c => Object.assign(c, { up: false, done: false }));
  return { set: setId, cards: deal, first: -1, second: -1, moves: 0, found: 0, total: n, cols: n === 3 ? 3 : n <= 8 ? 4 : 5 };
}
function cardName(g, i) {
  const c = g.cards[i];
  return "Card " + (i + 1) + ": " + (c.done ? c.label + ", matched" : c.up ? c.label : "face down");
}
// Turn a card. Returns what happened: {kind, say, sound}
function flipCard(g, i) {
  const c = g.cards[i];
  if (!c || c.done) return { kind: "none", say: "That pair is already matched.", sound: "bump" };
  if (g.second >= 0) hideMiss(g);
  if (c.up) return { kind: "none", say: "That card is already turned over: " + c.say + ".", sound: "bump" };
  c.up = true;
  if (g.first < 0) { g.first = i; return { kind: "first", say: c.say, sound: c.sound }; }
  const a = g.cards[g.first]; g.moves++;
  if (a.key === c.key) {
    a.done = c.done = true; g.first = -1; g.found++;
    const done = g.found === g.total;
    return { kind: done ? "won" : "match", say: c.say + ". A match! " + a.label + " and " + c.label + "." + (done ? " You found every pair in " + g.moves + " turns!" : ""), sound: done ? "fanfare" : "match" };
  }
  g.second = i;
  return { kind: "miss", say: c.say + ". Not a match. Try to remember where they are.", sound: "miss" };
}
function hideMiss(g) {
  if (g.second < 0) return;
  g.cards[g.first].up = false; g.cards[g.second].up = false; g.first = -1; g.second = -1;
}
function pairsStars(g) { return Math.max(1, Math.min(3, 3 - Math.floor(Math.max(0, g.moves - g.total * 1.6) / g.total))); }

// ---- Quiz rounds ---------------------------------------------------------------------------------
var ROUND_LENGTH = 10;
var CHEERS = ["Great job!", "You got it!", "Super!", "Way to go!", "Fantastic!", "Brilliant!", "Hooray!", "Spot on!", "Awesome!", "Wonderful!"];
var CHEER_BY = {
  biscuit: ["Case closed! Great job!", "Woo-hoo, mystery solved!"], pip: ["Tweet tweet, that's right!", "You sing it sweet!"], jasper: ["Easy as carrot pie!", "Now that's using your noodle!"],
  hubert: ["Hooray, I caught one at last! Well, you did!", "Shush... that's right!"], zuzu: ["Whirra-whoosh! Correct!", "Speedy and right!"], goose: ["Lovely, my dear!", "What a clever goose you are!"],
  peter: ["Hop hop hooray!", "That's right as rain!"], alice: ["How very clever!", "Right side up at last!"], whiterabbit: ["Just in time!", "Splendid, no time lost!"],
  dorothy: ["There's no place like the right answer!", "You're a real explorer!"], scarecrow: ["What a brain you have!", "If I only had a brain like yours!"], pinocchio: ["That's the truth!", "No growing nose here, well done!"],
  patch: ["Well done, friend!"], button: ["Button-tastic!"]
};
var TRY_AGAIN = ["Not quite. Let's try another one.", "Good try!", "Almost! Keep going.", "Oops! That's all right, we learn by trying."];
function newRound(sub, act, lv, rng) {
  return { sub: sub.id, act: act.id, level: lv, n: 0, total: act.type === "stories" ? 0 : ROUND_LENGTH, score: 0, streak: 0, best: 0, q: null, tries: 0, rng: rng, teacher: teacherOf(sub, act), review: act.type === "review" };
}
function reviewPool() {
  const out = [];
  for (const s of SUBJECTS) for (const a of s.activities) if (a.type === "quiz") out.push([s, a]);
  return out;
}
function nextQuestion(round) {
  const sub = findSubject(round.sub), act = findActivity(round.sub, round.act);
  let q;
  if (round.review) {
    const pa = pick(round.rng, reviewPool().filter(p => p[1].id !== "music" && (!p[1].adult || round.level >= 4)));
    q = makeQuestion(pa[1], round); q.from = pa[0].teacher;
  } else if (round.list) {
    const e = round.list[round.n];
    q = choiceQ(round.rng, e[0], e[1], e.slice(2), { count: e.length - 1 });
  } else q = makeQuestion(act, round);
  void sub;
  round.q = q; round.n++; round.tries = 0; round.askedAt = Date.now();
  return q;
}
function checkTyped(q, text) { return String(text || "").trim().toLowerCase() === q.answerText.toLowerCase(); }
// Answer the current question. Returns {right, say, sound, done, stars}
function answerQuestion(round, pickIndex, typed) {
  const q = round.q;
  const right = q.type === "type" ? checkTyped(q, typed) : pickIndex === q.answer;
  const rightText = q.type === "type" ? q.answerText : q.choices[q.answer];
  let say, sound;
  if (right) {
    round.score++; round.streak++; round.best = Math.max(round.best, round.streak);
    const lines = (CHEER_BY[round.teacher] || []).concat(CHEERS);
    say = pick(round.rng, lines);
    if (round.streak >= 3 && round.streak % 3 === 0) { say += " " + round.streak + " in a row!"; sound = "streak"; } else sound = "right";
    if (round.review && Date.now() - round.askedAt < 8000) { say += " Speedy bonus!"; round.score += 0; round.bonus = (round.bonus || 0) + 1; }
  } else {
    round.streak = 0; sound = "wrong";
    say = pick(round.rng, TRY_AGAIN) + " The answer is " + rightText + ".";
  }
  if (q.explain && (!right || round.level >= 2)) say += " " + q.explain;
  const done = round.n >= round.total;
  return { right: right, say: say, sound: sound, done: done, rightText: rightText };
}
// Questions after a story: the same rules, with a fixed list.
function storyRound(story, lv, rng) {
  return { sub: "stories", act: "read", story: story.id, level: lv, n: 0, total: story.questions.length, score: 0, streak: 0, best: 0, q: null, tries: 0, rng: rng, teacher: story.teacher, list: story.questions };
}
function roundStars(round) { const p = round.score / round.total; return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0; }
function roundSummary(round) {
  const st = roundStars(round);
  let s = "You got " + round.score + " out of " + round.total + ". ";
  s += st === 3 ? "Three stars! Amazing!" : st === 2 ? "Two stars! Great work!" : st === 1 ? "One star! Keep practicing!" : "Keep practicing, you'll get there!";
  if (round.bonus) s += " " + round.bonus + " speedy answers!";
  return s;
}

// ---- Progress, stickers and trophies ---------------------------------------------------------------
var TROPHIES = [[10, "Bronze Star"], [50, "Silver Star"], [150, "Gold Star"], [300, "Rainbow Star"], [600, "Super Toon Star"]];
function newProgress() { return { stars: 0, played: 0, best: {}, stickers: [], stories: [], last: null, trophies: [], answered: 0, right: 0 }; }
function fixProgress(p) { const f = newProgress(); p = p || {}; for (const k in f) if (!(k in p)) p[k] = f[k]; return p; }
// Record a finished activity; returns list of new things earned (to announce).
function recordResult(p, key, stars, teacher) {
  p = fixProgress(p);
  const news = [];
  p.played++; p.stars += stars;
  if (!p.best[key] || stars > p.best[key]) p.best[key] = stars;
  if (stars > 0 && teacher && p.stickers.indexOf(teacher) < 0) { p.stickers.push(teacher); news.push("a new sticker of " + CAST[teacher].full); }
  for (const t of TROPHIES) if (p.stars >= t[0] && p.trophies.indexOf(t[1]) < 0) { p.trophies.push(t[1]); news.push("the " + t[1] + " trophy"); }
  return news;
}
function progressText(p, lv) {
  p = fixProgress(p);
  const lines = ["Total stars: " + p.stars + ".", "Activities finished: " + p.played + ".", "Questions answered: " + p.answered + ", " + p.right + " right.", "Your level: " + LEVELS[lv].name + ", " + LEVELS[lv].ages + "."];
  lines.push(p.trophies.length ? "Trophies: " + p.trophies.join(", ") + "." : "No trophies yet. Your first comes at 10 stars.");
  lines.push(p.stickers.length ? "Sticker book: " + p.stickers.map(t => CAST[t].full).join(", ") + "." : "Your sticker book is empty. Finish an activity with at least one star to get a sticker.");
  lines.push("Stories read: " + p.stories.length + " of " + STORIES.length + ".");
  for (const s of SUBJECTS) for (const a of s.activities) { const b = p.best[s.id + "/" + a.id]; if (b !== undefined) lines.push(a.title + ": best " + b + " star" + (b === 1 ? "" : "s") + "."); }
  return lines;
}

var HELP_TEXT = `HOW TO USE SONA TOON SCHOOL

For ages 1 to 38.

Cartoon teachers help you learn letters, reading, spelling, math, stories,
rhymes, shapes, telling time, nature, words, maps, puzzles and more. Every
screen talks to you. You can turn the voice off in Settings.

LEVELS
Baby and Toddler (ages 1 to 2), Little Learner (ages 3 to 5), Kid (6 to 8),
Big Kid (9 to 12), Teen (13 to 17) and College and Adult (18 to 38). Baby and
Toddler always has two big choices. College and Adult Learning, with Professor
Hoot, has college vocabulary, word roots, money, study skills, science,
history, statistics and writing, for teens and grown-ups. Pick your level in Settings. You can change it any time.

KEYS (WITH A KEYBOARD)
Tab and the arrow keys move. Enter or Space presses a button.
1 to 9: choose an answer.   R: repeat the question.   L: listen to the sounds again.
N: next question.   Escape: go back.
T or F: answer true or false, in True or False.
F1: this help.   F2: voice on or off.   F3: sound effects on or off.   F4: music on or off.

ON A PHONE
Tap a button to choose it. With TalkBack, swipe to move and double tap to
choose. The phone's Back button goes back.

MATCHING PAIRS
Turn over two cards. If they match, they stay face up. If not, they turn back
over, so remember where they were. Move with the arrow keys.

SIGN IN AND SAVE PROGRESS
In the school menu, Sign in and save progress shows who is playing. Progress
saves by itself after every answer. You can save now, change your password, or
switch players. A guest can make a player and keep the stars already earned.

TIMERS
Settings has "Timers in games". Turn it off and the Learning Arcade waits for
you: answers wait above the basket, balloons and stones never run out of time,
and Speed Spin is 20 statements with no clock.

STARS, STICKERS AND TROPHIES
Every round gives up to three stars. Your first star with a teacher puts that
teacher in your sticker book. Trophies come at 10, 50, 150, 300 and 600 stars.
Sign in to save your stars, stickers, level and settings.

THE TEACHERS
New cartoon friends made for this game: Biscuit the Mystery Pup, Patch and
Button the rag dolls, Pip the Songbird, Jasper Jackrabbit, Hubert Bumbleton
the hunter, Zuzu the Whirlwind Wombat and Professor Hoot the Owl.
Classic characters from old public domain books: Mother Goose, Peter Rabbit,
Alice and the White Rabbit, Dorothy, the Scarecrow and the Tin Man, and Pinocchio.

MUSIC CLASS
Your computer keyboard is the instrument, and every key makes a different
sound. The middle row, from A, is a piano. The top row has the in-between
notes, and Q, R, I and left bracket play chords. The bottom row plays low notes.
The number row plays drums and fun sounds. Up and Down change the instrument:
piano, xylophone, flute, guitar, organ or robot synth. Left and Right change
how high or low. F5 records, F6 plays back, F7 says note names. Space hears
the note again in Copy the Note. In Learn a Song, Melody Mouse says each key.
On a phone or a touch screen, tap any key on the keyboard picture to play
it, or slide your finger across the keys to play each one. With TalkBack,
use the piano buttons below the picture, or double tap and hold, then slide.

LEARNING ARCADE
Five learning games: Answer Catch, Balloon Pop, Stepping Stones, True or False
Speed Spin and Pip's Echo. Arrow keys move or jump, number keys pop balloons,
T and F answer true or false. Every game also has buttons. S tells your score,
R repeats. Sounds come from the left or right to show where things are.

TRUE OR FALSE
Pinocchio says something. Is it true, or false? Press T for true or F for
false, or choose the True or False button.

Sona Toon School is free software under the GNU Affero General Public License,
version 3 or later. Copyright (C) 2026 Carol and Josh (jhdrummer3).`;

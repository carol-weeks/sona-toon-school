// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School: Music Class. The computer keyboard is the instrument, and
// every key makes a different sound. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Like arcade.js, it returns events for the app to play and say:
// {note, inst} {chord, inst} {sound, pan} {say, who, urgent} {seq: [[ms, event], ...]}.
// All names start with "mc" or "MC_" because every www file shares one scope.
"use strict";
var MC_INSTRUMENTS = [["piano", "Piano"], ["xylophone", "Xylophone"], ["flute", "Flute"], ["guitar", "Guitar"], ["organ", "Organ"], ["robot", "Robot Synth"]];
// The middle row is a piano from C; the top row adds the black keys and chords;
// the bottom row is a lower octave; the number row is drums and fun sounds.
var MC_NOTES = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ";": 76, "'": 77, "]": 78,
  z: 45, x: 47, c: 48, v: 50, b: 52, n: 53, m: 55, ",": 57, ".": 59 };
var MC_CHORDS = { q: ["C major", [60, 64, 67]], r: ["F major", [65, 69, 72]], i: ["G major", [67, 71, 74]], "[": ["A minor", [69, 72, 76]] };
var MC_SOUNDS = { 1: ["drum", "big drum"], 2: ["drum_snare", "snare drum"], 3: ["drum_hat", "hi-hat"], 4: ["drum_clap", "hand clap"], 5: ["drum_cymbal", "cymbal"], 6: ["drum_cowbell", "cowbell"],
  7: ["woof", "dog"], 8: ["tweet", "bird"], 9: ["boing", "boing"], 0: ["honk", "goose"], "-": ["pop", "pop"], "=": ["sparkle", "sparkle"], "/": ["splash", "splash"], "`": ["knock", "knock"], "\\": ["cork", "cork"] };
var MC_NAMES = ["C", "C sharp", "D", "D sharp", "E", "F", "F sharp", "G", "G sharp", "A", "A sharp", "B"];
var MC_OCTAVES = ["low", "middle", "high"];
function mcNoteName(midi) { return MC_NAMES[midi % 12] + " " + (Math.floor(midi / 12) - 1); }
function mcKeyName(k) { return { ";": "semicolon", "'": "apostrophe", "]": "right bracket", "[": "left bracket", ",": "comma", ".": "period", "/": "slash", "-": "minus", "=": "equals", "`": "grave", "\\": "backslash" }[k] || k.toUpperCase(); }
var MC_ROWS = [["number row", "`1234567890-="], ["top row", "qwertyuiop[]"], ["middle row", "asdfghjkl;'"], ["bottom row", "zxcvbnm,./"]];
function mcWhere(k) {
  for (const r of MC_ROWS) { const i = r[1].indexOf(k); if (i >= 0) return mcKeyName(k) + " is key " + (i + 1) + " from the left in the " + r[0] + "."; }
  return "";
}
// What a key plays: {kind: "note"|"chord"|"sound", ...}, or null.
function mcKeyInfo(k, octave) {
  const sh = 12 * (octave || 0);
  if (MC_NOTES[k] !== undefined) return { kind: "note", midi: MC_NOTES[k] + sh, name: mcNoteName(MC_NOTES[k] + sh) };
  if (MC_CHORDS[k]) return { kind: "chord", midis: MC_CHORDS[k][1].map(m => m + sh), name: MC_CHORDS[k][0] + " chord" };
  if (MC_SOUNDS[k]) return { kind: "sound", sound: MC_SOUNDS[k][0], name: MC_SOUNDS[k][1] };
  return null;
}
function mcEvent(g, info) {
  if (info.kind === "note") return { note: info.midi, inst: g.inst };
  if (info.kind === "chord") return { chord: info.midis, inst: g.inst };
  return { sound: info.sound, pan: 0, force: true };
}
// Old songs that anyone may use (public domain). Keys are on the middle row.
var MC_SONGS = [
  { title: "Hot Cross Buns", ages: "easy, for every age", keys: "dsa dsa aaaa ssss dsa" },
  { title: "Mary Had a Little Lamb", ages: "easy, for every age", keys: "dsasddd sss dgg dsasdddd ssdsa" },
  { title: "Old MacDonald", ages: "easy, for every age", keys: "gggsddshhjjg" },
  { title: "Twinkle, Twinkle, Little Star", ages: "medium, for every age", keys: "aagghhg ffddssa ggffdds ggffdds aagghhg ffddssa" },
  { title: "Row, Row, Row Your Boat", ages: "medium, for every age", keys: "aaasd dsdfg kkkgggdddaaa gfdsa" },
  { title: "Ode to Joy, by Beethoven", ages: "harder, for every age", keys: "ddfggfdsaasddss ddfggfdsaasdsaa" },
  { title: "Jingle Bells", ages: "harder, for every age", keys: "ddd ddd dgasd ffff fdddd dssdsg" }
];
var MC_SONG_KEYS = "asdfghjk";
function mcSpeak(g, text) { return g.opts.voice ? 0.6 + text.length * 0.062 / Math.max(0.5, g.opts.rate || 1) : 0.8; }
function mcSay(text, urgent, who) { return { say: text, urgent: urgent !== false, who: who === undefined ? "melody" : who }; }
function mcSongSeq(g, keys, startMs, gapMs) { return keys.replace(/ /g, "").split("").map((k, i) => [startMs + i * gapMs, { note: MC_NOTES[k], inst: g.inst, key: k }]); }

// mode: "free", "song" or "copy". opts: {voice, rate}
function newMusicClass(mode, lv, rng, opts, songIndex) {
  const g = { mode: mode, level: lv, rng: rng, opts: opts || { voice: true, rate: 1 }, inst: "piano", instIx: 0, octave: 0, names: false, count: 0,
    recording: false, rec: [], recStart: 0, over: false, stars: 0, lit: {}, round: 0, total: 8, firstTry: 0, tries: 0, miss: 0, idx: 0, ver: 0 };
  if (mode === "song") { g.song = MC_SONGS[songIndex || 0]; g.keys = g.song.keys.replace(/ /g, ""); }
  if (mode === "copy") g.pool = lv === 0 ? "ak" : lv === 1 ? "adgk" : lv === 2 ? "asdfghjk" : lv === 3 ? "awsedftgyhujk" : "zxcvbnm,.awsedftgyhujk";
  return g;
}
function mcStart(g) {
  if (g.mode === "free" && g.level === 0) return [mcSay("Let's make music! Press any key, and listen. Every key makes a different sound. Try lots of keys!")];
  if (g.mode === "free") {
    const text = "Free play! Every key on your keyboard makes a sound. The middle row, starting at A, is a piano. The top row has the in-between notes and chords. The bottom row plays low notes, and the number row plays drums and fun sounds. Up and Down change the instrument. Left and Right change how high or low. Have fun!";
    return [mcSay(text)];
  }
  if (g.mode === "song") {
    const intro = "Let's learn " + g.song.title + ". First, listen to the song.";
    const t = mcSpeak(g, intro) * 1000, seq = mcSongSeq(g, g.keys, t, 420), end = t + g.keys.length * 420 + 600;
    seq.push([end, mcSay("Your turn! Press the keys I say. All the keys are on the middle row. First key: " + mcKeyName(g.keys[0]) + ". " + mcWhere(g.keys[0]))]);
    g.ver++;
    return [mcSay(intro), { seq: seq }];
  }
  const intro = "Copy the note! I play a note, and you find it on the keyboard. I'll tell you if you need to go higher or lower. Press Space to hear the note again." + (g.level <= 1 ? " Try the middle row keys from A to K." : "");
  return [mcSay(intro)].concat(mcNextRound(g, mcSpeak(g, intro) * 1000));
}
function mcNextRound(g, delay) {
  g.round++; g.tries = 0; g.ver++;
  let k = g.pool[Math.floor(g.rng() * g.pool.length)];
  if (g.target && g.pool.length > 1) while (MC_NOTES[k] === g.target) k = g.pool[Math.floor(g.rng() * g.pool.length)];
  g.target = MC_NOTES[k]; g.targetKey = k;
  return [{ seq: [[delay || 0, mcSay("Note " + g.round + " of " + g.total + ". Listen.", true)], [(delay || 0) + 1300, { note: g.target, inst: g.inst }]] }];
}
function mcFinish(g, summary, ev) {
  g.over = true; g.ver++;
  g.summary = summary + " " + (g.stars ? g.stars + " star" + (g.stars === 1 ? "" : "s") + "!" : "");
  ev.push(mcSay(g.summary, false));
  return ev;
}
// A key from the keyboard (lower case), or "up", "down", "left", "right", "repeat",
// "record", "playback", "names", "finish". now: milliseconds, for recording.
function mcKey(g, k, now) {
  const ev = [];
  if (g.over) return ev;
  if (k === "up" || k === "down") {
    g.instIx = (g.instIx + (k === "up" ? MC_INSTRUMENTS.length - 1 : 1)) % MC_INSTRUMENTS.length; g.inst = MC_INSTRUMENTS[g.instIx][0]; g.ver++;
    return [{ note: 60 + 12 * g.octave, inst: g.inst }, mcSay(MC_INSTRUMENTS[g.instIx][1], true, null)];
  }
  if (k === "left" || k === "right") {
    if (g.mode !== "free") return [mcSay("In this lesson the notes stay in the middle.", true, null)];
    const o = Math.max(-1, Math.min(1, g.octave + (k === "left" ? -1 : 1)));
    if (o === g.octave) return [{ sound: "bump", force: true }, mcSay(o < 0 ? "Already the lowest." : "Already the highest.", true, null)];
    g.octave = o; g.ver++;
    return [{ note: 60 + 12 * o, inst: g.inst }, mcSay(cap(MC_OCTAVES[o + 1]) + " notes.", true, null)];
  }
  if (k === "names") { g.names = !g.names; g.ver++; return [mcSay(g.names ? "I'll say the name of each note." : "Note names off.", true, null)]; }
  if (k === "record" && g.mode === "free") {
    g.recording = !g.recording; g.ver++;
    if (g.recording) { g.rec = []; g.recStart = now || 0; return [{ sound: "click", force: true }, mcSay("Recording. Play something, then press Record again to stop.", true, null)]; }
    return [mcSay("Stopped. " + g.rec.length + " sounds recorded. Press Play back to hear them.", true, null)];
  }
  if (k === "playback" && g.mode === "free") {
    if (!g.rec.length) return [mcSay("Nothing recorded yet. Press Record first.", true, null)];
    g.recording = false; g.ver++;
    const t0 = g.rec[0][0];
    return [mcSay("Playing back.", true, null), { seq: g.rec.map(r => [600 + r[0] - t0, r[1]]) }];
  }
  if (k === "finish" && g.mode === "free") { g.stars = g.count >= 60 ? 3 : g.count >= 30 ? 2 : g.count >= 10 ? 1 : 0; return mcFinish(g, "What a concert! You played " + g.count + " sounds.", ev); }
  if (k === "repeat") {
    if (g.mode === "copy") return [{ note: g.target, inst: g.inst }];
    if (g.mode === "song") return [mcSay("Press " + mcKeyName(g.keys[g.idx]) + ". " + mcWhere(g.keys[g.idx]))];
    return [mcSay("Every key makes a sound. Up and Down change the instrument, now " + MC_INSTRUMENTS[g.instIx][1] + ". Left and Right change how high or low.")];
  }
  const info = mcKeyInfo(k, g.mode === "free" ? g.octave : 0);
  if (!info) return ev;
  const play = mcEvent(g, info);
  g.lit[k] = 0.35; g.last = k; g.ver++;
  ev.push(play);
  if (g.mode === "free") {
    g.count++;
    if (g.recording) g.rec.push([now || 0, play]);
    if (g.names) ev.push(mcSay(info.name, true, null));
    else if (g.level === 0 && g.count % 12 === 0) ev.push(mcSay(pick(g.rng, ["What a pretty song!", "You're a music star!", "Beautiful music!", "Keep playing!"]), false));
    return ev;
  }
  if (g.mode === "song") {
    const want = g.keys[g.idx];
    if (k === want) {
      g.idx++;
      if (g.idx >= g.keys.length) {
        g.stars = g.miss <= 1 ? 3 : g.miss <= 5 ? 2 : 1;
        ev.push({ seq: [[700, mcSay("You played the whole song! Here it is again.", false)]].concat(mcSongSeq(g, g.keys, 3200, 420)) });
        return mcFinish(g, "You played " + g.song.title + "!", ev);
      }
      ev.push(mcSay(mcKeyName(g.keys[g.idx]), true, null));
    } else { g.miss++; ev.push(mcSay("Try " + mcKeyName(want) + ". " + (g.miss % 3 === 0 ? mcWhere(want) : ""), true)); }
    return ev;
  }
  // Copy the note
  if (info.kind !== "note") { ev.push(mcSay("Use the letter keys for notes.", true, null)); return ev; }
  g.tries++;
  if (info.midi === g.target) {
    if (g.tries === 1) g.firstTry++;
    ev.push({ sound: "right", force: true }, mcSay(pick(g.rng, ["That's it!", "You found it!", "Perfect ears!", "Yes! " + mcKeyName(k) + "."]), true));
    if (g.round >= g.total) { g.stars = g.firstTry >= 7 ? 3 : g.firstTry >= 5 ? 2 : g.firstTry >= 2 ? 1 : 0; return mcFinish(g, "You found " + g.firstTry + " of " + g.total + " notes on the first try.", ev); }
    return ev.concat(mcNextRound(g, 1400));
  }
  if (g.tries >= 4) {
    ev.push(mcSay("It was the key " + mcKeyName(g.targetKey) + ". " + mcWhere(g.targetKey), true));
    if (g.round >= g.total) { g.stars = g.firstTry >= 7 ? 3 : g.firstTry >= 5 ? 2 : g.firstTry >= 2 ? 1 : 0; return mcFinish(g, "You found " + g.firstTry + " of " + g.total + " notes on the first try.", ev); }
    return ev.concat(mcNextRound(g, 3500));
  }
  ev.push(mcSay(g.target > info.midi ? "Higher!" : "Lower!", true));
  return ev;
}
// Which key is at this spot of the picture (for taps, swipes and the mouse)?
// A spot between keys gives the nearest key, so every touch plays a sound.
function mcKeyAt(g, x, y) {
  if (!g.rects || !g.rects.length) return null;
  let best = null, bd = Infinity;
  for (const r of g.rects) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.k;
    const dx = x - (r.x + r.w / 2), dy = y - (r.y + r.h / 2), d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = r.k; }
  }
  return best;
}
function mcTick(g, dt) { for (const k in g.lit) { g.lit[k] -= dt; if (g.lit[k] <= 0) delete g.lit[k]; } }
function mcStatus(g) {
  const inst = MC_INSTRUMENTS[g.instIx][1];
  if (g.mode === "song") return g.song.title + ": key " + (g.idx + 1) + " of " + g.keys.length + ". " + inst + ".";
  if (g.mode === "copy") return "Note " + g.round + " of " + g.total + ". " + g.firstTry + " found on the first try.";
  return inst + ", " + MC_OCTAVES[g.octave + 1] + " notes. " + g.count + " sounds played." + (g.recording ? " Recording." : "");
}
// On-screen piano keys (for mouse, touch and the phone): the middle-row notes.
var MC_SCREEN_KEYS = "awsedftgyhujkolp;";
// ---- Picture: the keyboard, with the keys you press lighting up ------------------------------
function mcDraw(g, p, w, h, contrast) {
  p.rect(0, 0, w, h, contrast ? BLACK : [0.93, 0.9, 1]);
  const ink = contrast ? WHITE : INK;
  p.text(MC_INSTRUMENTS[g.instIx][1] + (g.mode === "free" ? ", " + MC_OCTAVES[g.octave + 1] + " notes" + (g.recording ? ", recording" : "") : g.mode === "song" ? ": " + g.song.title : ": copy the note"), 14, 26, 18, ink, "left");
  const rows = [["1234567890", 0.62], ["qwertyuiop[]", 0.35], ["asdfghjkl;'", 0.12], ["zxcvbnm,.", 0.25]];
  const kw = Math.min((w - 40) / 12.5, 70, (h - 44) / 3.75);
  g.rects = [];
  rows.forEach(([keys, xo], r) => keys.split("").forEach((k, i) => {
    const x = 20 + (xo + i) * kw, y = 38 + r * kw * 0.92, info = mcKeyInfo(k, 0);
    let col = info ? info.kind === "note" ? (MC_NAMES[info.midi % 12].length > 1 ? [0.25, 0.22, 0.3] : WHITE) : info.kind === "chord" ? [0.6, 0.45, 0.9] : [1, 0.75, 0.4] : [0.8, 0.8, 0.8];
    if (g.lit[k]) col = [1, 0.85, 0.1];
    if (g.mode === "song" && !g.over && g.keys[g.idx] === k) col = [0.4, 0.85, 0.45];
    g.rects.push({ k: k, x: x, y: y, w: kw - 4, h: kw * 0.84 });
    p.rect(x, y, kw - 4, kw * 0.84, [0.4, 0.35, 0.5]); p.rect(x + 2, y + 2, kw - 8, kw * 0.84 - 4, col);
    const dark = col[0] + col[1] + col[2] < 1.2;
    p.text(mcKeyName(k).length > 1 ? k : k.toUpperCase(), x + kw / 2 - 2, y + kw * 0.38, kw * 0.32, dark ? WHITE : INK, "center");
    if (info) p.text(info.kind === "note" ? MC_NAMES[info.midi % 12].replace(" sharp", "#") : info.kind === "chord" ? info.name.split(" ")[0] : "♪", x + kw / 2 - 2, y + kw * 0.72, kw * 0.2, dark ? WHITE : [0.35, 0.3, 0.45], "center");
  }));
  if (PORTRAITS.melody) PORTRAITS.melody(p, w - 40, h - 45, Math.min(0.4, h / 750));
  if (g.over) { p.rect(w * 0.2, h * 0.3, w * 0.6, h * 0.4, contrast ? BLACK : [1, 1, 0.9]); p.text("★".repeat(g.stars || 0) || "♪", w / 2, h * 0.53, 40, [0.95, 0.65, 0.1], "center"); }
}

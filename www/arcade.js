// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School: the Learning Arcade. Five original learning games for blind
// and sighted players, ages 1 to 38. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Each game is a little machine: arcadeTick(g, seconds) and arcadeKey(g, action)
// return events ({say, who, urgent, sound, pan}) that the app speaks and plays.
// arcadeButtons(g) lists the on-screen buttons; arcadeDraw(g, pen, w, h) draws it.
"use strict";
var ARCADE = [
  { id: "catch", title: "Answer Catch", teacher: "jasper", music: "jasper",
    help: "Jasper asks a question, and answers fall from the sky in lanes: left, middle and right. Move your basket under the right answer with the Left and Right arrow keys, or the buttons. Press Down to catch right away. Ten questions." },
  { id: "balloons", title: "Balloon Pop", teacher: "patch", music: "pairs",
    help: "Balloons float up, each with an answer. Pop the right one with its number key, or its button, before they float away. Quick pops score extra points. Ten questions." },
  { id: "stones", title: "Stepping Stones", teacher: "biscuit", music: "mystery",
    help: "Help Biscuit cross the river. Stones are ahead on the left, in the middle and on the right, each with an answer. Jump to the right one with Left, Up or Right, or the buttons. Eight good jumps reach the other side. A wrong stone means a splash, and you have three tries." },
  { id: "spin", title: "True or False Speed Spin", teacher: "zuzu", music: "whirl",
    help: "Zuzu says something. Press T if it is true, or F if it is false. Answer as many as you can before the time runs out. Three right in a row spins up double points." },
  { id: "echo", title: "Pip's Echo", teacher: "pip", music: "pip",
    help: "Pip sings a tune. Each note comes from a direction: left, up, right and down, and each sounds different. Play the notes back in the same order with the arrow keys or the buttons. The tune grows longer each time you get it right." }
];
// Speeds by level, from Baby and Toddler (0) to College and Adult (5).
var FALL_TIME = [16, 13, 11, 9, 8, 7];
var RISE_TIME = [0, 14, 12, 10, 8, 7];       // 0: no time limit
var STONE_TIME = [0, 0, 16, 13, 11, 10];
var SPIN_TIME = [90, 75, 60, 60, 60, 60];
var ECHO_GAP = [1.0, 0.9, 0.8, 0.7, 0.6, 0.55];
var LANE_NAMES = ["left", "middle", "right"];
var LANE_PAN = [-0.8, 0, 0.8];

function arcadeInfo(id) { return ARCADE.find(a => a.id === id); }
// A question for the arcade from any subject at this level, with short answers.
function arcadeQuestion(rng, lv, most) {
  const pool = [];
  for (const s of SUBJECTS) for (const a of s.activities) {
    if (a.type !== "quiz" || a.id === "music" || s.id === "truth" || s.id === "manners" && a.id === "magic") continue;
    if (a.adult && lv < 4) continue;
    if (lv === 5 && !a.adult && ["math", "reading", "words", "words4kids"].indexOf(s.id) < 0) continue;
    pool.push([s, a]);
  }
  for (let t = 0; t < 80; t++) {
    const pa = pick(rng, pool);
    const q = makeQuestion(pa[1], { rng: rng, level: lv });
    if (q.type === "type" || q.listen || !q.choices || q.choices.some(c => c.length > 18)) continue;
    q.from = pa[0].teacher;
    return trimChoices(rng, q, most);
  }
  return trimChoices(rng, genQuickMath(rng, Math.min(3, Math.max(0, lv - 1))), most);
}
function trimChoices(rng, q, most) {
  if (q.choices.length <= most) return q;
  const right = q.choices[q.answer], rest = sample(rng, q.choices.filter((c, i) => i !== q.answer), most - 1);
  q.choices = shuffle(rng, [right].concat(rest)); q.answer = q.choices.indexOf(right);
  return q;
}
function sayEv(text, who, urgent) { return { say: text, who: who, urgent: urgent !== false }; }
function sndEv(name, pan) { return { sound: name, pan: pan || 0 }; }
function cheer(g) { return pick(g.rng, (CHEER_BY[g.teacher] || []).concat(CHEERS)); }

// opts: { voice: true if speech is on, rate: speech speed, 1 is normal,
//         timer: false to play with no time limits (a choice in Settings) }
function newArcade(id, lv, rng, opts) {
  const info = arcadeInfo(id);
  const g = { id: id, level: lv, rng: rng, teacher: info.teacher, opts: opts || { voice: true, rate: 1 }, score: 0, right: 0, n: 0, total: 10,
    over: false, won: false, btnVer: 0, phase: "start", wait: 0.3, t: 0, lane: 1, lives: 3, step: 0, flash: 0 };
  if (id === "spin") { g.timeLeft = SPIN_TIME[lv]; g.streak = 0; }
  if (id === "echo") { g.dirs = lv === 0 ? ["left", "right"] : ["left", "up", "right", "down"]; g.seq = []; g.best = 0; g.lives = lv === 0 ? 3 : 2; g.lit = -1; }
  if (id === "stones") g.total = 8;
  return g;
}
// How long the question takes to say, so things wait until it is heard.
function speakTime(g, text) { return g.opts.voice ? 0.8 + text.length * 0.062 / Math.max(0.5, g.opts.rate || 1) : 1.2; }
function arcadeStart(g) {
  const info = arcadeInfo(g.id);
  g.phase = "intro"; g.wait = speakTime(g, info.help);
  return [sayEv("Let's play " + info.title + "! " + info.help, g.teacher)];
}
// ---- Answer Catch, Balloon Pop and Stepping Stones: rounds with a question. -----------------
function laneList(g) { return g.items.map(it => LANE_NAMES[it.lane] + ": " + it.label).join(". ") + "."; }
function roundStart(g) {
  g.n++; g.btnVer++;
  const most = g.id === "balloons" ? 4 : 3;
  const q = g.q = arcadeQuestion(g.rng, g.level, most);
  const ev = [];
  if (g.id === "catch" || g.id === "stones") {
    const lanes = q.choices.length === 2 ? shuffle(g.rng, [0, 2]) : shuffle(g.rng, [0, 1, 2]);
    g.items = q.choices.map((c, i) => ({ label: c, right: i === q.answer, lane: lanes[i], y: 0 })).sort((a, b) => a.lane - b.lane);
    const head = g.id === "stones" ? "Jump " + (g.step + 1) + ". " : "Question " + g.n + " of " + g.total + ". ";
    const text = head + q.ask + " " + (g.id === "stones" ? "Stones: " : "Falling: ") + laneList(g);
    ev.push(sayEv(text, q.from || g.teacher));
    g.phase = "ask"; g.wait = speakTime(g, text); g.t = 0;
    g.limit = g.id === "catch" ? FALL_TIME[g.level] : g.opts.timer === false ? 0 : STONE_TIME[g.level];
  } else {
    g.items = q.choices.map((c, i) => ({ label: c, right: i === q.answer, x: (i + 0.5) / q.choices.length, popped: false }));
    const text = "Question " + g.n + " of " + g.total + ". " + q.ask + " " + g.items.map((it, i) => (i + 1) + ": " + it.label + ".").join(" ");
    ev.push(sayEv(text, q.from || g.teacher));
    g.phase = "ask"; g.wait = speakTime(g, text); g.t = 0; g.limit = g.opts.timer === false ? 0 : RISE_TIME[g.level];
  }
  return ev;
}
function roundEnd(g, ok, ev, why) {
  const rightLabel = g.q.choices[g.q.answer];
  if (ok) { g.right++; ev.push(sayEv(cheer(g), g.teacher, false)); }
  else ev.push(sndEv(g.id === "stones" ? "splash" : "wrong"), sayEv((why || "Oops!") + " The answer was " + rightLabel + ".", g.teacher, false));
  g.phase = "after"; g.wait = g.opts.voice ? 2.6 : 1.4; g.btnVer++;
  if (g.id === "stones") {
    if (ok) { g.step++; if (g.step >= g.total) { g.won = true; return finish(g, ev, "Biscuit made it across the river! " + g.right + " good jumps."); } }
    else { g.lives--; if (g.lives <= 0) return finish(g, ev, "Splash! Out of tries. Biscuit made " + g.step + " of " + g.total + " jumps."); ev.push(sayEv(g.lives + (g.lives === 1 ? " try" : " tries") + " left.", null, false)); }
  } else if (g.n >= g.total) return finish(g, ev, "You got " + g.right + " out of " + g.total + ". " + g.score + " points.");
  return ev;
}
function finish(g, ev, summary) {
  g.over = true; g.phase = "over"; g.btnVer++;
  if (g.id === "spin") { const need = g.level === 0 ? [2, 4, 6] : [4, 8, 12]; g.stars = g.right >= need[2] ? 3 : g.right >= need[1] ? 2 : g.right >= need[0] ? 1 : 0; }
  else if (g.id === "echo") { const need = g.level === 0 ? [2, 3, 4] : [3, 5, 7]; g.stars = g.best >= need[2] ? 3 : g.best >= need[1] ? 2 : g.best >= need[0] ? 1 : 0; }
  else if (g.id === "stones") g.stars = g.won ? Math.max(1, g.lives) : g.step >= 4 ? 1 : 0;
  else { const p = g.right / g.total; g.stars = p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0; }
  g.summary = summary + " " + (g.stars ? g.stars + " star" + (g.stars === 1 ? "" : "s") + "!" : "Keep practicing!");
  ev.push(sayEv(g.summary, g.teacher, false));
  return ev;
}
// ---- True or False Speed Spin ------------------------------------------------------------------
function spinNext(g) {
  const lv = g.level, r = g.rng;
  // With no timer, the game is 20 statements instead of a countdown.
  if (g.opts.timer === false && g.n >= 20) return finish(g, [], "You answered " + g.right + " of 20 right. " + g.score + " points.");
  const q = lv === 0 ? genTrueFalse(r, -1) : r() < 0.3 ? tallTale(r, Math.min(3, lv - 1)) : genTrueFalse(r, Math.min(3, lv - 1));
  g.q = q; g.n++; g.phase = "play"; g.btnVer++;
  return [sayEv(q.ask.replace(/^True or false\? /, ""), "zuzu")];
}
// ---- Pip's Echo --------------------------------------------------------------------------------
var ECHO_NOTES = { left: ["note_c", -0.8], up: ["note_g", 0], right: ["note_e", 0.8], down: ["note_c2", 0] };
function echoGrow(g) {
  g.seq.push(Math.floor(g.rng() * g.dirs.length));
  if (g.seq.length === 1 && g.level >= 2) g.seq.push(Math.floor(g.rng() * g.dirs.length));
  return echoPlay(g, "Listen: " + g.seq.length + " note" + (g.seq.length === 1 ? "" : "s") + ".");
}
function echoPlay(g, text) {
  g.phase = "listen"; g.playIdx = -1; g.wait = speakTime(g, text); g.input = 0; g.btnVer++;
  return [sayEv(text, "pip")];
}
// ---- Shared ------------------------------------------------------------------------------------
function arcadeTick(g, dt) {
  const ev = [];
  if (g.over) return ev;
  g.flash = Math.max(0, g.flash - dt);
  if (g.id === "echo" && g.lit >= 0) { g.litT -= dt; if (g.litT <= 0) g.lit = -1; }
  if (g.id === "spin" && g.phase !== "intro" && g.opts.timer !== false) {
    const before = g.timeLeft; g.timeLeft -= dt;
    if (before > 10 && g.timeLeft <= 10) ev.push(sndEv("tick"), sayEv("Ten seconds left!", null, false));
    if (g.timeLeft <= 0) return finish(g, ev, "Time's up! You answered " + g.right + " right, out of " + (g.n - (g.phase === "play" ? 1 : 0)) + ". " + g.score + " points.");
  }
  if (g.wait > 0) { g.wait -= dt; if (g.wait > 0) return ev; }
  if (g.phase === "intro") {
    if (g.id === "spin") return spinNext(g);
    if (g.id === "echo") return echoGrow(g);
    return roundStart(g);
  }
  if (g.phase === "after") return g.id === "spin" ? spinNext(g) : roundStart(g);
  if (g.id === "echo" && g.phase === "listen") {
    g.playIdx++;
    if (g.playIdx >= g.seq.length) { g.phase = "repeat"; g.btnVer++; return [sayEv("Your turn!", "pip", false)]; }
    const d = g.dirs[g.seq[g.playIdx]], n = ECHO_NOTES[d];
    g.lit = ["left", "up", "right", "down"].indexOf(d); g.litT = ECHO_GAP[g.level] * 0.7; g.wait = ECHO_GAP[g.level];
    return [sndEv(n[0], n[1])];
  }
  if (g.phase === "ask" && (g.id === "catch" || g.id === "stones" || g.id === "balloons")) {
    g.phase = "go"; g.t = 0;
    return [sndEv(g.id === "balloons" ? "sparkle" : "click")];
  }
  if (g.phase === "go") {
    const prev = g.t; g.t += dt;
    if (g.id === "catch") {
      // With no timer, the answers stop just above the basket and wait for you.
      const y = Math.min(g.opts.timer === false ? 0.85 : 1, g.t / g.limit); for (const it of g.items) it.y = y;
      // A soft tick each second, from the lane under your basket.
      if (Math.floor(g.t) !== Math.floor(prev) && y < 0.85) ev.push(sndEv("click", LANE_PAN[g.lane]));
      if (y >= 1) return catchNow(g, ev);
      if (g.opts.timer === false && y >= 0.85 && prev < g.limit * 0.85) ev.push(sayEv("The answers are waiting. Press Down to catch.", null, false));
    } else if (g.limit) {
      if (g.limit - g.t <= 3 && g.limit - prev > 3) ev.push(sndEv("tick"), sayEv("Hurry!", null, false));
      if (g.t >= g.limit) return roundEnd(g, false, ev, g.id === "balloons" ? "The balloons floated away!" : "Too slow! Splash!");
    }
  }
  return ev;
}
function catchNow(g, ev) {
  const it = g.items.find(x => x.lane === g.lane);
  const ok = !!(it && it.right);
  if (ok) { g.score += 1 + (g.t < g.limit * 0.6 ? 1 : 0); ev.push(sndEv("right", LANE_PAN[g.lane])); }
  return roundEnd(g, ok, ev, it ? "You caught " + it.label + "." : "Your basket was empty.");
}
function arcadeKey(g, a) {
  const ev = [];
  if (g.over) return ev;
  if (a === "status") return [sayEv(arcadeStatus(g), null)];
  if (a === "repeat") {
    if (g.id === "spin" && g.q) return [sayEv(g.q.ask.replace(/^True or false\? /, ""), "zuzu")];
    if (g.id === "echo") return g.phase === "repeat" ? echoPlay(g, "Listen again.") : ev;
    if (g.q && (g.phase === "ask" || g.phase === "go")) return [sayEv(g.q.ask + " " + (g.id === "balloons" ? g.items.map((it, i) => (i + 1) + ": " + it.label + ".").join(" ") : laneList(g)), g.q.from || g.teacher)];
    return ev;
  }
  if (g.phase === "intro") { g.wait = 0; return ev; }
  if (g.id === "catch" && (g.phase === "ask" || g.phase === "go")) {
    if (a === "left" || a === "right") {
      const nl = Math.max(0, Math.min(2, g.lane + (a === "left" ? -1 : 1)));
      if (nl === g.lane) return [sndEv("bump", LANE_PAN[g.lane])];
      g.lane = nl; g.btnVer++;
      const it = g.items.find(x => x.lane === nl);
      return [sndEv("flip", LANE_PAN[nl]), sayEv(cap(LANE_NAMES[nl]) + ": " + (it ? it.label : "nothing here"), null)];
    }
    if (a === "down") return catchNow(g, ev);
  }
  if (g.id === "stones" && (g.phase === "ask" || g.phase === "go")) {
    const lane = { left: 0, up: 1, right: 2 }[a];
    if (lane === undefined) return ev;
    const it = g.items.find(x => x.lane === lane);
    if (!it) return [sndEv("bump", LANE_PAN[lane]), sayEv("No stone there.", null)];
    g.lane = lane; g.flash = 0.6;
    if (it.right) { g.score += 1 + (g.limit && g.t < g.limit * 0.5 ? 1 : 0); ev.push(sndEv("boing", LANE_PAN[lane])); }
    return roundEnd(g, it.right, ev, "Biscuit jumped to " + it.label + ".");
  }
  if (g.id === "balloons" && (g.phase === "ask" || g.phase === "go") && /^[1-4]$/.test(a)) {
    const i = parseInt(a, 10) - 1, it = g.items[i];
    if (!it) return ev;
    it.popped = true; g.flash = 0.5;
    ev.push(sndEv("pop", (it.x - 0.5) * 1.6));
    if (it.right) g.score += 1 + (g.limit && g.t < g.limit * 0.5 ? 1 : 0) + (g.limit ? 0 : 1);
    return roundEnd(g, it.right, ev, "Pop! That was " + it.label + ".");
  }
  if (g.id === "spin" && g.phase === "play" && (a === "t" || a === "f")) {
    const ok = (a === "t") === (g.q.answer === 0);
    if (ok) { g.right++; g.streak++; g.score += g.streak >= 3 ? 2 : 1; ev.push(sndEv(g.streak >= 3 ? "streak" : "right")); }
    else { g.streak = 0; ev.push(sndEv("wrong"), sayEv(g.q.answer === 0 ? "That was true." : "That was false." + (g.q.explain ? " " + g.q.explain : ""), "zuzu")); }
    g.phase = "after"; g.wait = ok ? 0.5 : (g.opts.voice ? 2.5 : 1); g.btnVer++;
    return ev;
  }
  if (g.id === "echo" && g.phase === "repeat") {
    const di = g.dirs.indexOf(a);
    if (di < 0) return ev;
    const n = ECHO_NOTES[a]; g.lit = ["left", "up", "right", "down"].indexOf(a); g.litT = 0.35;
    ev.push(sndEv(n[0], n[1]));
    if (g.seq[g.input] === di) {
      g.input++;
      if (g.input >= g.seq.length) {
        g.best = Math.max(g.best, g.seq.length); g.score = g.best;
        if (g.seq.length >= 12) { g.won = true; return finish(g, ev.concat([sndEv("fanfare")]), "Wow! You echoed all 12 notes!"); }
        g.phase = "after-echo"; g.wait = 0; ev.push(sndEv("right"));
        return ev.concat(echoGrow(g).map(e => (e.say ? Object.assign(e, { say: "Great! " + e.say }) : e)));
      }
      return ev;
    }
    g.lives--; ev.push(sndEv("wrong"));
    if (g.lives <= 0) return finish(g, ev, "Oops, that note was different. Your longest tune was " + g.best + " note" + (g.best === 1 ? "" : "s") + ".");
    return ev.concat(echoPlay(g, "Oops, not that one. " + g.lives + (g.lives === 1 ? " try" : " tries") + " left. Listen again."));
  }
  return ev;
}
function arcadeStatus(g) {
  if (g.id === "spin") return g.right + " right, " + g.score + " points, " + (g.opts.timer === false ? "statement " + g.n + " of 20." : Math.max(0, Math.ceil(g.timeLeft)) + " seconds left.");
  if (g.id === "echo") return "Longest tune: " + g.best + " notes. " + g.lives + (g.lives === 1 ? " try" : " tries") + " left.";
  if (g.id === "stones") return g.step + " of " + g.total + " jumps. " + g.lives + (g.lives === 1 ? " try" : " tries") + " left. " + g.score + " points.";
  return "Question " + g.n + " of " + g.total + ". " + g.right + " right, " + g.score + " points." + (g.id === "catch" ? " Your basket is in the " + LANE_NAMES[g.lane] + " lane." : "");
}
// The on-screen buttons. Their order stays the same for the whole game.
function arcadeButtons(g) {
  const lab = lane => { const it = g.items && g.items.find(x => x.lane === lane); return it && (g.phase === "ask" || g.phase === "go") ? ": " + it.label : ""; };
  if (g.id === "catch") return [{ action: "left", label: "Move left" }, { action: "down", label: "Catch now" + lab(g.lane) }, { action: "right", label: "Move right" }];
  if (g.id === "stones") return [{ action: "left", label: "Left stone" + lab(0) }, { action: "up", label: "Middle stone" + lab(1) }, { action: "right", label: "Right stone" + lab(2) }];
  if (g.id === "balloons") return [0, 1, 2, 3].map(i => ({ action: String(i + 1), label: "Balloon " + (i + 1) + (g.items && g.items[i] && (g.phase === "ask" || g.phase === "go") ? ": " + g.items[i].label : "") }));
  if (g.id === "spin") return [{ action: "t", label: "T, True" }, { action: "f", label: "F, False" }];
  return g.dirs.map(d => ({ action: d, label: cap(d) + " note" }));
}
// ---- Pictures -----------------------------------------------------------------------------------
function arcadeDraw(g, p, w, h, contrast) {
  const ink = contrast ? WHITE : INK;
  const sky = contrast ? BLACK : g.id === "stones" ? [0.6, 0.85, 0.95] : g.id === "echo" ? [0.2, 0.15, 0.35] : g.id === "spin" ? [1, 0.93, 0.75] : [0.75, 0.9, 1];
  p.rect(0, 0, w, h, sky);
  const fit = (s, maxW, size) => Math.max(10, Math.min(size, maxW / Math.max(1, s.length) * 1.7));
  const title = g.q && g.id !== "echo" ? (g.id === "spin" ? g.q.ask.replace(/^True or false\? /, "") : g.q.ask) : "";
  if (title) p.text(title.length > 80 ? title.slice(0, 77) + "..." : title, w / 2, 26, fit(title.slice(0, 80), w - 20, 20), ink, "center");
  if (g.id === "catch" && g.items) {
    for (let l = 1; l < 3; l++) p.line(l * w / 3, 40, l * w / 3, h, contrast ? [0.4, 0.4, 0.4] : [0.6, 0.75, 0.9], 2);
    for (const it of g.items) { const x = (it.lane + 0.5) * w / 3, y = 60 + it.y * (h - 140); p.circle(x, y, 34, contrast ? [0.3, 0.3, 0] : [1, 0.95, 0.6]); p.text(it.label, x, y + 6, fit(it.label, 64, 18), ink, "center"); }
    const bx = (g.lane + 0.5) * w / 3;
    p.poly([[bx - 55, h - 60], [bx + 55, h - 60], [bx + 40, h - 15], [bx - 40, h - 15]], [0.75, 0.5, 0.25]); p.line(bx - 50, h - 48, bx + 50, h - 48, [0.55, 0.35, 0.15], 3);
    PORTRAITS.jasper(p, bx + 80 > w ? bx - 80 : bx + 80, h - 45, 0.32);
  } else if (g.id === "balloons" && g.items) {
    const rise = g.phase === "go" && g.limit ? Math.min(1, g.t / g.limit) : 0;
    g.items.forEach((it, i) => { if (it.popped && g.flash <= 0) return; const x = it.x * w, y = h - 70 - rise * (h - 150);
      const cols = [[0.95, 0.3, 0.5], [0.3, 0.6, 0.95], [0.4, 0.8, 0.3], [1, 0.7, 0.1]];
      if (it.popped) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.line(x + Math.cos(a) * 20, y + Math.sin(a) * 20, x + Math.cos(a) * 45, y + Math.sin(a) * 45, cols[i], 4); } return; }
      p.line(x, y + 42, x, y + 90, ink, 1.5); p.circle(x, y, 42, cols[i]); p.text(String(i + 1), x, y - 14, 18, WHITE, "center"); p.text(it.label, x, y + 12, fit(it.label, 76, 17), WHITE, "center"); });
  } else if (g.id === "stones") {
    p.rect(0, h * 0.35, w, h * 0.5, contrast ? [0, 0, 0.3] : [0.25, 0.55, 0.9]);
    p.rect(0, h * 0.85, w, h * 0.15, contrast ? [0.2, 0.2, 0.2] : [0.5, 0.8, 0.4]);
    for (let k = 0; k < g.total; k++) p.circle(20 + k * (w - 40) / (g.total - 1), h * 0.31, 7, k < g.step ? [0.3, 0.8, 0.3] : [0.7, 0.7, 0.7]);
    if (g.items && g.phase !== "over") for (const it of g.items) { const x = (it.lane + 0.5) * w / 3; p.circle(x, h * 0.58, 50, [0.6, 0.6, 0.62]); p.circle(x, h * 0.56, 46, [0.75, 0.75, 0.78]); p.text(it.label, x, h * 0.58, fit(it.label, 84, 18), INK, "center"); }
    PORTRAITS.biscuit(p, (g.lane + 0.5) * w / 3, h * 0.88 - (g.flash > 0 ? 40 : 0), 0.38);
    for (let k = 0; k < g.lives; k++) drawShape(p, "heart", w - 24 - k * 28, h * 0.31, 11, [0.9, 0.2, 0.3]);
  } else if (g.id === "spin") {
    const a = (g.score * 0.6 + (g.timeLeft || 0) * (g.streak >= 3 ? 4 : 1.5)) % (2 * Math.PI);
    for (let k = 0; k < 6; k++) { const r = 30 + k * 12; p.ring(w / 2, h * 0.55, r, [0.75, 0.6, 0.4], 2); p.circle(w / 2 + Math.cos(a + k) * r, h * 0.55 + Math.sin(a + k) * r, 5, [0.6, 0.45, 0.3]); }
    PORTRAITS.zuzu(p, w / 2, h * 0.55, 0.55);
    const frac = Math.max(0, (g.timeLeft || 0) / SPIN_TIME[g.level]);
    if (g.opts.timer !== false) p.rect(20, h - 30, w - 40, 16, [0.85, 0.85, 0.85]); if (g.opts.timer !== false) p.rect(20, h - 30, (w - 40) * frac, 16, frac < 0.2 ? [0.9, 0.2, 0.2] : [0.3, 0.75, 0.3]);
    p.text(g.score + " points", 20, 60, 20, ink, "left"); if (g.streak >= 3) p.text("Double points!", w - 20 - 150, 60, 20, [0.9, 0.3, 0.1], "left");
  } else if (g.id === "echo") {
    const pads = [["left", -1, 0, [0.9, 0.25, 0.3]], ["up", 0, -1, [0.3, 0.75, 0.35]], ["right", 1, 0, [0.3, 0.5, 0.95]], ["down", 0, 1, [1, 0.8, 0.15]]];
    const cx = w / 2, cy = h * 0.55, d = Math.min(w, h) * 0.3, pr = Math.min(42, d * 0.62);
    pads.forEach((pd, i) => { if (g.dirs.indexOf(pd[0]) < 0) return; const lit = g.lit === i; p.circle(cx + pd[1] * d * 1.3, cy + pd[2] * d, pr, lit ? [1, 1, 0.85] : pd[3]); if (lit) p.ring(cx + pd[1] * d * 1.3, cy + pd[2] * d, pr + 7, WHITE, 5); });
    PORTRAITS.pip(p, cx, cy, Math.min(0.4, d / 150));
    p.text((g.phase === "repeat" ? "Your turn! " : "Listen... ") + "Longest: " + g.best, w / 2, 30, 20, WHITE, "center");
  }
  if (g.over) { p.rect(w * 0.15, h * 0.3, w * 0.7, h * 0.4, contrast ? BLACK : [1, 1, 0.9]); p.text("★".repeat(g.stars || 0) || "Good try!", w / 2, h * 0.52, 40, [0.95, 0.65, 0.1], "center"); }
}

// Checks every activity at every level: questions are sound, pairs can be won,
// sounds are made, and the WAV files are 24-bit, 48,000 Hz, stereo.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const W = path.join(__dirname, "..", "www");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(["school.js", "stories.js", "sounds.js"].map(f => fs.readFileSync(path.join(W, f), "utf8")).join("\n;\n") +
  "\n;this.API={SUBJECTS,STORIES,LEVELS,CAST,PAIR_SETS,makeRng,newRound,nextQuestion,answerQuestion,newPairs,flipCard,pairsStars,roundStars,recordResult,newProgress,progressText,PICTURE_WORDS,SOUND_NAMES:SK.SOUND_NAMES,MUSIC_NAMES:SK.MUSIC_NAMES,makeSound:SK.makeSound,makeMusic:SK.makeMusic,wavBytes:SK.wavBytes,findSubject,findActivity};", ctx);
const A = ctx.API; let fails = 0, count = 0, tfCount = 0;
function bad(m) { fails++; console.log("FAIL " + m); }
for (const s of A.SUBJECTS) {
  if (!A.CAST[s.teacher]) bad("no teacher " + s.id);
  for (const a of s.activities) for (let lv = 0; lv < A.LEVELS.length; lv++) {
    const rng = A.makeRng(lv * 1000 + 7);
    if (a.type === "quiz" || a.type === "review") {
      const r = A.newRound(s, a, lv, rng);
      for (let i = 0; i < 300; i++) {
        r.n = 0; const q = A.nextQuestion(r); count++;
        const where = s.id + "/" + a.id + " L" + lv + ": " + q.ask;
        if (!q.ask || /undefined|NaN/.test(q.ask + JSON.stringify(q.choices || []) + (q.explain || ""))) bad("text " + where + " " + JSON.stringify(q));
        if (q.type === "type") { if (!q.answerText) bad("no answer " + where); continue; }
        if (!(q.choices.length >= 2)) bad("few choices " + where + JSON.stringify(q.choices));
        if (q.answer < 0) bad("answer missing " + where);
        if (new Set(q.choices).size !== q.choices.length) bad("dup " + where + JSON.stringify(q.choices));
        if (lv === 0 && !a.adult && q.choices.length !== 2) bad("toddler needs 2 choices " + where + JSON.stringify(q.choices));
        if (s.id === "truth" && !(q.tf && q.choices[0] === "True" && q.choices[1] === "False")) bad("not T or F " + where);
        if (q.tf) tfCount++;
        if (q.pics && !q.choices.every(c => A.PICTURE_WORDS.some(w => w[0] === c))) bad("picture missing " + where);
        const res = A.answerQuestion(r, q.answer); if (!res.right) bad("right not right " + where);
      }
    } else if (a.type === "pairs") {
      for (let t = 0; t < 20; t++) {
        const g = A.newPairs(a.set, lv, A.makeRng(t + lv * 50));
        if (g.cards.length !== g.total * 2) bad("cards " + a.set);
        const seen = {}; let won = false, guard = 0;
        // A player with perfect memory.
        for (let i = 0; i < g.cards.length && !won && guard++ < 400; i++) {
          if (g.cards[i].done) continue;
          const k = g.cards[i].key; const j = g.cards.findIndex((c, x) => x !== i && c.key === k);
          let r1 = A.flipCard(g, i); let r2 = A.flipCard(g, j);
          if (r2.kind === "won") won = true;
          if (r1.kind === "none" || (r2.kind !== "match" && r2.kind !== "won")) bad("pair flow " + a.set + " " + r1.kind + r2.kind);
        }
        if (!won) bad("not won " + a.set + " L" + lv);
        if (A.pairsStars(g) !== 3) bad("stars " + A.pairsStars(g));
      }
    } else if (a.type === "pages") {
      const pages = a.pages(); if (!pages.length || pages.some(p => !p.lines.length)) bad("pages " + a.id);
    }
  }
}
for (const st of A.STORIES) {
  for (const p of st.pages) for (const l of p) if (!A.CAST[l[0]]) bad("speaker " + l[0] + " in " + st.id);
  if (st.questions.length < 3) bad("questions " + st.id);
}
let p = A.newProgress(); const news = A.recordResult(p, "math/quick", 3, "jasper");
if (!news.length) bad("no sticker"); if (A.progressText(p, 1).length < 5) bad("progress text");
// Sounds: every one made, the right format.
for (const n of A.SOUND_NAMES) { const b = A.makeSound(n); let peak = 0; for (const v of b.l) peak = Math.max(peak, Math.abs(v)); if (peak < 0.02) bad("silent sound " + n); }
const t0 = Date.now();
for (const n of A.MUSIC_NAMES) { const b = A.makeMusic(n); let peak = 0; for (const v of b.r) peak = Math.max(peak, Math.abs(v)); if (peak < 0.05) bad("silent tune " + n); }
const w = A.wavBytes(A.makeSound("right")); const v = new DataView(w.buffer);
if (v.getUint16(22, true) !== 2 || v.getUint32(24, true) !== 48000 || v.getUint16(34, true) !== 24) bad("wav format");
if (A.LEVELS.length !== 6 || !/18 and up/.test(A.LEVELS[5].ages) || !/1 to 2/.test(A.LEVELS[0].ages)) bad("levels");
console.log(tfCount + " true or false, " + count + " questions checked, " + A.SOUND_NAMES.length + " sounds, " + A.MUSIC_NAMES.length + " tunes (tunes took " + (Date.now() - t0) + " ms). " + (fails ? fails + " problems." : "All good."));
process.exit(fails ? 1 : 0);

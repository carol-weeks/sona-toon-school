// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone and Windows app on a hidden display: electron tests/web_smoke.js
// Speech is replaced by a list, and all sound is muted.
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.commandLine.appendSwitch("mute-audio");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "toon-")));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 860, show: false });
  const errors = [];
  win.webContents.on("console-message", (e, level, message) => { const m = e.message || message, l = e.level !== undefined ? e.level : level; if (l === "error" || l === 3 || l === "warning" || l === 2) errors.push(m); });
  let out;
  try {
    // TOON_URL tests the page from a web address, the way GitHub Pages serves it.
    if (process.env.TOON_URL) await win.loadURL(process.env.TOON_URL); else await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    out = await win.webContents.executeJavaScript(`(async () => {
      const tick = ms => new Promise(r => setTimeout(r, ms));
      const btns = () => [...document.querySelectorAll("#main button")];
      const go = t => { const b = btns().find(b => b.textContent === t) || btns().find(b => b.textContent.startsWith(t)); if (!b) throw new Error("no button " + t + " on " + document.title); b.click(); };
      const ok = (c, m) => { if (!c) throw new Error(m); };
      const said = []; window.speechSynthesis.speak = u => said.push(u.text); window.speechSynthesis.cancel = () => {};
      const saved = () => JSON.parse(localStorage.getItem("toonschool"));
      go("New player"); const ins = document.querySelectorAll("#main input"); ins[0].value = "Sam"; ins[1].value = ins[2].value = "pw1"; go("Make my player"); await tick(300);
      ok(document.title.startsWith("Sam's School"), "signed in: " + document.title);
      go("Sign out"); go("Sam"); document.querySelector("#main input").value = "wrong"; go("Sign in"); await tick(300);
      ok(document.title.startsWith("Password"), "wrong password refused");
      document.querySelector("#main input").value = "pw1"; go("Sign in"); await tick(300);
      ok(document.title.startsWith("Sam's School"), "signed in again");
      let quizzes = 0, pairGames = 0, pageSets = 0;
      for (const s of SUBJECTS) {
        for (const a of s.activities) {
          go(s.title); ok(document.title.startsWith(s.title), "subject " + s.title);
          go(a.title); await tick(50);
          if (a.type === "quiz" || a.type === "review") {
            for (let i = 0; i < 10; i++) {
              const q = round.q;
              if (q.type === "type") { const t = document.querySelector("#spell"); t.value = q.answerText; go("Check"); }
              else btns()[q.answer].click();
              go(i < 9 ? "Next question" : "See my stars"); await tick(10);
            }
            ok(document.title.startsWith("All done"), "round done " + a.id); quizzes++;
          } else if (a.type === "pairs") {
            const g = pairs;
            for (let i = 0; i < g.cards.length; i++) { if (g.cards[i].done) continue; const j = g.cards.findIndex((c, x) => x !== i && c.key === g.cards[i].key); document.querySelectorAll(".cards button")[i].click(); document.querySelectorAll(".cards button")[j].click(); }
            await tick(2500); ok(document.title.startsWith("All done"), "pairs won " + a.id); pairGames++;
          } else if (a.type === "pages") {
            for (let k = 0; k < 40 && !document.title.startsWith("All done"); k++) { const n = btns().find(b => b.textContent === "Next page" || b.textContent === "Finish"); n.click(); await tick(5); }
            ok(document.title.startsWith("All done"), "pages done " + a.id); pageSets++;
          } else if (a.type === "music") {
            const key = k => { document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); document.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true })); };
            if (a.mode === "song") { ok(document.title.startsWith("Learn a Song"), "song list"); go("Hot Cross Buns"); }
            ok(document.title && mc && document.activeElement.getAttribute("role") === "application", "music area focused for " + a.id);
            if (a.mode === "free") {
              for (const k of "asdfghjkl;wq1z/".split("")) key(k);
              ok(mc.count === 15, "every key played: " + mc.count);
              // A tap, then a finger sliding across the middle row, plays a note for each key.
              const cv = document.querySelector("#mccanvas"), box = cv.getBoundingClientRect(), at = k => mc.rects.find(r => r.k === k);
              const pe = (type, r) => cv.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, clientX: box.left + r.x + r.w / 2, clientY: box.top + r.y + r.h / 2 }));
              const before = mc.count; pe("pointerdown", at("a")); for (const k of "sdfg") pe("pointermove", at(k)); pe("pointerup", at("g"));
              ok(mc.count === before + 5, "swipe across five keys played five notes: " + (mc.count - before));
              pe("pointerdown", at("1")); pe("pointerup", at("1")); ok(mc.count === before + 6, "tap on the drum");
              const nb = buffers["n_piano_60"]; ok(nb && nb.sampleRate === 48000 && nb.numberOfChannels === 2, "piano note 48 kHz stereo");
              key("ArrowDown"); ok(mc.inst === "xylophone", "instrument changed"); key("a"); ok(buffers["n_xylophone_60"], "xylophone note made");
              key("F5"); key("s"); key("d"); key("F5"); ok(mc.rec.length === 2, "recorded");
              for (let i = 0; i < 20; i++) key("g");
              go("Finish"); ok(mc.over, "free play finished");
            } else if (a.mode === "song") { for (let i = 0; i < 60 && !mc.over; i++) key(mc.keys[mc.idx]); ok(mc.over && mc.stars === 3, "song played"); }
            else { for (let i = 0; i < 40 && !mc.over; i++) key(mc.targetKey); ok(mc.over && mc.stars === 3, "copy the note won"); }
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
            if (a.mode === "song") { ok(document.title.startsWith("Learn a Song"), "escape back to songs"); go("Back"); }
            ok(!mc && document.title.startsWith(s.title), "escape leaves music class");
            go("Back to the school menu"); continue;
          } else if (a.type === "arcade") {
            ok(document.title.startsWith(a.title) && arc && arcBtns.length >= 2, "arcade " + a.id);
            for (let k = 0; k < 40 && !arc.over; k++) {
              const g = arc; let key = null;
              if (g.id === "catch" && g.items && g.phase !== "after") { const it = g.items.find(i => i.right); key = it.lane < g.lane ? "ArrowLeft" : it.lane > g.lane ? "ArrowRight" : "ArrowDown"; }
              if (g.id === "stones" && g.items && (g.phase === "ask" || g.phase === "go")) key = ["ArrowLeft", "ArrowUp", "ArrowRight"][g.items.find(i => i.right).lane];
              if (g.id === "balloons" && g.items && (g.phase === "ask" || g.phase === "go")) arcBtns[g.items.findIndex(i => i.right)].click();
              if (g.id === "spin" && g.phase === "play") key = g.q.answer === 0 ? "t" : "f";
              if (g.id === "echo" && g.phase === "repeat") key = { left: "ArrowLeft", up: "ArrowUp", right: "ArrowRight", down: "ArrowDown" }[g.dirs[g.seq[g.input]]];
              if (g.phase === "intro") arcAction("down");
              if (key) document.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true }));
              await tick(120);
            }
            ok(arc && arc.right + (arc.best || 0) >= 1, "arcade played " + a.id + ": " + JSON.stringify({ right: arc && arc.right, phase: arc && arc.phase }));
            ok(document.querySelector("#arc").width > 0, "arcade picture");
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
            ok(!arc && document.title.startsWith(s.title), "escape leaves the arcade");
            go("Back to the school menu"); continue;
          } else if (a.type === "stories") {
            for (const st of STORIES) {
              go(st.title);
              for (let k = 0; k < 10 && !round; k++) { const n = btns().find(b => b.textContent === "Next page" || b.textContent === "Answer questions"); n.click(); await tick(5); }
              for (let i = 0; i < 3; i++) { btns()[round.q.answer].click(); go(i < 2 ? "Next question" : "See my stars"); }
              ok(document.title.startsWith("All done"), "story " + st.id); go("Play again");
            }
            go("Back");
          }
          if (document.title.startsWith("All done")) go("The school menu"); else go("Back to the school menu");
        }
      }
      const u = saved().users.Sam;
      ok(u.progress.stars > 50 && u.progress.stickers.length >= 12 && u.progress.stories.length === STORIES.length, "progress saved: " + JSON.stringify(u.progress).slice(0, 200));
      go("Settings"); const sel = document.querySelector("#s_level"); sel.value = "0"; sel.dispatchEvent(new Event("change")); go("Back");
      ok(saved().users.Sam.settings.level === 0, "level saved");
      // Baby and Toddler: two choices. True or False: the T key answers.
      go("True or False"); go("T or F Quick Facts");
      ok(btns()[0].textContent === "T. True" && btns()[1].textContent === "F. False", "T and F buttons");
      for (let i = 0; i < 10; i++) {
        ok(round.q.choices.length === 2, "two choices for toddlers");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: round.q.answer === 0 ? "t" : "f", bubbles: true }));
        ok(answered, "T or F key answered");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "n", bubbles: true }));
      }
      ok(document.title.startsWith("All done") && document.body.textContent.includes("10 out of 10"), "true or false by keys: " + document.body.textContent.slice(0, 120));
      go("The school menu");
      go("Picture Words"); go("Find the Picture"); ok(document.querySelectorAll("#main button canvas.wordpic").length === 2, "picture buttons for toddlers"); go("Back to menu"); go("Back to the school menu");
      go("Math"); go("Carrot Quick Math"); ok(round.q.choices.length === 2, "toddler math"); go("Back to menu"); go("Back to the school menu");
      go("Sign in and save progress"); ok(document.body.textContent.includes("signed in as Sam"), "account page"); go("Save now"); go("Back");
      go("Settings"); const tm = document.querySelector("#s_timers"); tm.checked = false; tm.dispatchEvent(new Event("change")); go("Back");
      ok(saved().users.Sam.settings.timers === false, "timer setting saved");
      go("Learning Arcade"); go("Balloon Pop"); for (let k = 0; k < 40 && arc.phase !== "go"; k++) { arcAction("down"); await tick(100); } ok(arc.limit === 0, "no timer in Balloon Pop"); go("Back to menu"); go("Back to the school menu");
      go("My stars and stickers"); ok(document.body.textContent.includes("Trophies"), "progress page"); go("Back");
      go("Help"); ok(document.body.textContent.includes("MATCHING PAIRS"), "help"); go("Back");
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); ok(document.title.startsWith("Who is learning"), "escape signs out to the start");
      for (let k = 0; k < 40 && !buffers["m:title"]; k++) await tick(250);
      ok(buffers["m:title"] && buffers["m:title"].numberOfChannels === 2 && buffers["m:title"].sampleRate === 48000, "theme tune made in the background, stereo 48 kHz");
      return "OK: " + quizzes + " quizzes, " + pairGames + " pair games, " + pageSets + " page sets, " + STORIES.length + " stories; stars " + u.progress.stars + ", trophies " + u.progress.trophies.join(", ") + "; " + said.length + " messages spoken";
    })()`);
  } catch (e) { out = "FAIL " + e.message; }
  console.log(out);
  if (errors.length) console.log("Console problems:\n" + errors.join("\n"));
  app.exit(out.startsWith("OK") && !errors.length ? 0 : 1);
});

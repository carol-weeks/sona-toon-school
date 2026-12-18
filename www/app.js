// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School for phones (Android) and Windows. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The lessons, sounds and pictures are the same files the Linux app uses.
"use strict";
const NAME = "Sona Toon School";
const $ = id => document.getElementById(id);
const native = window.AppNative || null;
const KEY = "toonschool";
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.users) return v; } catch (e) { /* none yet */ } return { last: null, users: {} }; }
const P = load();
function persist() { if (!user) return; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { say("Could not save. The storage for this app may be full.", true); } }
const DEFAULTS = { speech: true, voices: true, rate: 1, sounds: true, effectsVolume: 90, music: true, musicVolume: 30, level: 2, contrast: false, big: false, pictures: true, levels5: true, timers: true };
function fillSettings(s) {
  s = s || {};
  // Version 1.0 had four levels; 1.1 added Baby and Toddler first, so older levels move up one.
  if (s.level !== undefined && !s.levels5) s.level++;
  s.levels5 = true;
  for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
  s.level = Math.max(0, Math.min(LEVELS.length - 1, s.level | 0));
  return s;
}
let user = null, signedIn = false, S = fillSettings({}), guest = newProgress();
const prof = () => user ? P.users[user] : null;
function progress() { const p = prof(); if (!p) return guest; p.progress = fixProgress(p.progress); return p.progress; }
async function hashPin(pin, salt) {
  const text = salt + ":" + pin;
  if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return "f" + h.toString(16);
}
const rng = makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0);

// ---- Speech: the device's voice speaks every instruction (unless turned off in Settings).
let lastText = "", lastWho = null, alt = false;
function speakOne(text, urgent, who) {
  if (!S.speech) return;
  const c = who && S.voices ? CAST[who] : null;
  const rate = S.rate * (c ? c.rate : 1), pitch = Math.max(0.4, Math.min(2, 1 + (c ? c.pitch : 0) / 110));
  if (native && native.speakAs) native.speakAs(text, rate, pitch, "", !!urgent);
  else if (native && native.speak) native.speak(text, rate, !!urgent);
  else if (window.speechSynthesis) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = rate; u.pitch = pitch; u.lang = "en-US"; speechSynthesis.speak(u); }
}
function say(text, urgent, who) {
  if (!text) return;
  lastText = text; lastWho = who; alt = !alt;
  $("status").textContent = text + (alt ? "" : " ");
  speakOne(text, urgent, who);
}
function sayLines(lines) { lines.forEach((l, i) => speakOne(l[1], i === 0, l[0])); lastText = lines.map(l => l[1]).join(" "); $("status").textContent = lastText; }
function hush() { if (native && native.stop) native.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); }

// ---- Sound: effects made at the start; tunes made in the background (a Web Worker).
let ac = null; const buffers = {}; let musicSrc = null, musicGain = null, song = null; const pending = {};
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SK.SOUND_RATE }); } catch (e) { try { ac = new AudioContext(); } catch (e2) { ac = null; } } }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
function toBuffer(b) { const a = audio(); if (!a) return null; const buf = a.createBuffer(2, b.l.length, SK.SOUND_RATE); buf.copyToChannel(b.l, 0); buf.copyToChannel(b.r, 1); return buf; }
let worker = null;
try {
  const src = "var SKIT=(" + SonaSoundKit.toString() + ")();onmessage=function(e){var b=SKIT.makeMusic(e.data);postMessage({name:e.data,l:b.l,r:b.r},[b.l.buffer,b.r.buffer]);};";
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
  worker.onmessage = e => { buffers["m:" + e.data.name] = toBuffer(e.data); delete pending[e.data.name]; if (song === e.data.name) { song = null; music(e.data.name); } };
} catch (e) { worker = null; }
function play(name, pan, vol) {
  if (!S.sounds) return; const a = audio(); if (!a) return;
  if (!buffers[name]) buffers[name] = toBuffer(SK.makeSound(name));
  if (!buffers[name]) return;
  const src = a.createBufferSource(); src.buffer = buffers[name];
  const g = a.createGain(); g.gain.value = (vol === undefined ? 1 : vol) * S.effectsVolume / 100;
  let node = src.connect(g);
  if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node = node.connect(p); }
  node.connect(a.destination); src.start();
}
function stopMusic() { if (musicSrc) { try { musicSrc.stop(); } catch (e) { /* already stopped */ } musicSrc = null; } }
function music(name) {
  if (song === name && musicSrc) return;
  stopMusic(); song = name;
  if (!name || !S.music) return;
  const a = audio(); if (!a) return;
  const b = buffers["m:" + name];
  if (!b) {
    if (worker) { if (!pending[name]) { pending[name] = 1; worker.postMessage(name); } }
    else setTimeout(() => { if (song === name) { buffers["m:" + name] = toBuffer(SK.makeMusic(name)); song = null; music(name); } }, 400);
    return;
  }
  musicSrc = a.createBufferSource(); musicSrc.buffer = b; musicSrc.loop = true;
  musicGain = a.createGain(); musicGain.gain.value = S.musicVolume / 100;
  musicSrc.connect(musicGain).connect(a.destination); musicSrc.start();
}
function refreshMusic() { const s = song; stopMusic(); song = null; music(s); }

// ---- Pictures (only for sighted players; screen readers skip the canvas).
let scene = { teacher: null, pic: null };
function canvasPen(c) {
  const col = a => "rgb(" + a.map(v => Math.round(v * 255)).join(",") + ")";
  return {
    rect(x, y, w, h, a) { c.fillStyle = col(a); c.fillRect(x, y, w, h); },
    circle(x, y, r, a) { c.fillStyle = col(a); c.beginPath(); c.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); c.fill(); },
    ring(x, y, r, a, w) { c.strokeStyle = col(a); c.lineWidth = w || 2; c.beginPath(); c.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); c.stroke(); },
    line(x1, y1, x2, y2, a, w) { c.strokeStyle = col(a); c.lineWidth = w || 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); },
    poly(pts, a) { c.fillStyle = col(a); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); },
    text(s, x, y, size, a, align) { c.fillStyle = col(a); c.font = "bold " + Math.max(8, size) + "px sans-serif"; c.textAlign = align === "center" ? "center" : "left"; c.fillText(s, x, y); }
  };
}
function draw() {
  const cv = $("pic"); if (!S.pictures) return;
  const w = cv.clientWidth || 900, h = Math.round(Math.min(260, w * 0.36));
  const r = window.devicePixelRatio || 1;
  cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.height = h + "px";
  const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0);
  drawScene(canvasPen(c), w, h, scene, S.contrast);
}
function setScene(teacher, pic) { scene = { teacher: teacher, pic: pic || null }; draw(); }
window.addEventListener("resize", draw);
function applyLooks() {
  document.body.classList.toggle("contrast", !!S.contrast);
  document.body.classList.toggle("big", !!S.big);
  document.body.classList.toggle("nopic", !S.pictures);
  draw();
}

// ---- Building pages -------------------------------------------------------------------
let backFn = null, pageId = "";
function el(tag, props, kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { if (k === "text") e.textContent = props[k]; else if (k === "cls") e.className = props[k]; else if (k.startsWith("on")) e.addEventListener(k.slice(2), props[k]); else e.setAttribute(k, props[k]); }
  for (const kid of kids || []) if (kid) e.appendChild(kid);
  return e;
}
function btn(label, fn, desc, aria) {
  const b = el("button", { type: "button", text: label });
  if (aria || desc) b.setAttribute("aria-label", (aria || label) + (desc ? ". " + desc : ""));
  b.addEventListener("click", () => { audio(); play("click", 0, 0.5); fn(); });
  return b;
}
function page(id, title, kids, focus, back) {
  pageId = id; backFn = back || null;
  if (id !== "arcade") stopArcade();
  if (id !== "piano") stopMusicClass();
  // The arcade has its own big picture, so the scene at the top is hidden there.
  document.body.classList.toggle("arcading", id === "arcade");
  document.body.classList.toggle("piano", id === "piano");
  const m = $("main"); m.innerHTML = "";
  const h = el("h1", { text: title, tabindex: "-1" });
  m.appendChild(h); for (const k of kids) if (k) m.appendChild(k);
  document.title = title + " - " + NAME;
  (focus || h).focus();
  window.scrollTo(0, 0);
}
const p_ = text => el("p", { text: text });

// ---- Sign in ----------------------------------------------------------------------------
function signInPage(first) {
  user = null; signedIn = false; round = null; pairs = null;
  music("title"); setScene("patch", { kind: "cast", value: "button" });
  const names = Object.keys(P.users).sort((a, b) => (b === P.last) - (a === P.last) || a.localeCompare(b));
  const people = names.map(n => btn(n, () => signIn(n), (P.users[n].salt ? "Has a password. " : "") + "Stars: " + fixProgress(P.users[n].progress).stars, "Play as " + n));
  const fresh = btn("New player", newPlayerPage, "Make a player to save your stars, stickers and level");
  page("signin", "Who is learning today?", [p_(names.length ? "Choose your name. Your stars, stickers, level and settings are saved for you." : "Make a new player to save your stars and stickers, or play as a guest."),
    ...people, fresh, btn("Play as a guest", () => useProfile(null), "Nothing is saved"), btn("Help", () => helpPage(() => signInPage()))], people[0] || fresh);
  say((first ? "Welcome to " + NAME + "! " : "") + "Who is learning today? Choose your name, make a new player, or play as a guest.", true, "narrator");
}
function signIn(n) {
  const u = P.users[n];
  if (!u.salt) { useProfile(n); return; }
  const inp = el("input", { type: "password", id: "pw", autocomplete: "current-password" });
  const go = async () => { if (await hashPin(inp.value, u.salt) === u.hash) useProfile(n); else { play("wrong"); say("That password is not right. Try again.", true); inp.value = ""; inp.focus(); } };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  page("password", "Password for " + n, [el("label", { for: "pw", text: "Password" }), inp, btn("Sign in", go), btn("Back", () => signInPage())], inp, () => signInPage());
  say("Type the password for " + n + ", then press Sign in.", true, "narrator");
}
function newPlayerPage(keepGuest) {
  const name = el("input", { type: "text", id: "nm", maxlength: "30", autocomplete: "off" });
  const pw = el("input", { type: "password", id: "p1", autocomplete: "new-password" }), pw2 = el("input", { type: "password", id: "p2", autocomplete: "new-password" });
  const lv = el("select", { id: "lv" }); LEVELS.forEach((L, i) => { const o = el("option", { value: String(i), text: L.name + ", " + L.ages }); if (i === 2) o.selected = true; lv.appendChild(o); });
  const make = btn("Make my player", async () => {
    const n = name.value.trim(); let err = "";
    if (!n) err = "Type your name first.";
    else if (Object.keys(P.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a player called " + n + ".";
    else if (pw.value !== pw2.value) err = "The two passwords are not the same.";
    if (err) { play("wrong"); say(err, true); return; }
    const salt = pw.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : "";
    const st = fillSettings({}); st.level = parseInt(lv.value, 10);
    // A guest who makes a player keeps the stars they already earned.
    const keep = keepGuest && !user ? guest : newProgress();
    P.users[n] = { salt: salt, hash: salt ? await hashPin(pw.value, salt) : "", settings: st, progress: keep };
    user = n; persist(); useProfile(n, true);
  });
  page("newplayer", "New player", [el("label", { for: "nm", text: "Your name" }), name, el("label", { for: "p1", text: "Password (you can leave it empty)" }), pw,
    el("label", { for: "p2", text: "Type the password again" }), pw2, el("label", { for: "lv", text: "Level" }), lv, make, btn("Back", () => signInPage())], name, () => signInPage());
  say("Let's make your player. Type your name. A password is only needed if you want one. Then choose your level and press Make my player.", true, "narrator");
}
function useProfile(n, fresh) {
  user = n; signedIn = true;
  if (n) { const u = P.users[n]; u.settings = fillSettings(u.settings); u.progress = fixProgress(u.progress); S = u.settings; P.last = n; persist(); }
  else { S = fillSettings({}); guest = newProgress(); }
  applyLooks(); refreshMusic(); play("hello");
  homePage(n ? (fresh ? "Welcome, " + n + "! Your player is ready." : "Welcome back, " + n + "!") : "Hi there, guest! Your stars won't be saved.");
}

// ---- Menus -------------------------------------------------------------------------------
let sub = null, act = null, round = null, pairs = null, answered = false;
function homePage(greet) {
  round = null; pairs = null;
  music("title"); setScene("pip", { kind: "cast", value: "jasper" });
  const p = progress(), L = LEVELS[S.level];
  const kids = [p_("Level: " + L.name + ", " + L.ages + ". Stars: " + p.stars + ".")];
  let focus = null;
  if (p.last) { const s = findSubject(p.last.sub), a = s && findActivity(s.id, p.last.act); if (a) { focus = btn("Continue: " + a.title, () => startActivity(s, a), "Where you left off"); kids.push(focus); } }
  const subs = SUBJECTS.map(s => btn(s.title, () => subjectPage(s), "With " + CAST[s.teacher].full));
  kids.push(...subs, btn("Sign in and save progress", accountPage, user ? "Signed in as " + user : "Playing as a guest"), btn("My stars and stickers", progressPage), btn("Settings", settingsPage), btn("Help", () => helpPage(() => homePage())), btn(user ? "Sign out" : "Sign in", () => signInPage()));
  page("home", user ? user + "'s School" : "Toon School", kids, focus || subs[0], () => signInPage());
  say((greet ? greet + " " : "") + "This is the school menu. Pick a subject to learn with a cartoon teacher. There are " + SUBJECTS.length + " subjects." + (p.last ? " Or choose Continue to go back where you left off." : "") + " You have " + p.stars + " stars.", true, "narrator");
}
function subjectPage(s) {
  sub = s; round = null; pairs = null;
  const t = CAST[s.teacher];
  music(s.music); play(t.call || "sparkle"); setScene(s.teacher, null);
  const p = progress();
  const acts = s.activities.map(a => { const b = p.best[s.id + "/" + a.id]; return btn(a.title, () => startActivity(s, a), b !== undefined ? "Best: " + b + " star" + (b === 1 ? "" : "s") : "Not played yet"); });
  page("subject", s.title + " with " + t.name, [p_(t.hello), ...acts, btn("Back to the school menu", () => homePage())], acts[0], () => homePage());
  say(t.hello + " Choose an activity: " + s.activities.map(a => a.title).join(", ") + ".", true, s.teacher);
}
const q_tf = a => a.id === "tf" || a.id === "truth";
function startActivity(s, a) {
  sub = s; act = a;
  const p = progress(); p.last = { sub: s.id, act: a.id }; persist();
  if (a.type === "quiz" || a.type === "review") { round = newRound(s, a, S.level, rng); askNext((a.type === "review" ? "Zuzu spins questions from every subject! Answer fast for a speedy bonus. " : "Let's play " + a.title + "! ") + (q_tf(a) ? "Ten questions. Press T for true or F for false." : "Ten questions.")); }
  else if (a.type === "pairs") startPairs();
  else if (a.type === "pages") startPages(a.pages(), 0, null);
  else if (a.type === "stories") storiesPage();
  else if (a.type === "arcade") startArcade();
  else if (a.type === "music") { if (a.mode === "song") songsPage(); else startMusicClass(0); }
}

// ---- Quizzes -------------------------------------------------------------------------------
function choiceSpeech(q, c) {
  if (q.spellChoices) return c + ", spelled " + c.toUpperCase().split("").join(", ");
  if (q.letters && c.length === 1) return (c === c.toUpperCase() ? "capital " : "small ") + c.toUpperCase();
  return c;
}
let listenGen = 0;
function playListen(q, delay) { const g = ++listenGen; for (const [snd, ms] of q.listen) setTimeout(() => { if (g === listenGen) play(snd); }, (delay || 300) + ms); }
function speakQuestion(intro) {
  const q = round.q, who = q.from || round.teacher;
  let text = (intro ? intro + " " : "") + "Question " + round.n + ". " + q.ask;
  if (q.tf) text += " Press T for true, or F for false.";
  else if (q.type !== "type") text += " " + q.choices.map((c, i) => (i + 1) + ": " + choiceSpeech(q, c) + ".").join(" ");
  say(text, true, who);
  if (q.listen) playListen(q, Math.min(9000, 1500 + q.ask.length * 55));
}
let choiceBtns = [], typeBox = null, nextSlot = null;
function askNext(intro) {
  const q = nextQuestion(round); answered = false;
  setScene(q.from || round.teacher, S.pictures ? q.pic : null);
  const kids = [el("p", { cls: "question", text: "Question " + round.n + " of " + round.total + ". " + q.ask })];
  choiceBtns = []; typeBox = null; let focus = null;
  if (q.type === "type") {
    typeBox = el("input", { type: "text", id: "spell", autocomplete: "off", autocapitalize: "none", spellcheck: "false" });
    typeBox.addEventListener("keydown", e => { if (e.key === "Enter") answer(-1, typeBox.value); });
    kids.push(el("label", { for: "spell", text: "Your spelling" }), typeBox, btn("Check", () => answer(-1, typeBox.value)));
    focus = typeBox;
  } else {
    const grid = el("div", { cls: "choices" });
    q.choices.forEach((c, i) => {
      // True or False: the T and F keys answer.
      const b = q.tf ? btn(i === 0 ? "T. True" : "F. False", () => answer(i), null, i === 0 ? "T, True" : "F, False") : btn((i + 1) + ". " + c, () => answer(i), null, (i + 1) + ", " + choiceSpeech(q, c));
      if (q.pics && S.pictures) {
        // Picture Words: a picture of the word above its name. Screen readers skip the picture.
        const cv = el("canvas", { width: "150", height: "110", "aria-hidden": "true", cls: "wordpic" });
        b.insertBefore(cv, b.firstChild); b.insertBefore(el("br"), cv.nextSibling);
        const r = window.devicePixelRatio || 1; cv.width = 150 * r; cv.height = 110 * r;
        const cx = cv.getContext("2d"); cx.setTransform(r, 0, 0, r, 0, 0); drawWordPic(canvasPen(cx), c, 150, 110, S.contrast);
      }
      choiceBtns.push(b); grid.appendChild(b);
    });
    kids.push(grid); focus = choiceBtns[0];
  }
  nextSlot = el("div");
  const row = el("div", { cls: "row" }, [btn("Repeat question", () => speakQuestion("")), q.listen ? btn("Listen again", () => playListen(q)) : null, btn("Back to menu", leaveRound)]);
  kids.push(nextSlot, row);
  page("quiz", (act ? act.title : "Questions") + ": " + round.score + " right so far", kids, focus, leaveRound);
  speakQuestion(intro);
}
function answer(i, typed) {
  if (answered) return; answered = true;
  const res = answerQuestion(round, i, typed);
  const p = progress(); p.answered++; if (res.right) p.right++; persist();
  play(res.sound);
  choiceBtns.forEach((b, k) => { b.disabled = true; if (k === round.q.answer) { b.classList.add("right"); b.setAttribute("aria-label", b.getAttribute("aria-label") + ". The right answer"); } });
  if (typeBox) typeBox.disabled = true;
  const nb = btn(res.done ? "See my stars" : "Next question", () => res.done ? endRound() : askNext(""));
  nextSlot.appendChild(nb); nb.focus();
  say(res.say + (res.done ? " That was the last question!" : " Choose Next question to go on."), true, round.q.from || round.teacher);
}
function leaveRound() { round = null; pairs = null; hush(); if (sub) subjectPage(sub); else homePage(); }
function endRound() {
  const r = round, stars = roundStars(r), p = progress();
  const news = recordResult(p, r.story ? "stories/read" : r.sub + "/" + r.act, stars, r.teacher);
  if (r.story && p.stories.indexOf(r.story) < 0) p.stories.push(r.story);
  persist();
  celebrate(roundSummary(r), stars, news, r.story ? storiesPage : () => startActivity(sub, act), r.teacher);
}
function celebrate(summary, stars, news, again, teacher) {
  round = null; pairs = null;
  music("celebrate"); play(stars >= 2 ? "fanfare" : "star");
  if (stars === 3) setTimeout(() => play("applause"), 900);
  if (news.length) setTimeout(() => play("sticker"), 1600);
  setScene(teacher, { kind: "big", value: "★".repeat(stars) || "☆" });
  const text = summary + (news.length ? " You earned " + news.join(" and ") + "!" : "") + (user ? " Your progress is saved." : "");
  const a = btn("Play again", again);
  page("done", "All done!", [p_(text), a, btn("Back to the subject", () => subjectPage(sub)), btn("The school menu", () => homePage())], a, () => subjectPage(sub));
  say(text, true, teacher);
}

// ---- The Learning Arcade ------------------------------------------------------------------------
let arc = null, arcTimer = 0, arcLast = 0, arcBtns = [], arcVer = -1, arcDone = false, arcCanvas = null;
function stopArcade() { arc = null; if (arcTimer) { clearInterval(arcTimer); arcTimer = 0; } }
function startArcade() {
  const s = sub, a = act, info = ARCADE.find(x => x.id === a.game);
  stopArcade(); round = null; pairs = null;
  const g = newArcade(a.game, S.level, rng, { voice: S.speech, rate: S.rate, timer: S.timers });
  music(info.music);
  arcCanvas = el("canvas", { id: "arc", "aria-hidden": "true" });
  const box = el("div", { cls: "row arcbtns" });
  // The game buttons stay in place; only their words change, so focus never jumps.
  arcBtns = arcadeButtons(g).map(d => { const b = btn(d.label, () => arcAction(d.action)); box.appendChild(b); return b; });
  const row = el("div", { cls: "row" }, [btn("Repeat", () => arcAction("repeat"), "Key R"), btn("Score", () => arcAction("status"), "Key S"), btn("Back to menu", () => subjectPage(s), "Key Escape")]);
  page("arcade", info.title, [arcCanvas, box, row], arcBtns[0], () => subjectPage(s));
  arc = g; arcVer = g.btnVer; arcDone = false;
  runEvents(arcadeStart(g));
  arcLast = performance.now();
  arcTimer = setInterval(() => {
    if (!arc) return;
    const now = performance.now(), dt = Math.min(0.2, (now - arcLast) / 1000); arcLast = now;
    runEvents(arcadeTick(arc, dt)); arcAfter();
  }, 50);
}
function arcAction(a) { if (!arc) return; audio(); runEvents(arcadeKey(arc, a)); arcAfter(); }
function runEvents(evs) { for (const e of evs) { if (e.sound) play(e.sound, e.pan); if (e.say) say(e.say, e.urgent, e.who); } }
function arcAfter() {
  const g = arc; if (!g) return;
  if (g.btnVer !== arcVer) { arcVer = g.btnVer; arcadeButtons(g).forEach((d, i) => { if (arcBtns[i]) { arcBtns[i].textContent = d.label; arcBtns[i].removeAttribute("aria-label"); } }); }
  const cv = arcCanvas, w = cv.clientWidth || 600, h = Math.round(Math.min(420, Math.max(260, w * 0.55))), r = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.height = h + "px"; }
  const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); arcadeDraw(g, canvasPen(c), w, h, S.contrast);
  if (g.over && !arcDone) {
    arcDone = true;
    const s = sub, a = act, news = recordResult(progress(), "arcade/" + a.id, g.stars, a.teacher); persist();
    setTimeout(() => { if (arc === g) celebrate(g.summary, g.stars, news, startArcade, a.teacher); }, 3500);
    void s;
  }
}

// ---- Music Class: the computer keyboard is the instrument ---------------------------------------
let mc = null, mcTimer = 0, mcEls = {}, mcDone = false, mcSongIx = 0;
const mcHeld = new Set();
function stopMusicClass() { mc = null; if (mcTimer) { clearInterval(mcTimer); mcTimer = 0; } }
function playInstrument(e) {
  if (!audio()) return;
  const name = e.chord ? "c_" + e.inst + "_" + e.chord.join("_") : "n_" + e.inst + "_" + e.note;
  if (!buffers[name]) buffers[name] = toBuffer(e.chord ? SK.makeChord(e.inst, e.chord) : SK.makeNote(e.inst, e.note));
  const src = ac.createBufferSource(); src.buffer = buffers[name];
  const g = ac.createGain(); g.gain.value = S.effectsVolume / 100; src.connect(g).connect(ac.destination); src.start();
}
function songsPage() {
  music("pip"); setScene("melody", null);
  const list = MC_SONGS.map((song, i) => btn(song.title, () => startMusicClass(i), song.ages));
  page("songs", "Learn a Song", [p_("Pick a song. Melody Mouse plays it, then tells you each key to press."), ...list, btn("Back", () => subjectPage(sub))], list[0], () => subjectPage(sub));
  say("Learn a Song! Pick a song. I'll play it for you, then tell you each key to press. There are " + MC_SONGS.length + " songs.", true, "melody");
}
function startMusicClass(songIx) {
  const s = sub, a = act; stopMusicClass(); round = null; pairs = null; mcSongIx = songIx;
  const g = newMusicClass(a.mode, S.level, rng, { voice: S.speech, rate: S.rate }, songIx);
  music(null);
  // role=application: screen readers pass letter keys to the instrument.
  const area = el("div", { cls: "mcarea", role: "application", tabindex: "0", "aria-label": "Keyboard instrument. Press letter, number and symbol keys to play." }, [el("canvas", { id: "mccanvas", "aria-hidden": "true" })]);
  mcEls = { area: area, canvas: area.firstChild };
  const row = el("div", { cls: "row" });
  mcEls.inst = btn("Instrument: Piano", () => mcAction("down")); row.appendChild(mcEls.inst);
  if (a.mode === "free") { row.appendChild(btn("Lower", () => mcAction("left"))); row.appendChild(btn("Higher", () => mcAction("right"))); mcEls.rec = btn("Record", () => mcAction("record")); row.appendChild(mcEls.rec); row.appendChild(btn("Play back", () => mcAction("playback"))); }
  else row.appendChild(btn(a.mode === "copy" ? "Hear the note again" : "Which key?", () => mcAction("repeat")));
  mcEls.names = btn("Note names: off", () => mcAction("names")); row.appendChild(mcEls.names);
  // Piano keys to tap, for a phone or a mouse.
  const keys = el("div", { cls: "mckeys" });
  for (const k of MC_SCREEN_KEYS) { const info = mcKeyInfo(k, 0); const b = el("button", { type: "button", text: info.name.replace(/ \d$/, "").replace(" sharp", "#"), "aria-label": info.name + ", key " + mcKeyName(k) });
    if (/sharp/.test(info.name)) b.className = "black"; b.addEventListener("pointerdown", ev => { ev.preventDefault(); mcPress(k); }); b.addEventListener("click", ev => { if (ev.detail === 0) mcPress(k); }); keys.appendChild(b); }
  const row2 = el("div", { cls: "row" }, [a.mode === "free" ? btn("Finish", () => mcAction("finish")) : null, btn("Back to menu", () => (a.mode === "song" ? songsPage() : subjectPage(s)))]);
  page("piano", a.mode === "song" ? MC_SONGS[songIx].title : a.title, [area, row, keys, row2], area, () => (a.mode === "song" ? songsPage() : subjectPage(s)));
  mc = g; mcDone = false;
  // Tap any key to play it; slide a finger across the keys to play each one.
  const cv = mcEls.canvas, fingers = new Map();
  const keyAt = ev => { const r = cv.getBoundingClientRect(); return mc ? mcKeyAt(mc, ev.clientX - r.left, ev.clientY - r.top) : null; };
  cv.addEventListener("pointerdown", ev => { ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* not needed */ } const k = keyAt(ev); fingers.set(ev.pointerId, k); if (k) mcPress(k); });
  cv.addEventListener("pointermove", ev => { if (!fingers.has(ev.pointerId)) return; const k = keyAt(ev); if (k && k !== fingers.get(ev.pointerId)) { fingers.set(ev.pointerId, k); mcPress(k); } });
  for (const t of ["pointerup", "pointercancel", "pointerleave"]) cv.addEventListener(t, ev => fingers.delete(ev.pointerId));
  mcRun(mcStart(g)); mcAfter();
  mcTimer = setInterval(() => { if (mc) { mcTick(mc, 0.06); mcDrawNow(); } }, 60);
}
function mcPress(k) { if (!mc) return; audio(); mcRun(mcKey(mc, k, performance.now())); mcAfter(); }
function mcAction(a) { mcPress(a); }
function mcRun(evs) {
  for (const e of evs) {
    if (e.note !== undefined || e.chord) playInstrument(e);
    else if (e.sound) { const was = S.sounds; S.sounds = true; play(e.sound, e.pan); S.sounds = was; }
    if (e.say) say(e.say, e.urgent, e.who);
    if (e.seq) { const g = mc; for (const [ms, inner] of e.seq) setTimeout(() => { if (mc === g) { mcRun([inner]); if (inner.key) g.lit[inner.key] = 0.3; } }, ms); }
  }
}
function mcDrawNow() {
  const cv = mcEls.canvas; if (!cv || !mc) return;
  const w = cv.clientWidth || 600, h = Math.round(Math.min(320, Math.max(220, w * 0.42))), r = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.height = h + "px"; }
  const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); mcDraw(mc, canvasPen(c), w, h, S.contrast);
}
function mcAfter() {
  const g = mc; if (!g) return;
  mcEls.inst.textContent = "Instrument: " + MC_INSTRUMENTS[g.instIx][1]; mcEls.inst.removeAttribute("aria-label");
  mcEls.names.textContent = "Note names: " + (g.names ? "on" : "off"); mcEls.names.removeAttribute("aria-label");
  if (mcEls.rec) { mcEls.rec.textContent = g.recording ? "Stop recording" : "Record"; mcEls.rec.removeAttribute("aria-label"); }
  mcDrawNow();
  if (g.over && !mcDone) {
    mcDone = true;
    const a = act, songIx = mcSongIx, news = recordResult(progress(), "music/" + a.id, g.stars, "melody"); persist();
    setTimeout(() => { if (mc === g) celebrate(g.summary, g.stars, news, () => startMusicClass(songIx), "melody"); }, a.mode === "song" ? 4200 + g.keys.length * 420 : 3000);
  }
}

// ---- Matching pairs ---------------------------------------------------------------------------
let cardBtns = [], pairsInfo = null, hideT = 0;
function startPairs() {
  const g = pairs = newPairs(act.set, S.level, rng);
  setScene(teacherOf(sub, act), null);
  const grid = el("div", { cls: "cards" }); grid.style.gridTemplateColumns = "repeat(" + g.cols + ", 1fr)";
  cardBtns = g.cards.map((c, i) => { const b = el("button", { type: "button", text: "?", "aria-label": cardName(g, i) }); b.addEventListener("click", () => flip(i)); grid.appendChild(b); return b; });
  pairsInfo = p_("Pairs found: 0 of " + g.total + ". Turns: 0.");
  page("pairs", act.title, [grid, pairsInfo, el("div", { cls: "row" }, [btn("Repeat instructions", () => pairsHelp(false)), btn("Back to menu", leaveRound)])], cardBtns[0], leaveRound);
  pairsHelp(true);
}
function pairsHelp(first) {
  const g = pairs; if (!g) return;
  say((first ? "Let's play " + act.title + "! " : "") + "There are " + g.cards.length + " cards, in " + Math.ceil(g.cards.length / g.cols) + " rows of " + g.cols + ". Find the " + g.total + " pairs. " +
    (PAIR_SETS[g.set].match === "same" ? "Two cards match when they are the same." : "Two cards match when they go together.") + " Choose a card to turn it over. With a keyboard, the arrow keys move between cards.", true, teacherOf(sub, act));
}
function refreshCards() {
  const g = pairs;
  g.cards.forEach((c, i) => { const b = cardBtns[i]; b.textContent = c.up || c.done ? c.label : "?"; b.className = c.done ? "done" : c.up ? "up" : ""; b.setAttribute("aria-label", cardName(g, i)); });
  pairsInfo.textContent = "Pairs found: " + g.found + " of " + g.total + ". Turns: " + g.moves + ".";
}
function flip(i) {
  const g = pairs; if (!g) return;
  clearTimeout(hideT);
  const res = flipCard(g, i);
  play("flip"); if (res.sound) play(res.sound, ((i % g.cols) / Math.max(1, g.cols - 1)) * 1.6 - 0.8);
  refreshCards();
  say(res.say, true, res.kind === "first" || res.kind === "none" ? null : teacherOf(sub, act));
  if (res.kind === "miss") hideT = setTimeout(() => { if (pairs === g) { hideMiss(g); refreshCards(); } }, 2500);
  if (res.kind === "won") {
    const stars = pairsStars(g), t = teacherOf(sub, act), news = recordResult(progress(), sub.id + "/" + act.id, stars, t); persist();
    setTimeout(() => { if (pairs === g) celebrate("You found all " + g.total + " pairs in " + g.moves + " turns. " + stars + " star" + (stars === 1 ? "" : "s") + "!", stars, news, startPairs, t); }, 2200);
  }
}
function moveCard(dx, dy) {
  const i = cardBtns.indexOf(document.activeElement); if (i < 0 || !pairs) return false;
  const cols = pairs.cols, j = i + dx + dy * cols;
  if (j >= 0 && j < cardBtns.length && (dy !== 0 || Math.floor(j / cols) === Math.floor(i / cols))) { cardBtns[j].focus(); play("click", 0, 0.3); }
  return true;
}

// ---- Pages: ABCs, rhymes, stories ---------------------------------------------------------------
function startPages(pages, i, story) {
  round = null; pairs = null;
  const pg = pages[i], teacher = story ? story.teacher : teacherOf(sub, act);
  music(story ? story.music : pg.music || sub.music); play("page");
  setScene(pg.lines[0] && pg.lines[0].who && pg.lines[0].who !== "narrator" ? pg.lines[0].who : teacher, S.pictures ? pg.pic : null);
  const text = pg.lines.map(l => (story && l.who && l.who !== "narrator" ? CAST[l.who].name + ": " : "") + l.text).join("\n");
  const last = i === pages.length - 1;
  const next = btn(last ? (story ? "Answer questions" : "Finish") : "Next page", () => {
    if (!last) startPages(pages, i + 1, story);
    else if (story) { round = storyRound(story, S.level, rng); askNext("Story questions! Let's see what you remember."); }
    else { const news = recordResult(progress(), sub.id + "/" + act.id, 3, teacher); persist(); celebrate("You finished " + act.title + "!", 3, news, () => startPages(pages, 0, null), teacher); }
  });
  const back = story ? storiesPage : () => subjectPage(sub);
  page("pages", story ? story.title : act.title, [p_(pg.title + ", page " + (i + 1) + " of " + pages.length), el("p", { cls: "pagetext", text: text }), next,
    i > 0 ? btn("Previous page", () => startPages(pages, i - 1, story)) : null, btn("Read again", () => readPage(pg, story)), btn("Back to menu", back)], next, back);
  readPage(pg, story, i === 0 && story ? story.title + (story.classic ? ", " + story.classic : "") + "." : "");
}
function readPage(pg, story, intro) {
  const lines = pg.lines.map(l => [l.who || "narrator", l.text]);
  if (!story) lines.unshift(["narrator", pg.title + "."]);
  if (intro) lines.unshift(["narrator", intro]);
  lines.push(["narrator", "Choose Next to go on."]);
  sayLines(lines);
}
function storiesPage() {
  round = null; music("story"); setScene("patch", { kind: "cast", value: "button" });
  const p = progress();
  const list = STORIES.map(st => btn(st.title, () => startPages(st.pages.map(pg => ({ title: st.title, lines: pg.map(l => ({ who: l[0], text: l[1] })) })), 0, st),
    (p.stories.indexOf(st.id) >= 0 ? "You have read this one. " : "") + "With " + CAST[st.teacher].name + (st.classic ? ". " + st.classic.charAt(0).toUpperCase() + st.classic.slice(1) : "")));
  page("stories", "Story Time", [p_("Patch and Button pull a book off the shelf. Pick a story. After the story, there are three questions."), ...list, btn("Back", () => subjectPage(sub))], list[0], () => subjectPage(sub));
  say("Story Time! Pick a story to hear. After each story, there are three questions. There are " + STORIES.length + " stories.", true, "patch");
}

// ---- Progress, settings, help -------------------------------------------------------------------
// ---- Sign in and save progress ----------------------------------------------------------------
function accountPage() {
  setScene("button", { kind: "big", value: "★ " + progress().stars });
  const p = progress(), kids = [];
  let text;
  if (user) {
    text = "You are signed in as " + user + ". Your stars, stickers, trophies, level and settings save by themselves after every answer. You have " + p.stars + " stars.";
    kids.push(p_(text), btn("Save now", () => { persist(); play("star"); say("Saved! Everything is safe for " + user + ".", true, "narrator"); }), btn("Change my password", passwordPage), btn("Switch player", () => signInPage()), btn("Make a new player", () => newPlayerPage()));
  } else {
    text = "You are playing as a guest, so your progress is not saved yet. You have " + p.stars + " stars. Make a player to keep them.";
    kids.push(p_(text), btn("Make a player and keep my stars", () => newPlayerPage(true)), btn("Sign in", () => signInPage()));
  }
  kids.push(btn("Back", () => homePage()));
  page("account", "Sign in and save progress", kids, kids[1], () => homePage());
  say("Sign in and save progress. " + text, true, "narrator");
}
function passwordPage() {
  const u = P.users[user];
  const old = el("input", { type: "password", id: "op" }), p1 = el("input", { type: "password", id: "np1" }), p2 = el("input", { type: "password", id: "np2" });
  const go = async () => {
    if (u.salt && await hashPin(old.value, u.salt) !== u.hash) { play("wrong"); say("The old password is not right.", true); return; }
    if (p1.value !== p2.value) { play("wrong"); say("The two new passwords are not the same.", true); return; }
    u.salt = p1.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : ""; u.hash = u.salt ? await hashPin(p1.value, u.salt) : "";
    persist(); say(u.salt ? "Your new password is saved." : "Your password is removed.", true, "narrator"); accountPage();
  };
  const kids = (u.salt ? [el("label", { for: "op", text: "Old password" }), old] : []).concat([el("label", { for: "np1", text: "New password (empty for none)" }), p1, el("label", { for: "np2", text: "Type the new password again" }), p2, btn("Change password", go), btn("Back", accountPage)]);
  page("password2", "Change my password", kids, u.salt ? old : p1, accountPage);
  say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true, "narrator");
}
function progressPage() {
  setScene("button", { kind: "big", value: "★ " + progress().stars });
  const lines = progressText(progress(), S.level), back = btn("Back", () => homePage());
  page("progress", "My stars and stickers", lines.map(p_).concat([back]), back, () => homePage());
  say(lines.join(" "), true, "narrator");
}
function settingsPage() {
  const save = () => { persist(); applyLooks(); };
  const check = (label, key, after) => { const id = "s_" + key, c = el("input", { type: "checkbox", id: id }); c.checked = !!S[key];
    c.addEventListener("change", () => { S[key] = c.checked; save(); if (after) after(); play("click"); }); return el("label", { for: id }, [c, document.createTextNode(" " + label)]); };
  const range = (label, key, lo, hi, step, after) => { const id = "s_" + key, r = el("input", { type: "range", id: id, min: String(lo), max: String(hi), step: String(step) }); r.value = S[key];
    r.addEventListener("change", () => { S[key] = parseFloat(r.value); save(); if (after) after(); }); return el("label", { for: id }, [document.createTextNode(label + " "), r]); };
  const lv = el("select", { id: "s_level" }); LEVELS.forEach((L, i) => { const o = el("option", { value: String(i), text: L.name + ", " + L.ages }); if (i === S.level) o.selected = true; lv.appendChild(o); });
  lv.addEventListener("change", () => { S.level = parseInt(lv.value, 10); save(); say("Level " + LEVELS[S.level].name + ", " + LEVELS[S.level].ages + ".", true); });
  page("settings", "Settings", [el("label", { for: "s_level", text: "Level" }), lv,
    check("Voice (instructions, questions and stories)", "speech"), check("Character voices", "voices"), range("Voice speed", "rate", 0.5, 2, 0.1),
    check("Timers in games (off: no hurry, games wait for you)", "timers"),
    check("Sound effects", "sounds"), range("Effects volume", "effectsVolume", 0, 100, 5), check("Music", "music", refreshMusic),
    range("Music volume", "musicVolume", 0, 100, 5, () => { if (musicGain) musicGain.gain.value = S.musicVolume / 100; }),
    check("Show pictures", "pictures"), check("Large text", "big"), check("High contrast", "contrast"),
    p_(user ? "Settings are saved for " + user + "." : "You are a guest: settings are not saved."), btn("Back", () => homePage())], lv, () => homePage());
  say("Settings. Change your level, the voice, sounds, music, pictures and text size.", true, "narrator");
}
let helpBack = null;
function helpPage(back) {
  helpBack = back;
  const b = btn("Back", back);
  page("help", "Help", HELP_TEXT.split("\n\n").map(t => el("p", { cls: "pagetext", text: t.replace(/\n(?=[a-z(])/g, " ") })).concat([b]), null, back);
  say("Help. " + HELP_TEXT.split("\n\n").slice(1, 3).join(" "), true, "narrator");
}

// ---- Keys (Windows, or a keyboard on a phone) ---------------------------------------------------
document.addEventListener("keydown", e => {
  audio();
  const inInput = /INPUT|SELECT/.test(document.activeElement && document.activeElement.tagName) && document.activeElement.type !== "checkbox" && document.activeElement.type !== "range";
  if (e.key === "Escape") { hush(); if (backFn) { e.preventDefault(); backFn(); } return; }
  if (e.key === "F1") { e.preventDefault(); if (pageId !== "help") helpPage(signedIn ? () => homePage() : () => signInPage()); return; }
  if (e.key === "F2") { e.preventDefault(); S.speech = !S.speech; persist(); if (!S.speech) hush(); $("status").textContent = S.speech ? "Voice on." : "Voice off."; if (S.speech) say("Voice on.", true); return; }
  if (e.key === "F3") { e.preventDefault(); S.sounds = !S.sounds; persist(); say(S.sounds ? "Sound effects on." : "Sound effects off.", true); return; }
  if (e.key === "F4") { e.preventDefault(); S.music = !S.music; persist(); refreshMusic(); say(S.music ? "Music on." : "Music off.", true); return; }
  if (inInput) return;
  if (pageId === "piano" && mc) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const named = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", F5: "record", F6: "playback", F7: "names" }[e.key];
    if (named) { e.preventDefault(); mcAction(named); return; }
    if (e.key === " " && !(document.activeElement && document.activeElement.tagName === "BUTTON")) { e.preventDefault(); mcAction("repeat"); return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : "";
    if (k && mcKeyInfo(k, 0)) { e.preventDefault(); if (!e.repeat && !mcHeld.has(k)) { mcHeld.add(k); mcPress(k); } }
    return;
  }
  if (pageId === "arcade" && arc) {
    const map = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", 1: "1", 2: "2", 3: "3", 4: "4", t: "t", T: "t", f: "f", F: "f", r: "repeat", R: "repeat", s: "status", S: "status" };
    if (map[e.key]) { e.preventDefault(); arcAction(map[e.key]); }
    return;
  }
  if (pageId === "pairs") { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && moveCard(d[0], d[1])) { e.preventDefault(); return; } }
  if (pageId === "quiz" && round) {
    const q = round.q;
    if (q.tf && !answered && /^[tTfF]$/.test(e.key)) { e.preventDefault(); answer(e.key.toLowerCase() === "t" ? 0 : 1); return; }
    if (/^[1-9]$/.test(e.key) && q.choices && !q.tf && !answered) { const i = parseInt(e.key, 10) - 1; if (i < q.choices.length) { e.preventDefault(); answer(i); } return; }
    if ((e.key === "l" || e.key === "L") && q.listen) { playListen(q); return; }
    if ((e.key === "n" || e.key === "N") && answered) { if (round.n >= round.total) endRound(); else askNext(""); return; }
    if (e.key === "r" || e.key === "R") { speakQuestion(""); return; }
  }
  if ((e.key === "r" || e.key === "R") && lastText) say(lastText, true, lastWho);
});
// Phone browsers (like Safari on iPhone) only speak after the first touch or key,
// so the first one repeats the welcome that could not be heard.
let firstTouch = true;
function wakeUp() { audio(); if (firstTouch) { firstTouch = false; if (!native && pageId === "signin" && lastText) say(lastText, true, lastWho); } }
document.addEventListener("pointerdown", wakeUp, { once: true });
document.addEventListener("keydown", wakeUp, { once: true });
document.addEventListener("keyup", e => { if (e.key && e.key.length === 1) mcHeld.delete(e.key.toLowerCase()); });
// Android: the Back button, and leaving the app.
window.appBack = () => { if (backFn) { hush(); backFn(); return true; } return false; };
window.appPause = () => { persist(); stopMusic(); song = null; if (arc || mc) subjectPage(sub); };

applyLooks();
signInPage(true);

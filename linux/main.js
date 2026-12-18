// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School for Linux: GTK 3, run with GJS.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Cartoon teachers teach letters, reading, math, stories and more, for blind and
// sighted players, ages 1 to 38. The lessons, sounds and
// pictures are shared with the phone and Windows app (in ../www).
imports.gi.versions.Gtk = "3.0";
imports.gi.versions.Gdk = "3.0";
imports.gi.versions.Atk = "1.0";
const { Gtk, Gdk, GLib, Gio, Atk } = imports.gi;
const Cairo = imports.cairo;
const System = imports.system;
let Gst = null;
try { imports.gi.versions.Gst = "1.0"; Gst = imports.gi.Gst; Gst.init(null); } catch (e) { Gst = null; }

const APP_ID = "org.sona.ToonSchool";
const NAME = "Sona Toon School";
const HERE = GLib.path_get_dirname(System.programPath || System.programInvocationName);
const WWW = GLib.getenv("SONA_TOON_WWW") || GLib.build_filenamev([HERE, "..", "www"]);

function readText(path) { const [, bytes] = GLib.file_get_contents(path); return new TextDecoder().decode(bytes); }
const NS = (0, eval)(["school.js", "stories.js", "sounds.js", "draw.js", "arcade.js", "music.js"].map(f => readText(GLib.build_filenamev([WWW, f]))).join("\n;\n") +
  "\n;({ VERSION, LEVELS, CAST, SUBJECTS, STORIES, PAIR_SETS, makeRng, newRound, storyRound, nextQuestion, answerQuestion, roundStars, roundSummary, newPairs, flipCard, hideMiss, cardName, pairsStars," +
  " newProgress, fixProgress, recordResult, progressText, findSubject, findActivity, teacherOf, SK, drawScene, drawWordPic, HELP_TEXT, ARCADE, newArcade, arcadeStart, arcadeTick, arcadeKey, arcadeButtons, arcadeDraw, arcadeStatus, MC_SONGS, MC_INSTRUMENTS, MC_SCREEN_KEYS, mcKeyInfo, mcKeyName, newMusicClass, mcStart, mcKey, mcTick, mcDraw, mcStatus, mcKeyAt })");
const VERSION = NS.VERSION;
// Tests set SONA_TOON_SILENT so the app never speaks or plays sound.
const SILENT = !!GLib.getenv("SONA_TOON_SILENT");

// ---- Settings and profiles ----------------------------------------------------------
const CONFIG_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), "sona-toon-school"]);
const PROFILES = GLib.build_filenamev([CONFIG_DIR, "profiles.json"]);
const DEFAULTS = { speech: true, speakMenus: null, voices: true, rate: 165, sounds: true, effectsVolume: 90, music: true, musicVolume: 30,
  level: 2, contrast: false, large: false, pictures: true, autoNext: false, levels5: true, timers: true };
function loadStore() { try { const st = JSON.parse(readText(PROFILES)); st.users = st.users || {}; return st; } catch (e) { return { last: null, users: {} }; } }
function saveStore(st) { try { GLib.mkdir_with_parents(CONFIG_DIR, 0o700); GLib.file_set_contents(PROFILES, JSON.stringify(st, null, 1)); GLib.chmod(PROFILES, 0o600); } catch (e) { /* not saved */ } }
function hashPin(pin, salt) { return GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256, salt + ":" + pin, -1); }
function screenReaderRunning() {
  try { const [, out] = GLib.spawn_command_line_sync("pgrep -f -i -c /linda-|orca"); return parseInt(new TextDecoder().decode(out), 10) > 0; } catch (e) { return false; }
}
function fillSettings(s) {
  s = s || {};
  // Version 1.0 had four levels; 1.1 added Baby and Toddler first, so older levels move up one.
  if (s.level !== undefined && !s.levels5) s.level++;
  s.levels5 = true;
  for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
  for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k];
  // Instructions are always spoken (unless speech is off). Reading every button as
  // you move is on, unless a screen reader already does that.
  if (s.speakMenus === null) s.speakMenus = !screenReaderRunning();
  s.level = Math.max(0, Math.min(NS.LEVELS.length - 1, s.level | 0));
  return s;
}

// ---- Speech ----------------------------------------------------------------------------
class Speaker {
  constructor() {
    this.pipe = null; this.proc = null;
    if (SILENT) return;
    try {
      this.proc = Gio.Subprocess.new(["python3", GLib.build_filenamev([HERE, "speak_helper.py"])], Gio.SubprocessFlags.STDIN_PIPE);
      this.pipe = this.proc.get_stdin_pipe();
    } catch (e) { this.proc = null; }
  }
  send(line) { if (!this.pipe) return; try { this.pipe.write_all(new TextEncoder().encode(line + "\n"), null); } catch (e) { this.pipe = null; } }
  say(text, urgent, rate, pitch) { this.send("SAY " + Math.round(rate || 165) + " " + (urgent ? 1 : 0) + " " + Math.round(pitch || 0) + " " + String(text).replace(/\s+/g, " ")); }
  stop() { this.send("STOP"); }
  close() { this.stop(); if (this.proc) this.proc.force_exit(); }
}

// ---- Sound: WAV files made in the background, played with GStreamer. -----------------
class Audio {
  constructor(settings) {
    this.settings = settings; this.playing = new Set(); this.musicBin = null; this.song = null; this.wait = 0;
    this.dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "sona-toon-school", "sounds-" + VERSION]);
    this.ok = Gst !== null && Gst.ElementFactory.find("playbin") !== null;
    this.pan = this.ok && Gst.ElementFactory.find("audiopanorama") !== null;
    if (this.ok) {
      if (SILENT) this.ok = false;
      try { this.maker = Gio.Subprocess.new(["gjs", GLib.build_filenamev([HERE, "makesounds.js"]), this.dir, WWW], Gio.SubprocessFlags.NONE); } catch (e) { this.maker = null; }
    }
  }
  path(name) { return GLib.build_filenamev([this.dir, name + ".wav"]); }
  has(name) { return GLib.file_test(this.path(name), GLib.FileTest.EXISTS); }
  bin(name, pan, vol) {
    const pb = Gst.ElementFactory.make("playbin", null);
    if (!pb) return null;
    pb.set_property("uri", GLib.filename_to_uri(this.path(name), null));
    pb.set_property("volume", Math.max(0, Math.min(1.5, vol)));
    if (this.pan && pan) { const p = Gst.ElementFactory.make("audiopanorama", null); p.set_property("panorama", Math.max(-1, Math.min(1, pan))); pb.set_property("audio-filter", p); }
    return pb;
  }
  // Music Class notes are made the first time they are played, then kept.
  note(inst, midi) { const n = "n_" + inst + "_" + midi; if (this.ok && !this.has(n)) GLib.file_set_contents(this.path(n), NS.SK.wavBytes(NS.SK.makeNote(inst, midi))); return n; }
  chord(inst, midis) { const n = "c_" + inst + "_" + midis.join("_"); if (this.ok && !this.has(n)) GLib.file_set_contents(this.path(n), NS.SK.wavBytes(NS.SK.makeChord(inst, midis))); return n; }
  instrument(name, pan) {
    if (!this.ok || this.playing.size > 32 || !this.has(name)) return;
    this.play(name, pan, 1, true);  // the instrument plays even when sound effects are off
  }
  play(name, pan, vol, force) {
    if (!this.ok || (!this.settings.sounds && !force) || this.playing.size > (force ? 32 : 16) || !this.has(name)) return;
    const pb = this.bin(name, pan || 0, (vol === undefined ? 1 : vol) * this.settings.effectsVolume / 100);
    if (!pb) return;
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, msg) => { if (msg.type === Gst.MessageType.EOS || msg.type === Gst.MessageType.ERROR) { pb.set_state(Gst.State.NULL); bus.remove_signal_watch(); this.playing.delete(pb); } });
    this.playing.add(pb); pb.set_state(Gst.State.PLAYING);
  }
  music(name) {
    if (!this.ok) return;
    if (this.song === name && this.musicBin) return;
    this.stopMusic(); this.song = name;
    if (!name || !this.settings.music) return;
    if (!this.has("music_" + name)) {
      // Still being made: try again soon.
      if (!this.wait) this.wait = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 700, () => { this.wait = 0; const s = this.song; this.song = null; if (s) this.music(s); return false; });
      return;
    }
    const pb = this.bin("music_" + name, 0, this.settings.musicVolume / 100);
    if (!pb) return;
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, msg) => { if (msg.type === Gst.MessageType.EOS) pb.seek_simple(Gst.Format.TIME, Gst.SeekFlags.FLUSH, 0); });
    this.musicBin = pb; this.musicBus = bus; pb.set_state(Gst.State.PLAYING);
  }
  musicVolume() { if (this.musicBin) this.musicBin.set_property("volume", this.settings.musicVolume / 100); }
  stopMusic() { if (this.musicBin) { this.musicBin.set_state(Gst.State.NULL); this.musicBus.remove_signal_watch(); this.musicBin = null; } }
  refreshMusic() { const s = this.song; this.stopMusic(); this.song = null; if (s) this.music(s); }
  stopAll() { for (const pb of this.playing) pb.set_state(Gst.State.NULL); this.playing.clear(); this.stopMusic(); if (this.maker) this.maker.force_exit(); }
}

function cairoPen(cr) {
  const set = c => cr.setSourceRGB(c[0], c[1], c[2]);
  return {
    rect(x, y, w, h, c) { set(c); cr.rectangle(x, y, w, h); cr.fill(); },
    circle(x, y, r, c) { set(c); cr.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); cr.fill(); },
    ring(x, y, r, c, w) { set(c); cr.setLineWidth(w || 2); cr.newSubPath(); cr.arc(x, y, Math.max(0.5, r), 0, 2 * Math.PI); cr.stroke(); },
    line(x1, y1, x2, y2, c, w) { set(c); cr.setLineWidth(w || 2); cr.setLineCap(Cairo.LineCap.ROUND); cr.moveTo(x1, y1); cr.lineTo(x2, y2); cr.stroke(); },
    poly(pts, c) { set(c); cr.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) cr.lineTo(p[0], p[1]); cr.closePath(); cr.fill(); },
    text(s, x, y, size, c, align) {
      set(c); cr.selectFontFace("Sans", Cairo.FontSlant.NORMAL, Cairo.FontWeight.BOLD); cr.setFontSize(Math.max(8, size));
      const ext = cr.textExtents(s); cr.moveTo(align === "center" ? x - ext.width / 2 : x, y); cr.showText(s);
    }
  };
}

const HELP = NS.HELP_TEXT;

// ---- The window ------------------------------------------------------------------------
class Win {
  constructor(app) {
    this.store = loadStore(); this.user = null;
    this.settings = fillSettings({});
    this.speaker = new Speaker();
    this.audio = new Audio(this.settings);
    this.rng = NS.makeRng(Date.now() & 0xffffffff);
    this.scene = { teacher: null, pic: null };
    this.win = new Gtk.ApplicationWindow({ application: app, title: NAME, default_width: 1000, default_height: 760 });
    this.css = new Gtk.CssProvider();
    Gtk.StyleContext.add_provider_for_screen(Gdk.Screen.get_default(), this.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    const outer = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL });
    // The picture: for sighted players. Screen readers skip it; all of it is spoken.
    this.area = new Gtk.DrawingArea({ height_request: 230 });
    this.area.connect("draw", (_w, cr) => { const W = this.area.get_allocated_width(), H = this.area.get_allocated_height(); NS.drawScene(cairoPen(cr), W, H, this.scene, this.settings.contrast); cr.$dispose(); return false; });
    this.stack = new Gtk.Stack({ vexpand: true });
    this.status = new Gtk.Label({ label: "", wrap: true, xalign: 0, margin: 8, selectable: true });
    this.status.get_style_context().add_class("status");
    outer.pack_start(this.area, false, false, 0);
    outer.pack_start(this.stack, true, true, 0);
    outer.pack_start(this.status, false, false, 0);
    this.win.add(outer);
    this.win.connect("key-press-event", (_w, ev) => this.onKey(ev));
    this.win.connect("key-release-event", (_w, ev) => { if (this.mcHeld) { const k = ev.get_keyval()[1]; this.mcHeld.delete(String.fromCharCode(Gdk.keyval_to_unicode(Gdk.keyval_to_lower(k)) || 0)); } return false; });
    this.win.connect("set-focus", (_w, widget) => this.onFocus(widget));
    this.win.connect("delete-event", () => { this.quit(); return false; });
    this.applyStyle();
    this.signInPage();
    this.win.show_all();
    this.area.set_visible(this.settings.pictures);
    this.audio.play("hello");
    this.say("Welcome to " + NAME + "! Who is learning today? Choose your name, make a new player, or play as a guest. Use Tab or the arrow keys to move, and Enter to choose. Press F1 for help.", false, "narrator");
  }
  // -- helpers
  say(text, urgent, who) {
    if (!text) return;
    this.lastText = text; this.lastWho = who;
    this.status.set_text(text);
    if (!this.settings.speech) return;
    const c = who && this.settings.voices ? NS.CAST[who] : null;
    this.speaker.say(text, urgent, this.settings.rate * (c ? c.rate : 1), c ? c.pitch : 0);
  }
  sayLines(lines, urgent) {
    let first = true;
    for (const [who, text] of lines) { this.say(text, first && urgent, who); first = false; }
    this.status.set_text(lines.map(l => l[1]).join(" "));
  }
  setScene(teacher, pic) { this.scene = { teacher: teacher, pic: pic || null }; this.area.queue_draw(); }
  name(widget, name, desc) {
    const acc = widget.get_accessible();
    if (acc) { if (name) Atk.Object.prototype.set_name.call(acc, name); if (desc) Atk.Object.prototype.set_description.call(acc, desc); }
    if (desc) widget.set_tooltip_text(desc);
    return widget;
  }
  button(label, fn, desc, speakName) {
    const b = Gtk.Button.new_with_mnemonic(label);
    b.connect("clicked", () => { this.audio.play("click", 0, 0.5); fn(); });
    this.name(b, speakName || label.replace(/_/g, ""), desc);
    return b;
  }
  label(text, cls) {
    const l = new Gtk.Label({ label: text, wrap: true, xalign: 0, selectable: false });
    if (cls) l.get_style_context().add_class(cls);
    return l;
  }
  page(id, title, widgets, focus) {
    const old = this.stack.get_child_by_name(id);
    if (old) this.stack.remove(old);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, margin: 18 });
    box.pack_start(this.label(title, "title"), false, false, 0);
    for (const w of widgets) box.pack_start(w, false, false, 0);
    const scroll = new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER });
    scroll.add(box);
    this.stack.add_named(scroll, id);
    scroll.show_all();
    this.stack.set_visible_child_name(id);
    this.pageId = id;
    // The arcade has its own big picture, so the scene at the top is hidden there.
    this.area.set_visible(this.settings.pictures && id !== "arcade");
    if (id !== "arcade") this.arc = null;
    if (id !== "piano") this.mc = null;
    this.win.set_title(title + " - " + NAME);
    if (focus) { this.quietFocus = true; focus.grab_focus(); this.quietFocus = false; }
    return box;
  }
  onFocus(widget) {
    if (!widget || this.quietFocus || !this.settings.speech || !this.settings.speakMenus) return;
    const acc = widget.get_accessible();
    let text = acc ? Atk.Object.prototype.get_name.call(acc) || "" : "";
    if (widget instanceof Gtk.CheckButton) text += widget.get_active() ? ", on" : ", off";
    if (widget instanceof Gtk.Scale) text += ", " + Math.round(widget.get_value());
    const desc = acc ? Atk.Object.prototype.get_description.call(acc) : "";
    if (desc) text += ". " + desc;
    if (text) { this.audio.play("click", 0, 0.3); this.speaker.say(text, true, this.settings.rate); }
  }
  applyStyle() {
    const size = this.settings.large ? 24 : 17;
    const colors = this.settings.contrast
      ? "window, scrolledwindow, viewport, box, label { background: #000; color: #fff; } button { background: #000; color: #ff0; border: 3px solid #ff0; } button:focus { background: #ff0; color: #000; } button label { background: transparent; color: inherit; }"
      : "window, viewport { background: #fff8e8; } button { background: #ffffff; border: 2px solid #7a5af8; border-radius: 14px; } button:focus { background: #ffe066; outline: 4px solid #1c71d8; } .card { background: #7a5af8; color: #fff; } .card-up { background: #fff3b0; } .card-done { background: #b5f5c0; } .status { background: #e8f0ff; }";
    this.css.load_from_data(`* { font-size: ${size}px; } .title { font-size: ${size + 10}px; font-weight: bold; } .question { font-size: ${size + 6}px; font-weight: bold; } button { padding: 10px; } .card { font-size: ${size + 4}px; min-height: 70px; } ${colors}`);
  }
  persist() { if (this.user) saveStore(this.store); }
  profile() { return this.user ? this.store.users[this.user] : null; }
  progress() { const p = this.profile(); if (!p) { this.guest = NS.fixProgress(this.guest); return this.guest; } p.progress = NS.fixProgress(p.progress); return p.progress; }
  entry(labelText, secret) {
    const box = new Gtk.Box({ spacing: 8 });
    const e = new Gtk.Entry({ visibility: !secret });
    const l = Gtk.Label.new_with_mnemonic(labelText); l.set_mnemonic_widget(e);
    this.name(e, labelText.replace(/_/g, "").replace(/:$/, ""));
    box.pack_start(l, false, false, 0); box.pack_start(e, true, true, 0);
    return [box, e];
  }
  levelCombo(value, onChange) {
    const box = new Gtk.Box({ spacing: 8 });
    const c = new Gtk.ComboBoxText();
    NS.LEVELS.forEach(L => c.append_text(L.name + ", " + L.ages));
    c.set_active(value);
    const l = Gtk.Label.new_with_mnemonic("_Level:"); l.set_mnemonic_widget(c);
    this.name(c, "Level");
    c.connect("changed", () => onChange(c.get_active()));
    box.pack_start(l, false, false, 0); box.pack_start(c, false, false, 0);
    return [box, c];
  }
  // -- sign in
  signInPage() {
    this.round = null; this.pairs = null; this.signedIn = false;
    this.audio.music("title");
    this.setScene("patch", { kind: "cast", value: "button" });
    const names = Object.keys(this.store.users).sort((a, b) => (b === this.store.last) - (a === this.store.last) || a.localeCompare(b));
    const people = names.map(n => this.button(n.replace(/_/g, "__"), () => this.signIn(n), (this.store.users[n].salt ? "Has a password. " : "") + "Stars: " + NS.fixProgress(this.store.users[n].progress).stars, "Play as " + n));
    const fresh = this.button("_New player", () => this.newProfilePage(), "Make a player to save your stars, stickers and level");
    this.page("signin", "Who is learning today?", [
      this.label(names.length ? "Choose your name. Your stars, stickers, level and settings are saved for you." : "Make a new player to save your stars and stickers, or play as a guest."),
      ...people, fresh,
      this.button("Play as a _guest", () => this.useProfile(null), "Nothing is saved"),
      this.button("_Help", () => this.helpPage(() => this.signInPage())),
      this.button("_Quit", () => this.quit())
    ], people[0] || fresh);
  }
  signIn(name) {
    const u = this.store.users[name];
    if (!u.salt) { this.useProfile(name); return; }
    const [box, e] = this.entry("_Password:", true);
    const ok = this.button("_Sign in", () => {
      if (hashPin(e.get_text(), u.salt) === u.hash) this.useProfile(name);
      else { this.audio.play("wrong"); this.say("That password is not right. Try again.", true); e.set_text(""); e.grab_focus(); }
    });
    e.connect("activate", () => ok.clicked());
    this.page("password", "Password for " + name, [box, ok, this.button("_Back", () => this.signInPage())], e);
    this.say("Type the password for " + name + ", then press Enter.", true, "narrator");
  }
  newProfilePage(keepGuest) {
    const [nb, name] = this.entry("_Name:", false);
    const [pb, pin] = this.entry("_Password (you can leave it empty):", true);
    const [pb2, pin2] = this.entry("_Type the password again:", true);
    let level = 2;
    const [lb] = this.levelCombo(level, v => { level = v; });
    const make = this.button("_Make my player", () => {
      const n = name.get_text().trim();
      let err = "";
      if (!n) err = "Type your name first.";
      else if (n.length > 30) err = "Use a shorter name, 30 letters or fewer.";
      else if (Object.keys(this.store.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a player called " + n + ".";
      else if (pin.get_text() !== pin2.get_text()) err = "The two passwords are not the same.";
      if (err) { this.audio.play("wrong"); this.say(err, true); return; }
      const salt = pin.get_text() ? GLib.uuid_string_random() : "";
      const settings = fillSettings({}); settings.level = level;
      // A guest who makes a player keeps the stars they already earned.
      const keep = keepGuest && !this.user && this.guest ? this.guest : NS.newProgress();
      this.store.users[n] = { salt: salt, hash: salt ? hashPin(pin.get_text(), salt) : "", settings: settings, progress: keep };
      this.useProfile(n, true);
    });
    this.page("newprofile", "New player", [nb, pb, pb2, lb, make, this.button("_Back", () => this.signInPage())], name);
    this.say("Let's make your player. Type your name. A password is only needed if you want one. Then choose your level and press Make my player.", true, "narrator");
  }
  useProfile(name, fresh) {
    this.user = name; this.signedIn = true;
    if (name) { const u = this.store.users[name]; u.settings = fillSettings(u.settings); u.progress = NS.fixProgress(u.progress); this.settings = u.settings; this.store.last = name; saveStore(this.store); }
    else { this.settings = fillSettings({}); this.guest = NS.newProgress(); }
    this.audio.settings = this.settings; this.audio.refreshMusic(); this.applyStyle(); this.area.set_visible(this.settings.pictures);
    this.audio.play("hello");
    this.homePage(name ? (fresh ? "Welcome, " + name + "! Your player is ready." : "Welcome back, " + name + "!") : "Hi there, guest! Your stars won't be saved.");
  }
  // -- home
  homePage(greet) {
    this.round = null; this.pairs = null;
    this.audio.music("title");
    this.setScene("pip", { kind: "cast", value: "jasper" });
    const p = this.progress(), L = NS.LEVELS[this.settings.level];
    const subs = NS.SUBJECTS.map((s, i) => this.button((i < 9 ? "_" + (i + 1) + " " : "") + s.title, () => this.subjectPage(s), "With " + NS.CAST[s.teacher].full, s.title + " with " + NS.CAST[s.teacher].name));
    const items = [this.label("Level: " + L.name + ", " + L.ages + ". Stars: " + p.stars + ".")];
    let focus = subs[0];
    if (p.last) {
      const s = NS.findSubject(p.last.sub), a = s && NS.findActivity(s.id, p.last.act);
      if (a) { const c = this.button("_Continue: " + a.title, () => this.startActivity(s, a), "Where you left off, with " + NS.CAST[NS.teacherOf(s, a)].name); items.push(c); focus = c; }
    }
    items.push(...subs,
      this.button("Sign _in and save progress", () => this.accountPage(), this.user ? "Signed in as " + this.user : "Playing as a guest"),
      this.button("My _stars and stickers", () => this.progressPage()),
      this.button("Se_ttings", () => this.settingsPage()),
      this.button("_Help", () => this.helpPage(() => this.homePage())),
      this.button(this.user ? "Sign _out" : "Sign _in", () => this.signInPage()),
      this.button("_Quit", () => this.quit()));
    this.page("home", this.user ? this.user + "'s School" : "Toon School", items, focus);
    this.say((greet ? greet + " " : "") + "This is the school menu. Pick a subject to learn with a cartoon teacher. There are " + NS.SUBJECTS.length + " subjects." + (p.last ? " Or choose Continue to go back where you left off." : "") + " You have " + p.stars + " stars.", true, "narrator");
  }
  subjectPage(s) {
    this.round = null; this.pairs = null;
    const t = NS.CAST[s.teacher];
    this.audio.music(s.music); this.audio.play(t.call || "sparkle");
    this.setScene(s.teacher, null);
    const p = this.progress();
    const acts = s.activities.map((a, i) => {
      const b = p.best[s.id + "/" + a.id];
      return this.button("_" + (i + 1) + " " + a.title, () => this.startActivity(s, a), b !== undefined ? "Best: " + b + " star" + (b === 1 ? "" : "s") : "Not played yet");
    });
    this.page("subject", s.title + " with " + t.name, [this.label(t.hello), ...acts, this.button("_Back to the school menu", () => this.homePage())], acts[0]);
    this.say(t.hello + " Choose an activity. There " + (acts.length === 1 ? "is one" : "are " + acts.length) + ": " + s.activities.map(a => a.title).join(", ") + ".", true, s.teacher);
  }
  startActivity(s, a) {
    const p = this.progress(); p.last = { sub: s.id, act: a.id }; this.persist();
    if (a.type === "quiz" || a.type === "review") this.startQuiz(s, a);
    else if (a.type === "pairs") this.startPairs(s, a);
    else if (a.type === "pages") this.startPages(s, a, a.pages(), 0);
    else if (a.type === "stories") this.storiesPage(s, a);
    else if (a.type === "arcade") this.startArcade(s, a);
    else if (a.type === "music") { if (a.mode === "song") this.songsPage(s, a); else this.startMusic(s, a, 0); }
  }
  // -- quizzes
  startQuiz(s, a, round) {
    this.round = round || NS.newRound(s, a, this.settings.level, this.rng);
    this.sub = s; this.act = a;
    const intro = round ? "" : (a.type === "review" ? "Zuzu spins questions from every subject! Answer fast for a speedy bonus. " : "Let's play " + a.title + "! ") + (a.id === "tf" || a.id === "truth" ? "Ten questions. Press T for true or F for false." : "Ten questions. Press a number or choose an answer.") + " Press R to hear it again.";
    this.askNext(intro);
  }
  askNext(intro) {
    const r = this.round, q = NS.nextQuestion(r);
    this.answered = false;
    const teacher = q.from || r.teacher;
    this.setScene(teacher, this.settings.pictures ? q.pic : null);
    const qLabel = this.label("Question " + r.n + " of " + r.total + ". " + q.ask, "question");
    const widgets = [qLabel];
    this.choiceButtons = [];
    let focus = null;
    if (q.type === "type") {
      const [box, e] = this.entry("_Your spelling:", false);
      const ok = this.button("_Check", () => this.answer(-1, e.get_text()));
      e.connect("activate", () => ok.clicked());
      widgets.push(box, ok); focus = e; this.typeEntry = e;
    } else {
      const flow = new Gtk.FlowBox({ selection_mode: Gtk.SelectionMode.NONE, max_children_per_line: q.choices.length <= 2 ? 2 : 4, homogeneous: true, column_spacing: 8, row_spacing: 8 });
      q.choices.forEach((c, i) => {
        const spoken = this.choiceSpeech(q, c);
        // True or False: the T and F keys answer.
        const b = q.tf ? this.button(i === 0 ? "_T  True" : "_F  False", () => this.answer(i), null, i === 0 ? "T, True" : "F, False")
          : q.pics && this.settings.pictures ? this.pictureButton(i, c)
          : this.button("_" + (i + 1) + "  " + c.replace(/_/g, "__"), () => this.answer(i), null, (i + 1) + ", " + spoken);
        this.choiceButtons.push(b); flow.add(b);
      });
      widgets.push(flow); focus = this.choiceButtons[0];
    }
    const row = new Gtk.Box({ spacing: 8 });
    row.pack_start(this.button("_Repeat question", () => this.repeatQuestion(), "Key R"), false, false, 0);
    if (q.listen) row.pack_start(this.button("_Listen again", () => this.playListen(q), "Key L"), false, false, 0);
    row.pack_start(this.button("Back to _menu", () => this.leaveRound(), "Key Escape"), false, false, 0);
    this.nextBox = new Gtk.Box({ spacing: 8 });
    widgets.push(this.nextBox, row);
    const title = (this.act ? this.act.title : "Questions") + ": " + r.score + " right so far";
    this.page("quiz", title, widgets, focus);
    this.speakQuestion(intro);
  }
  // An answer button with a picture of the word above it (Picture Words).
  pictureButton(i, word) {
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4 });
    const da = new Gtk.DrawingArea({ width_request: 150, height_request: 110 });
    da.connect("draw", (_w, cr) => { NS.drawWordPic(cairoPen(cr), word, da.get_allocated_width(), da.get_allocated_height(), this.settings.contrast); cr.$dispose(); return false; });
    const lab = Gtk.Label.new_with_mnemonic("_" + (i + 1) + "  " + word);
    box.pack_start(da, true, true, 0); box.pack_start(lab, false, false, 0);
    const b = new Gtk.Button(); b.add(box);
    b.connect("clicked", () => { this.audio.play("click", 0, 0.5); this.answer(i); });
    this.name(b, (i + 1) + ", " + word);
    return b;
  }
  choiceSpeech(q, c) {
    if (q.spellChoices) return c + ", spelled " + c.toUpperCase().split("").join(", ");
    if (q.letters && c.length === 1) return (c === c.toUpperCase() ? "capital " : "small ") + c.toUpperCase();
    return c;
  }
  speakQuestion(intro) {
    const r = this.round, q = r.q, who = q.from || r.teacher;
    let text = (intro ? intro + " " : "") + "Question " + r.n + ". " + q.ask;
    if (q.tf) text += " Press T for true, or F for false.";
    else if (q.choices && q.type !== "type") text += " " + q.choices.map((c, i) => (i + 1) + ": " + this.choiceSpeech(q, c) + ".").join(" ");
    this.say(text, true, who);
    if (q.listen) this.playListen(q, Math.min(9000, 1500 + q.ask.length * 55));
  }
  playListen(q, delay) {
    // A newer call cancels the sounds still waiting from an older one.
    const gen = this.listenGen = (this.listenGen || 0) + 1;
    for (const [snd, ms] of q.listen) GLib.timeout_add(GLib.PRIORITY_DEFAULT, (delay || 300) + ms, () => { if (gen === this.listenGen) this.audio.play(snd); return false; });
  }
  repeatQuestion() { if (this.round && this.round.q) this.speakQuestion(""); }
  answer(i, typed) {
    if (this.answered) return;
    this.answered = true;
    const r = this.round, res = NS.answerQuestion(r, i, typed);
    const p = this.progress(); p.answered++; if (res.right) p.right++; this.persist();
    this.audio.play(res.sound);
    this.choiceButtons.forEach((b, k) => { b.set_sensitive(false); if (k === r.q.answer) this.name(b, null, "The right answer"); });
    if (this.typeEntry) { this.typeEntry.set_sensitive(false); this.typeEntry = null; }
    const nextLabel = res.done ? "_See my stars" : "_Next question";
    const nb = this.button(nextLabel, () => res.done ? this.endRound() : this.askNext(""), "Key N or Enter");
    this.nextBox.pack_start(nb, false, false, 0); this.nextBox.show_all();
    this.quietFocus = true; nb.grab_focus(); this.quietFocus = false;
    this.say((res.right ? "" : "") + res.say + (res.done ? " That was the last question!" : " Press Enter for the next question."), true, r.q.from || r.teacher);
  }
  leaveRound() {
    const s = this.sub; this.round = null; this.pairs = null;
    if (s) this.subjectPage(s); else this.homePage();
  }
  endRound() {
    const r = this.round, stars = NS.roundStars(r);
    const key = r.story ? "stories/read" : r.sub + "/" + r.act;
    const p = this.progress(), news = NS.recordResult(p, key, stars, r.teacher);
    if (r.story && p.stories.indexOf(r.story) < 0) p.stories.push(r.story);
    this.persist();
    this.celebrate(NS.roundSummary(r), stars, news, () => r.story ? this.storiesPage(this.sub, this.act) : this.startQuiz(this.sub, this.act), r.teacher);
  }
  celebrate(summary, stars, news, again, teacher) {
    this.round = null; this.pairs = null;
    this.audio.music("celebrate");
    this.audio.play(stars >= 2 ? "fanfare" : "star");
    if (stars === 3) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 900, () => { this.audio.play("applause"); return false; });
    if (news.length) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1600, () => { this.audio.play("sticker"); return false; });
    this.setScene(teacher, { kind: "big", value: "★".repeat(stars) || "☆" });
    const text = summary + (news.length ? " You earned " + news.join(" and ") + "!" : "") + (this.user ? " Your progress is saved." : "");
    const again_b = this.button("_Play again", again);
    this.page("done", "All done!", [this.label(text), again_b,
      this.button("Back to the _subject", () => this.subjectPage(this.sub)),
      this.button("The school _menu", () => this.homePage())], again_b);
    this.say(text, true, teacher);
  }
  // -- the Learning Arcade
  startArcade(s, a) {
    this.sub = s; this.act = a; this.round = null; this.pairs = null;
    const info = NS.ARCADE.find(x => x.id === a.game);
    const g = NS.newArcade(a.game, this.settings.level, this.rng, { voice: this.settings.speech, rate: this.settings.rate / 165, timer: this.settings.timers });
    this.audio.music(info.music);
    const da = new Gtk.DrawingArea({ height_request: 380, hexpand: true });
    da.connect("draw", (_w, cr) => { if (this.arc === g) NS.arcadeDraw(g, cairoPen(cr), da.get_allocated_width(), da.get_allocated_height(), this.settings.contrast); cr.$dispose(); return false; });
    const box = new Gtk.Box({ spacing: 8, homogeneous: true });
    // The game buttons stay in place; only their words change, so focus never jumps.
    const btns = NS.arcadeButtons(g).map(d => { const b = new Gtk.Button({ label: d.label }); b.connect("clicked", () => this.arcAction(d.action)); this.name(b, d.label); box.pack_start(b, true, true, 0); return b; });
    const row = new Gtk.Box({ spacing: 8 });
    row.pack_start(this.button("_Repeat", () => this.arcAction("repeat"), "Key R"), false, false, 0);
    row.pack_start(this.button("Sc_ore", () => this.arcAction("status"), "Key S"), false, false, 0);
    row.pack_start(this.button("Back to _menu", () => this.subjectPage(s), "Key Escape"), false, false, 0);
    this.page("arcade", info.title, [da, box, row], btns[0]);
    this.arc = g; this.arcArea = da; this.arcBtns = btns; this.arcVer = g.btnVer; this.arcDone = false;
    this.runEvents(NS.arcadeStart(g));
    this.arcLast = GLib.get_monotonic_time();
    if (!this.arcTimer) this.arcTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => this.arcTick());
  }
  arcTick() {
    if (!this.arc) { this.arcTimer = 0; return false; }
    const now = GLib.get_monotonic_time(), dt = Math.min(0.2, (now - this.arcLast) / 1e6); this.arcLast = now;
    this.runEvents(NS.arcadeTick(this.arc, dt));
    this.arcAfter();
    return true;
  }
  arcAction(a) { if (!this.arc) return; this.runEvents(NS.arcadeKey(this.arc, a)); this.arcAfter(); }
  runEvents(evs) { for (const e of evs) { if (e.sound) this.audio.play(e.sound, e.pan); if (e.say) this.say(e.say, e.urgent, e.who); } }
  arcAfter() {
    const g = this.arc; if (!g) return;
    if (g.btnVer !== this.arcVer) { this.arcVer = g.btnVer; NS.arcadeButtons(g).forEach((d, i) => { const b = this.arcBtns[i]; if (b) { b.set_label(d.label); this.name(b, d.label); } }); }
    this.arcArea.queue_draw();
    if (g.over && !this.arcDone) {
      this.arcDone = true;
      const s = this.sub, a = this.act, news = NS.recordResult(this.progress(), "arcade/" + a.id, g.stars, a.teacher); this.persist();
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, 3500, () => { if (this.arc === g) this.celebrate(g.summary, g.stars, news, () => this.startArcade(s, a), a.teacher); return false; });
    }
  }
  // -- Music Class: the computer keyboard is the instrument
  songsPage(s, a) {
    this.sub = s; this.act = a; this.audio.music("pip"); this.setScene("melody", null);
    const list = NS.MC_SONGS.map((song, i) => this.button("_" + (i + 1) + " " + song.title, () => this.startMusic(s, a, i), song.ages));
    this.page("songs", "Learn a Song", [this.label("Pick a song. Melody Mouse plays it, then tells you each key to press."), ...list, this.button("_Back", () => this.subjectPage(s))], list[0]);
    this.say("Learn a Song! Pick a song. I'll play it for you, then tell you each key to press. There are " + NS.MC_SONGS.length + " songs.", true, "melody");
  }
  startMusic(s, a, songIx) {
    this.sub = s; this.act = a; this.round = null; this.pairs = null;
    const g = NS.newMusicClass(a.mode, this.settings.level, this.rng, { voice: this.settings.speech, rate: this.settings.rate / 165 }, songIx);
    this.audio.music(null);
    const da = new Gtk.DrawingArea({ height_request: 300, hexpand: true, can_focus: true });
    this.name(da, "Keyboard instrument. Press letter, number and symbol keys to play.");
    // Click or touch a key to play it; drag across the keys to play each one.
    da.add_events(Gdk.EventMask.BUTTON_PRESS_MASK | Gdk.EventMask.BUTTON_RELEASE_MASK | Gdk.EventMask.BUTTON1_MOTION_MASK);
    let dragKey = null;
    da.connect("button-press-event", (_w, ev) => { const [, x, y] = ev.get_coords(); dragKey = NS.mcKeyAt(g, x, y); if (dragKey) this.mcPress(dragKey); da.grab_focus(); return true; });
    da.connect("motion-notify-event", (_w, ev) => { if (!dragKey) return false; const [, x, y] = ev.get_coords(), k = NS.mcKeyAt(g, x, y); if (k && k !== dragKey) { dragKey = k; this.mcPress(k); } return true; });
    da.connect("button-release-event", () => { dragKey = null; return true; });
    da.connect("draw", (_w, cr) => { if (this.mc === g) NS.mcDraw(g, cairoPen(cr), da.get_allocated_width(), da.get_allocated_height(), this.settings.contrast); cr.$dispose(); return false; });
    const row = new Gtk.Box({ spacing: 8 });
    this.mcInst = this.button("Instrument: Piano", () => this.mcAction("down"), "Up and Down keys");
    row.pack_start(this.mcInst, false, false, 0);
    if (a.mode === "free") {
      row.pack_start(this.button("_Lower", () => this.mcAction("left"), "Left key"), false, false, 0);
      row.pack_start(this.button("_Higher", () => this.mcAction("right"), "Right key"), false, false, 0);
      this.mcRec = this.button("Record", () => this.mcAction("record"), "Key F5"); row.pack_start(this.mcRec, false, false, 0);
      row.pack_start(this.button("Play back", () => this.mcAction("playback"), "Key F6"), false, false, 0);
    } else row.pack_start(this.button(a.mode === "copy" ? "Hear the note again" : "Which key?", () => this.mcAction("repeat"), "Space"), false, false, 0);
    this.mcNames = this.button("Note names: off", () => this.mcAction("names"), "Key F7"); row.pack_start(this.mcNames, false, false, 0);
    const row2 = new Gtk.Box({ spacing: 8 });
    if (a.mode === "free") row2.pack_start(this.button("_Finish", () => this.mcAction("finish")), false, false, 0);
    row2.pack_start(this.button("Back to _menu", () => this.subjectPage(s), "Key Escape"), false, false, 0);
    // Piano keys to click, for a mouse or a touch screen.
    const keys = new Gtk.FlowBox({ selection_mode: Gtk.SelectionMode.NONE, max_children_per_line: 17, min_children_per_line: 6, homogeneous: true });
    for (const k of NS.MC_SCREEN_KEYS) { const info = NS.mcKeyInfo(k, 0); const b = new Gtk.Button({ label: info.name.replace(/ \d$/, "").replace(" sharp", "#") }); b.connect("clicked", () => this.mcPress(k)); this.name(b, info.name + ", key " + NS.mcKeyName(k)); keys.add(b); }
    const title = a.mode === "song" ? NS.MC_SONGS[songIx].title : a.title;
    this.page("piano", title, [da, row, keys, row2], da);
    this.mc = g; this.mcArea = da; this.mcSong = songIx; this.mcDone = false; this.mcVer = -1; this.mcHeld = new Set(); this.mcTimers = [];
    this.mcRun(NS.mcStart(g)); this.mcAfter();
    // Make the notes of this instrument ready in the background.
    let warm = 0; const warmKeys = "asdfghjkl;'wetyuop]zxcvbnm,.";
    GLib.idle_add(GLib.PRIORITY_LOW, () => { if (this.mc !== g || warm >= warmKeys.length) return false; const info = NS.mcKeyInfo(warmKeys[warm++], 0); this.audio.note(g.inst, info.midi); return true; });
    if (!this.mcTimer) this.mcTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 60, () => { if (!this.mc) { this.mcTimer = 0; return false; } NS.mcTick(this.mc, 0.06); this.mcArea.queue_draw(); return true; });
  }
  mcPress(k) { if (this.mc) { this.mcRun(NS.mcKey(this.mc, k, GLib.get_monotonic_time() / 1000)); this.mcAfter(); } }
  mcAction(a) { this.mcPress(a); }
  mcRun(evs) {
    for (const e of evs) {
      if (e.note !== undefined) this.audio.instrument(this.audio.note(e.inst, e.note), 0);
      else if (e.chord) this.audio.instrument(this.audio.chord(e.inst, e.chord), 0);
      else if (e.sound) this.audio.play(e.sound, e.pan, 1, true);
      if (e.say) this.say(e.say, e.urgent, e.who);
      if (e.seq) { const g = this.mc; for (const [ms, inner] of e.seq) GLib.timeout_add(GLib.PRIORITY_DEFAULT, Math.max(1, Math.round(ms)), () => { if (this.mc === g) { this.mcRun([inner]); if (inner.key && g) { g.lit[inner.key] = 0.3; } } return false; }); }
    }
  }
  mcAfter() {
    const g = this.mc; if (!g) return;
    this.mcInst.set_label("Instrument: " + NS.MC_INSTRUMENTS[g.instIx][1]); this.name(this.mcInst, "Instrument: " + NS.MC_INSTRUMENTS[g.instIx][1]);
    this.mcNames.set_label("Note names: " + (g.names ? "on" : "off"));
    if (this.mcRec) this.mcRec.set_label(g.recording ? "Stop recording" : "Record");
    this.status.set_text(NS.mcStatus(g) + (this.lastText ? " " + this.lastText : ""));
    this.mcArea.queue_draw();
    if (g.over && !this.mcDone) {
      this.mcDone = true;
      const s = this.sub, a = this.act, songIx = this.mcSong, news = NS.recordResult(this.progress(), "music/" + a.id, g.stars, "melody"); this.persist();
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, a.mode === "song" ? 4200 + g.keys.length * 420 : 3000, () => { if (this.mc === g || this.pageId === "piano") this.celebrate(g.summary, g.stars, news, () => this.startMusic(s, a, songIx), "melody"); return false; });
    }
  }
  // -- matching pairs
  startPairs(s, a) {
    this.sub = s; this.act = a;
    const g = NS.newPairs(a.set, this.settings.level, this.rng); this.pairs = g;
    this.setScene(NS.teacherOf(s, a), null);
    const grid = new Gtk.Grid({ row_spacing: 8, column_spacing: 8, column_homogeneous: true });
    this.cardButtons = g.cards.map((c, i) => {
      const b = new Gtk.Button({ label: "?" });
      b.get_style_context().add_class("card");
      b.connect("clicked", () => this.flip(i));
      this.name(b, NS.cardName(g, i));
      grid.attach(b, i % g.cols, Math.floor(i / g.cols), 1, 1);
      return b;
    });
    this.pairsInfo = this.label("Pairs found: 0 of " + g.total + ". Turns: 0.");
    const row = new Gtk.Box({ spacing: 8 });
    row.pack_start(this.button("_Repeat instructions", () => this.pairsHelp()), false, false, 0);
    row.pack_start(this.button("Back to _menu", () => this.leaveRound()), false, false, 0);
    this.page("pairs", a.title, [grid, this.pairsInfo, row], this.cardButtons[0]);
    this.pairsHelp(true);
  }
  pairsHelp(first) {
    const g = this.pairs; if (!g) return;
    this.say((first ? "Let's play " + this.act.title + "! " : "") + "There are " + g.cards.length + " cards, in " + Math.ceil(g.cards.length / g.cols) + " rows of " + g.cols + ". Find the " + g.total + " pairs. " +
      (NS.PAIR_SETS[g.set].match === "same" ? "Two cards match when they are the same." : "Two cards match when they go together.") + " Move with the arrow keys and press Enter to turn a card over.", true, NS.teacherOf(this.sub, this.act));
  }
  refreshCards() {
    const g = this.pairs;
    g.cards.forEach((c, i) => {
      const b = this.cardButtons[i], ctx = b.get_style_context();
      b.set_label(c.up || c.done ? c.label : "?");
      ctx.remove_class("card-up"); ctx.remove_class("card-done");
      if (c.done) ctx.add_class("card-done"); else if (c.up) ctx.add_class("card-up");
      this.name(b, NS.cardName(g, i));
    });
    this.pairsInfo.set_text("Pairs found: " + g.found + " of " + g.total + ". Turns: " + g.moves + ".");
  }
  flip(i) {
    const g = this.pairs; if (!g) return;
    if (this.hideTimer) { GLib.source_remove(this.hideTimer); this.hideTimer = 0; }
    const res = NS.flipCard(g, i);
    this.audio.play("flip"); if (res.sound) this.audio.play(res.sound, ((i % g.cols) / Math.max(1, g.cols - 1)) * 1.6 - 0.8);
    this.refreshCards();
    this.say(res.say, true, res.kind === "first" || res.kind === "none" ? null : NS.teacherOf(this.sub, this.act));
    if (res.kind === "miss") this.hideTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2500, () => { this.hideTimer = 0; if (this.pairs === g) { NS.hideMiss(g); this.refreshCards(); } return false; });
    if (res.kind === "won") {
      const stars = NS.pairsStars(g), t = NS.teacherOf(this.sub, this.act);
      const news = NS.recordResult(this.progress(), this.sub.id + "/" + this.act.id, stars, t); this.persist();
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2200, () => { if (this.pairs === g) this.celebrate("You found all " + g.total + " pairs in " + g.moves + " turns. " + stars + " star" + (stars === 1 ? "" : "s") + "!", stars, news, () => this.startPairs(this.sub, this.act), t); return false; });
    }
  }
  // -- pages: ABCs, nursery rhymes, stories
  startPages(s, a, pages, i, story) {
    this.sub = s; this.act = a; this.round = null; this.pairs = null;
    const pg = pages[i], teacher = story ? story.teacher : NS.teacherOf(s, a);
    this.audio.music(story ? story.music : pg.music || s.music);
    this.audio.play("page");
    this.setScene(pg.lines[0] && pg.lines[0].who && pg.lines[0].who !== "narrator" ? pg.lines[0].who : teacher, this.settings.pictures ? pg.pic : null);
    const text = pg.lines.map(l => (l.who && l.who !== "narrator" && story ? NS.CAST[l.who].name + ": " : "") + l.text).join("\n");
    const last = i === pages.length - 1;
    const next = this.button(last ? (story ? "_Answer questions" : "_Finish") : "_Next page", () => {
      if (!last) this.startPages(s, a, pages, i + 1, story);
      else if (story) { this.round = NS.storyRound(story, this.settings.level, this.rng); this.askNext("Story questions! Let's see what you remember."); }
      else { const news = NS.recordResult(this.progress(), s.id + "/" + a.id, 3, teacher); this.persist(); this.celebrate("You finished " + a.title + "!", 3, news, () => this.startPages(s, a, pages, 0), teacher); }
    });
    const widgets = [this.label(pg.title + (story ? "" : "") + ", page " + (i + 1) + " of " + pages.length), this.label(text, "question"), next];
    if (i > 0) widgets.push(this.button("_Previous page", () => this.startPages(s, a, pages, i - 1, story)));
    widgets.push(this.button("_Read again", () => this.readPage(pg, story)), this.button("Back to _menu", () => story ? this.storiesPage(s, a) : this.subjectPage(s)));
    this.page("pages", story ? story.title : a.title, widgets, next);
    this.readPage(pg, story, i === 0 && story ? story.title + (story.classic ? ", " + story.classic : "") + "." : "");
  }
  readPage(pg, story, intro) {
    const lines = pg.lines.map(l => [l.who || "narrator", l.text]);
    if (!story) lines.unshift(["narrator", pg.title + "."]);
    if (intro) lines.unshift(["narrator", intro]);
    lines.push(["narrator", "Press Enter to go on."]);
    this.sayLines(lines, true);
  }
  storiesPage(s, a) {
    this.sub = s; this.act = a; this.round = null;
    this.audio.music("story"); this.setScene("patch", { kind: "cast", value: "button" });
    const p = this.progress();
    const list = NS.STORIES.map((st, i) => this.button((i < 9 ? "_" + (i + 1) + " " : "") + st.title, () => {
      const pages = st.pages.map((pg, k) => ({ title: st.title, lines: pg.map(l => ({ who: l[0], text: l[1] })), pic: k === 0 ? null : null }));
      this.startPages(s, a, pages, 0, st);
    }, (p.stories.indexOf(st.id) >= 0 ? "You have read this one. " : "") + "With " + NS.CAST[st.teacher].name + (st.classic ? ". " + cap(st.classic) : "")));
    this.page("stories", "Story Time", [this.label("Patch and Button pull a book off the shelf. Pick a story. After the story, there are three questions."), ...list, this.button("_Back", () => this.subjectPage(s))], list[0]);
    this.say("Story Time! Pick a story to hear. After each story, there are three questions. There are " + NS.STORIES.length + " stories.", true, "patch");
  }
  // -- sign in and save progress
  accountPage() {
    this.setScene("button", { kind: "big", value: "★ " + this.progress().stars });
    const items = [], p = this.progress();
    let text;
    if (this.user) {
      text = "You are signed in as " + this.user + ". Your stars, stickers, trophies, level and settings save by themselves after every answer. You have " + p.stars + " stars.";
      items.push(this.label(text),
        this.button("_Save now", () => { saveStore(this.store); this.audio.play("star"); this.say("Saved! Everything is safe for " + this.user + ".", true, "narrator"); }),
        this.button("_Change my password", () => this.passwordPage()),
        this.button("S_witch player", () => this.signInPage()),
        this.button("Make a _new player", () => this.newProfilePage()));
    } else {
      text = "You are playing as a guest, so your progress is not saved yet. You have " + p.stars + " stars. Make a player to keep them.";
      items.push(this.label(text),
        this.button("_Make a player and keep my stars", () => this.newProfilePage(true)),
        this.button("Sign _in", () => this.signInPage()));
    }
    const back = this.button("_Back", () => this.homePage()); items.push(back);
    this.page("account", "Sign in and save progress", items, items[1]);
    this.say("Sign in and save progress. " + text, true, "narrator");
  }
  passwordPage() {
    const u = this.store.users[this.user];
    const [ob, old] = this.entry("_Old password:", true), [pb, pin] = this.entry("_New password (empty for none):", true), [pb2, pin2] = this.entry("_Type the new password again:", true);
    const ok = this.button("_Change password", () => {
      if (u.salt && hashPin(old.get_text(), u.salt) !== u.hash) { this.audio.play("wrong"); this.say("The old password is not right.", true); return; }
      if (pin.get_text() !== pin2.get_text()) { this.audio.play("wrong"); this.say("The two new passwords are not the same.", true); return; }
      u.salt = pin.get_text() ? GLib.uuid_string_random() : ""; u.hash = u.salt ? hashPin(pin.get_text(), u.salt) : "";
      saveStore(this.store); this.say(u.salt ? "Your new password is saved." : "Your password is removed.", true, "narrator"); this.accountPage();
    });
    const widgets = (u.salt ? [ob] : []).concat([pb, pb2, ok, this.button("_Back", () => this.accountPage())]);
    this.page("password2", "Change my password", widgets, u.salt ? old : pin);
    this.say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true, "narrator");
  }
  // -- progress, settings, help
  progressPage() {
    this.setScene("button", { kind: "big", value: "★ " + this.progress().stars });
    const lines = NS.progressText(this.progress(), this.settings.level);
    const back = this.button("_Back", () => this.homePage());
    this.page("progress", "My stars and stickers", lines.map(l => this.label(l)).concat([back]), back);
    this.say(lines.join(" "), true, "narrator");
  }
  settingsPage() {
    const st = this.settings;
    const check = (label, key, after) => {
      const c = Gtk.CheckButton.new_with_mnemonic(label); c.set_active(!!st[key]); this.name(c, label.replace(/_/g, ""));
      c.connect("toggled", () => { st[key] = c.get_active(); this.persist(); if (after) after(); this.audio.play("click"); });
      return c;
    };
    const scale = (label, key, lo, hi, after) => {
      const box = new Gtk.Box({ spacing: 8 });
      const sc = Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL, lo, hi, 5); sc.set_value(st[key]); sc.set_hexpand(true);
      const l = Gtk.Label.new_with_mnemonic(label); l.set_mnemonic_widget(sc); this.name(sc, label.replace(/_/g, "").replace(/:$/, ""));
      sc.connect("value-changed", () => { st[key] = Math.round(sc.get_value()); this.persist(); if (after) after(); });
      box.pack_start(l, false, false, 0); box.pack_start(sc, true, true, 0);
      return box;
    };
    const [lb, combo] = this.levelCombo(st.level, v => { st.level = v; this.persist(); this.say("Level " + NS.LEVELS[v].name + ", " + NS.LEVELS[v].ages + ".", true); });
    const back = this.button("_Back", () => this.homePage());
    this.page("settings", "Settings", [lb,
      check("_Voice (instructions, questions and stories)", "speech"),
      check("Read _buttons aloud as I move", "speakMenus"),
      check("_Character voices", "voices"),
      scale("Voice _speed:", "rate", 90, 300),
      check("_Timers in games (off: no hurry, games wait for you)", "timers"),
      check("Sound _effects", "sounds"),
      scale("Effects _volume:", "effectsVolume", 0, 100),
      check("_Music", "music", () => this.audio.refreshMusic()),
      scale("M_usic volume:", "musicVolume", 0, 100, () => this.audio.musicVolume()),
      check("Show _pictures", "pictures", () => this.area.set_visible(st.pictures)),
      check("_Large text", "large", () => this.applyStyle()),
      check("_High contrast", "contrast", () => { this.applyStyle(); this.area.queue_draw(); }),
      this.label(this.user ? "Settings are saved for " + this.user + "." : "You are a guest: settings are not saved."),
      back], combo);
    this.say("Settings. Change your level, the voice, sounds, music, pictures and text size. Press Escape when you are done.", true, "narrator");
  }
  helpPage(back) {
    this.helpBack = back;
    const b = this.button("_Back", back);
    const l = this.label(HELP); l.set_selectable(true);
    this.page("help", "Help", [l, b], b);
    this.say("Help. Use the arrow keys to read it. Press Escape to go back. " + HELP.split("\n\n").slice(1, 3).join(" "), true, "narrator");
  }
  // -- keys
  onKey(ev) {
    const key = ev.get_keyval()[1], name = Gdk.keyval_name(key) || "";
    const st = this.settings;
    const inEntry = this.win.get_focus() instanceof Gtk.Entry;
    if (name === "F1") { if (this.pageId !== "help") this.helpPage(this.signedIn ? () => this.homePage() : () => this.signInPage()); return true; }
    if (name === "F2") { st.speech = !st.speech; this.persist(); if (!st.speech) this.speaker.stop(); this.speaker.say(st.speech ? "Voice on." : "Voice off.", true, st.rate); this.status.set_text(st.speech ? "Voice on." : "Voice off."); return true; }
    if (name === "F3") { st.sounds = !st.sounds; this.persist(); this.say(st.sounds ? "Sound effects on." : "Sound effects off.", true); return true; }
    if (name === "F4") { st.music = !st.music; this.persist(); this.audio.refreshMusic(); this.say(st.music ? "Music on." : "Music off.", true); return true; }
    if (name === "Escape") {
      this.speaker.stop();
      const id = this.pageId;
      if (id === "quiz" || id === "pairs") this.leaveRound();
      else if (id === "arcade" || id === "songs") this.subjectPage(this.sub);
      else if (id === "piano") { if (this.act && this.act.mode === "song") this.songsPage(this.sub, this.act); else this.subjectPage(this.sub); }
      else if (id === "pages") { if (this.act && this.act.type === "stories") this.storiesPage(this.sub, this.act); else this.subjectPage(this.sub); }
      else if (id === "stories" || id === "done") this.subjectPage(this.sub);
      else if (id === "subject" || id === "settings" || id === "progress" || id === "account") this.homePage();
      else if (id === "password2") this.accountPage();
      else if (id === "help") this.helpBack();
      else if (id === "password" || id === "newprofile") this.signInPage();
      return true;
    }
    if (inEntry) return false;
    if (this.pageId === "piano" && this.mc) {
      const st = ev.get_state()[1];
      if (st & (Gdk.ModifierType.CONTROL_MASK | Gdk.ModifierType.MOD1_MASK)) return false;
      const arrows = { Up: "up", Down: "down", Left: "left", Right: "right", F5: "record", F6: "playback", F7: "names" };
      if (arrows[name]) { this.mcAction(arrows[name]); return true; }
      if (name === "space" && !(this.win.get_focus() instanceof Gtk.Button)) { this.mcAction("repeat"); return true; }
      const ch = String.fromCharCode(Gdk.keyval_to_unicode(Gdk.keyval_to_lower(key)) || 0);
      if (ch && NS.mcKeyInfo(ch, 0)) {
        // Holding a key down plays it once, not over and over.
        if (!this.mcHeld.has(ch)) { this.mcHeld.add(ch); this.mcPress(ch); }
        return true;
      }
    }
    if (this.pageId === "arcade" && this.arc) {
      const map = { Left: "left", Right: "right", Up: "up", Down: "down", 1: "1", 2: "2", 3: "3", 4: "4", t: "t", T: "t", f: "f", F: "f", r: "repeat", R: "repeat", s: "status", S: "status" };
      // Arrow keys play the game here instead of moving between buttons.
      if (map[name]) { this.arcAction(map[name]); return true; }
    }
    if (this.pageId === "quiz" && this.round) {
      const q = this.round.q;
      if (q.tf && !this.answered && (name === "t" || name === "T" || name === "f" || name === "F")) { this.answer(name.toLowerCase() === "t" ? 0 : 1); return true; }
      if (/^[1-9]$/.test(name) && q.choices && !q.tf && !this.answered) { const i = parseInt(name, 10) - 1; if (i < q.choices.length) this.answer(i); return true; }
      if (name === "r" || name === "R") { this.repeatQuestion(); return true; }
      if ((name === "l" || name === "L") && q.listen) { this.playListen(q); return true; }
      if ((name === "n" || name === "N") && this.answered) { if (this.round.n >= this.round.total) this.endRound(); else this.askNext(""); return true; }
    }
    if ((name === "r" || name === "R") && this.lastText && this.pageId !== "settings") { this.say(this.lastText, true, this.lastWho); return true; }
    return false;
  }
  quit() { this.audio.stopAll(); this.speaker.close(); this.persist(); this.win.destroy(); }
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// A check for tests: open every page on a hidden screen, then quit.
function selfTest(w) {
  w.useProfile(null);
  const s = NS.SUBJECTS;
  const letters = NS.findSubject("letters"), reading = NS.findSubject("reading");
  w.subjectPage(letters); w.startQuiz(letters, letters.activities[1]); w.answer(0); w.askNext("");
  w.startQuiz(reading, reading.activities[1]);
  const tf = NS.findSubject("truth"); w.settings.level = 0; w.startQuiz(tf, tf.activities[0]);
  if (!(w.round.q.tf && w.choiceButtons.length === 2)) throw new Error("True or False needs T and F buttons");
  w.answer(w.round.q.answer); if (w.round.score !== 1) throw new Error("T or F answer not counted"); w.settings.level = 2;
  const pairsSub = NS.findSubject("pairs"), manners = NS.findSubject("manners");
  w.startPairs(pairsSub, pairsSub.activities[0]); w.flip(0); w.flip(1);
  w.startQuiz(manners, manners.activities[1]); w.answer(w.round.q.answer);
  w.startPairs(manners, manners.activities[3]); w.startPages(manners, manners.activities[2], manners.activities[2].pages(), 0);
  w.startPages(letters, letters.activities[0], letters.activities[0].pages(), 0);
  const picw = NS.findSubject("words4kids"), college = NS.findSubject("college");
  w.startQuiz(picw, picw.activities[1]); if (!w.round.q.pics) throw new Error("Picture Words needs picture answers"); w.answer(w.round.q.answer);
  w.startPages(picw, picw.activities[0], picw.activities[0].pages(), 0);
  w.settings.level = 5; w.startQuiz(college, college.activities[0]); w.answer(w.round.q.answer); w.startQuiz(college, college.activities[6]); w.settings.level = 2;
  const musicSub = NS.findSubject("music");
  w.startMusic(musicSub, musicSub.activities[0], 0); for (const k of "asdfq1z;".split("")) w.mcPress(k); w.mcAction("up"); w.mcAction("record"); w.mcPress("g"); w.mcAction("record"); w.mcAction("playback"); w.mcAction("finish");
  w.songsPage(musicSub, musicSub.activities[1]); w.startMusic(musicSub, musicSub.activities[1], 0); for (const k of w.mc.keys) w.mcPress(k); if (!w.mc.over) throw new Error("song not finished");
  w.startMusic(musicSub, musicSub.activities[2], 0); w.mcPress("a"); w.mcAction("repeat");
  const arcade = NS.findSubject("arcade");
  for (const a of arcade.activities) { w.startArcade(arcade, a); for (let k = 0; k < 30; k++) w.arcTick(); for (const key of ["left", "right", "up", "down", "1", "t", "status", "repeat"]) w.arcAction(key); if (!w.arc) throw new Error("arcade stopped " + a.id); }
  const stories = NS.findSubject("stories"); w.storiesPage(stories, stories.activities[0]);
  w.accountPage(); w.progressPage(); w.settingsPage(); w.helpPage(() => {}); w.signInPage(); w.newProfilePage();
  print("SELFTEST OK " + NS.SUBJECTS.length + " subjects");
  w.quit();
}

const app = new Gtk.Application({ application_id: APP_ID, flags: Gio.ApplicationFlags.FLAGS_NONE });
let main = null;
app.connect("activate", () => {
  if (main) { main.win.present(); return; }
  main = new Win(app);
  if (GLib.getenv("SONA_TOON_SELFTEST")) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { selfTest(main); return false; });
});
app.run([System.programInvocationName].concat(ARGV));

// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School: pictures, drawn with a small "pen" that the Linux app (Cairo)
// and the web app (canvas) both provide: rect, circle, ring, line, poly, text.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). All drawings are original.
// Pictures are only for sighted players: everything in them is also spoken.
"use strict";
var INK = [0.15, 0.12, 0.2], WHITE = [1, 1, 1], PINK = [1, 0.6, 0.7], BLACK = [0.05, 0.05, 0.08];
var COLORS = { red: [0.9, 0.2, 0.2], blue: [0.2, 0.4, 0.95], yellow: [1, 0.85, 0.1], green: [0.2, 0.7, 0.3], orange: [1, 0.55, 0.1], purple: [0.6, 0.3, 0.8], pink: [1, 0.6, 0.75], white: [0.97, 0.97, 0.97], black: [0.1, 0.1, 0.1], gray: [0.55, 0.55, 0.55], brown: [0.55, 0.35, 0.2] };
function eyes(p, x, y, s, gap) { for (const d of [-gap, gap]) { p.circle(x + d * s, y, 7 * s, WHITE); p.circle(x + d * s + 1.5 * s, y + 1 * s, 3.5 * s, BLACK); } }
function smile(p, x, y, s, w) { for (let i = -4; i <= 4; i++) { const a = i / 4; p.circle(x + a * w * s, y + (1 - a * a) * 6 * s, 2 * s, INK); } }
// Each teacher, centered at x, y, about 100*s tall.
var PORTRAITS = {
  narrator: (p, x, y, s) => { p.rect(x - 35 * s, y - 40 * s, 70 * s, 80 * s, [0.95, 0.9, 0.75]); p.line(x, y - 40 * s, x, y + 40 * s, [0.6, 0.4, 0.2], 4 * s); p.text("Story", x, y + 5 * s, 16 * s, INK, "center"); },
  biscuit: (p, x, y, s) => { const c = CAST.biscuit.color; p.circle(x - 38 * s, y + 2 * s, 17 * s, [0.55, 0.35, 0.18]); p.circle(x + 38 * s, y + 2 * s, 17 * s, [0.55, 0.35, 0.18]);
    p.circle(x, y, 38 * s, c); p.circle(x - 16 * s, y - 12 * s, 12 * s, [0.6, 0.4, 0.2]); p.circle(x, y + 16 * s, 19 * s, WHITE); p.circle(x, y + 7 * s, 7 * s, BLACK);
    eyes(p, x, y - 10 * s, s, 14); smile(p, x, y + 17 * s, s, 10);
    p.poly([[x - 34 * s, y - 26 * s], [x + 34 * s, y - 26 * s], [x + 22 * s, y - 50 * s], [x - 22 * s, y - 50 * s]], [0.35, 0.5, 0.3]); p.rect(x - 40 * s, y - 30 * s, 80 * s, 6 * s, [0.25, 0.38, 0.22]);
    p.poly([[x - 26 * s, y + 34 * s], [x + 26 * s, y + 34 * s], [x, y + 54 * s]], [0.85, 0.15, 0.15]); p.circle(x - 8 * s, y + 40 * s, 2.5 * s, WHITE); p.circle(x + 8 * s, y + 40 * s, 2.5 * s, WHITE); },
  patch: (p, x, y, s) => { const hair = [0.62, 0.3, 0.75]; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.circle(x + Math.cos(a) * 36 * s, y - 6 * s + Math.sin(a) * 34 * s, 11 * s, hair); }
    for (const d of [-1, 1]) { p.line(x + d * 34 * s, y, x + d * 46 * s, y + 40 * s, hair, 9 * s); p.circle(x + d * 46 * s, y + 42 * s, 6 * s, [1, 0.8, 0.2]); }
    p.circle(x, y, 32 * s, [1, 0.88, 0.78]); p.circle(x - 12 * s, y - 6 * s, 6 * s, [0.25, 0.25, 0.3]); p.circle(x + 12 * s, y - 6 * s, 6 * s, [0.25, 0.25, 0.3]); p.circle(x - 12 * s, y - 6 * s, 2 * s, WHITE); p.circle(x + 12 * s, y - 6 * s, 2 * s, WHITE);
    p.circle(x, y + 4 * s, 4 * s, [0.95, 0.55, 0.5]); p.poly([[x + 16 * s, y + 6 * s], [x + 26 * s, y + 6 * s], [x + 21 * s, y + 14 * s]], [0.9, 0.3, 0.45]); p.circle(x + 18 * s, y + 6 * s, 3 * s, [0.9, 0.3, 0.45]); p.circle(x + 24 * s, y + 6 * s, 3 * s, [0.9, 0.3, 0.45]);
    smile(p, x, y + 13 * s, s, 9); p.rect(x - 30 * s, y + 32 * s, 60 * s, 16 * s, [1, 0.75, 0.3]); for (let i = 0; i < 4; i++) p.rect(x - 30 * s + i * 15 * s, y + 32 * s, 7 * s, 16 * s, [0.95, 0.6, 0.2]); },
  button: (p, x, y, s) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; p.circle(x + Math.cos(a) * 36 * s, y - 14 * s + Math.sin(a) * 26 * s, 11 * s, [0.5, 0.32, 0.18]); }
    p.circle(x, y, 34 * s, [1, 0.88, 0.78]); p.circle(x - 13 * s, y - 6 * s, 5 * s, BLACK); p.circle(x + 13 * s, y - 6 * s, 5 * s, BLACK);
    p.circle(x, y + 4 * s, 7 * s, [0.3, 0.45, 0.85]); p.circle(x - 2 * s, y + 3 * s, 1.5 * s, WHITE); p.circle(x + 2 * s, y + 3 * s, 1.5 * s, WHITE); smile(p, x, y + 15 * s, s, 9);
    p.rect(x - 30 * s, y + 34 * s, 60 * s, 16 * s, [0.2, 0.6, 0.3]); p.line(x - 30 * s, y + 42 * s, x + 30 * s, y + 42 * s, [1, 0.9, 0.3], 2 * s); },
  pip: (p, x, y, s) => { const c = CAST.pip.color; p.circle(x, y + 5 * s, 38 * s, c); p.poly([[x - 50 * s, y], [x - 25 * s, y - 10 * s], [x - 25 * s, y + 20 * s]], [0.95, 0.7, 0.1]);
    p.poly([[x - 5 * s, y - 32 * s], [x + 3 * s, y - 52 * s], [x + 8 * s, y - 30 * s]], [1, 0.75, 0.1]); eyes(p, x, y - 8 * s, s, 13); p.poly([[x - 8 * s, y + 6 * s], [x + 8 * s, y + 6 * s], [x, y + 18 * s]], [1, 0.5, 0.1]);
    p.circle(x - 25 * s, y + 10 * s, 5 * s, PINK); p.circle(x + 25 * s, y + 10 * s, 5 * s, PINK); p.text("♪", x + 45 * s, y - 25 * s, 24 * s, [0.3, 0.3, 0.8], "center"); },
  jasper: (p, x, y, s) => { const c = CAST.jasper.color; for (const d of [-1, 1]) { p.poly([[x + d * 6 * s, y - 25 * s], [x + d * 30 * s, y - 88 * s], [x + d * 30 * s, y - 25 * s]], c); p.poly([[x + d * 24 * s, y - 72 * s], [x + d * 30 * s, y - 88 * s], [x + d * 31 * s, y - 70 * s]], BLACK); p.poly([[x + d * 14 * s, y - 28 * s], [x + d * 27 * s, y - 70 * s], [x + d * 26 * s, y - 28 * s]], PINK); }
    p.circle(x, y, 36 * s, c); p.circle(x, y + 14 * s, 18 * s, [0.98, 0.94, 0.85]); eyes(p, x, y - 10 * s, s, 13); p.circle(x, y + 6 * s, 5 * s, [0.35, 0.2, 0.15]); smile(p, x, y + 16 * s, s, 9);
    p.poly([[x, y + 42 * s], [x - 18 * s, y + 33 * s], [x - 18 * s, y + 51 * s]], [0.2, 0.3, 0.8]); p.poly([[x, y + 42 * s], [x + 18 * s, y + 33 * s], [x + 18 * s, y + 51 * s]], [0.2, 0.3, 0.8]); p.circle(x, y + 42 * s, 5 * s, [0.15, 0.22, 0.65]); },
  hubert: (p, x, y, s) => { p.circle(x, y + 5 * s, 34 * s, [1, 0.82, 0.7]); p.rect(x - 45 * s, y - 30 * s, 90 * s, 10 * s, [0.3, 0.45, 0.25]); p.rect(x - 30 * s, y - 60 * s, 60 * s, 32 * s, [0.35, 0.55, 0.3]); p.rect(x - 30 * s, y - 36 * s, 60 * s, 6 * s, [0.6, 0.35, 0.2]);
    eyes(p, x, y - 5 * s, s, 12); p.circle(x, y + 12 * s, 11 * s, [1, 0.6, 0.55]); smile(p, x, y + 24 * s, s, 9); p.circle(x - 34 * s, y + 6 * s, 7 * s, [1, 0.75, 0.65]); p.circle(x + 34 * s, y + 6 * s, 7 * s, [1, 0.75, 0.65]); },
  zuzu: (p, x, y, s) => { for (let i = 0; i < 4; i++) p.ring(x, y, (46 + i * 7) * s, [0.75, 0.65, 0.5], 2 * s); p.circle(x, y, 38 * s, CAST.zuzu.color); p.circle(x - 30 * s, y - 28 * s, 10 * s, CAST.zuzu.color); p.circle(x + 30 * s, y - 28 * s, 10 * s, CAST.zuzu.color);
    p.circle(x, y + 12 * s, 20 * s, [0.75, 0.55, 0.4]); p.circle(x, y + 4 * s, 9 * s, BLACK); eyes(p, x, y - 14 * s, s, 13); smile(p, x, y + 18 * s, s, 10); },
  goose: (p, x, y, s) => { p.circle(x, y + 10 * s, 36 * s, WHITE); p.ring(x, y + 10 * s, 36 * s, [0.7, 0.7, 0.75], 2 * s); p.poly([[x - 40 * s, y - 15 * s], [x, y - 55 * s], [x + 40 * s, y - 15 * s]], [0.55, 0.3, 0.7]); p.rect(x - 45 * s, y - 18 * s, 90 * s, 7 * s, [0.55, 0.3, 0.7]);
    eyes(p, x, y + 2 * s, s, 12); p.poly([[x - 12 * s, y + 16 * s], [x + 12 * s, y + 16 * s], [x, y + 30 * s]], [1, 0.6, 0.1]); p.rect(x - 22 * s, y + 42 * s, 44 * s, 8 * s, [0.9, 0.3, 0.4]); },
  peter: (p, x, y, s) => { const c = [0.65, 0.5, 0.35]; for (const d of [-1, 1]) p.poly([[x + d * 6 * s, y - 25 * s], [x + d * 16 * s, y - 75 * s], [x + d * 26 * s, y - 25 * s]], c);
    p.circle(x, y, 34 * s, c); p.circle(x, y + 12 * s, 16 * s, [0.92, 0.88, 0.8]); eyes(p, x, y - 8 * s, s, 12); p.circle(x, y + 6 * s, 5 * s, PINK); p.rect(x - 36 * s, y + 30 * s, 72 * s, 22 * s, CAST.peter.color); p.circle(x, y + 40 * s, 4 * s, [1, 0.85, 0.2]); },
  alice: (p, x, y, s) => { p.circle(x, y - 6 * s, 42 * s, [1, 0.85, 0.35]); p.rect(x - 42 * s, y - 6 * s, 84 * s, 40 * s, [1, 0.85, 0.35]); p.circle(x, y, 32 * s, [1, 0.88, 0.8]); p.rect(x - 40 * s, y - 34 * s, 80 * s, 8 * s, BLACK);
    eyes(p, x, y - 4 * s, s, 12); smile(p, x, y + 14 * s, s, 8); p.rect(x - 30 * s, y + 32 * s, 60 * s, 20 * s, CAST.alice.color); p.rect(x - 15 * s, y + 32 * s, 30 * s, 20 * s, WHITE); },
  whiterabbit: (p, x, y, s) => { for (const d of [-1, 1]) { p.poly([[x + d * 6 * s, y - 25 * s], [x + d * 18 * s, y - 80 * s], [x + d * 28 * s, y - 25 * s]], WHITE); p.poly([[x + d * 11 * s, y - 28 * s], [x + d * 18 * s, y - 68 * s], [x + d * 23 * s, y - 28 * s]], PINK); }
    p.circle(x, y, 34 * s, WHITE); p.ring(x, y, 34 * s, [0.75, 0.75, 0.8], 2 * s); p.circle(x - 12 * s, y - 6 * s, 5 * s, [0.9, 0.3, 0.4]); p.circle(x + 12 * s, y - 6 * s, 5 * s, [0.9, 0.3, 0.4]); p.circle(x, y + 8 * s, 4 * s, PINK);
    p.rect(x - 30 * s, y + 30 * s, 60 * s, 22 * s, [0.85, 0.2, 0.25]); p.circle(x + 40 * s, y + 30 * s, 13 * s, [1, 0.8, 0.2]); p.circle(x + 40 * s, y + 30 * s, 10 * s, WHITE); p.line(x + 40 * s, y + 30 * s, x + 40 * s, y + 22 * s, BLACK, 2 * s); p.line(x + 40 * s, y + 30 * s, x + 46 * s, y + 30 * s, BLACK, 2 * s); },
  dorothy: (p, x, y, s) => { p.circle(x, y - 8 * s, 38 * s, [0.45, 0.28, 0.15]); for (const d of [-1, 1]) p.rect(x + d * 38 * s - 6 * s, y - 5 * s, 12 * s, 45 * s, [0.45, 0.28, 0.15]); p.circle(x, y, 32 * s, [1, 0.88, 0.8]);
    eyes(p, x, y - 4 * s, s, 12); smile(p, x, y + 14 * s, s, 8); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) p.rect(x - 30 * s + i * 10 * s, y + 32 * s + j * 10 * s, 10 * s, 10 * s, (i + j) % 2 ? WHITE : CAST.dorothy.color);
    for (const d of [-1, 1]) p.circle(x + d * 38 * s, y + 42 * s, 5 * s, [0.3, 0.5, 1]); },
  scarecrow: (p, x, y, s) => { for (let i = -3; i <= 3; i++) p.line(x + i * 10 * s, y + 30 * s, x + i * 13 * s, y + 52 * s, [0.95, 0.8, 0.3], 3 * s); p.circle(x, y, 34 * s, [0.95, 0.88, 0.7]);
    p.poly([[x - 50 * s, y - 25 * s], [x + 50 * s, y - 25 * s], [x + 22 * s, y - 35 * s], [x + 10 * s, y - 70 * s], [x - 15 * s, y - 70 * s], [x - 22 * s, y - 35 * s]], [0.5, 0.35, 0.6]);
    eyes(p, x, y - 4 * s, s, 12); p.poly([[x - 5 * s, y + 4 * s], [x + 5 * s, y + 4 * s], [x, y + 12 * s]], [1, 0.5, 0.2]); smile(p, x, y + 16 * s, s, 12); },
  tinman: (p, x, y, s) => { const tin = CAST.tinman.color, dark = [0.55, 0.58, 0.62];
    p.poly([[x - 22 * s, y - 30 * s], [x + 22 * s, y - 30 * s], [x + 4 * s, y - 52 * s], [x + 4 * s, y - 70 * s], [x - 4 * s, y - 70 * s], [x - 4 * s, y - 52 * s]], dark);
    p.rect(x - 32 * s, y - 32 * s, 64 * s, 62 * s, tin); for (const d of [-1, 1]) { p.circle(x + d * 28 * s, y - 26 * s, 2.5 * s, dark); p.circle(x + d * 28 * s, y + 24 * s, 2.5 * s, dark); }
    eyes(p, x, y - 10 * s, s, 12); p.poly([[x - 3 * s, y], [x + 3 * s, y], [x, y + 9 * s]], dark); smile(p, x, y + 14 * s, s, 9);
    p.rect(x - 24 * s, y + 30 * s, 48 * s, 22 * s, tin); p.circle(x - 4 * s, y + 38 * s, 5 * s, [0.9, 0.15, 0.25]); p.circle(x + 4 * s, y + 38 * s, 5 * s, [0.9, 0.15, 0.25]); p.poly([[x - 9 * s, y + 39 * s], [x + 9 * s, y + 39 * s], [x, y + 49 * s]], [0.9, 0.15, 0.25]); },
  hoot: (p, x, y, s) => { const c = CAST.hoot.color; p.circle(x, y + 6 * s, 40 * s, c); p.circle(x, y + 22 * s, 24 * s, [0.85, 0.75, 0.55]);
    for (const d of [-1, 1]) { p.poly([[x + d * 18 * s, y - 28 * s], [x + d * 34 * s, y - 44 * s], [x + d * 34 * s, y - 20 * s]], c); p.circle(x + d * 15 * s, y - 4 * s, 15 * s, [0.98, 0.92, 0.75]); p.circle(x + d * 15 * s, y - 4 * s, 7 * s, BLACK); p.circle(x + d * 13 * s, y - 6 * s, 2.5 * s, WHITE); p.ring(x + d * 15 * s, y - 4 * s, 16 * s, [0.2, 0.2, 0.25], 2.5 * s); }
    p.line(x - 1 * s, y - 4 * s, x + 1 * s, y - 4 * s, [0.2, 0.2, 0.25], 2.5 * s); p.poly([[x - 6 * s, y + 8 * s], [x + 6 * s, y + 8 * s], [x, y + 18 * s]], [1, 0.65, 0.1]);
    p.poly([[x - 40 * s, y - 36 * s], [x, y - 50 * s], [x + 40 * s, y - 36 * s], [x, y - 22 * s]], BLACK); p.rect(x - 16 * s, y - 36 * s, 32 * s, 10 * s, BLACK); p.line(x + 30 * s, y - 38 * s, x + 36 * s, y - 14 * s, [1, 0.8, 0.1], 2.5 * s); p.circle(x + 36 * s, y - 12 * s, 4 * s, [1, 0.8, 0.1]); },
  melody: (p, x, y, s) => { const c = CAST.melody.color; for (const dd of [-1, 1]) { p.circle(x + dd * 34 * s, y - 30 * s, 24 * s, c); p.circle(x + dd * 34 * s, y - 30 * s, 15 * s, PINK); }
    p.circle(x, y, 36 * s, c); p.circle(x, y + 16 * s, 16 * s, [0.85, 0.85, 0.88]); eyes(p, x, y - 8 * s, s, 12); p.circle(x, y + 8 * s, 6 * s, PINK); smile(p, x, y + 20 * s, s, 7);
    for (const dd of [-1, 1]) for (const k of [-1, 1]) p.line(x + dd * 12 * s, y + 10 * s, x + dd * 40 * s, y + 10 * s + k * 6 * s, INK, 1.2);
    p.poly([[x, y + 40 * s], [x - 18 * s, y + 32 * s], [x - 18 * s, y + 48 * s]], [0.6, 0.3, 0.8]); p.poly([[x, y + 40 * s], [x + 18 * s, y + 32 * s], [x + 18 * s, y + 48 * s]], [0.6, 0.3, 0.8]);
    p.line(x + 30 * s, y + 30 * s, x + 58 * s, y - 10 * s, [0.3, 0.2, 0.15], 3 * s); drawShape(p, "star", x + 60 * s, y - 13 * s, 8 * s, [1, 0.85, 0.1]); },
  pinocchio: (p, x, y, s) => { const c = CAST.pinocchio.color; p.circle(x, y, 34 * s, c); p.rect(x + 20 * s, y + 2 * s, 38 * s, 7 * s, [0.8, 0.55, 0.3]); p.rect(x - 34 * s, y - 40 * s, 68 * s, 16 * s, [0.9, 0.2, 0.2]); p.circle(x, y - 40 * s, 22 * s, [0.9, 0.2, 0.2]);
    eyes(p, x, y - 6 * s, s, 12); smile(p, x, y + 16 * s, s, 9); p.circle(x - 22 * s, y + 10 * s, 6 * s, [1, 0.5, 0.45]); p.rect(x - 30 * s, y + 32 * s, 60 * s, 20 * s, [0.95, 0.85, 0.2]); p.rect(x - 10 * s, y + 32 * s, 20 * s, 8 * s, [0.2, 0.3, 0.8]); }
};
function drawShape(p, name, x, y, r, c) {
  const reg = n => { const pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } p.poly(pts, c); };
  if (name === "circle") p.circle(x, y, r, c);
  else if (name === "oval") { for (let i = -3; i <= 3; i++) p.circle(x + i * r / 4, y, r * 0.6, c); }
  else if (name === "square") p.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6, c);
  else if (name === "rectangle") p.rect(x - r * 1.2, y - r * 0.6, r * 2.4, r * 1.2, c);
  else if (name === "triangle") reg(3);
  else if (name === "pentagon") reg(5);
  else if (name === "hexagon") reg(6);
  else if (name === "octagon") reg(8);
  else if (name === "star") { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } p.poly(pts, c); }
  else if (name === "heart") { p.circle(x - r * 0.45, y - r * 0.2, r * 0.5, c); p.circle(x + r * 0.45, y - r * 0.2, r * 0.5, c); p.poly([[x - r * 0.93, y - r * 0.05], [x + r * 0.93, y - r * 0.05], [x, y + r * 0.95]], c); }
}
function drawThing(p, thing, x, y, r) {
  const t = thing === "bus" ? thing : thing.replace(/s$/, "");
  if (t === "carrot") { p.poly([[x - r * 0.4, y - r * 0.6], [x + r * 0.4, y - r * 0.6], [x, y + r]], [1, 0.55, 0.1]); p.line(x, y - r * 0.6, x, y - r, [0.2, 0.7, 0.2], r * 0.25); }
  else if (t === "apple") { p.circle(x, y, r * 0.8, [0.9, 0.15, 0.15]); p.line(x, y - r * 0.7, x + r * 0.2, y - r, [0.4, 0.25, 0.1], r * 0.15); }
  else if (t === "star") drawShape(p, "star", x, y, r * 0.9, [1, 0.8, 0.1]);
  else if (t === "balloon") { p.circle(x, y - r * 0.2, r * 0.7, [0.95, 0.3, 0.6]); p.line(x, y + r * 0.5, x, y + r, INK, 1.5); }
  else if (t === "cookie") { p.circle(x, y, r * 0.8, [0.8, 0.6, 0.3]); for (let i = 0; i < 4; i++) p.circle(x + Math.cos(i * 1.7) * r * 0.4, y + Math.sin(i * 1.7) * r * 0.4, r * 0.12, [0.3, 0.15, 0.05]); }
  else if (t === "duck") { p.circle(x, y + r * 0.2, r * 0.6, [1, 0.85, 0.1]); p.circle(x + r * 0.35, y - r * 0.4, r * 0.35, [1, 0.85, 0.1]); p.poly([[x + r * 0.6, y - r * 0.45], [x + r, y - r * 0.35], [x + r * 0.6, y - r * 0.25]], [1, 0.5, 0.1]); }
  else if (t === "button") { p.circle(x, y, r * 0.7, [0.3, 0.5, 0.9]); for (const d of [-1, 1]) for (const e of [-1, 1]) p.circle(x + d * r * 0.2, y + e * r * 0.2, r * 0.1, WHITE); }
  else if (PICS[t]) PICS[t](p, x, y, r);
  else { p.circle(x, y + r * 0.2, r * 0.6, [0.6, 0.4, 0.2]); p.rect(x - r * 0.6, y - r * 0.5, r * 1.2, r * 0.4, [0.4, 0.25, 0.1]); }
}
// Pictures for Picture Words. Each is centered at x, y, about 2*r across.
var PICS = {
  banana: (p, x, y, r) => { crescent(p, x, y - r * 0.1, r * 0.8, [1, 0.85, 0.15], Math.PI / 2); p.line(x + r * 0.55, y - r * 0.55, x + r * 0.7, y - r * 0.75, [0.45, 0.3, 0.1], r * 0.12); },
  cake: (p, x, y, r) => { p.rect(x - r * 0.8, y - r * 0.1, r * 1.6, r * 0.8, [0.95, 0.75, 0.55]); p.rect(x - r * 0.8, y - r * 0.25, r * 1.6, r * 0.25, [1, 0.6, 0.75]); for (const d of [-0.4, 0, 0.4]) { p.rect(x + d * r - r * 0.05, y - r * 0.65, r * 0.1, r * 0.4, [0.4, 0.6, 1]); p.circle(x + d * r, y - r * 0.75, r * 0.08, [1, 0.6, 0.1]); } },
  egg: (p, x, y, r) => { const c = [0.93, 0.8, 0.62], e = [0.65, 0.5, 0.35]; p.circle(x, y + r * 0.15, r * 0.6, e); p.circle(x, y - r * 0.2, r * 0.5, e); p.circle(x, y + r * 0.15, r * 0.55, c); p.circle(x, y - r * 0.2, r * 0.45, c); p.circle(x - r * 0.15, y - r * 0.3, r * 0.1, [0.98, 0.93, 0.85]); },
  cup: (p, x, y, r) => { p.poly([[x - r * 0.6, y - r * 0.6], [x + r * 0.5, y - r * 0.6], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], [0.3, 0.6, 0.9]); p.ring(x + r * 0.6, y, r * 0.3, [0.3, 0.6, 0.9], r * 0.12); },
  book: (p, x, y, r) => { p.rect(x - r * 0.9, y - r * 0.6, r * 0.88, r * 1.2, [0.95, 0.95, 0.9]); p.rect(x + r * 0.02, y - r * 0.6, r * 0.88, r * 1.2, [0.95, 0.95, 0.9]); p.line(x, y - r * 0.6, x, y + r * 0.6, [0.6, 0.3, 0.2], r * 0.08);
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) p.line(x + d * r * 0.15, y - r * 0.35 + i * r * 0.25, x + d * r * 0.75, y - r * 0.35 + i * r * 0.25, [0.6, 0.6, 0.7], 1.5); },
  house: (p, x, y, r) => { p.rect(x - r * 0.7, y - r * 0.1, r * 1.4, r * 0.9, [0.95, 0.8, 0.5]); p.poly([[x - r * 0.9, y - r * 0.1], [x, y - r * 0.9], [x + r * 0.9, y - r * 0.1]], [0.8, 0.25, 0.2]); p.rect(x - r * 0.15, y + r * 0.3, r * 0.3, r * 0.5, [0.5, 0.3, 0.15]); p.rect(x + r * 0.3, y + r * 0.05, r * 0.25, r * 0.25, [0.6, 0.85, 1]); },
  ball: (p, x, y, r) => { p.circle(x, y, r * 0.75, [0.95, 0.25, 0.3]); p.line(x - r * 0.75, y, x + r * 0.75, y, WHITE, r * 0.12); p.circle(x - r * 0.25, y - r * 0.3, r * 0.12, WHITE); },
  kite: (p, x, y, r) => { p.poly([[x, y - r * 0.9], [x + r * 0.55, y - r * 0.1], [x, y + r * 0.5], [x - r * 0.55, y - r * 0.1]], [0.6, 0.3, 0.9]); p.line(x, y + r * 0.5, x - r * 0.3, y + r * 0.95, INK, 1.5); for (const k of [0.65, 0.85]) p.circle(x - r * 0.15 - k * r * 0.1, y + k * r, r * 0.07, [1, 0.8, 0.1]); },
  hat: (p, x, y, r) => { p.rect(x - r * 0.9, y + r * 0.2, r * 1.8, r * 0.2, [0.2, 0.3, 0.6]); p.rect(x - r * 0.5, y - r * 0.6, r, r * 0.85, [0.2, 0.3, 0.6]); p.rect(x - r * 0.5, y + r * 0.02, r, r * 0.15, [0.95, 0.75, 0.2]); },
  shoe: (p, x, y, r) => { p.poly([[x - r * 0.8, y - r * 0.3], [x - r * 0.2, y - r * 0.3], [x - r * 0.1, y], [x + r * 0.7, y + r * 0.15], [x + r * 0.85, y + r * 0.45], [x - r * 0.8, y + r * 0.45]], [0.85, 0.3, 0.2]); p.rect(x - r * 0.85, y + r * 0.45, r * 1.75, r * 0.12, [0.25, 0.2, 0.2]); },
  umbrella: (p, x, y, r) => { p.poly([[x - r * 0.9, y - r * 0.1], [x - r * 0.6, y - r * 0.6], [x, y - r * 0.85], [x + r * 0.6, y - r * 0.6], [x + r * 0.9, y - r * 0.1]], [0.2, 0.6, 0.9]); p.line(x, y - r * 0.1, x, y + r * 0.7, INK, r * 0.08); p.line(x, y + r * 0.7, x - r * 0.2, y + r * 0.7, INK, r * 0.08); },
  cat: (p, x, y, r) => { const c = [0.95, 0.6, 0.25]; for (const d of [-1, 1]) p.poly([[x + d * r * 0.15, y - r * 0.5], [x + d * r * 0.6, y - r * 0.85], [x + d * r * 0.65, y - r * 0.25]], c); p.circle(x, y, r * 0.65, c);
    for (const d of [-1, 1]) { p.circle(x + d * r * 0.25, y - r * 0.1, r * 0.1, [0.2, 0.6, 0.2]); p.line(x + d * r * 0.2, y + r * 0.2, x + d * r * 0.85, y + r * 0.1, INK, 1.2); } p.circle(x, y + r * 0.12, r * 0.07, PINK); },
  dog: (p, x, y, r) => { const c = [0.75, 0.55, 0.35]; for (const d of [-1, 1]) p.circle(x + d * r * 0.6, y, r * 0.3, [0.5, 0.33, 0.2]); p.circle(x, y, r * 0.6, c); p.circle(x, y + r * 0.25, r * 0.3, [0.95, 0.88, 0.75]);
    for (const d of [-1, 1]) p.circle(x + d * r * 0.22, y - r * 0.15, r * 0.08, BLACK); p.circle(x, y + r * 0.15, r * 0.1, BLACK); },
  fish: (p, x, y, r) => { p.circle(x - r * 0.1, y, r * 0.5, [1, 0.55, 0.2]); p.circle(x + r * 0.15, y, r * 0.4, [1, 0.55, 0.2]); p.poly([[x - r * 0.5, y], [x - r * 0.95, y - r * 0.4], [x - r * 0.95, y + r * 0.4]], [1, 0.45, 0.1]); p.circle(x + r * 0.3, y - r * 0.1, r * 0.08, BLACK); },
  bird: (p, x, y, r) => { p.circle(x, y, r * 0.5, [0.3, 0.55, 0.95]); p.circle(x + r * 0.4, y - r * 0.35, r * 0.3, [0.3, 0.55, 0.95]); p.poly([[x + r * 0.65, y - r * 0.4], [x + r * 0.95, y - r * 0.3], [x + r * 0.65, y - r * 0.22]], [1, 0.6, 0.1]);
    p.poly([[x - r * 0.2, y - r * 0.1], [x - r * 0.9, y - r * 0.6], [x + r * 0.1, y + r * 0.15]], [0.2, 0.4, 0.8]); p.circle(x + r * 0.48, y - r * 0.42, r * 0.06, BLACK); },
  sun: (p, x, y, r) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.line(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, [1, 0.75, 0.1], r * 0.08); } p.circle(x, y, r * 0.5, [1, 0.85, 0.15]); },
  moon: (p, x, y, r) => { crescent(p, x, y, r * 0.75, [1, 0.88, 0.3], Math.PI); for (const st of [[0.5, -0.5], [0.7, 0.3]]) drawShape(p, "star", x + st[0] * r, y + st[1] * r, r * 0.12, [1, 0.85, 0.2]); },
  tree: (p, x, y, r) => { p.rect(x - r * 0.12, y, r * 0.24, r * 0.9, [0.5, 0.32, 0.15]); p.circle(x, y - r * 0.25, r * 0.55, [0.2, 0.65, 0.25]); p.circle(x - r * 0.35, y, r * 0.35, [0.2, 0.65, 0.25]); p.circle(x + r * 0.35, y, r * 0.35, [0.2, 0.65, 0.25]); },
  flower: (p, x, y, r) => { p.line(x, y, x, y + r * 0.95, [0.2, 0.6, 0.2], r * 0.08); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.circle(x + Math.cos(a) * r * 0.3, y - r * 0.2 + Math.sin(a) * r * 0.3, r * 0.2, [0.95, 0.4, 0.7]); } p.circle(x, y - r * 0.2, r * 0.17, [1, 0.85, 0.15]); },
  car: (p, x, y, r) => { p.rect(x - r * 0.9, y - r * 0.1, r * 1.8, r * 0.45, [0.9, 0.2, 0.2]); p.poly([[x - r * 0.5, y - r * 0.1], [x - r * 0.3, y - r * 0.5], [x + r * 0.35, y - r * 0.5], [x + r * 0.55, y - r * 0.1]], [0.9, 0.2, 0.2]);
    p.rect(x - r * 0.25, y - r * 0.42, r * 0.5, r * 0.28, [0.7, 0.9, 1]); for (const d of [-0.5, 0.5]) { p.circle(x + d * r, y + r * 0.38, r * 0.2, BLACK); p.circle(x + d * r, y + r * 0.38, r * 0.08, [0.7, 0.7, 0.7]); } },
  bus: (p, x, y, r) => { p.rect(x - r * 0.95, y - r * 0.5, r * 1.9, r * 0.9, [1, 0.8, 0.1]); for (let i = 0; i < 4; i++) p.rect(x - r * 0.85 + i * r * 0.42, y - r * 0.38, r * 0.32, r * 0.3, [0.7, 0.9, 1]); for (const d of [-0.6, 0.6]) p.circle(x + d * r, y + r * 0.45, r * 0.18, BLACK); },
  boat: (p, x, y, r) => { p.poly([[x - r * 0.9, y + r * 0.2], [x + r * 0.9, y + r * 0.2], [x + r * 0.6, y + r * 0.6], [x - r * 0.6, y + r * 0.6]], [0.6, 0.35, 0.2]); p.line(x, y + r * 0.2, x, y - r * 0.8, INK, r * 0.06); p.poly([[x + r * 0.05, y - r * 0.75], [x + r * 0.65, y + r * 0.1], [x + r * 0.05, y + r * 0.1]], WHITE); p.rect(x - r, y + r * 0.6, r * 2, r * 0.15, [0.3, 0.6, 0.95]); },
  heart: (p, x, y, r) => drawShape(p, "heart", x, y, r * 0.85, [0.92, 0.2, 0.35])
};
// A crescent (moon or banana): an outer arc and an inner arc, turned by rot.
function crescent(p, x, y, R, c, rot) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 16; pts.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); }
  for (let i = 16; i >= 0; i--) { const a = rot - Math.PI / 2 + i * Math.PI / 16; pts.push([x + Math.cos(a) * R * 0.45 + Math.cos(rot) * -R * 0.05, y + Math.sin(a) * R * 0.85]); }
  p.poly(pts, c);
}
// One picture word on its own, for answer buttons.
function drawWordPic(p, word, w, h, contrast) {
  p.rect(0, 0, w, h, contrast ? BLACK : [1, 0.98, 0.9]);
  drawThing(p, word, w / 2, h / 2, Math.min(w, h) * 0.42);
}
function drawPicture(p, pic, x, y, w, h) {
  if (!pic) return;
  const cx = x + w / 2, cy = y + h / 2, m = Math.min(w, h);
  if (pic.kind === "letter" || pic.kind === "word" || pic.kind === "big") { p.rect(x + 8, y + 8, w - 16, h - 16, [1, 1, 0.92]); const sz = pic.kind === "letter" ? m * 0.42 : Math.min(m * 0.3, (w - 30) / Math.max(3, String(pic.value).length) * 1.6); p.text(String(pic.value), cx, cy + sz * 0.35, sz, [0.2, 0.25, 0.7], "center"); }
  else if (pic.kind === "cast") { (PORTRAITS[pic.value] || PORTRAITS.narrator)(p, cx, cy + m * 0.08, m / 130); }
  else if (pic.kind === "count") { const n = pic.value, cols = Math.min(n, 3), rows = Math.ceil(n / 3), r = Math.min(w / (cols * 2.6), h / (rows * 2.6)); for (let i = 0; i < n; i++) drawThing(p, pic.thing, cx + ((i % 3) - (cols - 1) / 2) * r * 2.4, cy + (Math.floor(i / 3) - (rows - 1) / 2) * r * 2.4, r); }
  else if (pic.kind === "sum") { const big = Math.max(pic.a, pic.b) > 6 || pic.op !== "+"; if (big) p.text(pic.a + " " + pic.op + " " + pic.b, cx, cy + m * 0.1, m * 0.24, [0.2, 0.25, 0.7], "center");
    else { const r = Math.min(w / ((pic.a + pic.b) * 2.2 + 4), h / 4); for (let i = 0; i < pic.a; i++) drawThing(p, "carrot", x + r * 1.5 + i * r * 2.1, cy, r); p.text("+", cx, cy + r * 0.5, r * 2, INK, "center"); for (let i = 0; i < pic.b; i++) drawThing(p, "carrot", x + w - r * 1.5 - i * r * 2.1, cy, r); } }
  else if (pic.kind === "two") { p.text(String(pic.a), x + w * 0.27, cy + m * 0.1, m * 0.28, [0.85, 0.3, 0.2], "center"); p.text(String(pic.b), x + w * 0.73, cy + m * 0.1, m * 0.28, [0.2, 0.4, 0.85], "center"); }
  else if (pic.kind === "thing") { p.rect(x + 8, y + 8, w - 16, h - 16, [1, 1, 0.92]); drawThing(p, pic.value, cx, cy, m * 0.38); }
  else if (pic.kind === "shape") drawShape(p, pic.value, cx, cy, m * 0.36, [0.95, 0.45, 0.2]);
  else if (pic.kind === "rect") { const sc = Math.min((w - 40) / pic.w, (h - 50) / pic.h); p.rect(cx - pic.w * sc / 2, cy - pic.h * sc / 2, pic.w * sc, pic.h * sc, [0.5, 0.75, 0.95]); p.text(String(pic.w), cx, cy - pic.h * sc / 2 - 6, 18, INK, "center"); p.text(String(pic.h), cx + pic.w * sc / 2 + 14, cy + 6, 18, INK, "center"); }
  else if (pic.kind === "paint") { p.circle(cx - m * 0.22, cy, m * 0.18, COLORS[pic.a] || INK); p.text("+", cx, cy + m * 0.06, m * 0.2, INK, "center"); p.circle(cx + m * 0.22, cy, m * 0.18, COLORS[pic.b] || INK); }
  else if (pic.kind === "clock") { const r = m * 0.42; p.circle(cx, cy, r, [1, 0.85, 0.3]); p.circle(cx, cy, r * 0.9, WHITE);
    for (let i = 1; i <= 12; i++) { const a = i / 12 * 2 * Math.PI - Math.PI / 2; p.text(String(i), cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75 + r * 0.06, r * 0.17, INK, "center"); }
    const ha = ((pic.h % 12) + pic.m / 60) / 12 * 2 * Math.PI - Math.PI / 2, ma = pic.m / 60 * 2 * Math.PI - Math.PI / 2;
    p.line(cx, cy, cx + Math.cos(ha) * r * 0.45, cy + Math.sin(ha) * r * 0.45, [0.8, 0.1, 0.2], r * 0.07); p.line(cx, cy, cx + Math.cos(ma) * r * 0.7, cy + Math.sin(ma) * r * 0.7, [0.1, 0.2, 0.7], r * 0.04); p.circle(cx, cy, r * 0.05, INK); }
}
// The whole scene: a sky, the teacher on the left, the picture on the right.
function drawScene(p, w, h, scene, contrast) {
  p.rect(0, 0, w, h, contrast ? BLACK : [0.75, 0.9, 1]);
  if (!contrast) { p.rect(0, h * 0.78, w, h * 0.22, [0.55, 0.82, 0.45]); p.circle(w - 40, 36, 22, [1, 0.9, 0.3]); for (const c of [[w * 0.3, 30], [w * 0.55, 45]]) { p.circle(c[0], c[1], 16, WHITE); p.circle(c[0] + 18, c[1] + 4, 13, WHITE); p.circle(c[0] - 16, c[1] + 5, 11, WHITE); } }
  const half = scene.pic ? w * 0.42 : w;
  const s = Math.min(half / 150, h / 150);
  if (scene.teacher && PORTRAITS[scene.teacher]) {
    if (contrast) p.circle(half / 2, h * 0.52, 62 * s, [0.25, 0.25, 0.3]);
    PORTRAITS[scene.teacher](p, half / 2, h * 0.52, s);
    p.text(CAST[scene.teacher].name, half / 2, h - 8, Math.max(12, 15 * s), contrast ? WHITE : INK, "center");
  }
  if (scene.pic) drawPicture(p, scene.pic, half, 10, w - half - 10, h - 20);
}

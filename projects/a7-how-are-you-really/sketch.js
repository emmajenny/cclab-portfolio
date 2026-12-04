// =====================================================
//  How Are You, Really?  —  a playable narrative
//  CC Lab Assignment #7 · Youhyun Oh
//  Controls: arrow keys = walk, mouse click = talk / choose
//  Scenes (switch): "cafe" -> "map" -> "night" -> "end"
//
//  Two kinds of text:
//   - what she THINKS (Korean) -> the box at the bottom, Korean in its own
//     same color, with the English translation in (parentheses)
//   - what people SAY out loud -> speech bubbles above the speaker
// =====================================================

const W = 600, H = 400;

// the five untranslatable words and a short English hint for each
const GLOSS = {
  "어색하다": "awkward",
  "긴장": "nervous",
  "답답하다": "stuck inside",
  "아쉽다": "a quiet letdown",
  "기 빨린다": "drained",
};

let scene;          // which scene we are in
let player;         // the protagonist (Player object)
let stations = [];  // the five moments of the day (Station objects)
let dorm;           // exit of the map scene
let runners = [];   // busy students in the hallway (Runner objects)
let dialog = null;  // spoken lines: { lines: [[who, text], ...], i, onDone }
let speech = null;  // the shrinking sentence (Sentence object)
let moment = null;  // the station moment that is playing now
let nextStation;    // index of the station the player must visit next
let cafeState, nightState, endT, flashT, starT = 0;

// ---------- art: rooms and people drawn for this project in a flat pixel style
//            (16x16 grid, drawn at 2x). Youhyun herself is drawn with for loops below.
// On OpenProcessing, upload all 10 PNG files (see README) in the Files tab.
const ASSETS = (typeof window !== "undefined" && window.ASSET_URLS) ||
  { cafeBg: "cafe_bg.png", cafeFg: "cafe_fg.png", npcs: "npcs.png",
    cafeMid: "cafe_mid.png", customers: "customers.png",
    campusBg: "campus_bg.png", campusFg: "campus_fg.png", runners: "runners.png",
    students: "students.png",
    dormBg: "dorm_bg.png" };
let studentSheet;
let cafeBg, cafeFg, cafeMid, customerSheet, npcSheet, campusBg, campusFg, runnerSheet, dormBg;

// plain browser images (no fetch), so they also load inside sandboxed pages
function loadArt(url) {
  const im = new Image();
  im.src = url;
  return im;
}

// draw an image (or a part of it) with crisp pixels
function drawArt(im, x, y, w, h, sx, sy, sw, sh) {
  if (!im || !im.complete || im.naturalWidth === 0) return;
  drawingContext.imageSmoothingEnabled = false;
  if (sx === undefined) drawingContext.drawImage(im, x, y, w, h);
  else drawingContext.drawImage(im, sx, sy, sw, sh, x, y, w, h);
}

// draw a character from npcs.png
// who: 0 cashier, 1 classmate, 2 barista, 3 professor, 4 roommate, 5 new friend
// dir: 0 right, 1 up, 2 left, 3 down
function drawNpc(who, dir, x, y) {
  // 16x20 frames drawn at 2x; y is kept as the old 64px-tall top, so shift down 24
  drawArt(npcSheet, x, y + 24, 32, 40, dir * 16, who * 20, 16, 20);
}

function setup() {
  createCanvas(W, H);
  noSmooth();
  textFont('sans-serif');
  cafeBg = loadArt(ASSETS.cafeBg);
  cafeFg = loadArt(ASSETS.cafeFg);
  cafeMid = loadArt(ASSETS.cafeMid);
  customerSheet = loadArt(ASSETS.customers);
  npcSheet = loadArt(ASSETS.npcs);
  campusBg = loadArt(ASSETS.campusBg);
  campusFg = loadArt(ASSETS.campusFg);
  runnerSheet = loadArt(ASSETS.runners);
  studentSheet = loadArt(ASSETS.students);
  dormBg = loadArt(ASSETS.dormBg);
  resetGame();
}

function resetGame() {
  scene = "cafe";
  cafeState = "enter";
  nightState = "ask";
  endT = 0;
  flashT = 0;
  dialog = null;
  speech = null;
  moment = null;
  nextStation = 0;

  player = new Player(176, 272);
  resetCafeLife();

  // the campus floor: three rooms on top, the hallway, the mart and event room below
  // Station(trigger area, room name, npc, sign position)
  stations = [
    new Station({ x: 62, y: 126, w: 28, h: 20 }, "Class",
                { who: 3, x: 136, y: 40, name: "Prof. Mark" }, { x: 8, y: 66 }),
    new Station({ x: 300, y: 60, w: 76, h: 30 }, "Studio", null, { x: 200, y: 66 }),
    new Station({ x: 392, y: 96, w: 150, h: 32 }, "Lounge",
                { who: 1, x: 496, y: 52, name: "Classmate" }, { x: 392, y: 104 }),
    new Station({ x: 392, y: 330, w: 210, h: 70 }, "Event",
                { who: 5, x: 548, y: 330, name: "New friend" }, { x: 548, y: 262 }),
    new Station({ x: 256, y: 296, w: 64, h: 24 }, "Mart",
                { who: 0, x: 256, y: 282, name: "Cashier" }, { x: 330, y: 262 }),
  ];
  dorm = { x: 64, y: 248, w: 64, h: 20 };

  // two lanes of people rushing through the hallway (feet y, speed, who, start x)
  runners = [
    new Runner(178, 2.2, 0, 40), new Runner(178, 2.2, 3, 360),
    new Runner(214, -1.7, 1, 520), new Runner(214, -1.7, 2, 200),
  ];
}

function draw() {
  switch (scene) {
    case "cafe":  drawCafe();  break;
    case "map":   drawMap();   break;
    case "night": drawNight(); break;
    case "end":   drawEnd();   break;
  }
}

// ---------- shared helpers ----------
function canMove() {
  return !dialog && !speech && !moment;
}

// lines = [[who, text], ...]   who: "you", "barista", "prof", "friend",
// "cashier", "roommate", or "narr" (narration -> bottom box)
function say(lines, onDone) {
  dialog = { lines: lines, i: 0, onDone: onDone };
}

// ko = what she thinks, koEn = English gloss of that thought,
// en = what actually comes out, word = untranslatable word collected
function speak(ko, koEn, en, word, onDone) {
  speech = new Sentence(ko, koEn, en, word, onDone);
}

function sceneLabel(t) {
  noStroke();
  fill(0, 120);
  textSize(11);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  text(t, 8, 6);
}

function drawBox(x, y, w, h, c, label, sub) {
  stroke(90);
  strokeWeight(1);
  fill(c);
  rect(x, y, w, h, 6);
  noStroke();
  fill(40);
  textAlign(CENTER, CENTER);
  if (label) { textSize(13); textStyle(BOLD); text(label, x + w / 2, y + h / 2 - (sub ? 8 : 0)); }
  textStyle(NORMAL);
  if (sub) { textSize(11); fill(80); text(sub, x + w / 2, y + h / 2 + 10); }
}

function hint(t) {
  if (dialog || speech) return;
  noStroke();
  textSize(11);
  fill(255, 210);
  rect(W / 2 - textWidth(t) / 2 - 8, H - 22, textWidth(t) + 16, 18, 9);
  fill(0, 160);
  textSize(11);
  textAlign(CENTER, BOTTOM);
  text(t, W / 2, H - 6);
}

function clickHint() {
  noStroke();
  textSize(11);
  fill(255, 210);
  rect(W - 62, H - 22, 56, 18, 9);
  fill(0, 150);
  textAlign(RIGHT, BOTTOM);
  text("click ▶", W - 10, H - 6);
}

// where each speaker stands: top and bottom of the head, horizontal center
function anchorOf(who) {
  if (who === "you") return { x: player.x + 16, top: player.y - 2, bottom: player.y + player.h };
  if (who === "barista") return { x: barista.x + 16, top: barista.y + 22, bottom: barista.y + barista.h };
  if (who === "roommate") return { x: roommate.x + 16, top: roommate.y, bottom: roommate.y + roommate.h };
  if (moment) {
    const n = stations[moment.i].npc();
    if (n) return { x: n.x + n.w / 2, top: n.y, bottom: n.y + n.h };
  }
  return { x: W / 2, top: 120, bottom: 140 };
}

function speakerName(who) {
  if (who === "you") return "You";
  if (who === "barista") return "Barista";
  if (who === "roommate") return "Roommate";
  if (moment) return stations[moment.i].npcName;
  return "";
}

// break a string into lines that fit maxW
function wrapLines(str, maxW) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (textWidth(test) > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// a comic-style speech bubble pointing at the speaker
function speechBubble(who, str) {
  const a = anchorOf(who);
  textSize(14);
  textStyle(NORMAL);
  const lines = wrapLines(str, 240);
  let tw = 0;
  for (const l of lines) tw = max(tw, textWidth(l));
  textSize(10);
  tw = max(tw, textWidth(speakerName(who)));
  const bw = tw + 24;
  const bh = 26 + lines.length * 18;
  const bx = constrain(a.x - bw / 2, 6, W - bw - 6);
  let by = a.top - bh - 12;
  let below = false;
  if (by < 4) { by = a.bottom + 12; below = true; }

  stroke(60);
  strokeWeight(1.5);
  fill(255);
  rect(bx, by, bw, bh, 10);
  // tail
  const tx = constrain(a.x, bx + 14, bx + bw - 14);
  noStroke();
  fill(255);
  if (below) triangle(tx - 7, by + 1, tx + 7, by + 1, a.x, a.bottom + 2);
  else triangle(tx - 7, by + bh - 1, tx + 7, by + bh - 1, a.x, a.top - 2);
  stroke(60);
  if (below) { line(tx - 7, by, a.x, a.bottom + 2); line(tx + 7, by, a.x, a.bottom + 2); }
  else { line(tx - 7, by + bh, a.x, a.top - 2); line(tx + 7, by + bh, a.x, a.top - 2); }
  strokeWeight(1);

  noStroke();
  fill(130);
  textSize(10);
  textAlign(LEFT, TOP);
  text(speakerName(who), bx + 12, by + 7);
  fill(25);
  textSize(14);
  for (let k = 0; k < lines.length; k++) text(lines[k], bx + 12, by + 21 + k * 18);
}

// narration / instructions in the bottom box
function narration(str) {
  stroke(60);
  fill(245, 243, 236);
  rect(16, 330, W - 32, 52, 8);
  noStroke();
  fill(70);
  textSize(13);
  textStyle(ITALIC);
  textAlign(LEFT, CENTER);
  text(str, 32, 356);
  textStyle(NORMAL);
}

function drawOverlays() {
  drawWordBubble();
  if (flashT > 0) {
    flashT--;
    fill(200, 40, 40);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("Watch out!", player.x + 16, player.y - 34);
  }
  if (dialog) {
    const [who, str] = dialog.lines[dialog.i];
    if (who === "narr") narration(str);
    else speechBubble(who, str);
    clickHint();
  }
  if (speech) { speech.update(); speech.display(); }
}

// a word with its translation, e.g. "어색하다 (awkward)"
function withGloss(word) {
  return word + " (" + GLOSS[word] + ")";
}

// thought bubble with the collected Korean words
function drawWordBubble() {
  if (player.words.length === 0 || scene === "night" || moment || dialog || speech) return;
  textSize(12);
  // pack the words into lines no wider than 280px
  const lines = [];
  let line = "";
  for (const w of player.words) {
    const item = withGloss(w);
    const test = line ? line + "  ·  " + item : item;
    if (textWidth(test) > 280 && line) { lines.push(line); line = item; }
    else line = test;
  }
  lines.push(line);
  let tw = 0;
  for (const l of lines) tw = max(tw, textWidth(l));
  const bw = tw + 24;
  const bh = 8 + lines.length * 16;
  const bx = constrain(player.x + 16 - bw / 2, 4, W - bw - 4);
  let by = player.y - bh - 8;
  if (by < 2) by = player.y + player.h + 8;  // no room above -> show below
  stroke(170);
  fill(255, 235);
  rect(bx, by, bw, bh, 11);
  noStroke();
  fill(40);
  textAlign(CENTER, TOP);
  for (let k = 0; k < lines.length; k++) text(lines[k], bx + bw / 2, by + 5 + k * 16);
}

// =====================================================
//  SCENE 1 — CAFE: "How are you?"
// =====================================================
const barista = { x: 288, y: 50, w: 32, h: 64, tx: 288, wait: 0, dir: 3 };

// ---------- cafe life: customers breathing, chatting, steam, a barista at work ----------
// customers.png rows: 0 laptop, 1 reader (behind the table), 2 hoodie, 3 chic, 4-5 couple, 6 in line
const cafeCustomers = [
  { row: 0, x: 62, y: 196, behind: true, phase: 0 },
  { row: 1, x: 126, y: 196, behind: true, phase: 31 },
  { row: 2, x: 88, y: 222, phase: 52 },
  { row: 3, x: 310, y: 212, phase: 12, sip: true },
  { row: 4, x: 438, y: 272, phase: 70, talk: 0 },
  { row: 5, x: 488, y: 272, phase: 25, talk: 1 },
  { row: 6, x: 444, y: 160, phase: 44 },
];
const cafeCups = [[350, 238], [478, 298], [238, 330], [58, 224], [118, 224]];
let walker;

function resetCafeLife() {
  barista.x = 288; barista.tx = 288; barista.wait = 60; barista.dir = 3;
  walker = { x: -40, y: 352, speed: 0.9, wait: 0 };
}

function drawCustomer(c) {
  // breathing: every person moves 1 pixel up and down on their own rhythm
  const bob = (frameCount + c.phase) % 80 < 40 ? 0 : 2;
  drawArt(customerSheet, c.x, c.y + bob, 32, 40, 0, c.row * 20, 16, 20);
  // the woman alone lifts her latte now and then
  if (c.sip && (frameCount + c.phase) % 240 < 50) {
    noStroke(); fill(250); rect(c.x + 22, c.y + 18 + bob, 6, 6);
    fill(120, 80, 50); rect(c.x + 24, c.y + 18 + bob, 2, 2);
  }
  // the couple takes turns talking
  if (c.talk !== undefined && floor(frameCount / 100) % 2 === c.talk) {
    const bx = c.x + 8, by = c.y - 14;
    noStroke(); fill(255); rect(bx, by, 22, 12, 5);
    triangle(bx + 6, by + 11, bx + 12, by + 11, bx + 6, by + 16);
    fill(70);
    const n = 1 + floor(frameCount / 15) % 3;
    for (let k = 0; k < n; k++) rect(bx + 4 + k * 6, by + 5, 3, 3);
  }
}

function drawSteam() {
  noStroke();
  for (const [cx, cy] of cafeCups) {
    for (let k = 0; k < 3; k++) {
      const t = (frameCount * 0.5 + k * 13 + cx) % 40;
      fill(255, 255, 255, 200 * (1 - t / 40));
      rect(cx + 2 * sin((frameCount + k * 20) * 0.08), cy - 4 - t, 2, 2);
    }
  }
}

function updateBarista() {
  // she works along the counter; she stops and faces you while you talk
  if (cafeState === "talking" || dialog || speech) { barista.dir = 3; return; }
  if (barista.wait > 0) { barista.wait--; barista.dir = 3; return; }
  const dx = barista.tx - barista.x;
  if (abs(dx) < 1) {
    barista.wait = floor(random(60, 160));
    barista.tx = random([200, 250, 300, 360, 410]);
  } else {
    barista.x += Math.sign(dx) * 0.8;
    barista.dir = dx > 0 ? 0 : 2;
  }
}

function drawWalker() {
  // a customer strolling across the room, back and forth
  if (walker.wait > 0) { walker.wait--; return; }
  walker.x += walker.speed;
  if (walker.x > W + 40 || walker.x < -48) {
    walker.speed *= -1;
    walker.wait = 150;
    return;
  }
  const f = floor(frameCount / 8) % 2;
  const col = (walker.speed > 0 ? 0 : 2) + f;
  drawArt(runnerSheet, walker.x, walker.y, 32, 40, col * 16, 1 * 20, 16, 20);
}
const cafeDoor = { x: 512, y: 60, w: 64, h: 30 };
// things you cannot walk through (in canvas pixels) — Brooklyn cafe layout
const cafeSolids = [
  { x: 0, y: 0, w: 600, h: 84 },      // brick wall
  { x: 128, y: 96, w: 352, h: 62 },   // counter
  { x: 32, y: 208, w: 130, h: 62 },   // communal table + stools
  { x: 306, y: 212, w: 84, h: 52 },   // bistro table + customer
  { x: 434, y: 272, w: 84, h: 52 },   // bistro table + couple
  { x: 444, y: 160, w: 32, h: 40 },   // customer waiting in line
  { x: 210, y: 322, w: 60, h: 34 },   // bistro table
  { x: 12, y: 336, w: 26, h: 64 },    // plant
  { x: 572, y: 332, w: 28, h: 68 },   // plant
];

function drawCafe() {
  noSmooth();
  background(150, 110, 70);
  drawArt(cafeBg, 0, 0, 608, 416);
  // people behind the communal table, then the table in front of them
  for (const c of cafeCustomers) if (c.behind) drawCustomer(c);
  drawArt(cafeMid, 0, 0, 608, 416);
  updateBarista();
  const bbob = barista.dir !== 3 && floor(frameCount / 8) % 2 ? 2 : 0;   // little steps
  drawNpc(2, barista.dir, barista.x, barista.y - bbob);   // barista behind the counter
  drawWalker();                              // walks behind the corner plants
  drawArt(cafeFg, 0, 0, 608, 416);          // counter (in front of her) + corner plants
  for (const c of cafeCustomers) if (!c.behind) drawCustomer(c);
  drawSteam();
  sceneLabelOnArt("SCENE 1 \u00B7 CAFE \u00B7 morning");

  const open = cafeState === "done";
  if (open) {
    noFill();
    stroke(255, 220, 90);
    strokeWeight(3);
    rect(cafeDoor.x - 2, 6, cafeDoor.w + 4, 78, 4);
    strokeWeight(1);
  }

  if (canMove()) player.update(cafeSolids);
  player.display();

  // walk up to the counter -> the barista asks
  if (cafeState === "enter" && canMove() && player.y < 175 &&
      player.x > 128 && player.x < 470) {
    cafeState = "talking";
    say([["barista", "Hi! How are you?"]], () =>
      speak("응\u2026 사실 좀 피곤해. 어제 과제하느라 새벽 4시에 잤고, 집도 좀 그립고\u2026",
            "Honestly\u2026 I'm a bit tired. I stayed up till 4 a.m. on an assignment, and I kind of miss home\u2026",
            "Good, you?", null, () =>
        say([["barista", "Great! What can I get you?"],
             ["narr", "(She didn't really want to know.)"]], () => cafeState = "done")));
  }

  if (open && player.hits(cafeDoor)) goMap();

  drawOverlays();
  if (cafeState === "enter") hint("arrow keys: walk to the counter");
  if (open) hint("leave through the door (top right)");
}

// label with a soft backing so it reads on top of the art
function sceneLabelOnArt(t) {
  textSize(11);
  noStroke();
  fill(255, 200);
  rect(4, 4, textWidth(t) + 10, 16, 4);
  fill(40);
  textAlign(LEFT, TOP);
  text(t, 9, 6);
}

function goMap() {
  scene = "map";
  player.x = 8;
  player.y = 214;
  player.dir = "right";
}

// =====================================================
//  SCENE 2 — ONE DAY MAP: five small gaps
// =====================================================
// walls and big furniture you cannot walk through
const campusSolids = [
  { x: 0, y: 0, w: 608, h: 60 },       // top wall
  { x: 188, y: 0, w: 8, h: 160 },      // wall: class | studio
  { x: 380, y: 0, w: 8, h: 160 },      // wall: studio | lounge
  { x: 384, y: 30, w: 96, h: 64 },     // sofa
  { x: 544, y: 30, w: 64, h: 92 },     // palm
  { x: 0, y: 256, w: 256, h: 64 },     // south wall (with the dorm door)
  { x: 320, y: 256, w: 160, h: 64 },   // south wall
  { x: 544, y: 256, w: 64, h: 64 },    // south wall
  { x: 380, y: 320, w: 8, h: 96 },     // wall: mart | event
  { x: 224, y: 324, w: 96, h: 60 },    // mart counter
  { x: 384, y: 352, w: 128, h: 64 },   // snack table
  { x: 16, y: 112, w: 32, h: 14 },     // class desks
  { x: 60, y: 112, w: 32, h: 14 },
  { x: 104, y: 112, w: 32, h: 14 },
  { x: 16, y: 108, w: 32, h: 32 },     // students sitting in class
  { x: 104, y: 108, w: 32, h: 32 },
  { x: 208, y: 98, w: 112, h: 16 },    // studio chairs (aisle on the right)
  { x: 208, y: 126, w: 112, h: 16 },
];

// students sitting in the class and in the studio (students.png rows, canvas position)
const seatedStudents = [
  { row: 0, x: 16, y: 108, phase: 0 },    // class, desk 1
  { row: 1, x: 104, y: 108, phase: 37 },  // class, desk 3 (the middle desk is yours)
  { row: 2, x: 200, y: 80, phase: 12 },   // studio
  { row: 3, x: 264, y: 80, phase: 55 },
  { row: 4, x: 232, y: 108, phase: 24 },
  { row: 5, x: 296, y: 108, phase: 68 },
];

function drawStudents() {
  for (const s of seatedStudents) {
    const bob = (frameCount + s.phase) % 90 < 45 ? 0 : 2;
    drawArt(studentSheet, s.x, s.y + bob, 32, 32, 0, s.row * 16, 16, 16);
  }
}

function drawMap() {
  background(34, 34, 48);
  drawArt(campusBg, 0, 0, 608, 416);

  // NPCs, then the mart counter in front of the cashier
  drawStudents();
  for (const s of stations) s.drawNpc();
  drawArt(campusFg, 0, 0, 608, 416);
  for (let i = 0; i < stations.length; i++) {
    stations[i].display(i === nextStation && !moment);
  }

  // dorm door sign
  const unlocked = player.words.length >= 5;
  roomSign(unlocked ? "Dorm \u2192 go home" : "Dorm (later)", 66, 262, unlocked);
  if (unlocked) {
    noFill(); stroke(255, 220, 90); strokeWeight(3);
    rect(62, 254, 68, 64, 4); strokeWeight(1);
  }

  for (const r of runners) {
    r.update();
    r.display();
    if (canMove() && r.hits(player)) {
      // bumped! back to the side you came from
      player.y = player.y + 34 < 202 ? 134 : 214;
      flashT = 40;
    }
  }

  if (canMove()) player.update(campusSolids);
  player.display();

  if (canMove() && nextStation < stations.length && player.hits(stations[nextStation].area)) {
    startMoment(nextStation);
  }
  if (canMove() && unlocked && player.hits(dorm)) goNight();

  sceneLabelOnArt("SCENE 2 \u00B7 ONE DAY ON CAMPUS");
  if (moment) updateMoment();
  drawOverlays();
  if (canMove()) {
    hint(unlocked ? "walk home: the dorm door" : "go to the glowing room \u2014 watch out for people rushing by");
  }
}

function roomSign(t, x, y, active) {
  textSize(10);
  textStyle(BOLD);
  noStroke();
  fill(active ? color(255, 228, 120) : color(255, 255, 255, 220));
  rect(x, y, textWidth(t) + 10, 15, 3);
  fill(50);
  textAlign(LEFT, TOP);
  text(t, x + 5, y + 2);
  textStyle(NORMAL);
}

function startMoment(i) {
  moment = { i: i, t: 0, p: 0, choose: false, waiting: false };
  if (i === 0) { player.x = 60; player.y = 104; player.dir = "up"; }      // take the empty desk
  if (i === 1) { player.x = 330; player.y = 62; player.dir = "down"; }    // face the class
  if (i === 0) {
    say([["prof", "Hi everyone! Please, just call me Mark."]], () => {
      player.bow = 50;
      speak("교수님, 안녕하세요… 잘 부탁드립니다.",
            "Hello, Professor… (in the most polite form) I'm honored to learn from you.",
            "Hi… Mark.", "어색하다", finishMoment);
    });
  } else if (i === 1) {
    say([["narr", "Presentation day. Hold the mouse to keep reading your script."],
         ["narr", "(In Korea, an outline in my head was enough.)"]], () => moment.reading = true);
  } else if (i === 2) {
    say([["friend", "So, how was the show?"],
         ["you", "I think it was really… um…"]], () => moment.choose = true);
  } else if (i === 3) {
    say([["friend", "It was SO nice meeting you!"],
         ["friend", "Let's hang out sometime!"]], () =>
      speak("진짜? 좋아! 언제 볼까?", "Really? I'd love that! When should we meet?",
            "Yes! Text me!", null, () => {
        moment.waiting = true;
        moment.t = 0;
      }));
  } else if (i === 4) {
    moment.lines = ["Hi! How's your day going?",
                    "Oh, I love your earrings!",
                    "Any fun plans this weekend?",
                    "Have a good one!"];
  }
}

function updateMoment() {
  moment.t++;
  const i = moment.i;

  // 2 STUDIO — hold the mouse to keep reading
  if (i === 1 && moment.reading && !speech) {
    if (mouseIsPressed) moment.p = min(100, moment.p + 0.6);
    else moment.p = max(0, moment.p - 0.25);
    panel(120, 210, 360, 100);
    fill(30); textSize(13); textAlign(LEFT, TOP);
    text(mouseIsPressed ? "(reading the script, eyes on the paper…)"
                        : "(you look up… and the words scatter)", 136, 224);
    bar(136, 260, 328, moment.p);
    fill(110); textSize(11); text("hold mouse = read", 136, 284);
    if (moment.p >= 100) {
      moment.reading = false;
      speak("준비한 말은 훨씬 많았는데…", "I had so much more I wanted to say…",
            "Thank you. Any questions?", "긴장", finishMoment);
    }
  }

  // 3 LOUNGE — the missing word
  if (i === 2 && moment.choose && !speech) {
    panel(120, 210, 360, 100);
    fill(30); textSize(13); textAlign(LEFT, TOP);
    text("The English word won't come. What do you do?", 136, 222);
    drawBox(136, 252, 150, 40, 235, "search on phone");
    drawBox(314, 252, 150, 40, 235, "explain it");
  }

  // 4 EVENT — the phone stays silent while the days go by
  if (i === 3 && moment.waiting && !speech) {
    drawPhone(moment.t);
    if (moment.t > PHONE_END) {
      moment.waiting = false;
      speak("\u2026연락이 안 오네.", "\u2026they never texted.", "\u2026", "아쉽다", finishMoment);
    }
  }

  // 5 MART — press right to leave, but you barely move
  if (i === 4 && !speech && moment.lines) {
    if (keyIsDown(RIGHT_ARROW)) moment.p = min(100, moment.p + 0.3);
    speechBubble("cashier", moment.lines[min(3, floor(moment.p / 25))]);
    panel(150, 330, 300, 52);
    bar(166, 342, 268, moment.p);
    fill(110); textSize(11); textAlign(LEFT, TOP);
    text("hold → to go home quietly…", 166, 362);
    if (moment.p >= 100) {
      moment.lines = null;
      speak("아 네… 감사합니다… (빨리 집에 가고 싶다)",
            "Oh, yes… thank you… (I just want to go home)",
            "Thanks, you too!", "기 빨린다", finishMoment);
    }
  }
}

// ---------- tiny 3x5 pixel font (so the phone matches the pixel art) ----------
const PIXEL_FONT = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110",
  E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101",
  I: "111010010010111", J: "001001001101010", K: "101101110101101", L: "100100100100111",
  M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101",
  Y: "101101010010010", Z: "111001010100111",
  "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110",
  "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010",
  "8": "111101111101111", "9": "111101111001110",
  ":": "000010000010000", "!": "010010010000010", ".": "000000000000010", ",": "000000000010100",
  ")": "010001001001010", "(": "010100100100010", "-": "000000111000000", "'": "010010000000000",
  " ": "000000000000000",
};

// width of a string in canvas pixels at scale s (3 pixels + 1 gap per letter)
function pixelTextWidth(str, s) {
  return str.length * 4 * s - s;
}

// draw text with the pixel font; align: "left", "center" or "right"
function pixelText(str, x, y, s, align = "left") {
  str = str.toUpperCase();
  if (align === "center") x -= pixelTextWidth(str, s) / 2;
  if (align === "right") x -= pixelTextWidth(str, s);
  noStroke();
  for (let i = 0; i < str.length; i++) {
    const glyph = PIXEL_FONT[str[i]] || PIXEL_FONT[" "];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (glyph[r * 3 + c] === "1") rect(x + (i * 4 + c) * s, y + r * s, s, s);
      }
    }
  }
}

// The phone moment, in two parts:
//  1) a chat screen: she types "so fun meeting you!!" and sends it (Delivered)
//  2) the lock screen: the clock races through three days, still no new messages
const PHONE_TYPE_START = 30, PHONE_SENT = 150, PHONE_LOCK = 230, PHONE_END = 560;
const PHONE_MSG = "so fun meeting you!!";

function drawPhone(t) {
  const u = 4;                              // one phone pixel = 4 canvas pixels
  const px = 232, py = 96;                  // top-left of the phone
  const cols = 34, rows = 60;               // phone size in phone pixels
  const P = (cx, cy, cw, ch) => rect(px + cx * u, py + cy * u, cw * u, ch * u);
  const sx = px + 2 * u, sy = py + 3 * u, sw = (cols - 4) * u, sh = (rows - 6) * u;   // screen
  const cx = sx + sw / 2;

  noStroke();
  fill(0, 100); rect(0, 0, W, H);           // dim the room
  // body with stepped (pixel) corners + side buttons
  fill(26, 26, 32);
  P(2, 0, cols - 4, rows); P(1, 1, cols - 2, rows - 2); P(0, 2, cols, rows - 4);
  fill(60, 60, 70);
  P(cols, 12, 1, 6); P(-1, 10, 1, 4);

  if (t < PHONE_LOCK) drawChatScreen(t, sx, sy, sw, sh, cx);
  else drawLockScreen(t - PHONE_LOCK, sx, sy, sw, sh, cx, P);

  fill(14); P(13, 3, 8, 2);                 // notch on top of everything
}

function drawChatScreen(t, sx, sy, sw, sh, cx) {
  // white chat app
  fill(248); rect(sx, sy, sw, sh);
  // status bar
  fill(30); textSize(9); textAlign(LEFT, TOP); textStyle(NORMAL);
  text("9:20", sx + 6, sy + 3);
  rect(sx + sw - 18, sy + 5, 12, 6); fill(248); rect(sx + sw - 16, sy + 7, 4, 2);
  // header: who you are texting
  fill(236); rect(sx, sy + 14, sw, 24);
  fill(30); textSize(12); textAlign(CENTER, CENTER); textStyle(BOLD);
  text("New friend", cx, sy + 26);
  textStyle(NORMAL);
  textAlign(LEFT, CENTER); text("<", sx + 6, sy + 26);
  fill(210); rect(sx, sy + 38, sw, 1);

  // what has been typed so far
  const typed = PHONE_MSG.substring(0, constrain(floor((t - PHONE_TYPE_START) / 5), 0, PHONE_MSG.length));
  const sent = t >= PHONE_SENT;

  // the sent bubble (right side, blue) + Delivered
  if (sent) {
    textSize(11);
    const lines = wrapLines(PHONE_MSG, 78);
    let tw = 0;
    for (const l of lines) tw = max(tw, textWidth(l));
    const bw = tw + 16, bh = lines.length * 14 + 10;
    const bx = sx + sw - bw - 6, by = sy + 50;
    fill(64, 140, 250); rect(bx, by, bw, bh, 10);
    fill(255); textAlign(LEFT, TOP);
    for (let k = 0; k < lines.length; k++) text(lines[k], bx + 8, by + 5 + k * 14);
    fill(140); textSize(9); textAlign(RIGHT, TOP);
    text("Delivered", sx + sw - 8, by + bh + 3);
  }

  // input bar at the bottom
  const iy = sy + sh - 30;
  fill(255); stroke(210); rect(sx + 6, iy, sw - 34, 22, 11); noStroke();
  textSize(11); textAlign(LEFT, CENTER);
  const shown = sent ? "" : typed;
  if (shown.length === 0) { fill(170); text("Message", sx + 14, iy + 11); }
  else {
    fill(30);
    // keep the end of the text visible while typing
    let s = shown;
    while (textWidth(s) > sw - 52) s = s.substring(1);
    text(s, sx + 14, iy + 11);
    if (floor(t / 15) % 2 === 0) rect(sx + 15 + textWidth(s), iy + 5, 1, 12);   // blinking cursor
  }
  // send button lights up when there is something to send
  fill(shown.length > 0 ? color(64, 140, 250) : color(200));
  circle(sx + sw - 15, iy + 11, 20);
  fill(255); triangle(sx + sw - 19, iy + 6, sx + sw - 19, iy + 16, sx + sw - 10, iy + 11);
}

function drawLockScreen(t, sx, sy, sw, sh, cx, P) {
  const minutes = 21 * 60 + 21 + floor(t * 14);   // from Fri 9:21 PM, ~14 minutes per frame
  const day = min(floor((minutes - 21 * 60) / 1440 + 0.0001), 3);
  const absDay = min(floor(minutes / 1440), 4);
  const m = minutes % 1440;
  const h24 = floor(m / 60), mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const night = h24 < 6 || h24 >= 19;
  const days = ["Friday", "Saturday", "Sunday", "Monday", "Tuesday"];

  // wallpaper: night (stars) / day (clouds)
  fill(night ? color(30, 36, 70) : color(120, 172, 222)); rect(sx, sy, sw, sh);
  fill(night ? color(230, 230, 255) : color(240, 248, 255));
  if (night) { P(6, 22, 1, 1); P(26, 19, 1, 1); P(21, 26, 1, 1); P(9, 28, 1, 1); P(15, 48, 1, 1); P(25, 52, 1, 1); }
  else { P(5, 24, 5, 1); P(4, 25, 7, 1); P(22, 21, 5, 1); P(21, 22, 7, 1); P(14, 50, 6, 1); P(13, 51, 8, 1); }

  fill(255);
  textAlign(CENTER, TOP); textStyle(NORMAL);
  textSize(13);
  text(days[absDay] + ", Nov " + (14 + absDay), cx, sy + 16);
  textStyle(BOLD); textSize(36);
  text(h12 + ":" + nf(mm, 2), cx, sy + 32);
  textStyle(NORMAL); textSize(12);
  text(h24 < 12 ? "AM" : "PM", cx, sy + 74);

  // notification card: still empty
  fill(255, 255, 255, 60); rect(sx + 4, sy + 108, sw - 8, 36, 4);
  fill(255); textSize(12); textAlign(CENTER, CENTER);
  text("No new messages", cx, sy + 126);

  // "1 day later", "2 days later", "3 days later"
  if (day >= 1) {
    fill(0, 0, 0, 90); rect(sx + 14, sy + 162, sw - 28, 26, 13);
    fill(255); textStyle(BOLD); textSize(13);
    text(day + (day === 1 ? " day later" : " days later"), cx, sy + 175);
    textStyle(NORMAL);
  }
}

function finishMoment() {
  const s = stations[moment.i];
  s.done = true;
  if (moment.i === 0) { player.y = 128; player.dir = "down"; }   // stand up from the desk
  moment = null;
  nextStation++;
}

function panel(x, y, w, h) {
  stroke(60);
  fill(250, 245);
  rect(x, y, w, h, 8);
  noStroke();
}

function bar(x, y, w, p) {
  stroke(90);
  fill(225);
  rect(x, y, w, 12, 6);
  noStroke();
  fill(90);
  rect(x, y, w * p / 100, 12, 6);
}

// =====================================================
//  SCENE 3 — NIGHT: "How are you, really?"
// =====================================================
// roommate stands across the rug (drawn 32x64; this box is her head and body)
const roommate = { x: 392, y: 250, w: 32, h: 48 };

function goNight() {
  scene = "night";
  player.x = 200;
  player.y = 258;
  player.dir = "right";
  nightState = "ask";
  say([["roommate", "Hey\u2026 how are you, really?"]], () => nightState = "pick");
}

function wordButtons() {
  const out = [];
  const n = player.words.length;
  for (let k = 0; k < n; k++) {
    out.push({ x: 50 + k * 102, y: 158, w: 94, h: 46, word: player.words[k] });
  }
  return out;
}

function drawNight() {
  background(20, 20, 30);
  drawArt(dormBg, 0, 0, 608, 416);

  // night: darken the room, then let the lamps and the window glow
  noStroke();
  fill(8, 12, 44, 190);
  rect(0, 0, W, H);
  blendMode(ADD);
  for (let r = 160; r > 0; r -= 16) {
    fill(110, 64, 18, 11);
    circle(114, 54, r);   // my warm lamp (left side)
    fill(20, 30, 110, 9);
    circle(430, 6, r); circle(520, 6, r); circle(600, 6, r);   // roommate's blue LED strip
  }
  fill(24, 30, 60, 34);
  rect(240, 8, 132, 72);  // moonlight through the window
  blendMode(BLEND);
  // the two of them, drawn after the dark so they stay readable
  drawNpc(4, 2, roommate.x, roommate.y - 16);   // roommate, facing left
  player.display();
  sceneLabelOnArt("SCENE 3 \u00B7 DORM \u00B7 night");

  // the words leave the bubble and fly out of the window, becoming stars
  if (nightState === "stars") {
    drawFlyingWords();
    drawOverlays();
    return;
  }

  // the full thought bubble: every word from the day
  if (nightState === "pick" || nightState === "said") {
    stroke(180);
    fill(255, 240);
    rect(36, 128, 528, 92, 30);
    noStroke();
    fill(255, 240);
    circle(player.x + 22, 232, 10);
    circle(player.x + 16, 246, 6);
    fill(90); textSize(11); textAlign(LEFT, TOP);
    text("in my head:", 56, 138);
    for (const b of wordButtons()) {
      const over = nightState === "pick" && inside(b);
      stroke(90);
      fill(over ? color(255, 230, 140) : 245);
      rect(b.x, b.y, b.w, b.h, 6);
      noStroke();
      textAlign(CENTER, CENTER);
      fill(30); textSize(14); textStyle(BOLD);
      text(b.word, b.x + b.w / 2, b.y + 17);
      textStyle(NORMAL);
      textSize(10);
      text("(" + GLOSS[b.word] + ")", b.x + b.w / 2, b.y + 34);
    }
  }

  drawOverlays();
  if (nightState === "pick" && !speech) hint("click one word to say it");
}

// where each word ends up as a star (inside the window)
const STAR_SPOTS = [[262, 26], [300, 18], [340, 30], [282, 52], [326, 58]];

function easeInOut(p) {
  return p < 0.5 ? 2 * p * p : 1 - pow(-2 * p + 2, 2) / 2;
}

// a little pixel star that twinkles
function pixelStar(x, y, size, a) {
  // a plus-shaped star: 3 blocks across, 3 blocks down, bright center
  noStroke();
  fill(255, 236, 170, a);
  rect(x - size * 1.5, y - size / 2, size * 3, size);
  rect(x - size / 2, y - size * 1.5, size, size * 3);
  fill(255, 255, 255, a);
  rect(x - size / 2, y - size / 2, size, size);
}

function drawFlyingWords() {
  starT++;
  const btns = wordButtons();
  for (let k = 0; k < btns.length; k++) {
    const b = btns[k];
    const [tx, ty] = STAR_SPOTS[k % STAR_SPOTS.length];
    const p = constrain((starT - k * 25) / 80, 0, 1);
    const e = easeInOut(p);
    const sx = b.x + b.w / 2, sy = b.y + 17;
    const x = lerp(sx, tx, e);
    const y = lerp(sy, ty, e) - sin(e * PI) * 40;     // a small arc on the way up
    if (p < 1) {
      fill(255, 255, 255, 255 * (1 - e * 0.8));
      textAlign(CENTER, CENTER);
      textStyle(BOLD);
      textSize(lerp(15, 7, e));
      text(b.word, x, y);
      textStyle(NORMAL);
    } else {
      const tw = 180 + 75 * sin((frameCount + k * 17) * 0.12);
      pixelStar(tx, ty, 2, tw);
    }
  }
  if (starT > btns.length * 25 + 80 + 100) {
    scene = "end";
    endT = 0;
  }
}

// =====================================================
//  END CARD: a night sky with the five new stars
// =====================================================
const againBtn = { x: 240, y: 300, w: 120, h: 38 };

function drawEnd() {
  endT++;
  // night sky, slightly lighter at the bottom
  noStroke();
  for (let y = 0; y < H; y += 8) {
    fill(lerp(10, 34, y / H), lerp(14, 36, y / H), lerp(40, 80, y / H));
    rect(0, y, W, 8);
  }
  // small background stars (fixed positions)
  for (let i = 0; i < 60; i++) {
    const x = (i * 97) % W, y = (i * 53) % 260;
    fill(255, 255, 255, 60 + 60 * sin((frameCount + i * 13) * 0.05));
    rect(x, y, 2, 2);
  }
  // today's words, now stars, with their Korean names underneath
  const words = player.words;
  for (let k = 0; k < words.length; k++) {
    const x = 120 + k * 90, y = 70 + (k % 2) * 30;
    pixelStar(x, y, 4, 200 + 55 * sin((frameCount + k * 20) * 0.1));
    fill(255, 255, 255, min(150, endT * 2));
    textAlign(CENTER, TOP); textSize(11);
    text(words[k], x, y + 12);
  }
  // the closing words
  textAlign(CENTER, CENTER);
  fill(255, constrain((endT - 40) * 4, 0, 255));
  textSize(17);
  text("Even when the words don't come out,", W / 2, 186);
  text("what you truly mean still gets through.", W / 2, 212);
  fill(255, constrain((endT - 120) * 4, 0, 255));
  textSize(15);
  textStyle(ITALIC);
  text("You all did great today.", W / 2, 254);
  textStyle(NORMAL);
  if (endT > 200) drawBox(againBtn.x, againBtn.y, againBtn.w, againBtn.h, 230, "Play Again");
}

// =====================================================
//  MOUSE & KEYS
// =====================================================
function mousePressed() {
  if (scene === "end") {
    if (endT > 200 && inside(againBtn)) resetGame();
    return;
  }
  if (speech) { speech.click(); return; }
  if (dialog) {
    dialog.i++;
    if (dialog.i >= dialog.lines.length) {
      const d = dialog;
      dialog = null;
      if (d.onDone) d.onDone();
    }
    return;
  }
  // lounge choice
  if (moment && moment.i === 2 && moment.choose) {
    let en = null;
    if (inside({ x: 136, y: 252, w: 150, h: 40 })) en = "It was… overwhelming? (checks phone)";
    if (inside({ x: 314, y: 252, w: 150, h: 40 })) en = "It was like… when your heart is too full?";
    if (en) {
      moment.choose = false;
      speak("벅찼어! 아 이거 영어로 뭐지…",
            "It was 벅차다 — so moving it fills you up! Ugh, what's the English word…",
            en, "답답하다", finishMoment);
    }
    return;
  }
  // night: pick a word
  if (scene === "night" && nightState === "pick") {
    for (const b of wordButtons()) {
      if (inside(b)) {
        nightState = "said";
        speak("음… 그러니까 오늘 좀 " + b.word + "… 그리고 사실…",
              "Well… today I felt kind of " + GLOSS[b.word] + "… and honestly…",
              "It's… hard to explain.", null, () =>
          (nightState = "reply", say([["roommate", "That's okay. You don't have to explain."]], () => {
            nightState = "stars";
            starT = 0;
          })));
      }
    }
  }
}

// stop the arrow keys from scrolling the page
function keyPressed() {
  if ([LEFT_ARROW, RIGHT_ARROW, UP_ARROW, DOWN_ARROW].includes(keyCode)) return false;
}

function inside(r) {
  return mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h;
}

// =====================================================
//  CLASSES
// =====================================================
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 32;      // sprite is 16x20 drawn at 2x
    this.h = 40;
    this.speed = 2.2;
    this.dir = "down";
    this.moving = false;
    this.words = [];  // untranslatable Korean words collected
    this.bow = 0;
    this.minY = 0;
  }

  update(solids = []) {
    let dx = 0, dy = 0;
    if (keyIsDown(LEFT_ARROW))  { dx = -1; this.dir = "left"; }
    if (keyIsDown(RIGHT_ARROW)) { dx = 1;  this.dir = "right"; }
    if (keyIsDown(UP_ARROW))    { dy = -1; this.dir = "up"; }
    if (keyIsDown(DOWN_ARROW))  { dy = 1;  this.dir = "down"; }
    this.moving = dx !== 0 || dy !== 0;
    // if we are already inside something (e.g. after sitting down), let us walk out of it
    if (solids.some(s => this.hits(s))) solids = [];
    // move one axis at a time so you can slide along walls
    const oldX = this.x;
    this.x = constrain(this.x + dx * this.speed, 0, W - this.w);
    if (solids.some(s => this.hits(s))) this.x = oldX;
    const oldY = this.y;
    this.y = constrain(this.y + dy * this.speed, this.minY, H - this.h);
    if (solids.some(s => this.hits(s))) this.y = oldY;
  }

  display() {
    const step = this.moving && canMove() ? floor(frameCount / 8) % 2 : -1;
    let frame = FRONT;
    let flip = false;
    if (this.dir === "down") frame = step === 0 ? FRONT_WALK_A : step === 1 ? FRONT_WALK_B : FRONT;
    if (this.dir === "up")   frame = step === 0 ? BACK_WALK_A : step === 1 ? BACK_WALK_B : BACK;
    if (this.dir === "left" || this.dir === "right") {
      frame = step === 0 ? SIDE_WALK : SIDE;
      flip = this.dir === "left";
    }
    if (this.bow > 0) {
      this.bow--;
      frame = FRONT;
      noStroke(); fill(40); textSize(11); textAlign(CENTER, TOP);
      text("*bows 90°*", this.x + 16, this.y + 46);
    }
    drawSprite(frame, this.x, this.y + (this.bow > 0 ? 6 : 0), 2, flip);
  }

  hits(r) {
    return this.x < r.x + r.w && this.x + this.w > r.x &&
           this.y < r.y + r.h && this.y + this.h > r.y;
  }

  collect(word) {
    if (!this.words.includes(word)) this.words.push(word);
  }
}

class Station {
  constructor(area, name, npc, sign) {
    this.area = area;     // walk into this rectangle to start the moment
    this.name = name;
    this.npcInfo = npc;   // { who, x, y, name } or null
    this.npcName = npc ? npc.name : null;
    this.sign = sign;
    this.done = false;
  }

  // where the NPC's head is (for speech bubbles)
  npc() {
    if (!this.npcInfo) return null;
    return { x: this.npcInfo.x, y: this.npcInfo.y + 22, w: 32, h: 42 };
  }

  drawNpc() {
    if (this.npcInfo) drawNpc(this.npcInfo.who, 3, this.npcInfo.x, this.npcInfo.y);
  }

  display(active) {
    if (active) {
      // soft glow on the room you should go to + a bouncing marker
      noStroke();
      fill(255, 220, 90, 60 + 30 * sin(frameCount * 0.1));
      rect(this.area.x, this.area.y, this.area.w, this.area.h, 6);
      const mx = this.npcInfo ? this.npcInfo.x + 16 : this.area.x + this.area.w / 2;
      const my = this.npcInfo ? this.npcInfo.y + 6 : this.area.y + 4;
      fill(255, 210, 60);
      stroke(60);
      textSize(18); textStyle(BOLD); textAlign(CENTER, BOTTOM);
      text("!", mx, my + 4 * sin(frameCount * 0.15));
      textStyle(NORMAL);
      strokeWeight(1);
    }
    roomSign(this.done ? this.name + " \u2713" : this.name, this.sign.x, this.sign.y, active);
  }
}

// someone rushing through the hallway (Frogger-style obstacle)
class Runner {
  constructor(feetY, speed, who, x) {
    this.y = feetY;   // top of the feet hitbox
    this.speed = speed;
    this.who = who;
    this.x = x;
    this.w = 32;
  }

  update() {
    this.x += this.speed;
    if (this.speed > 0 && this.x > W) this.x = -this.w;
    if (this.speed < 0 && this.x < -this.w) this.x = W;
  }

  display() {
    // runners.png: right, right-walk, left, left-walk (16x20 each)
    const f = floor(frameCount / 8) % 2;
    const col = (this.speed > 0 ? 0 : 2) + f;
    drawArt(runnerSheet, this.x, this.y - 26, 32, 40, col * 16, this.who * 20, 16, 20);
  }

  // compare feet with feet
  hits(p) {
    const fx = p.x + 6, fy = p.y + 28;
    return fx < this.x + 26 && fx + 20 > this.x + 6 &&
           fy < this.y + 14 && fy + 12 > this.y;
  }
}

// The shrinking sentence:
// a long Korean thought (bottom box) -> a short English line (speech bubble).
class Sentence {
  constructor(ko, koEn, en, word, onDone) {
    this.ko = ko;
    this.koEn = koEn;
    this.en = en;
    this.word = word;
    this.onDone = onDone;
    this.len = ko.length;
    this.t = 0;
    this.phase = "ko";  // "ko" -> "shrink" -> "en"
    this.dropT = 0;
  }

  update() {
    this.t++;
    if (this.phase === "ko" && this.t > 170) this.phase = "shrink";
    if (this.phase === "shrink" && this.t % 3 === 0) {
      this.len--;
      if (this.len <= 0) {
        this.phase = "en";
        if (this.word) { player.collect(this.word); this.dropT = 80; }
      }
    }
    if (this.dropT > 0) this.dropT--;
  }

  display() {
    if (this.phase !== "en") {
      // the thought: bottom box, Korean in its own color + English gloss
      const k = this.len / this.ko.length;   // how much of the thought is left
      stroke(60);
      fill(250);
      rect(16, 298, W - 32, 86, 8);
      noStroke();
      textAlign(LEFT, TOP);
      fill(120); textSize(11);
      text("in my head:", 32, 306);
      fill(30); textSize(15);
      text(this.ko.substring(0, this.len), 32, 322, W - 64, 22);
      // the translation shows up ~1 second late: for a moment the
      // English-speaking player can't understand either
      const appear = constrain((this.t - 60) / 20, 0, 1);
      fill(30, 255 * k * appear); textSize(13);
      text("(" + this.koEn + ")", 32, 346, W - 64, 36);
      if (this.phase === "ko") clickHint();
    } else {
      // what actually comes out: a speech bubble
      speechBubble("you", this.en);
      clickHint();
    }
    if (this.dropT > 0 && this.word) {
      const a = map(this.dropT, 0, 80, 0, 255);
      // float up beside the player, away from the speech bubble
      const x = player.x + 16 + (player.x > W - 140 ? -80 : 80);
      const y = player.y + 14 - (80 - this.dropT) * 0.3;
      textAlign(CENTER, CENTER);
      fill(30, a); textSize(14); textStyle(BOLD);
      text("+ " + this.word, x, y);
      textStyle(NORMAL);
      textSize(11);
      text("(" + GLOSS[this.word] + ")", x, y + 16);
    }
  }

  click() {
    if (this.phase === "en") {
      speech = null;
      if (this.onDone) this.onDone();
    } else if (this.phase === "ko") {
      // first click shows the translation, second click starts the shrinking
      this.t = this.t < 80 ? 80 : 170;
    }
  }
}


// =====================================================
//  YOUHYUN SPRITE (drawn with nested for loops)
// =====================================================
// Youhyun sprites (16x20, flat style). 1 letter = 1 pixel, '.' = transparent.
// Frames: FRONT, FRONT_WALK_A/B, BACK, BACK_WALK_A/B, SIDE (faces right), SIDE_WALK.
const PALETTE = {
  'E': [20, 18, 24],
  'H': [30, 28, 36],
  'K': [30, 28, 32],
  'M': [200, 36, 52],
  'P': [92, 92, 64],
  'S': [242, 211, 186],
  'T': [244, 242, 236],
  'X': [236, 200, 90],
  'Y': [60, 62, 44],
  'Z': [138, 124, 88],
  'g': [82, 78, 91],
  'h': [24, 22, 28],
  's': [208, 181, 159],
  't': [200, 198, 193]
};

const FRONT = [
  "....HHHHHHh.....",
  "...HHhgHHHHh....",
  "..HHHhgSHHHHh...",
  "..HhgSSSSSHHh...",
  "..HhSSSSSSSHh...",
  "..HhSESSESSHh...",
  "..HhSESSESSHh...",
  "..HhSSSSSSShX...",
  "..HhSSMMSSshX...",
  "..HHhSSSSsHHh...",
  "..HHh.sss.HHh...",
  "..HhStSSStSHh...",
  "..HhTTTTTTtHh...",
  "..hSTTTTTTtSh...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..PZPP...YYPP...",
  "..KKKK...KKKK..."
];

const FRONT_WALK_A = [
  "....HHHHHHh.....",
  "...HHhgHHHHh....",
  "..HHHhgSHHHHh...",
  "..HhgSSSSSHHh...",
  "..HhSSSSSSSHh...",
  "..HhSESSESSHh...",
  "..HhSESSESSHh...",
  "..HhSSSSSSShX...",
  "..HhSSMMSSshX...",
  "..HHhSSSSsHHh...",
  "..HHh.sss.HHh...",
  "..HhStSSStSHh...",
  "..HhTTTTTTtHh...",
  "..hSTTTTTTtSh...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..PPPP...KKKK...",
  "..KKKK.........."
];

const FRONT_WALK_B = [
  "....HHHHHHh.....",
  "...HHhgHHHHh....",
  "..HHHhgSHHHHh...",
  "..HhgSSSSSHHh...",
  "..HhSSSSSSSHh...",
  "..HhSESSESSHh...",
  "..HhSESSESSHh...",
  "..HhSSSSSSShX...",
  "..HhSSMMSSshX...",
  "..HHhSSSSsHHh...",
  "..HHh.sss.HHh...",
  "..HhStSSStSHh...",
  "..HhTTTTTTtHh...",
  "..hSTTTTTTtSh...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..KKKK...PPPP...",
  ".........KKKK..."
];

const BACK = [
  "....HHHHHHh.....",
  "...HHHHHHHHh....",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..SHHHHHHHHhS...",
  "..SSHHHHHHhSS...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..PZPP...YYPP...",
  "..KKKK...KKKK..."
];

const BACK_WALK_A = [
  "....HHHHHHh.....",
  "...HHHHHHHHh....",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..SHHHHHHHHhS...",
  "..SSHHHHHHhSS...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..PPPP...KKKK...",
  "..KKKK.........."
];

const BACK_WALK_B = [
  "....HHHHHHh.....",
  "...HHHHHHHHh....",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..HHHHHHHHHHh...",
  "..SHHHHHHHHhS...",
  "..SSHHHHHHhSS...",
  "..SSTTTTTTtSS...",
  "...PYYPPZZPP....",
  "..ZPPPYYPPPYP...",
  "..PYZPP.PZPPP...",
  "..KKKK...PPPP...",
  ".........KKKK..."
];

const SIDE = [
  ".....hHHHHHH....",
  "....hHHHHghHH...",
  "...hHHHHSghHHH..",
  "...hHHSSSSSghH..",
  "...hHSSSSSSShH..",
  "...hHSSESSEShH..",
  "...hHSSESSEShH..",
  "...XhSSSSSSShH..",
  "...XhsSSMMSShH..",
  "...hHHsSSSShHH..",
  "...hHH.sss.hHH..",
  "....hHStTSS.....",
  "....hHtTTTS.....",
  "......tTTSt.....",
  "......tTTSt.....",
  "......PPZZYP....",
  ".....PPYYPPZ....",
  ".....PZPPPZY....",
  ".....PPZ.PYP....",
  ".....KKK.KKKK..."
];

const SIDE_WALK = [
  ".....hHHHHHH....",
  "....hHHHHghHH...",
  "...hHHHHSghHHH..",
  "...hHHSSSSSghH..",
  "...hHSSSSSSShH..",
  "...hHSSESSEShH..",
  "...hHSSESSEShH..",
  "...XhSSSSSSShH..",
  "...XhsSSMMSShH..",
  "...hHHsSSSShHH..",
  "...hHH.sss.hHH..",
  "....hHStTSS.....",
  "....hHtTTTS.....",
  "......tTTSt.....",
  "......tTTSt.....",
  "......PPZZYP....",
  ".....PPYYPPZ....",
  ".....PZPPPZY....",
  ".....PPP..PPP...",
  ".....KKK...KKK.."
];

// Draws a sprite with nested for loops.
function drawSprite(rows, x, y, px = 1, flip = false) {
  noStroke();
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const col = PALETTE[rows[r][c]];
      if (col) {
        fill(col[0], col[1], col[2]);
        const cx = flip ? rows[r].length - 1 - c : c;
        rect(x + cx * px, y + r * px, px, px);
      }
    }
  }
}
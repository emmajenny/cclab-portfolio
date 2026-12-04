function setup() {
  createCanvas(400, 600);
}

function draw() {
  background(255);

  drawLowerBody(0, 400, 1);
  drawUpperBody(0, 200, 1);
  drawHead(0, 0, 1);
}

function curveTo(x0, y0, ax, ay, bx, by, x1, y1) {
  let steps = 20;
  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    let u = 1 - t;
    let px = u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x1;
    let py = u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y1;
    vertex(px, py);
  }
}

// HEAD (y : 0–200)
function drawHead(x, y, s) {
  push();
  translate(x, y);
  scale(s);
  noStroke();

  // hair
  fill(0);
  beginShape();
  curveTo(126, 166, 128, 0, 268, 0, 270, 168);
  endShape(CLOSE);

  // neck
  fill(255, 190, 0);
  quad(186, 168, 212, 168, 230, 202, 170, 202);

  // face
  ellipse(198, 128, 96, 100);

  // eyes — pupils follow the mouse
  drawEye(187, 115, 20);
  drawEye(205, 118, 25);

  // nose
  stroke(0);
  strokeWeight(1.5);
  fill(255, 190, 0);
  ellipse(185, 133, 24, 11);

  // mouth
  noFill();
  arc(196, 145, 30, 22, 0.2, 1.3);
  pop();
}

function drawEye(x, y, d) {
  push();
  translate(x, y);

  // lashes
  stroke(0);
  strokeWeight(1.5);
  line(-d * 0.3, -d * 0.45, -d * 0.45, -d * 0.75);
  line(0, -d * 0.5, 0, -d * 0.85);
  line(d * 0.3, -d * 0.45, d * 0.45, -d * 0.75);

  // eyeball
  fill(255);
  ellipse(0, 0, d, d);

  // pupil looks toward the mouse
  let angle = atan2(mouseY - y, mouseX - x);
  noStroke();
  fill(0);
  ellipse(cos(angle) * d * 0.22, sin(angle) * d * 0.22, d * 0.2, d * 0.2);
  pop();
}

// UPPER BODY (y : 200–400)
function drawUpperBody(x, y, s) {
  push();
  translate(x, y);
  scale(s);

  let shirt = color(105, 115, 110);
  let skin = color(217, 197, 170);

  // tail
  noFill();
  stroke(skin);
  strokeWeight(12);
  beginShape();
  curveTo(318, 0, 335, 30, 320, 55, 352, 75);
  endShape();
  beginShape();
  curveTo(330, 85, 270, 95, 300, 130, 290, 150);
  curveTo(290, 150, 280, 170, 300, 175, 283, 185);
  endShape();

  // fish
  noStroke();
  fill(0);
  triangle(98, 172, 110, 170, 106, 186);
  push();
  translate(76, 162);
  rotate(0.35);
  fill(104, 40, 150);
  ellipse(0, 0, 50, 26);
  pop();

  // hands
  fill(skin);
  ellipse(88, 156, 24, 24);
  ellipse(352, 76, 24, 20);

  // arms
  noFill();
  stroke(shirt);
  strokeWeight(34);
  beginShape();
  curveTo(152, 28, 108, 50, 96, 105, 94, 138);
  endShape();
  strokeWeight(30);
  beginShape();
  curveTo(245, 22, 285, 35, 315, 58, 336, 70);
  endShape();

  // torso
  noStroke();
  fill(shirt);
  quad(155, 5, 245, 5, 272, 202, 125, 202);

  // left vest
  fill(122, 76, 40);
  beginShape();
  vertex(160, 5);
  vertex(195, 10);
  vertex(192, 172);
  curveTo(192, 172, 165, 172, 140, 185, 120, 180);
  curveTo(120, 180, 115, 120, 130, 50, 160, 5);
  endShape(CLOSE);

  // right vest
  beginShape();
  vertex(207, 10);
  vertex(245, 5);
  curveTo(245, 5, 275, 60, 290, 120, 270, 185);
  curveTo(270, 185, 250, 185, 230, 172, 208, 172);
  endShape(CLOSE);

  // vest pockets
  drawPocket(141, 65, 40, 50);
  drawPocket(223, 65, 40, 50);
  pop();
}

function drawPocket(x, y, w, h) {
  push();
  translate(x, y);
  noStroke();
  fill(150, 105, 75);
  rect(0, 0, w, h, 6);
	
  // flap
  stroke(130, 88, 58);
  strokeWeight(1.5);
  noFill();
  arc(w / 2, h * 0.28, w, h * 0.25, 0, PI);
	
  // button
  noStroke();
  fill(175, 110, 80);
  ellipse(w / 2, h * 0.28, 5, 5);
  pop();
}

// LOWER BODY (y : 400–600)
function drawLowerBody(x, y, s) {
  push();
  translate(x, y);
  scale(s);
  noStroke();

  // shoes
  drawShoe(158, 180, 46);
  drawShoe(236, 178, 46);

  // pants
  fill(74, 128, 170);
  beginShape();
  vertex(130, 0);
  vertex(270, 0);
  curveTo(270, 0, 280, 60, 280, 110, 278, 155);
  curveTo(278, 155, 250, 170, 225, 170, 202, 160);
  vertex(197, 90);
  vertex(190, 165);
  curveTo(190, 165, 160, 180, 135, 170, 115, 150);
  curveTo(115, 150, 115, 90, 125, 50, 130, 0);
  endShape(CLOSE);

  // side pockets
  fill(140, 185, 215);
  beginShape();
  vertex(130, 0);
  curveTo(148, 0, 146, 14, 140, 22, 131, 27);
  endShape(CLOSE);
  beginShape();
  vertex(270, 0);
  curveTo(248, 0, 250, 14, 258, 24, 268, 30);
  endShape(CLOSE);
  pop();
}

function drawShoe(x, y, w) {
  push();
  translate(x, y);
  noStroke();
	
  // sole
  fill(235, 225, 210);
  ellipse(0, 6, w + 4, w * 0.55);
	
  // upper
  fill(140, 62, 35);
  ellipse(0, 0, w, w * 0.5);
  pop();
}
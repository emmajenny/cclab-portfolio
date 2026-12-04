// Placeholder — replaced with the real OpenProcessing sketch code.
function setup() {
  createCanvas(600, 400);
}
function draw() {
  background(244, 243, 241);
  noFill();
  stroke(17, 40);
  for (let i = 0; i < 12; i++) {
    const r = 40 + i * 22 + sin(frameCount * 0.02 + i * 0.5) * 8;
    circle(width / 2, height / 2, r);
  }
  noStroke();
  fill(17);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("sketch coming soon", width / 2, height / 2);
}

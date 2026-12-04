let cols = 75;
let rows = 75;
let cell = 8;             // 75 x 8 = 600px canvas

let pattern = [];         // random stitch pattern (0 or 1)
let mask = [];            // true = this cell is inside the hidden word
let offset = 0;           // how far the pattern has scrolled
let paused = false;

let words = ["서울", "NYC"];
let wordIndex = 0;

let pink, blue;

function setup() {
  createCanvas(600, 600);
  pink = color(230, 110, 170);
  blue = color(90, 150, 230);

  // fill the grid with random stitches
  for (let i = 0; i < cols; i++) {
    pattern[i] = [];
    mask[i] = [];
    for (let j = 0; j < rows; j++) {
      pattern[i][j] = random() < 0.5 ? 1 : 0;
    }
  }
  buildMask(words[wordIndex]);
}

// Draw the word, then read which cells it covers
function buildMask(word) {
  let pg = createGraphics(cols, rows);
  pg.pixelDensity(1);
  pg.background(0);
  pg.fill(255);
  pg.stroke(255);
  pg.strokeWeight(2); 
  pg.textAlign(CENTER, CENTER);
  pg.textSize(word.length > 2 ? 30 : 34);
  pg.text(word, cols / 2, rows / 2);
  pg.loadPixels();

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
        // pixcels = [R, G, B, A, R, G, B, A, ...] each pixel takes up 4 slots
        // idx points to the RED slot of pixel (i, j)
        // ex) pixel at column 2, row 1 -> 4 * (1 * 75 + 2) = 308
      let idx = 4 * (j * cols + i);
      mask[i][j] = pg.pixels[idx] > 128; 
    }
  }
  pg.remove();
}

function draw() {
  background(0);

  // Move the pattern every frame
  if (!paused) {
    offset++;
  }

  // Switch the hidden word every 6 seconds
  if (!paused && frameCount % 360 == 0) {
    wordIndex = (wordIndex + 1) % words.length;
    buildMask(words[wordIndex]);
  }

  strokeWeight(2);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let v;
      // IF / ELSE: inside the word scrolls down, outside scrolls up
      if (mask[i][j]) {
        let src = (((j - offset) % rows) + rows) % rows;
        v = pattern[i][src];
      } else {
        let src = (j + offset) % rows;
        v = pattern[i][src];
      }

      let x = i * cell;
      let y = j * cell;
      if (v == 1) {
        drawCross(x, y, pink);    // full cross-stitch
      } else {
        drawHalf(x, y, blue);     // half-stitch
      }
    }
  }
}

function drawCross(x, y, c) {
  stroke(c);
  let p = 1;
  line(x + p, y + p, x + cell - p, y + cell - p);
  line(x + cell - p, y + p, x + p, y + cell - p);
}

function drawHalf(x, y, c) {
  stroke(c);
  let p = 1;
  line(x + cell - p, y + p, x + p, y + cell - p);
}

function mousePressed() {
  paused = !paused;
}
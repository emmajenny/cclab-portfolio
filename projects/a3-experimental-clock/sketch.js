let palette_background = "#1d1d1b";
let palette_outline = "#f2f2e7";
let palette_colors = [
  "#ffb000",
  "#ff4200",
  "#7da030",
  "#ff99cc",
  "#1d1d1b",
  "#f2f2e7",
];

let sine_scale = 0.01;

let grid_column_count;
let grid_row_count;
let seed;


function setup() {
  createCanvas(600, 600);
  strokeJoin(ROUND);
  seed = random(1000);
}

function draw() {
  background(palette_background);
  stroke(palette_outline);
  strokeWeight(2);

  // column(x_start, how many blocks, cells across, column number)
  column(0,   hour(),   3, 0);  // up to 24 blocks
  column(200, minute(), 5, 1);  // up to 60 blocks
  column(400, second(), 5, 2);  // up to 60 blocks
}

function column(x_start, count, cells_across, column_number) {
  // each column gets its own seed, so a block keeps the same look
  // when blocks in the other columns are added or removed
  randomSeed(seed + column_number);

  let size = 200 / cells_across;

  for (let n = 0; n < count; n++) {
    let i = n % cells_across;         // position across
    let j = floor(n / cells_across);  // row, counted from the bottom
    let x = x_start + i * size;
    let y = height - (j + 1) * size;
    block(x, y, size, n);
  }
}

function block(x, y, size, movement_offset) {
  let color_index = floor(random(palette_colors.length - 1));
  fill(palette_colors[color_index]);
  rect(x, y, size, size);
  fill(palette_colors[(color_index + 1) % palette_colors.length]);

  let movement = map(sin(frameCount * sine_scale + movement_offset), -1, 1, 0, 1);
  let selector = floor(random(5));

  if (selector === 0) {
    let outer_radius = size / 2 - 5;
    let point_count = [4, 6, 8, 10, 12][floor(random(5))];
    star(x + size / 2, y + size / 2, outer_radius * movement, outer_radius, point_count, 0);
  } else if (selector === 1) {
    circle(x + size / 2, y + size / 2, random(size / 2, size) * movement);
  } else if (selector === 2) {
    let points = [3, 5, 7][floor(random(3))];
    double_crown(x, y, size, size, points, map(movement, 0, 1, 0.2, 0.8));
  } else if (selector === 3) {
    axe(x, y, size, size, map(movement, 0, 1, 0.2, 0.8));
  } else {
    rhombus(x, y, size, size, random(0.4, 1) * movement);
  }
}

// Code adapted from Alexandre Villares
function star(x, y, inner_radius, outer_radius, point_count, start_angle) {

  let step = TWO_PI / point_count;
  beginShape();
  for (let i = 0; i < point_count; i++) {
    let ang = start_angle + step * i;
    let inner_x = x + cos(ang) * inner_radius;
    let inner_y = y + sin(ang) * inner_radius;
    vertex(inner_x, inner_y);
    let outer_x = x + cos(ang + step / 2.0) * outer_radius;
    let outer_y = y + sin(ang + step / 2.0) * outer_radius;
    vertex(outer_x, outer_y);
  }
  endShape(CLOSE);
}


function simple_crown(x, y, w, h, point_count, relative_point_height) {
  let point_height = h * relative_point_height;
  let point_spacing = w / (point_count - 1);
  let point_x, point_y;
  beginShape();
  for (let i = 0; i < point_count; i++) {
    point_x = x + i * point_spacing;
    point_y = y;
    if (i % 2 != 0) {
      point_y = y + point_height;
    }
    vertex(point_x, point_y);
  }
  vertex(x + w, point_y + h);
  vertex(x, point_y + h);
  endShape(CLOSE);
}

function double_crown(x, y, w, h, point_count, relative_point_height) {
  let point_height = h * relative_point_height / 2;
  let point_spacing = w / (point_count - 1);
  beginShape();
  for (let i = 0; i < point_count; i++) {
    let point_x = x + i * point_spacing;
    let point_y = y;
    if (i % 2 !== 0) {
      point_y = y + point_height;
    }
    vertex(point_x, point_y);
  }
  for (let i = 0; i < point_count; i++) {
    let point_x = (x + w) - (i * point_spacing);
    let point_y = y + h;
    if (i % 2 !== 0) {
      point_y = (y + h) - point_height;
    }
    vertex(point_x, point_y);
  }
  endShape(CLOSE);
}

function axe(x, y, w, h, relative_handle_width) {
  let handle_width = w * relative_handle_width / 2;
  beginShape();
  vertex(x, y);
  vertex(x + handle_width, y + handle_width);
  vertex(x + handle_width, y);
  vertex(x + (w - handle_width), y);
  vertex(x + (w - handle_width), y + handle_width);
  vertex(x + w, y);
  vertex(x + w, y + h);
  vertex(x + (w - handle_width), y + (h - handle_width));
  vertex(x + (w - handle_width), y + h);
  vertex(x + handle_width, y + h);
  vertex(x + handle_width, y + (h - handle_width));
  vertex(x, y + h);
  endShape(CLOSE);
}


function rhombus(x, y, w, h, relative_opening) {
  let opening_width = w * relative_opening / 2;
  beginShape();
  vertex(x + opening_width, y + h / 2);
  vertex(x + w / 2, y);
  vertex(x + (w - opening_width), y + h / 2);
  vertex(x + w / 2, y + h);
  endShape(CLOSE);
}
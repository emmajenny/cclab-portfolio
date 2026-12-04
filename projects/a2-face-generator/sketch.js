let min_scale = 0.27;
let max_scale = 1.0;

// mouse top -> bottom then, colors: min -> max 
let bg_min, bg_max;
let body_min, body_max;
let head_min, head_max;
let ear_min, ear_max;
let pink, mouthPink, blushPink;

// face varities
let eye_size_min = 10,
	eye_size_max = 20; // eye width
let eye_open_min = 0.15,
	eye_open_max = 1.0; // eye height ratio
let eye_gap_min = 28,
	eye_gap_max = 34; // distance from center to each eye
let ear_size_min = 0.8,
	ear_size_max = 1.2; // ear scale
let ear_angle_min = 1.0,
	ear_angle_max = 0.2; // ear tilt
let nose_size_min = 18,
	nose_size_max = 26; // nose size
let mouth_w_min = 6,
	mouth_w_max = 16; // mouth width
let mouth_h_min = 5,
	mouth_h_max = 24; // mouth height

let emotion; // emotion: 0 = sleepy, 1 = surprised
let variation = 0.12; // how much each attribute can move away from the emotion

let eye_size, eye_open, eye_gap, ear_size, ear_angle, nose_size, mouth_w, mouth_h;
let mouth_type; // smile or triangle

// blush
let showBlush = false;
let blushAlpha = 150; // randomized on click
let blushSize = 1.0; // randomized on click

function setup() {
	createCanvas(400, 400);
	noStroke();

	bg_min = color('#DCE3FC');
	bg_max = color('#577FEA');
	body_min = color('#FFFFFF');
	body_max = color('#7B5E47');
	head_min = color('#FFFFFF');
	head_max = color('#FFEBC8');
	ear_min = color('#3D1616');
	ear_max = color('#905A28');

	pink = color('#FDBCC2');
	mouthPink = color('#F58E8F');
	blushPink = color('#F48A96');

	newFace(); // first random face
}

function draw() {
	// color change, when mouse move from top -> bottom
	let mouseY_lerp_color = constrain(mouseY / height, 0, 1);

	// size follows mouseY
	let mouseY_size = lerp(min_scale, max_scale, mouseY_lerp_color);

	// position follows mouseX
	let margin = 120 * mouseY_size;
	let x = map(mouseX, 0, width, margin, width - margin); // hamster stays in screen
	let y = 200;

	// mouse top -> bottom, background color change
	background(lerpColor(bg_min, bg_max, mouseY_lerp_color));
	drawHamster(x, y, mouseY_size, mouseY_lerp_color);
}

function newFace() {
	emotion = random(0, 1);

	eye_size = pickValue(eye_size_min, eye_size_max);
	eye_open = pickValue(eye_open_min, eye_open_max);
	eye_gap = pickValue(eye_gap_min, eye_gap_max);
	ear_size = pickValue(ear_size_min, ear_size_max);
	ear_angle = pickValue(ear_angle_min, ear_angle_max);
	nose_size = pickValue(nose_size_min, nose_size_max);
	mouth_w = pickValue(mouth_w_min, mouth_w_max);
	mouth_h = pickValue(mouth_h_min, mouth_h_max);

	mouth_type = random(['smile', 'triangle']);
}

// value between min and max, close to the current emotion
function pickValue(min_value, max_value) {
	let amount = constrain(emotion + random(-variation, variation), 0, 1);
	return lerp(min_value, max_value, amount);
}

// centered at (0, 0), then scaled as one piece
function drawHamster(x, y, mouseY_size, mouseY_lerp_color) {
	push();
	translate(x, y);
	scale(mouseY_size);

	// ears
	fill(lerpColor(ear_min, ear_max, mouseY_lerp_color));
	push();
	translate(-57, -85);
	rotate(-ear_angle);
	ellipse(0, 0, 42 * ear_size, 58 * ear_size);
	pop();
	push();
	translate(57, -85);
	rotate(ear_angle);
	ellipse(0, 0, 42 * ear_size, 58 * ear_size);
	pop();

	// body
	fill(lerpColor(body_min, body_max, mouseY_lerp_color));
	ellipse(3, 35, 192, 158);

	// hands
	fill(pink);
	circle(-99, 28, 32);
	circle(99, 28, 32);

	// feet
	push();
	translate(-31, 101);
	rotate(0.4);
	ellipse(0, 0, 18, 24);
	pop();
	push();
	translate(32, 101);
	rotate(-0.4);
	ellipse(0, 0, 18, 24);
	pop();

	// head
	fill(lerpColor(head_min, head_max, mouseY_lerp_color));
	circle(1, -35, 150);

	// blush
	if (showBlush) {
		drawBlush(-46, -24);
		drawBlush(46, -24);
	}

	// eyes (sleepy = thin line, surprised = big round)
	fill(0);
	ellipse(-eye_gap, -54, eye_size, eye_size * eye_open);
	ellipse(eye_gap, -54, eye_size, eye_size * eye_open);

	// nose
	fill(pink);
	circle(1, -18, nose_size);
	stroke(255);
	strokeWeight(1.5);
	line(1, -18 + nose_size * 0.25, 1, -18 + nose_size * 0.5);
	noStroke();

	// mouth
	let mouth_top = -18 + nose_size / 2 + 6;
	if (mouth_type == 'triangle') {
		fill(mouthPink);
		triangle(1, mouth_top,
			1 - mouth_w / 2, mouth_top + mouth_h,
			1 + mouth_w / 2, mouth_top + mouth_h);
	} else { // smile
		noFill();
		stroke(mouthPink);
		strokeWeight(3);
		strokeCap(ROUND);
		arc(1, mouth_top, mouth_w * 1.6, mouth_h * 0.8, 0, PI);
		noStroke();
	}

	pop();
}

function drawBlush(bx, by) {
	for (let i = 5; i > 0; i--) {
		let c = color(red(blushPink), green(blushPink), blue(blushPink), blushAlpha / 5);
		fill(c);

		//make blush on hamster's face
		ellipse(bx, by, (26 + i * 4) * blushSize, (14 + i * 3) * blushSize);
	}
}

// randomize blush size and color in click
function mousePressed() {
	showBlush = !showBlush;

	// every new blush is a little different
	blushAlpha = random(90, 220);
	blushSize = random(0.5, 1.5);
}

// press any key → new random face
function keyPressed() {
	newFace();
}
function setup() {
    createCanvas(400, 400);
    noLoop();
}
 
function draw() {
    //Sky
    noStroke();
    fill(135, 206, 235);
    rect(0, 0, 400, 170);
 
    //Sun
    push();
    noStroke();
    fill(255, 250, 200, 120);
    ellipse(320, 60, 90, 90);
    fill(255, 244, 150, 180);
    ellipse(320, 60, 55, 55);
    fill(255, 200, 0, 100);
    ellipse(320, 60, 90, 90);
    fill(255, 180, 0, 150);
    ellipse(320, 60, 55, 55);
    fill(255, 160, 0);
    ellipse(320, 60, 40, 40);
    pop();

	// repeated trees using translate
    for (let i = 0; i < 9; i++) {
        push();
        translate(20 + i * 45, 165);
        let h = 40 + (i % 3) * 15;
        noStroke();
        fill(40, 70, 40);
        triangle(-14, 0, 14, 0, 0, -h);
        fill(60, 90, 50);
        triangle(-9, -h * 0.3, 9, -h * 0.3, 0, -h - 8);
        stroke(60, 40, 20);
        strokeWeight(3);
        line(0, 0, 0, 6);
        pop();
    }
	
   //river
	noStroke();
	// sand at the bottom
	fill(180, 165, 130);
	rect(0, 370, 400, 30);
 
    // water
    fill(90, 140, 165);
    rect(0, 170, 400, 170);
 
    // ripples
    push();
    blendMode(SCREEN);
    stroke(255, 255, 255, 60);
    strokeWeight(2);
    for (let y = 220; y < 340; y += 22) {
        line(0, y, 400, y);
    }
    pop();
 
    // Water shimmer
    push();
    blendMode(ADD);
    stroke(255, 255, 255, 120);
    strokeWeight(3);
    let shimmers = [
        {x: 60, y: 200, len: 25},
        {x: 150, y: 290, len: 35},
        {x: 240, y: 220, len: 30},
        {x: 320, y: 310, len: 22},
        {x: 380, y: 250, len: 28},
        {x: 100, y: 330, len: 32},
        {x: 280, y: 270, len: 27},
        {x: 50, y: 260, len: 24}
    ];
    for (let s of shimmers) {
        line(s.x - s.len, s.y, s.x + s.len, s.y);
    }
    pop();

	//pier
	push();
	translate(200, 250);
	noStroke();
	fill(120, 84, 53);
 
	const pierLength = 150; // shorter length
	const maxWidth = 60; // make bottom longer
 
	// make pier as 1's perspective
	for (let i = 0; i < pierLength; i += 20) {
		let w1 = map(i, 0, pierLength, 4, maxWidth);
		let w2 = map(i + 20, 0, pierLength, 4, maxWidth);
 
		quad(
			-w1/2, i,
			w1/2, i,
			w2/2, i + 20,
			-w2/2, i + 20
		);
	}
 
	// Planks
	stroke(90, 60, 35);
	strokeWeight(1);
	for (let y = 0; y < pierLength; y += 14) {
		let w = map(y, 0, pierLength, 4, maxWidth);
		line(-w/2, y, w/2, y);
	}
 
	// Pilings
	noStroke();
	fill(80, 55, 35);
	for (let y = 15; y < pierLength; y += 40) {
		let w = map(y, 0, pierLength, 4, maxWidth);
		let postW = map(y, 0, pierLength, 3, 10);
		let postH = map(y, 0, pierLength, 12, 25);
 
		rect(-w/2 - postW, y, postW, postH); // left support post
		rect(w/2, y, postW, postH); // right support post
	}
	pop();


	//red canoe
	push();
	translate(320, 370);
	rotate(radians(45));
	noStroke();
	fill(178, 34, 34);
	ellipse(0, 0, 208, 62);
	fill(200, 50, 50);
	arc(0, -2, 182, 36, PI, TWO_PI);
	stroke(120, 20, 20);
	strokeWeight(4);
	line(-45, -13, -45, 13);
	line(45, -13, 45, 13);
	pop();

	//rocks
	noStroke();
	let rockData = [
		[20, 345, 35, 22], [50, 358, 22, 16], [80, 352, 48, 32],
		[110, 360, 28, 20], [140, 348, 42, 28],
		[250, 360, 28, 18],
		[365, 350, 30, 20], [385, 360, 35, 25]
	];
 
	// Draw water flowing around rocks
	push();
	fill(90, 140, 165, 80);
	noStroke();
	for (let r of rockData) {
		ellipse(r[0], r[1] + r[3] * 0.4, r[2] * 1.3, r[3] * 0.5);
	}
	pop();
 
	// Draw rocks
	for (let r of rockData) {
		push();
		translate(r[0], r[1]);
		fill(120, 120, 120);
		ellipse(0, 0, r[2], r[3]);
		fill(150, 150, 150);
		ellipse(-r[2] * 0.15, -r[3] * 0.15, r[2] * 0.6, r[3] * 0.5);
		pop();
	}
    drawRocks();
}
 
 
function drawCanoe() {
	push();
	translate(320, 370);
	rotate(radians(45));
	noStroke();
	fill(178, 34, 34);
	ellipse(0, 0, 208, 62);
	fill(200, 50, 50);
	arc(0, -2, 182, 36, PI, TWO_PI);
	stroke(120, 20, 20);
	strokeWeight(4);
	line(-45, -13, -45, 13);
	line(45, -13, 45, 13);
	pop();
}
 
function drawRocks() {
	noStroke();
	let rockData = [
		[20, 345, 35, 22], [50, 358, 22, 16], [80, 352, 48, 32],
		[110, 360, 28, 20], [140, 348, 42, 28],
		[250, 360, 28, 18],
		[365, 350, 30, 20], [385, 360, 35, 25]
	];
 
	// Draw water flowing around rocks
	push();
	fill(90, 140, 165, 80);
	noStroke();
	for (let r of rockData) {
		ellipse(r[0], r[1] + r[3] * 0.4, r[2] * 1.3, r[3] * 0.5);
	}
	pop();
 
	// Draw rocks
	for (let r of rockData) {
		push();
		translate(r[0], r[1]);
		fill(120, 120, 120);
		ellipse(0, 0, r[2], r[3]);
		fill(150, 150, 150);
		ellipse(-r[2] * 0.15, -r[3] * 0.15, r[2] * 0.6, r[3] * 0.5);
		pop();
	}
}
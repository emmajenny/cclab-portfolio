
// ── 1. THE API ─────────────────────────────────────────────────
let API =
  "https://data.cityofnewyork.us/resource/nu7n-tubp.json" +
  "?$select=breedname,zipcode" +
  "&$order=licenseissueddate%20DESC" +
  "&$limit=8000";

// ── 2. THE 8 BREEDS I FOLLOW (and their colors) ───────────────
let BREEDS = [
  "Poodle", "Shih Tzu", "Labrador Retriever", "Chihuahua",
  "Yorkshire Terrier", "Pit Bull", "Maltese", "Pomeranian"
];
let COLORS = [
  "#FF8A3D", "#4FC3F7", "#AED581", "#F06292",
  "#FFD54F", "#B39DDB", "#4DB6AC", "#FF8A80"
];
let MIN_DOGS = 60;   // a neighborhood needs at least this many dogs to be ranked

// ── 3. NEIGHBORHOODS → ZIP CODES → [latitude, longitude] ─────
// The dataset only has ZIP codes, so each ZIP is matched to its center
// point, and ZIPs are grouped into 42 NYC neighborhoods
// (based on the city's United Hospital Fund neighborhood groups).
let HOODS = {
  "Kingsbridge–Riverdale": { "10463": [40.8798, -73.9067], "10471": [40.9011, -73.9053] },
  "Northeast Bronx": { "10466": [40.8904, -73.8503], "10469": [40.8702, -73.8495], "10470": [40.9, -73.8622], "10475": [40.8729, -73.8278] },
  "Fordham–Bronx Park": { "10458": [40.8633, -73.8895], "10467": [40.8737, -73.8712], "10468": [40.8662, -73.9003] },
  "Pelham–Throgs Neck": { "10461": [40.8465, -73.841], "10462": [40.8434, -73.8602], "10464": [40.8469, -73.7874], "10465": [40.8261, -73.8196], "10472": [40.8295, -73.8716], "10473": [40.8194, -73.8606] },
  "Crotona–Tremont": { "10453": [40.852, -73.9129], "10457": [40.8486, -73.8999], "10460": [40.8409, -73.8794] },
  "High Bridge–Morrisania": { "10451": [40.8222, -73.9217], "10452": [40.8376, -73.9216], "10456": [40.8316, -73.9099] },
  "Hunts Point–Mott Haven": { "10454": [40.8085, -73.9198], "10455": [40.8153, -73.9072], "10459": [40.8247, -73.894], "10474": [40.8139, -73.8841] },
  "Greenpoint–Williamsburg": { "11211": [40.7095, -73.9563], "11222": [40.7272, -73.9498], "11249": [40.718, -73.961] },
  "Park Slope–Brooklyn Heights": { "11201": [40.694, -73.9903], "11205": [40.6924, -73.9666], "11215": [40.6669, -73.9828], "11217": [40.6816, -73.9798], "11231": [40.6794, -74.0014] },
  "Bed-Stuy–Crown Heights": { "11212": [40.6625, -73.9145], "11213": [40.67, -73.9367], "11216": [40.6794, -73.9496], "11233": [40.6784, -73.9211], "11238": [40.679, -73.9644] },
  "East New York": { "11207": [40.6705, -73.894], "11208": [40.6762, -73.8736] },
  "Sunset Park": { "11220": [40.6412, -74.0133], "11232": [40.6521, -74.0018] },
  "Borough Park": { "11204": [40.6179, -73.9856], "11218": [40.6424, -73.9758], "11219": [40.6336, -73.996], "11230": [40.6225, -73.965] },
  "Flatbush": { "11203": [40.6505, -73.9349], "11210": [40.6281, -73.9467], "11225": [40.6628, -73.9546], "11226": [40.6467, -73.957] },
  "Canarsie–Flatlands": { "11234": [40.6205, -73.9239], "11236": [40.6407, -73.9028], "11239": [40.6497, -73.8824] },
  "Bay Ridge–Bensonhurst": { "11209": [40.6251, -74.0303], "11214": [40.6016, -73.9968], "11228": [40.6174, -74.0121] },
  "Coney Island–Sheepshead Bay": { "11223": [40.5979, -73.9743], "11224": [40.5767, -73.9884], "11229": [40.6011, -73.9475], "11235": [40.5839, -73.9536] },
  "Bushwick": { "11206": [40.7012, -73.9436], "11221": [40.6907, -73.9274], "11237": [40.7006, -73.918] },
  "Washington Heights–Inwood": { "10031": [40.8246, -73.9507], "10032": [40.8382, -73.942], "10033": [40.8496, -73.9356], "10034": [40.8662, -73.9221], "10040": [40.8583, -73.9296] },
  "Harlem–Morningside Heights": { "10026": [40.8019, -73.9531], "10027": [40.8116, -73.955], "10030": [40.8183, -73.9426], "10037": [40.8135, -73.9381], "10039": [40.8265, -73.9383] },
  "East Harlem": { "10029": [40.7918, -73.9447], "10035": [40.8011, -73.9371] },
  "Upper West Side": { "10023": [40.7764, -73.9827], "10024": [40.7864, -73.9764], "10025": [40.7975, -73.9683], "10069": [40.778, -73.9884] },
  "Upper East Side": { "10021": [40.7685, -73.9588], "10028": [40.7763, -73.9529], "10044": [40.7618, -73.9505], "10065": [40.7651, -73.9638], "10075": [40.7733, -73.9561], "10128": [40.7816, -73.9511] },
  "Chelsea–Midtown West": { "10001": [40.7484, -73.9967], "10011": [40.7402, -73.9996], "10018": [40.7547, -73.9925], "10019": [40.7651, -73.9858], "10020": [40.7354, -73.9968], "10036": [40.7597, -73.9918] },
  "Gramercy–Murray Hill": { "10010": [40.7375, -73.9813], "10016": [40.7443, -73.9781], "10017": [40.7517, -73.9707], "10022": [40.7571, -73.9657] },
  "Greenwich Village–SoHo": { "10012": [40.7255, -73.9983], "10013": [40.7185, -74.0025], "10014": [40.7339, -74.0054] },
  "Lower East Side–East Village": { "10002": [40.7152, -73.9877], "10003": [40.7313, -73.9892], "10009": [40.7262, -73.9796] },
  "Lower Manhattan": { "10004": [40.6995, -74.0129], "10005": [40.7056, -74.0083], "10006": [40.7085, -74.0135], "10007": [40.7139, -74.007], "10038": [40.7101, -74.0013], "10280": [40.7105, -74.0163], "10281": [40.7146, -74.015], "10282": [40.7166, -74.0146] },
  "Astoria–Long Island City": { "11101": [40.7446, -73.9345], "11102": [40.7706, -73.9265], "11103": [40.7627, -73.9149], "11104": [40.7436, -73.9216], "11105": [40.7763, -73.911], "11106": [40.7608, -73.9295] },
  "Jackson Heights–Elmhurst": { "11368": [40.7453, -73.8611], "11369": [40.7613, -73.8739], "11370": [40.7611, -73.8916], "11372": [40.7513, -73.883], "11373": [40.7351, -73.8776], "11377": [40.745, -73.9069], "11378": [40.7239, -73.8997] },
  "Flushing": { "11354": [40.7667, -73.8241], "11355": [40.7536, -73.8226], "11356": [40.7855, -73.845], "11357": [40.7851, -73.8096], "11358": [40.7606, -73.7968], "11359": [40.7928, -73.7767], "11360": [40.7807, -73.7812] },
  "Bayside–Little Neck": { "11361": [40.7627, -73.7745], "11362": [40.7591, -73.7326], "11363": [40.7722, -73.7454], "11364": [40.7428, -73.7588] },
  "Forest Hills–Ridgewood": { "11374": [40.7278, -73.8602], "11375": [40.7229, -73.8473], "11379": [40.7173, -73.8792], "11385": [40.7036, -73.8961] },
  "Fresh Meadows": { "11365": [40.7374, -73.7951], "11366": [40.7272, -73.7949], "11367": [40.728, -73.8195] },
  "Ozone Park–Howard Beach": { "11414": [40.6588, -73.8438], "11415": [40.7069, -73.8297], "11416": [40.6838, -73.8514], "11417": [40.6769, -73.8448], "11418": [40.6982, -73.8345], "11419": [40.6868, -73.823], "11420": [40.6744, -73.819], "11421": [40.6913, -73.8585] },
  "Jamaica": { "11412": [40.6958, -73.7617], "11423": [40.7142, -73.7677], "11432": [40.7119, -73.7944], "11433": [40.6969, -73.7877], "11434": [40.6775, -73.7758], "11435": [40.7029, -73.8111], "11436": [40.6763, -73.7966] },
  "Southeast Queens": { "11004": [40.7481, -73.7114], "11005": [40.7571, -73.7182], "11411": [40.6947, -73.7374], "11413": [40.6645, -73.7559], "11422": [40.6621, -73.7353], "11426": [40.7347, -73.723], "11427": [40.7277, -73.7489], "11428": [40.7208, -73.7433], "11429": [40.709, -73.7401] },
  "Rockaway": { "11691": [40.6006, -73.758], "11692": [40.5923, -73.7933], "11693": [40.6076, -73.8198], "11694": [40.5766, -73.8428], "11697": [40.5594, -73.9067] },
  "Port Richmond": { "10302": [40.6306, -74.1379], "10303": [40.6301, -74.1607], "10310": [40.6324, -74.1171] },
  "St. George–Stapleton": { "10301": [40.6316, -74.0927], "10304": [40.6102, -74.0878], "10305": [40.5973, -74.0768] },
  "Willowbrook": { "10314": [40.6039, -74.1472] },
  "South Shore, Staten Island": { "10306": [40.5682, -74.1184], "10307": [40.5085, -74.2445], "10308": [40.5518, -74.1526], "10309": [40.5352, -74.2116], "10312": [40.5457, -74.1792] },
};

// ── 4. STATE ──────────────────────────────────────────────────
let dogs = [];          // one object per dog
let hoods = {};         // neighborhood name → stats
let zipToHood = {};
let ranking = {};       // breed → neighborhoods sorted by share
let status = "loading"; // "loading" | "ready" | "error"
let totalDogs = 0;

let selected = -1;      // -1 = "top breed in each neighborhood", 0–7 = one breed
let touring = true;
let tourTimer = 0;
let TOUR_FRAMES = 240;  // ~4 seconds per view

let hoveredHood = null;
let rowHits = [];

let LAT_MIN = 40.49, LAT_MAX = 40.92, LON_MIN = -74.26, LON_MAX = -73.69;
let mapX = 20, mapY = 90, mapW = 600, mapH = 610;

function setup() {
  createCanvas(980, 720);
  textFont("Helvetica,Arial,sans-serif");

  for (let h in HOODS) for (let z in HOODS[h]) zipToHood[z] = h;

  loadJSON(API,
    (data) => { buildData(Object.values(data)); status = "ready"; },
    (err)  => { status = "error"; console.error(err); }
  );
}

// ── 5. CLEAN BREED NAMES ──────────────────────────────────────
// "Shih Tzu Crossbreed" → "Shih Tzu", "Poodle, Toy" → "Poodle", etc.
function cleanBreed(b) {
  if (!b) return null;
  b = b.split("/")[0].trim();
  b = b.replace(/\s*(Crossbreed|Mix)$/i, "").trim();
  if (/^Poodle/i.test(b)) b = "Poodle";
  if (/Pit Bull/i.test(b)) b = "Pit Bull";
  if (/^Labrador/i.test(b)) b = "Labrador Retriever";
  return b;
}

// ── 6. BUILD THE COLLECTION ───────────────────────────────────
function buildData(rows) {
  // neighborhood centers (average of their ZIP centers)
  for (let h in HOODS) {
    let sx = 0, sy = 0, n = 0;
    for (let z in HOODS[h]) {
      let p = project(HOODS[h][z][0], HOODS[h][z][1]);
      sx += p.x; sy += p.y; n++;
    }
    hoods[h] = { name: h, x: sx / n, y: sy / n, total: 0, counts: new Array(BREEDS.length).fill(0), zipDogs: {} };
  }

  for (let r of rows) {
    let h = zipToHood[r.zipcode];
    if (!h) continue;                       // outside the five boroughs
    let b = cleanBreed(r.breedname);
    if (!b || /^unknown/i.test(b)) continue;
    let bi = BREEDS.indexOf(b);             // -1 = one of the other breeds
    let d = { hood: h, zip: r.zipcode, breed: b, bi: bi, seed: random(1000), size: 2.4, alpha: 200 };
    dogs.push(d);
    hoods[h].total++;
    if (bi >= 0) hoods[h].counts[bi]++;
    if (!hoods[h].zipDogs[r.zipcode]) hoods[h].zipDogs[r.zipcode] = [];
    hoods[h].zipDogs[r.zipcode].push(d);
  }
  totalDogs = dogs.length;

  // place each dog in a sunflower spiral around its ZIP code
  for (let h in hoods) {
    for (let z in hoods[h].zipDogs) {
      let group = hoods[h].zipDogs[z];
      group.sort((a, b) => (a.bi < 0 ? 99 : a.bi) - (b.bi < 0 ? 99 : b.bi));
      let c = project(HOODS[h][z][0], HOODS[h][z][1]);
      for (let k = 0; k < group.length; k++) {
        let rr = 2.5 * sqrt(k + 0.5), a = k * radians(137.5);
        group[k].hx = c.x + cos(a) * rr;
        group[k].hy = c.y + sin(a) * rr;
        group[k].x = c.x; group[k].y = c.y;
      }
    }
  }

  // each neighborhood's top breed (among the 8)
  for (let h in hoods) {
    let H = hoods[h], best = 0;
    for (let i = 1; i < BREEDS.length; i++) if (H.counts[i] > H.counts[best]) best = i;
    H.top = H.total > 0 ? best : -1;
  }

  // for each breed: neighborhoods ranked by SHARE of local dogs
  for (let i = 0; i < BREEDS.length; i++) {
    let list = Object.values(hoods).filter(H => H.total >= MIN_DOGS);
    list.sort((a, b) => b.counts[i] / b.total - a.counts[i] / a.total);
    ranking[i] = list;
  }
}

function project(lat, lon) {
  let k = cos(radians(40.7));
  let spanX = (LON_MAX - LON_MIN) * k, spanY = LAT_MAX - LAT_MIN;
  let s = min(mapW / spanX, mapH / spanY);
  return createVector(
    mapX + (lon - LON_MIN) * k * s + (mapW - spanX * s) / 2,
    mapY + (LAT_MAX - lat) * s + (mapH - spanY * s) / 2
  );
}

function breedTotal(i) { let n = 0; for (let h in hoods) n += hoods[h].counts[i]; return n; }
function pct(a, b) { return b ? nf((a / b) * 100, 0, 1) + "%" : "–"; }

// ── 7. DRAW ───────────────────────────────────────────────────
function draw() {
  background("#0F121A");
  drawHeader();

  if (status !== "ready") {
    fill("#9AA1B2"); noStroke(); textAlign(CENTER, CENTER); textSize(13);
    text(status === "error"
      ? "Could not reach the NYC Open Data API. Check your connection and reload."
      : "Fetching dogs from NYC Open Data…", mapX + mapW / 2, height / 2);
    return;
  }

  // automatic tour: All → Poodle → Shih Tzu → … → All
  if (touring) {
    tourTimer++;
    if (tourTimer > TOUR_FRAMES) {
      tourTimer = 0;
      selected = selected + 1 >= BREEDS.length ? -1 : selected + 1;
    }
  }

  drawBoroughLabels();
  findHover();
  drawDogs();
  if (selected >= 0) drawRanks();
  if (hoveredHood) drawHoodOutline(hoveredHood);
  drawPanel();
  if (hoveredHood) drawTooltip(hoveredHood);
}

function drawDogs() {
  noStroke();
  for (let d of dogs) {
    // which dogs are "on" in the current view?
    let on;
    if (selected === -1) on = d.bi >= 0 && d.bi === hoods[d.hood].top;
    else on = d.bi === selected;
    if (hoveredHood && d.hood !== hoveredHood.name) on = on && false;

    let targetSize = on ? (selected >= 0 ? 3.6 : 3) : 2;
    let targetAlpha = on ? 235 : (hoveredHood && d.hood === hoveredHood.name ? 90 : 26);
    if (hoveredHood && d.hood === hoveredHood.name && d.bi >= 0) { targetSize = 3.2; targetAlpha = 235; }

    d.size = lerp(d.size, targetSize, 0.12);
    d.alpha = lerp(d.alpha, targetAlpha, 0.12);
    d.x = lerp(d.x, d.hx, 0.06);
    d.y = lerp(d.y, d.hy, 0.06);

    let wob = on ? 0.9 : 0.4;   // highlighted dogs move a bit more
    let px = d.x + sin(frameCount * 0.03 + d.seed) * wob;
    let py = d.y + cos(frameCount * 0.027 + d.seed * 1.3) * wob;

    let c = color(d.bi >= 0 ? COLORS[d.bi] : "#5B6275");
    c.setAlpha(d.alpha);
    fill(c);
    circle(px, py, d.size);
  }
}

function drawRanks() {
  // the 3 neighborhoods where this breed makes up the largest share
  let list = ranking[selected];
  for (let k = 2; k >= 0; k--) {
    let H = list[k];
    let pulse = 4 * sin(frameCount * 0.08 - k);
    noFill(); stroke(COLORS[selected]); strokeWeight(k === 0 ? 2 : 1.2);
    circle(H.x, H.y, 46 - k * 8 + pulse);
    noStroke(); fill(COLORS[selected]);
    circle(H.x + 17 - k * 3, H.y - 17 + k * 3, 16);
    fill("#0F121A"); textAlign(CENTER, CENTER); textSize(10); textStyle(BOLD);
    text(k + 1, H.x + 17 - k * 3, H.y - 16 + k * 3);
    textStyle(NORMAL);
  }
}

function drawBoroughLabels() {
  let labels = [["MANHATTAN", 40.775, -74.045], ["BROOKLYN", 40.632, -73.955],
                ["QUEENS", 40.715, -73.79], ["THE BRONX", 40.87, -73.84], ["STATEN ISLAND", 40.585, -74.17]];
  noStroke(); fill(255, 32); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(15);
  for (let l of labels) { let p = project(l[1], l[2]); text(l[0], p.x, p.y); }
  textStyle(NORMAL);
}

function drawHeader() {
  noStroke(); textAlign(LEFT, TOP);
  fill("#EDEFF5"); textSize(22); textStyle(BOLD);
  text("WHO LIVES WHERE", 28, 22);
  textStyle(NORMAL); textSize(12); fill("#9AA1B2");
  text(status === "ready"
    ? "Dog breeds of New York · " + totalDogs + " recently licensed dogs · NYC Open Data"
    : "Dog breeds of New York · NYC Open Data", 28, 50);
}

// ── 8. RIGHT PANEL: the breed list + rankings ─────────────────
function drawPanel() {
  let x = 650, y = 96, w = 310;
  rowHits = [];
  textAlign(LEFT, CENTER);

  // row 0: "All"
  drawRow(-1, x, y, w, "Top breed in each neighborhood", "");
  y += 34;

  for (let i = 0; i < BREEDS.length; i++) {
    let best = ranking[i][0];
    drawRow(i, x, y, w, BREEDS[i], "most at home in " + best.name);
    y += 34;
  }

  // detail box for the selected view
  y += 10;
  stroke("#262C3B"); strokeWeight(1); line(x, y, x + w, y);
  noStroke(); y += 16;
  if (selected === -1) {
    fill("#EDEFF5"); textStyle(BOLD); textSize(12);
    text("Each neighborhood's #1 breed", x, y);
    textStyle(NORMAL); fill("#9AA1B2"); textSize(11);
    let msg = "Only the dogs of each neighborhood's most common breed are lit. " +
              "Hover a neighborhood to see its top three.";
    textAlign(LEFT, TOP); text(msg, x, y + 12, w, 60);
    // tally: how many neighborhoods each breed wins
    let wins = new Array(BREEDS.length).fill(0);
    for (let h in hoods) if (hoods[h].total >= MIN_DOGS && hoods[h].top >= 0) wins[hoods[h].top]++;
    let order = BREEDS.map((b, i) => i).filter(i => wins[i] > 0).sort((a, b) => wins[b] - wins[a]);
    let yy = y + 58;
    textAlign(LEFT, CENTER);
    for (let i of order) {
      fill(COLORS[i]); rect(x, yy - 5, wins[i] * 12, 10, 2);
      fill("#C3C8D4"); textSize(10.5);
      text(BREEDS[i] + " · " + wins[i], x + wins[i] * 12 + 8, yy);
      yy += 16;
    }
  } else {
    let total = breedTotal(selected);
    fill(COLORS[selected]); textStyle(BOLD); textSize(12);
    text(BREEDS[selected] + " · " + total + " dogs", x, y);
    textStyle(NORMAL); fill("#9AA1B2"); textSize(10.5);
    text("Where they are the biggest share of local dogs:", x, y + 18);
    let list = ranking[selected];
    let maxShare = list[0].counts[selected] / list[0].total;
    let yy = y + 42;
    for (let k = 0; k < 5; k++) {
      let H = list[k], share = H.counts[selected] / H.total;
      fill(k < 3 ? COLORS[selected] : "#5B6275");
      textStyle(BOLD); textSize(11); text(k + 1, x, yy);
      textStyle(NORMAL); fill("#EDEFF5");
      text(H.name, x + 16, yy);
      let bw = map(share, 0, maxShare, 0, 120);
      fill(COLORS[selected] + (k < 3 ? "" : "66")); rect(x + 16, yy + 8, bw, 5, 2);
      fill("#9AA1B2"); textSize(10);
      text(pct(H.counts[selected], H.total) + "  (" + H.counts[selected] + " of " + H.total + ")", x + 16 + bw + 8, yy + 10);
      yy += 32;
    }
  }

  // footer
  textAlign(LEFT, TOP); fill("#6B7285"); textSize(10);
  text((touring ? "Touring breeds automatically · SPACE to pause" : "Tour paused · SPACE to resume") +
       "\nGray dots = all other breeds", x, height - 40);
}

function drawRow(i, x, y, w, title, sub) {
  let active = selected === i;
  let hover = mouseX > x - 8 && mouseX < x + w && mouseY > y - 14 && mouseY < y + 16;
  if (active || hover) { noStroke(); fill(active ? "#1F2535" : "#171B26"); rect(x - 8, y - 14, w + 8, 30, 6); }
  noStroke();
  if (i === -1) {
    for (let k = 0; k < 4; k++) { fill(COLORS[k]); arc(x + 6, y + 1, 12, 12, k * HALF_PI, (k + 1) * HALF_PI); }
  } else { fill(COLORS[i]); circle(x + 6, y + 1, 12); }
  fill(active ? "#FFFFFF" : "#C3C8D4"); textStyle(active ? BOLD : NORMAL); textSize(12);
  text(title, x + 20, sub ? y - 4 : y + 1);
  if (sub) { textStyle(NORMAL); fill("#6B7285"); textSize(9.5); text(sub, x + 20, y + 9); }
  textStyle(NORMAL);
  rowHits.push({ i: i, x: x - 8, y: y - 14, w: w + 8, h: 30 });
}

// ── 9. HOVER A NEIGHBORHOOD ───────────────────────────────────
function findHover() {
  hoveredHood = null;
  if (mouseX > mapX + mapW + 10) return;
  let best = 14;
  for (let d of dogs) {
    let dd = abs(mouseX - d.x) + abs(mouseY - d.y);
    if (dd < best) { best = dd; hoveredHood = hoods[d.hood]; }
  }
}

function drawHoodOutline(H) {
  noFill(); stroke(255, 120); strokeWeight(1);
  drawingContext.setLineDash([3, 4]);
  for (let z in H.zipDogs) {
    let c = project(HOODS[H.name][z][0], HOODS[H.name][z][1]);
    circle(c.x, c.y, 2 * (2.5 * sqrt(H.zipDogs[z].length) + 5));
  }
  drawingContext.setLineDash([]);
}

function drawTooltip(H) {
  let order = BREEDS.map((b, i) => i).sort((a, b) => H.counts[b] - H.counts[a]).slice(0, 3);
  let w = 236, h = 42 + order.length * 20;
  let x = constrain(mouseX + 16, 8, mapX + mapW - w), y = constrain(mouseY + 16, 8, height - h - 8);
  fill("#1B2030"); stroke("#3A4152"); strokeWeight(1); rect(x, y, w, h, 8);
  noStroke(); textAlign(LEFT, TOP);
  fill("#FFFFFF"); textStyle(BOLD); textSize(12); text(H.name, x + 12, y + 9);
  textStyle(NORMAL); fill("#9AA1B2"); textSize(10); text(H.total + " licensed dogs", x + 12, y + 25);
  let maxC = H.counts[order[0]] || 1;
  for (let k = 0; k < order.length; k++) {
    let i = order[k], yy = y + 44 + k * 20;
    fill(COLORS[i]); rect(x + 12, yy, map(H.counts[i], 0, maxC, 0, 80), 9, 2);
    fill("#C3C8D4"); textSize(10.5);
    text(BREEDS[i] + "  " + pct(H.counts[i], H.total), x + 100, yy - 1);
  }
}

// ── 10. INTERACTION ───────────────────────────────────────────
function mousePressed() {
  for (let r of rowHits) {
    if (mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h) {
      selected = r.i;
      touring = false;     // the viewer takes over
      return;
    }
  }
}

function keyPressed() {
  if (key === " ") { touring = !touring; tourTimer = 0; return false; }
}
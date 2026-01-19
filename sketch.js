// ==============================
// GLOBALE SKALIERUNG
// ==============================
let RES_SCALE = 1;
const BASE_W = 270;
const BASE_H = 480;

// ==============================
// DATEN
// ==============================
let jahre = [2002, 2007, 2018, 2020, 2022];
let schäden = [760, 2060, 1060, 680, 1250];

// ==============================
// VARIABLEN
// ==============================
let currentIndex = 0;
let yearDuration = 3000;
let lastUpdate = 0;

let targetValue = 0;

// Text Offsets
let leftOffsetX = 0;
let rightTextOffsetX = 0;

// Startzeiten und Dauer für Ease-Out Animation
let leftStartTime = 14500;
let leftDuration = 1000;
let rightStartTime = 14700;
let rightDuration = 1000;

// Spiral-Variablen
let spiral = [];
let spiralOffset = 0;
let baseAngle = 0;
let wobbleSentence =
  "▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲";

// QR-Code
let qr = {
  x: -120,
  y: -120,
  w: 50,
  h: 50,
  vx: 0,
  vy: 0
};
let qrState = "hidden"; // hidden, moving, center

let animationStart = 0;
let img1, img2;

// ==============================
// PRELOAD
// ==============================
function preload() {
  img1 = loadImage("Verlauf_CLP.png");
  img2 = loadImage("QR.png");
}

// ==============================
// SETUP
// ==============================
function setup() {
  pixelDensity(window.devicePixelRatio || 1);
  createCanvas(BASE_W * RES_SCALE, BASE_H * RES_SCALE);

  animationStart = millis();
  targetValue = schäden[0];

  // Spiral vorbereiten
  let numPoints = 300;
  let radius = 90;
  for (let i = 0; i < numPoints; i++) {
    let a = map(i, 0, numPoints, 0, TWO_PI * 6);
    spiral.push({
      ang: a,
      r: radius + i * 0.05,
      x: cos(a) * radius,
      y: sin(a) * radius,
      vx: 0,
      vy: 0
    });
  }
}

// ==============================
// EASE FUNCTIONS
// ==============================
function easeOutQuad(t) {
  return t * (2 - t);
}

// ==============================
// DRAW
// ==============================
function draw() {
  background(5, 10, 30);
  push();
  scale(RES_SCALE);

  let elapsed = millis() - animationStart;

  // ==============================
  // Jahreswechsel (Zahlen springen direkt)
  // ==============================
  if (millis() - lastUpdate > yearDuration) {
    lastUpdate = millis();
    currentIndex = (currentIndex + 1) % jahre.length;
    targetValue = schäden[currentIndex];
  }

  // ==============================
  // STURM-SPIRAL ANIMATION (immer sichtbar)
  // ==============================
  {
    let minDamage = Math.min(...schäden);
    let maxDamage = Math.max(...schäden);
    let wobbleStrength = map(targetValue, minDamage, maxDamage, 0.6, 5.5, true);

    push();
    translate(width / 2, height / 2 + 10);
    baseAngle += 0.001; // leichte Rotation

    let charIndex = 0;
    let arcLen = 0;
    let tightness = 4;
    textSize(20);
    noStroke();
    fill(135, 40, 200);

    let expandFactor = 1;
    if (elapsed >= 15000 && elapsed <= 20000) {
      expandFactor = map(elapsed, 15000, 20000, 1, 5, true);
    } else if (elapsed > 20000) {
      expandFactor = 5; 
    }

    for (let i = 0; i < spiral.length; i++) {
      if (charIndex >= wobbleSentence.length) break;
      let p = spiral[(i + spiralOffset) % spiral.length];

      let tx = cos(p.ang) * p.r * expandFactor;
      let ty = sin(p.ang) * p.r * expandFactor;

      p.vx += (noise(i * 0.1, frameCount * 0.015) - 0.5) * wobbleStrength;
      p.vy += (noise(i * 0.1, frameCount * 0.015 + 1000) - 0.5) * wobbleStrength;

      p.x += (tx - p.x) * 0.05 + p.vx;
      p.y += (ty - p.y) * 0.05 + p.vy;

      let damping = map(wobbleStrength, 0.6, 5.5, 0.92, 0.82, true);
      p.vx *= damping;
      p.vy *= damping;

      if (i > 0) {
        let prev = spiral[(i - 1 + spiral.length) % spiral.length];
        arcLen += dist(p.x, p.y, prev.x, prev.y);
      }

      if (arcLen > tightness || i === 0) {
        let c = wobbleSentence[charIndex++];
        push();
        translate(p.x, p.y);
        let nextP = spiral[(i + 1) % spiral.length];
        rotate(atan2(nextP.y - p.y, nextP.x - p.x));
        text(c, 0, 0);
        pop();
        arcLen = 0;
      }
    }
    pop();
  }

  // ==============================
  // Verlauf-Bild über Spiral
  // ==============================
  imageMode(CORNER);
  blendMode(MULTIPLY);
  image(img1, 0, 0, BASE_W, BASE_H);
  blendMode(BLEND);

  // ==============================
  // Text Offsets
  // ==============================
  if (elapsed >= leftStartTime) {
    let t = (elapsed - leftStartTime) / leftDuration;
    leftOffsetX = -250 * easeOutQuad(constrain(t, 0, 1));
  }

  if (elapsed >= rightStartTime) {
    let t = (elapsed - rightStartTime) / rightDuration;
    rightTextOffsetX = 300 * easeOutQuad(constrain(t, 0, 1));
  }

  // ==============================
  // Text + Balken
  // ==============================
  fill(5, 10, 30);
  noStroke();
  rect(13 + leftOffsetX, 96, 138, 22);
  rect(13 + leftOffsetX, 114, 148, 22);
  fill(240, 255, 76);
  textSize(14);
  textLeading(18);
  textAlign(LEFT, TOP);
  text("kostete der teuerste\nSturm in Deutschland", 20 + leftOffsetX, 100);

  textSize(70);
  textStyle(BOLD);
  text(jahre[currentIndex], 15 + leftOffsetX, 30);

  fill(5, 10, 30);
  rect(155 + rightTextOffsetX, 271, 105, 22);

  fill(240, 255, 76);
  textSize(70);
  textAlign(RIGHT, TOP);
  text(targetValue, 255 + rightTextOffsetX, 205);

  textSize(14);
  textAlign(RIGHT, TOP);
  textStyle(NORMAL);
  text("Millionen Euro.", 255 + rightTextOffsetX, 275);
  
// ==============================
// QR-CODE RANDOM BEWEGUNG + MITTE (sanftes Gleiten)
// ==============================
let qrAppearStart = 15000;
let qrMoveDuration = 5000;
let qrCenterDuration = 5000;

// QR-Größe anpassen
qr.w = 120;
qr.h = 120;

if (elapsed >= qrAppearStart && elapsed < qrAppearStart + qrMoveDuration) {
  if (qrState !== "moving") {
    qrState = "moving";
    qr.x = random(0, BASE_W - qr.w);
    qr.y = random(0, BASE_H - qr.h);
    qr.vx = random(0.5, 1.2) * (random() < 0.5 ? 1 : -1);
    qr.vy = random(0.5, 1) * (random() < 0.5 ? 1 : -1);
  }

  // Bewegung + sanfter Wobble
  qr.vx += (noise(frameCount * 0.01) - 0.5) * 0.05;
  qr.vy += (noise(frameCount * 0.01 + 1000) - 0.5) * 0.05;
  qr.x += qr.vx;
  qr.y += qr.vy;

  // Kollision mit Canvas-Rändern
  if (qr.x < 0 || qr.x + qr.w > BASE_W) qr.vx *= -1;
  if (qr.y < 0 || qr.y + qr.h > BASE_H) qr.vy *= -1;

} else if (elapsed >= qrAppearStart + qrMoveDuration && elapsed < qrAppearStart + qrMoveDuration + qrCenterDuration) {
  qrState = "center";
  // Sanft zur Mitte gleiten
  let targetX = BASE_W / 2 - qr.w / 2;
  let targetY = BASE_H / 2 - qr.h / 2;
  // Lerp-Faktor steuert die Geschwindigkeit (0.05 = langsam)
  qr.x += (targetX - qr.x) * 0.05;
  qr.y += (targetY - qr.y) * 0.05;
  qr.vx = 0;
  qr.vy = 0;

} else if (elapsed >= qrAppearStart + qrMoveDuration + qrCenterDuration) {
  qrState = "hidden";
  qr.x = -qr.w;
  qr.y = -qr.h;
  qr.vx = 0;
  qr.vy = 0;
}

// QR-Code zeichnen
tint(240, 255, 76);
image(img2, qr.x, qr.y, qr.w, qr.h);
tint(255);


  // ==============================
  // LOOP ANIMATION
  // ==============================
  if (elapsed > 25000) {
    animationStart = millis();
    currentIndex = 0;
    targetValue = schäden[0];
    leftOffsetX = 0;
    rightTextOffsetX = 0;
    qrState = "hidden";
    qr.x = -qr.w;
    qr.y = -qr.h;
    qr.vx = 0;
    qr.vy = 0;
  }

  pop();
}

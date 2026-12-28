// Octopus-skin style: oscillators drift, synchronize, and modulate color by phase

const count = 900;        // more points = smoother texture
let maxSpeed = 0.9;     // noise drift speed
let couplingRadius = 45;
let couplingStrength = 0.06;

let points = [];
let noiseOffset = 0;

function setup() {
  const [w, h] = stageShape(900);   // same area as 900 x 900, in the shape of the window
  pixelDensity(stageScale(h, 2));
  coverStage(createCanvas(w, h).parent('stage').elt, w, h);
  noStroke();
  colorMode(HSB, 360, 100, 100);

  for (let i = 0; i < count; i++) {
    points.push({
      x: random(width),
      y: random(height),
      phase: random(),
      freq: 0.010 + random(0.004),  // slightly slower for smoother color waves
      flash: 0,                     // not a white flash; used to kick color amplitude
      nx: random(1000),
      ny: random(1000)
    });
  }
}

function draw() {
  background(0, 0, 5);  // deep muted background

  noiseOffset += 0.0025;

  // Update all points
  for (let p of points) {

    // --- Noise-driven movement ---
    let angle = noise(p.nx + noiseOffset, p.ny) * TWO_PI * 2;
    let speed = maxSpeed * noise(p.nx, p.ny + noiseOffset * 0.6);

    p.x += cos(angle) * speed;
    p.y += sin(angle) * speed;

    // Wrap edges
    if (p.x < 0) p.x += width;
    if (p.x > width) p.x -= width;
    if (p.y < 0) p.y += height;
    if (p.y > height) p.y -= height;

    // --- Phase update ---
    p.phase += p.freq;

    // Flash event triggers local coupling
    if (p.phase >= 1) {
      p.phase = 0;
      p.flash = 1;  // spike amplitude for color pulse

      // Affect neighbors
      for (let q of points) {
        if (p === q) continue;
        let d = dist(p.x, p.y, q.x, q.y);
        if (d < couplingRadius) {
          q.phase += couplingStrength;
          if (q.phase >= 1) q.phase = 0;
        }
      }
    }

    // Flash amplitude decays
    p.flash *= 0.90;
  }

  // Render
  for (let p of points) {
    // Map phase → hue band (cycling through blues/greens/violets)
    let hue = (p.phase * 300 + 200) % 360;

    // Brightness rises briefly when a neighbor nudges it
    let brightness = 40 + p.flash * 60;

    // Slight saturation variation for texture
    let saturation = 60 + p.flash * 40;

    fill(hue, saturation, brightness);
    ellipse(p.x, p.y, 5, 5);
  }
}

makePanel({
  sliders: [
    ['Drift',   0,  3,   0.1,  0.9,  v => maxSpeed = v],
    ['Reach',   10, 120, 1,    45,   v => couplingRadius = v],
    ['Nudge',   0,  0.3, 0.01, 0.06, v => couplingStrength = v],
  ],
});

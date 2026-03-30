const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

const speedValue = document.getElementById("speedValue");
const headingValue = document.getElementById("headingValue");
const throttleValue = document.getElementById("throttleValue");
const creditsValue = document.getElementById("creditsValue");
const raceValue = document.getElementById("raceValue");

const keys = new Set();

const world = {
  width: 7000,
  height: 7000,
};

const boat = {
  x: world.width * 0.3,
  y: world.height * 0.55,
  velocity: 0,
  heading: -Math.PI / 2,
  turnRate: 0,
  throttle: 0,
  trim: 0,
  drift: 0,
  hull: 30,
  maxSpeed: 1250,
  accel: 0.6,
  handling: 1,
  hitCircles: [
    { x: 18, y: 0, r: 10 },
    { x: -6, y: 0, r: 14 },
    { x: -26, y: 0, r: 9 },
  ],
};

const camera = {
  x: boat.x,
  y: boat.y,
  zoom: 1,
};

const wakeParticles = [];
const maxWake = 140;

const islandSeeds = [
  { x: 500, y: 420, r: 180 },
  { x: 1900, y: 520, r: 240 },
  { x: 3200, y: 680, r: 260 },
  { x: 1500, y: 1500, r: 280 },
  { x: 650, y: 1950, r: 240 },
  { x: 2600, y: 2100, r: 300 },
  { x: 3500, y: 2300, r: 260 },
];

const harbors = [
  { x: 900, y: 950, r: 120, name: "North Harbor" },
  { x: 2800, y: 1200, r: 120, name: "East Harbor" },
  { x: 2000, y: 2500, r: 140, name: "South Harbor" },
  { x: world.width - 400, y: world.height -400, r: 120, name: "Pirate Harbor" },
];

// Configure speed upgrade strength per level (index = level).
const speedUpgradeTiers = [0, 60, 120, 180, 220, 440, 750, 980, 1115, 1532, 1758];

const upgradeShop = {
  speed: { level: 0, max: speedUpgradeTiers.length - 1, cost: 250 },
  handling: { level: 0, max: 3, cost: 200 },
};

let credits = 350;
let inHarbor = null;
let showShop = false;

const races = [
  {
    id: 1,
    name: "Bay Sprint",
    entryCost: 150,
    prize: 400,
    laps: 2,
    start: { x: 1200, y: 760 },
    corridor: 240,
    checkpoints: [
      { x: 1500, y: 880, r: 80 },
      { x: 2000, y: 900, r: 80 },
      { x: 2300, y: 1050, r: 85 },
      { x: 1900, y: 1150, r: 85 },
      { x: 1400, y: 1100, r: 80 },
      { x: 1000, y: 980, r: 80 },
      { x: 900, y: 820, r: 80 },
    ],
    route: [
      { x: 1200, y: 760 },
      { x: 1500, y: 880 },
      { x: 2000, y: 900 },
      { x: 2300, y: 1050 },
      { x: 1900, y: 1150 },
      { x: 1400, y: 1100 },
      { x: 1000, y: 980 },
      { x: 900, y: 820 },
      { x: 1200, y: 760 },
    ],
  },
  {
    id: 2,
    name: "Twin Isles",
    entryCost: 200,
    prize: 520,
    laps: 4,
    start: { x: 2500, y: 1900 },
    corridor: 260,
    checkpoints: [
      { x: 2700, y: 1700, r: 90 },
      { x: 3100, y: 1750, r: 90 },
      { x: 3400, y: 2000, r: 95 },
      { x: 3200, y: 2350, r: 95 },
      { x: 2900, y: 2400, r: 90 },
      { x: 2600, y: 2200, r: 90 },
    ],
    route: [
      { x: 2500, y: 1900 },
      { x: 2700, y: 1700 },
      { x: 3100, y: 1750 },
      { x: 3400, y: 2000 },
      { x: 3200, y: 2350 },
      { x: 2900, y: 2400 },
      { x: 2600, y: 2200 },
      { x: 2500, y: 1900 },
    ],
  },
  {
    id: 3,
    name: "Harbor Dash",
    entryCost: 250,
    prize: 650,
    laps: 3,
    start: { x: 3200, y: 900 },
    corridor: 220,
    checkpoints: [
      { x: 3500, y: 950, r: 85 },
      { x: 3800, y: 1100, r: 85 },
      { x: 3600, y: 1400, r: 90 },
      { x: 3300, y: 1350, r: 85 },
      { x: 3000, y: 1050, r: 85 },
    ],
    route: [
      { x: 3200, y: 900 },
      { x: 3500, y: 950 },
      { x: 3800, y: 1100 },
      { x: 3600, y: 1400 },
      { x: 3300, y: 1350 },
      { x: 3000, y: 1050 },
      { x: 3150, y: 850 },
      { x: 3200, y: 900 },
    ],
  },
{
  id: 4,
  name: "Island Circuit",
  entryCost: 300,
  prize: 780,
  laps: 4,
  start: { x: 4000, y: 1800 }, // same starting location
  corridor: 280,
  checkpoints: [
    { x: 4000, y: 1800, r: 100 }, // now the start is the first checkpoint
    { x: 4100, y: 1500, r: 100 },
    { x: 4500, y: 1400, r: 100 },
    { x: 4800, y: 1600, r: 100 },
    { x: 4600, y: 1900, r: 100 },
    { x: 4200, y: 2000, r: 100 }, // last checkpoint before looping
  ],
  route: [
    { x: 4000, y: 1800 },
    { x: 4100, y: 1500 },
    { x: 4500, y: 1400 },
    { x: 4800, y: 1600 },
    { x: 4600, y: 1900 },
    { x: 4200, y: 2000 },
    { x: 4000, y: 1800 }, // back to start
  ],
},
{
  id: 6,
  name: "Delta Run",
  entryCost: 250,
  prize: 1000,
  laps: 1,
  start: { x: world.width - 700, y: world.height - 700 },
  corridor: 350,
  checkpoints: [
    { x: world.width - 700, y: world.height - 700, r: 75 },
    { x: world.width - 1200, y: world.height - 1400, r: 75 },
    { x: world.width - 1800, y: world.height - 1300, r: 75 },
    { x: world.width - 2500, y: world.height - 1600, r: 75 },
    { x: world.width - 3100, y: world.height - 1200, r: 75 },
    { x: world.width - 3600, y: world.height - 1800, r: 75 },
    { x: world.width - 4200, y: world.height - 1500, r: 75 },
    { x: world.width - 4800, y: world.height - 2000, r: 75 },
    { x: world.width - 4500, y: world.height - 2500, r: 75 },
    { x: world.width - 4000, y: world.height - 2800, r: 75 },
    { x: world.width - 3500, y: world.height - 3200, r: 75 },
    { x: world.width - 3000, y: world.height - 3500, r: 75 },
    { x: world.width - 2500, y: world.height - 3800, r: 75 },
    { x: world.width - 2000, y: world.height - 4200, r: 75 },
    { x: world.width - 1500, y: world.height - 4500, r: 75 },
    { x: world.width - 1000, y: world.height - 4800, r: 75 },
    { x: world.width - 700, y: world.height - 5000, r: 75 },
    { x: world.width - 700, y: world.height - 700, r: 75 },
  ],
  route: [
    { x: world.width - 700, y: world.height - 700 },
    { x: world.width - 1200, y: world.height - 1400 },
    { x: world.width - 1800, y: world.height - 1300 },
    { x: world.width - 2500, y: world.height - 1600 },
    { x: world.width - 3100, y: world.height - 1200 },
    { x: world.width - 3600, y: world.height - 1800 },
    { x: world.width - 4200, y: world.height - 1500 },
    { x: world.width - 4800, y: world.height - 2000 },
    { x: world.width - 4500, y: world.height - 2500 },
    { x: world.width - 4000, y: world.height - 2800 },
    { x: world.width - 3500, y: world.height - 3200 },
    { x: world.width - 3000, y: world.height - 3500 },
    { x: world.width - 2500, y: world.height - 3800 },
    { x: world.width - 2000, y: world.height - 4200 },
    { x: world.width - 1500, y: world.height - 4500 },
    { x: world.width - 1000, y: world.height - 4800 },
    { x: world.width - 700, y: world.height - 5000 },
    { x: world.width - 700, y: world.height - 700 },
  ],
}];
const aiBoat = {
  x: 0,
  y: 0,
  velocity: 0,
  heading: 0,
  maxSpeed: 105,
  checkpointIndex: 0,
  hitCircles: [
    { x: 18, y: 0, r: 10 },
    { x: -6, y: 0, r: 14 },
    { x: -26, y: 0, r: 9 },
  ],
  active: false,
  finished: false,
};

const npcBoats = Array.from({ length: 3 }, (_, index) => ({
  x: 600 + index * 420,
  y: 600 + (index % 3) * 520,
  heading: Math.random() * Math.PI * 2,
  velocity: 60 + Math.random() * 40,
  hitCircles: [
    { x: 16, y: 0, r: 9 },
    { x: -6, y: 0, r: 13 },
    { x: -24, y: 0, r: 8 },
  ],
  targetIndex: 0,
  route: [
    { x: 700 + index * 280, y: 700 },
    { x: 1200 + index * 220, y: 1200 },
    { x: 800 + index * 260, y: 1700 },
    { x: 600 + index * 180, y: 900 },
  ],
}));

let activeRace = null;
let raceState = "free";
let raceTimer = 0;
let raceEndTimer = 0;
const playerProgress = {
  gate: 0,
  lap: 0,
  canLap: false,
  gateCooldown: false,
  startCooldown: false,
};
const aiProgress = {
  gate: 0,
  lap: 0,
  canLap: false,
  gateCooldown: false,
  startCooldown: false,
};

const buoys = Array.from({ length: 20 }, (_, index) => ({
  x: 260 + index * 180 + (index % 2 ? 60 : -60),
  y: 460 + Math.sin(index) * 200 + index * 40,
  bob: Math.random() * Math.PI * 2,
}));

const waveGrid = [];
const waveCols = 18;
const waveRows = 12;
for (let row = 0; row < waveRows; row += 1) {
  for (let col = 0; col < waveCols; col += 1) {
    waveGrid.push({
      x: (world.width / (waveCols - 1)) * col,
      y: (world.height / (waveRows - 1)) * row,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateIslandPoints(island) {
  const points = [];
  const steps = 22;
  for (let i = 0; i < steps; i += 1) {
    const angle = (Math.PI * 2 * i) / steps;
    const noise = seededRandom(island.x * 0.03 + island.y * 0.04 + i * 0.7);
    const radius = island.r * (0.68 + noise * 0.42);
    points.push({
      x: island.x + Math.cos(angle) * radius,
      y: island.y + Math.sin(angle) * radius * 0.8,
    });
  }
  return points;
}

const islandSettings = {
  count: 9,
  minR: 170,
  maxR: 320,
  margin: 220,
  minGap: 160,
  maxAttempts: 220,
};

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function generateIslands() {
  const created = [];
  let attempts = 0;
  while (created.length < islandSettings.count && attempts < islandSettings.maxAttempts) {
    attempts += 1;
    const r = randomBetween(islandSettings.minR, islandSettings.maxR);
    const x = randomBetween(islandSettings.margin + r, world.width - islandSettings.margin - r);
    const y = randomBetween(islandSettings.margin + r, world.height - islandSettings.margin - r);

    let blocked = false;
    for (const harbor of harbors) {
      if (Math.hypot(x - harbor.x, y - harbor.y) < harbor.r + r + 140) {
        blocked = true;
        break;
      }
    }
    if (!blocked) {
      for (const race of races) {
        if (Math.hypot(x - race.start.x, y - race.start.y) < 240 + r) {
          blocked = true;
          break;
        }
      }
    }
    if (!blocked) {
      for (const island of created) {
        if (Math.hypot(x - island.x, y - island.y) < island.r + r + islandSettings.minGap) {
          blocked = true;
          break;
        }
      }
    }
    if (blocked) continue;

    created.push({ x, y, r });
  }

  const source = created.length ? created : islandSeeds;
  return source.map((island) => ({
    ...island,
    hidden: false,
    points: generateIslandPoints(island),
  }));
}

let islands = generateIslands();

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapAngle(angle) {
  let wrapped = angle % (Math.PI * 2);
  if (wrapped < 0) wrapped += Math.PI * 2;
  return wrapped;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq === 0) return { x: ax, y: ay, t: 0 };
  const apx = px - ax;
  const apy = py - ay;
  const t = clamp((apx * abx + apy * aby) / abLenSq, 0, 1);
  return { x: ax + abx * t, y: ay + aby * t, t };
}

function closestPointOnRoute(px, py, route) {
  let closest = null;
  let minDist = Infinity;
  for (let i = 0; i < route.length - 1; i += 1) {
    const a = route[i];
    const b = route[i + 1];
    const point = closestPointOnSegment(px, py, a.x, a.y, b.x, b.y);
    const dist = Math.hypot(px - point.x, py - point.y);
    if (dist < minDist) {
      minDist = dist;
      closest = point;
    }
  }
  return { point: closest, distance: minDist };
}

function setRaceIslandVisibility(isRacing) {
  if (!isRacing || !activeRace) {
    for (const island of islands) {
      island.hidden = false;
    }
    return;
  }

  const corridor = activeRace.corridor * 0.55;
  for (const island of islands) {
    const routeHit = closestPointOnRoute(island.x, island.y, activeRace.route);
    island.hidden = routeHit.distance < corridor + island.r * 0.35;
  }
}

function drawRoundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width * 0.5, height * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function pointInPolygon(px, py, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 0.0001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / abLenSq, 0, 1);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  return Math.hypot(px - cx, py - cy);
}

function distanceToPolygon(px, py, points) {
  let minDist = Infinity;
  let closest = null;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const dist = distanceToSegment(px, py, a.x, a.y, b.x, b.y);
    if (dist < minDist) minDist = dist;
  }
  return minDist;
}

function closestPointOnPolygon(px, py, points) {
  let minDist = Infinity;
  let closest = { x: px, y: py };
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const result = closestPointOnSegment(px, py, a.x, a.y, b.x, b.y);
    const dist = Math.hypot(px - result.x, py - result.y);
    if (dist < minDist) {
      minDist = dist;
      closest = { x: result.x, y: result.y };
    }
  }
  return { point: closest, distance: minDist };
}

function getBoatHitCircles(sourceBoat) {
  const circles = [];
  const cos = Math.cos(sourceBoat.heading);
  const sin = Math.sin(sourceBoat.heading);
  for (const circle of sourceBoat.hitCircles) {
    const x = sourceBoat.x + circle.x * cos - circle.y * sin;
    const y = sourceBoat.y + circle.x * sin + circle.y * cos;
    circles.push({ x, y, r: circle.r });
  }
  return circles;
}

function resizeCanvas() {
  const { width } = canvas.getBoundingClientRect();
  const targetHeight = width * 0.58;
  const deviceRatio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(width * deviceRatio);
  canvas.height = Math.floor(targetHeight * deviceRatio);
  ctx.scale(deviceRatio, deviceRatio);
}

function resetBoat() {
  boat.x = world.width * 0.3;
  boat.y = world.height * 0.55;
  boat.velocity = 0;
  boat.heading = -Math.PI / 2;
  boat.turnRate = 0;
  boat.throttle = 0;
  boat.trim = 0;
  boat.drift = 0;
}

function applyUpgrades() {
  const speedBoost = speedUpgradeTiers[upgradeShop.speed.level] ?? 0;
  boat.maxSpeed = 1250 + speedBoost;
  boat.handling = 1 + upgradeShop.handling.level * 0.12;
}

function updateWake(dt) {
  if (boat.velocity > 8 && wakeParticles.length < maxWake) {
    wakeParticles.push({
      x: boat.x - Math.cos(boat.heading) * 18,
      y: boat.y - Math.sin(boat.heading) * 18,
      life: 1,
      size: 6 + Math.random() * 8,
    });
  }

  for (let i = wakeParticles.length - 1; i >= 0; i -= 1) {
    const particle = wakeParticles[i];
    particle.life -= dt * 0.6;
    particle.size += dt * 10;
    if (particle.life <= 0) {
      wakeParticles.splice(i, 1);
    }
  }
}

function updateBoat(dt) {
  const throttleInput = (keys.has("arrowup") || keys.has("w")) ? 1 : 0;
  const brakeInput = (keys.has("arrowdown") || keys.has("s")) ? 1 : 0;
  const steerLeft = (keys.has("arrowleft") || keys.has("a")) ? 1 : 0;
  const steerRight = (keys.has("arrowright") || keys.has("d")) ? 1 : 0;
  const trimUp = keys.has("q") ? 1 : 0;
  const trimDown = keys.has("e") ? 1 : 0;
  const drift = keys.has(" ");

  // Update throttle based on input
  if (throttleInput) {
    boat.throttle = clamp(boat.throttle + dt * boat.accel, 0, 1);
  } else if (!throttleInput) {
    // Slowly reduce throttle if W is not held
    boat.throttle = clamp(boat.throttle - dt * boat.accel * 1.2, 0, 1);
  }

  // Brake reduces velocity immediately
  if (brakeInput) {
    boat.velocity *= 0.85;
  }

  boat.trim = clamp(boat.trim + (trimUp - trimDown) * dt * 0.8, -0.35, 0.45);
  boat.drift = drift ? 1 : 0;

  const targetSpeed = boat.throttle * boat.maxSpeed;
  const drag = 0.9 - boat.trim * 0.1;
  boat.velocity = lerp(boat.velocity, targetSpeed, dt * 0.6);
  boat.velocity *= drag;

  const turnAssist = clamp(boat.velocity / boat.maxSpeed, 0, 1);
  const desiredTurn = (steerRight - steerLeft) * (1 - boat.drift * 0.5);
  boat.turnRate = lerp(boat.turnRate, desiredTurn, dt * 2.4 * boat.handling);
  boat.heading += boat.turnRate * dt * (1.3 + turnAssist * 1.2);
  boat.heading = wrapAngle(boat.heading);

  const driftSlide = boat.drift ? 0.35 : 0.15;
  const slideAngle = boat.heading - boat.turnRate * driftSlide;
  boat.x += Math.cos(slideAngle) * boat.velocity * dt;
  boat.y += Math.sin(slideAngle) * boat.velocity * dt;

  boat.x = clamp(boat.x, boat.hull, world.width - boat.hull);
  boat.y = clamp(boat.y, boat.hull, world.height - boat.hull);
}

function updateCamera(dt) {
  camera.x = lerp(camera.x, boat.x + Math.cos(boat.heading) * 120, dt * 1.5);
  camera.y = lerp(camera.y, boat.y + Math.sin(boat.heading) * 120, dt * 1.5);
}

function updateHarbors() {
  inHarbor = null;
  for (const harbor of harbors) {
    if (Math.hypot(boat.x - harbor.x, boat.y - harbor.y) < harbor.r) {
      inHarbor = harbor;
      break;
    }
  }
  if (!inHarbor) {
    showShop = false;
  }
}

function resolveIslandCollisions(targetBoat) {
  const circles = getBoatHitCircles(targetBoat);
  for (const island of islands) {
    if (island.hidden) continue;
    for (const circle of circles) {
      const inside = pointInPolygon(circle.x, circle.y, island.points);
      const closest = closestPointOnPolygon(circle.x, circle.y, island.points);
      if (inside || closest.distance < circle.r) {
        const dirX = circle.x - closest.point.x;
        const dirY = circle.y - closest.point.y;
        const len = Math.hypot(dirX, dirY) || 1;
        const push = circle.r - closest.distance + 2;
        targetBoat.x += (dirX / len) * push;
        targetBoat.y += (dirY / len) * push;
        targetBoat.velocity = 0;
        if (targetBoat.throttle !== undefined) {
          targetBoat.throttle = 0;
        }
      }
    }
  }
}

function resolveBoatVsBoat(targetBoat) {
  const playerCircles = getBoatHitCircles(boat);
  const otherCircles = getBoatHitCircles(targetBoat);
  for (const c1 of playerCircles) {
    for (const c2 of otherCircles) {
      const dx = c1.x - c2.x;
      const dy = c1.y - c2.y;
      const dist = Math.hypot(dx, dy);
      const minDist = c1.r + c2.r;
      if (dist < minDist) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        const push = (minDist - dist) + 2;
        boat.x += nx * push;
        boat.y += ny * push;
        boat.velocity *= 0.3;
        boat.throttle = 0;
        targetBoat.x -= nx * (push * 0.4);
        targetBoat.y -= ny * (push * 0.4);
        if (targetBoat.velocity !== undefined) {
          targetBoat.velocity *= 0.4;
        }
      }
    }
  }
}

function startRace(race) {
  if (raceState !== "free") return;
  activeRace = race;
  raceState = "countdown";
  raceTimer = 3;
  raceEndTimer = 0;
  playerProgress.gate = 0;
  playerProgress.lap = 0;
  playerProgress.canLap = false;
  playerProgress.gateCooldown = false;
  playerProgress.startCooldown = false;
  aiProgress.gate = 0;
  aiProgress.lap = 0;
  aiProgress.canLap = false;
  aiProgress.gateCooldown = false;
  aiProgress.startCooldown = false;

  boat.x = race.start.x - 40;
  boat.y = race.start.y + 40;
  boat.heading = -Math.PI / 2;
  boat.velocity = 0;
  boat.throttle = 0;

  aiBoat.x = race.start.x + 40;
  aiBoat.y = race.start.y + 40;
  aiBoat.heading = -Math.PI / 2;
  aiBoat.velocity = 0;
  aiBoat.active = true;
  aiBoat.finished = false;

  setRaceIslandVisibility(true);
}

function advanceProgress(entity, progress) {
  if (!activeRace) return;
  const gates = activeRace.checkpoints;
  if (gates.length === 0) return;
  const gateIndex = progress.gate % gates.length;
  const gate = gates[gateIndex];
  const distGate = Math.hypot(entity.x - gate.x, entity.y - gate.y);
  const startRadius = 110;
  const distStart = Math.hypot(entity.x - activeRace.start.x, entity.y - activeRace.start.y);
  const halfwayGate = Math.floor(gates.length / 2);

  if (distGate < gate.r && !progress.gateCooldown) {
    if (gateIndex >= halfwayGate) {
      progress.canLap = true;
    }
    progress.gate = (gateIndex + 1) % gates.length;
    progress.gateCooldown = true;
  }

  if (distStart < startRadius && !progress.startCooldown) {
    if (progress.canLap && progress.gate === 0) {
      progress.lap += 1;
      progress.canLap = false;
    }
    progress.startCooldown = true;
  }

  if (distGate > gate.r + 20) {
    progress.gateCooldown = false;
  }
  if (distStart > startRadius + 20) {
    progress.startCooldown = false;
  }
}

function updateAI(dt) {
  if (!aiBoat.active || !activeRace) return;
  const target = activeRace.checkpoints[aiProgress.gate % activeRace.checkpoints.length];
  const dx = target.x - aiBoat.x;
  const dy = target.y - aiBoat.y;
  const desired = Math.atan2(dy, dx);
  const angleDelta = wrapAngle(desired - aiBoat.heading + Math.PI) - Math.PI;
  const turn = clamp(angleDelta * 0.8, -1, 1);
  aiBoat.heading += turn * dt * 1.6;
  aiBoat.velocity = lerp(aiBoat.velocity, aiBoat.maxSpeed, dt * 0.6);
  aiBoat.x += Math.cos(aiBoat.heading) * aiBoat.velocity * dt;
  aiBoat.y += Math.sin(aiBoat.heading) * aiBoat.velocity * dt;
}

function updateNPCs(dt) {
  if (activeRace && raceState !== "free") return;
  for (const npc of npcBoats) {
    const target = npc.route[npc.targetIndex % npc.route.length];
    const dx = target.x - npc.x;
    const dy = target.y - npc.y;
    let desired = Math.atan2(dy, dx);

    let avoidX = 0;
    let avoidY = 0;
    for (const island of islands) {
      if (island.hidden) continue;
      const nearest = closestPointOnPolygon(npc.x, npc.y, island.points);
      const dist = nearest.distance;
      if (dist < 140) {
        const ax = npc.x - nearest.point.x;
        const ay = npc.y - nearest.point.y;
        const len = Math.hypot(ax, ay) || 1;
        const strength = (140 - dist) / 140;
        avoidX += (ax / len) * strength;
        avoidY += (ay / len) * strength;
      }
    }

    if (avoidX !== 0 || avoidY !== 0) {
      const avoidAngle = Math.atan2(avoidY, avoidX);
      desired = wrapAngle(desired + avoidAngle * 0.2);
    }
    const angleDelta = wrapAngle(desired - npc.heading + Math.PI) - Math.PI;
    const turn = clamp(angleDelta * 0.9, -1, 1);
    npc.heading += turn * dt * 1.4;
    npc.x += Math.cos(npc.heading) * npc.velocity * dt;
    npc.y += Math.sin(npc.heading) * npc.velocity * dt;

    if (Math.hypot(dx, dy) < 120) {
      npc.targetIndex += 1;
    }
  }
}

function updateRace(dt) {
  if (!activeRace) return;

  if (raceState === "countdown") {
    raceTimer -= dt;
    if (raceTimer <= 0) {
      raceState = "racing";
    }
    return;
  }

  if (raceState === "finished" || raceState === "lost") {
    raceEndTimer += dt;
    if (raceEndTimer > 4) {
      raceState = "free";
      activeRace = null;
      aiBoat.active = false;
      setRaceIslandVisibility(false);
    }
    return;
  }

  if (raceState !== "racing") return;

  const routeHit = closestPointOnRoute(boat.x, boat.y, activeRace.route);
  if (routeHit.distance > activeRace.corridor * 0.5) {
    const dirX = boat.x - routeHit.point.x;
    const dirY = boat.y - routeHit.point.y;
    const len = Math.hypot(dirX, dirY) || 1;
    boat.x = routeHit.point.x + (dirX / len) * activeRace.corridor * 0.5;
    boat.y = routeHit.point.y + (dirY / len) * activeRace.corridor * 0.5;
    boat.velocity = 0;
    boat.throttle = 0;
  }

  advanceProgress(boat, playerProgress);
  updateAI(dt);
  advanceProgress(aiBoat, aiProgress);

  if (playerProgress.lap >= activeRace.laps) {
    raceState = "finished";
    credits += activeRace.prize;
    return;
  }

  if (aiProgress.lap >= activeRace.laps) {
    aiBoat.finished = true;
  }

  if (aiBoat.finished && raceState === "racing") {
    raceState = "lost";
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#9ad9f0");
  gradient.addColorStop(0.35, "#5fb4d2");
  gradient.addColorStop(1, "#0d3c50");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawWaves(time) {
  ctx.save();
  ctx.translate(canvas.width * 0.5 - camera.x * 0.3, canvas.height * 0.5 - camera.y * 0.3);
  for (const node of waveGrid) {
    const wave = Math.sin(time * 0.0018 + node.phase) * 6;
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.beginPath();
    ctx.ellipse(node.x, node.y + wave, 120, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawIslands() {
  for (const island of islands) {
    if (island.hidden) continue;
    const gradient = ctx.createRadialGradient(island.x, island.y, 20, island.x, island.y, island.r);
    gradient.addColorStop(0, "#7ccf7e");
    gradient.addColorStop(0.6, "#2d7c4a");
    gradient.addColorStop(1, "#16513a");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(island.points[0].x, island.points[0].y);
    for (let i = 1; i < island.points.length; i += 1) {
      ctx.lineTo(island.points[i].x, island.points[i].y);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawHarbors() {
  for (const harbor of harbors) {
    ctx.fillStyle = "rgba(255, 210, 120, 0.15)";
    ctx.beginPath();
    ctx.arc(harbor.x, harbor.y, harbor.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 210, 120, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(harbor.x, harbor.y, harbor.r - 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "16px IBM Plex Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(harbor.name, harbor.x, harbor.y - harbor.r - 12);
  }
}

function drawRaceMarkers() {
  for (const race of races) {
    ctx.fillStyle = "rgba(100, 220, 255, 0.18)";
    ctx.beginPath();
    ctx.arc(race.start.x, race.start.y, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(100, 220, 255, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e7f5f9";
    ctx.font = "15px IBM Plex Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(race.name, race.start.x, race.start.y - 110);
  }
}

function getStartLinePoints(race) {
  if (!race.route || race.route.length < 2) {
    return null;
  }
  const start = race.route[0];
  const next = race.route[1];
  const angle = Math.atan2(next.y - start.y, next.x - start.x);
  const perp = angle + Math.PI / 2;
  const offset = 40;
  return [
    { x: start.x + Math.cos(perp) * offset, y: start.y + Math.sin(perp) * offset },
    { x: start.x - Math.cos(perp) * offset, y: start.y - Math.sin(perp) * offset },
  ];
}

function drawRaceGuides() {
  if (!activeRace || raceState === "free") return;
  const gates = activeRace.checkpoints;
  const halfwayGate = Math.floor(gates.length / 2);

  ctx.save();
  for (let i = 0; i < gates.length; i += 1) {
    const gate = gates[i];
    const isNext = i === playerProgress.gate % gates.length;
    const isHalfway = i === halfwayGate;
    ctx.strokeStyle = isHalfway ? "rgba(255, 196, 90, 0.9)" : "rgba(120, 220, 255, 0.9)";
    ctx.lineWidth = isNext ? 4 : 2;
    ctx.beginPath();
    ctx.arc(gate.x, gate.y, gate.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const line = getStartLinePoints(activeRace);
  if (line) {
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(line[0].x, line[0].y);
    ctx.lineTo(line[1].x, line[1].y);
    ctx.stroke();

    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(line[0].x, line[0].y, 8, 0, Math.PI * 2);
    ctx.arc(line[1].x, line[1].y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRaceRoute() {
  if (!activeRace || raceState === "free") return;
  const route = activeRace.route;
  const corridor = activeRace.corridor;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = "rgba(100, 220, 255, 0.18)";
  ctx.lineWidth = corridor;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (let i = 1; i < route.length; i += 1) {
    ctx.lineTo(route[i].x, route[i].y);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(100, 220, 255, 0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (let i = 1; i < route.length; i += 1) {
    ctx.lineTo(route[i].x, route[i].y);
  }
  ctx.stroke();

  ctx.restore();
}

function drawBuoys(time) {
  for (const buoy of buoys) {
    buoy.bob += 0.02;
    const bobOffset = Math.sin(buoy.bob + time * 0.002) * 6;
    ctx.fillStyle = "#ff5e5b";
    ctx.beginPath();
    ctx.arc(buoy.x, buoy.y + bobOffset, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.arc(buoy.x, buoy.y + bobOffset, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawWake() {
  for (const particle of wakeParticles) {
    ctx.fillStyle = `rgba(231, 245, 249, ${particle.life * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(particle.x, particle.y, particle.size, particle.size * 0.5, boat.heading, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBoat(time) {
  ctx.save();
  ctx.translate(boat.x, boat.y);
  ctx.rotate(boat.heading);

  const bob = Math.sin(time * 0.003 + boat.x * 0.01) * 3;
  const tilt = boat.turnRate * 0.4;
  ctx.translate(0, bob);
  ctx.rotate(tilt);

  ctx.fillStyle = "#f6f7f9";
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(10, 16);
  ctx.lineTo(-32, 22);
  ctx.lineTo(-40, 0);
  ctx.lineTo(-32, -22);
  ctx.lineTo(10, -16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#102235";
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(-6, 14);
  ctx.lineTo(-20, 14);
  ctx.lineTo(-12, 0);
  ctx.lineTo(-20, -14);
  ctx.lineTo(-6, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(16, -6, 5, 0, Math.PI * 2);
  ctx.arc(16, 6, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAIBoat() {
  if (!aiBoat.active || !activeRace || raceState === "free") return;
  ctx.save();
  ctx.translate(aiBoat.x, aiBoat.y);
  ctx.rotate(aiBoat.heading);
  ctx.fillStyle = "#ff6b6b";
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(8, 14);
  ctx.lineTo(-24, 18);
  ctx.lineTo(-32, 0);
  ctx.lineTo(-24, -18);
  ctx.lineTo(8, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawNPCBoats() {
  for (const npc of npcBoats) {
    ctx.save();
    ctx.translate(npc.x, npc.y);
    ctx.rotate(npc.heading);
    ctx.fillStyle = "#7fd1b9";
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(8, 12);
    ctx.lineTo(-22, 16);
    ctx.lineTo(-30, 0);
    ctx.lineTo(-22, -16);
    ctx.lineTo(8, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawCompass() {
  const radius = 52;
  const cx = canvas.width - 80;
  const cy = 80;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "rgba(7, 16, 24, 0.7)";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.rotate(boat.heading);
  ctx.strokeStyle = "#f7b32b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -radius + 10);
  ctx.lineTo(0, 0);
  ctx.stroke();

  ctx.restore();
}

function drawWorldHints() {
  ctx.save();
  ctx.fillStyle = "rgba(7, 16, 24, 0.75)";
  ctx.font = "16px IBM Plex Sans, sans-serif";
  ctx.textAlign = "center";

  if (inHarbor) {
    ctx.fillText("Press F to open harbor upgrades", boat.x, boat.y - 90);
  }

  for (const race of races) {
    if (Math.hypot(boat.x - race.start.x, boat.y - race.start.y) < 120) {
      ctx.fillText(
        `Press Enter to race (Win ${race.prize} credits, ${race.laps} laps)`,
        race.start.x,
        race.start.y + 120
      );
    }
  }

  ctx.restore();
}

function drawHarborMenu() {
  if (!showShop || !inHarbor) return;

  const panelWidth = 320;
  const panelHeight = 170;
  const x = 24;
  const y = canvas.height - panelHeight - 24;

  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = "rgba(6, 14, 22, 0.85)";
  drawRoundedRect(x, y, panelWidth, panelHeight, 16);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#f7b32b";
  ctx.font = "18px Oswald, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${inHarbor.name} Upgrades`, x + 16, y + 30);

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "14px IBM Plex Sans, sans-serif";
  ctx.fillText(`Credits: ${credits}`, x + 16, y + 52);

  const speedBoost = speedUpgradeTiers[upgradeShop.speed.level] ?? 0;
  const speedText = `1) Speed +${speedBoost} (${upgradeShop.speed.level}/${upgradeShop.speed.max})  (${upgradeShop.speed.cost} cr)`;
  const handlingText = `2) Handling +${upgradeShop.handling.level}/${upgradeShop.handling.max}  (${upgradeShop.handling.cost} cr)`;

  ctx.fillStyle = "#e7f5f9";
  ctx.fillText(speedText, x + 16, y + 84);
  ctx.fillText(handlingText, x + 16, y + 110);

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText("Press F to close", x + 16, y + 138);

  ctx.restore();
}

function drawMinimap() {
  const mapWidth = 200;
  const mapHeight = 150;
  const x = 24;
  const y = 24;

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "rgba(6, 14, 22, 0.7)";
  drawRoundedRect(x, y, mapWidth, mapHeight, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.stroke();

  const scaleX = mapWidth / world.width;
  const scaleY = mapHeight / world.height;
  const toMapX = (wx) => x + wx * scaleX;
  const toMapY = (wy) => y + wy * scaleY;

  ctx.fillStyle = "rgba(100, 220, 255, 0.6)";
  for (const race of races) {
    ctx.beginPath();
    ctx.arc(toMapX(race.start.x), toMapY(race.start.y), 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(120, 200, 130, 0.7)";
  for (const island of islands) {
    if (island.hidden) continue;
    ctx.beginPath();
    ctx.arc(toMapX(island.x), toMapY(island.y), 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#7fd1b9";
  for (const npc of npcBoats) {
    ctx.fillRect(toMapX(npc.x) - 2, toMapY(npc.y) - 2, 4, 4);
  }

  if (aiBoat.active) {
    ctx.fillStyle = "#ff6b6b";
    ctx.fillRect(toMapX(aiBoat.x) - 2, toMapY(aiBoat.y) - 2, 4, 4);
  }

  ctx.fillStyle = "#ffd166";
  ctx.fillRect(toMapX(boat.x) - 3, toMapY(boat.y) - 3, 6, 6);

  ctx.restore();
}

function render(time) {
  drawBackground();

  ctx.save();
  ctx.translate(canvas.width * 0.5 - camera.x, canvas.height * 0.5 - camera.y);

  drawWaves(time);
  drawIslands();
  drawHarbors();
  drawRaceMarkers();
  drawRaceRoute();
  drawRaceGuides();
  drawWake();
  drawBuoys(time);
  drawAIBoat();
  if (raceState === "free") {
    drawNPCBoats();
  }
  drawBoat(time);
  drawWorldHints();

  ctx.restore();

  drawCompass();
  drawMinimap();
  drawHarborMenu();
}

let lastTime = 0;
function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.033);
  lastTime = timestamp;

  updateBoat(dt);
  updateWake(dt);
  updateCamera(dt);
  updateHarbors();
  resolveIslandCollisions(boat);
  if (aiBoat.active) {
    resolveIslandCollisions(aiBoat);
  }
  updateRace(dt);
  updateNPCs(dt);
  if (aiBoat.active) {
    resolveBoatVsBoat(aiBoat);
  }
  for (const npc of npcBoats) {
    resolveBoatVsBoat(npc);
    resolveIslandCollisions(npc);
  }
  render(timestamp);

  const headingDeg = Math.round((boat.heading * 180) / Math.PI);
  speedValue.textContent = Math.round(boat.velocity);
  headingValue.textContent = `${headingDeg} deg`;
  throttleValue.textContent = `${Math.round(boat.throttle * 100)}%`;
  creditsValue.textContent = credits;

  if (raceState === "free") {
    raceValue.textContent = "Free Roam";
  } else if (raceState === "countdown") {
    raceValue.textContent = `${activeRace.name} in ${Math.ceil(raceTimer)}`;
  } else if (raceState === "racing") {
    raceValue.textContent = `${activeRace.name} Lap ${playerProgress.lap}/${activeRace.laps}`;
  } else if (raceState === "finished") {
    raceValue.textContent = `${activeRace.name} Won`;
  } else if (raceState === "lost") {
    raceValue.textContent = `${activeRace.name} Lost`;
  }

  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === "r") {
    resetBoat();
    return;
  }

  if (key === "f") {
    if (inHarbor) {
      showShop = !showShop;
    }
  }

  if (key === "1" && inHarbor && showShop) {
    const upgrade = upgradeShop.speed;
    if (upgrade.level < upgrade.max && credits >= upgrade.cost) {
      credits -= upgrade.cost;
      upgrade.level += 1;
      applyUpgrades();
    }
  }

  if (key === "2" && inHarbor && showShop) {
    const upgrade = upgradeShop.handling;
    if (upgrade.level < upgrade.max && credits >= upgrade.cost) {
      credits -= upgrade.cost;
      upgrade.level += 1;
      applyUpgrades();
    }
  }

  if (key === "enter") {
    for (const race of races) {
      if (Math.hypot(boat.x - race.start.x, boat.y - race.start.y) < 120) {
        startRace(race);
      }
    }
  }

  keys.add(event.key.toLowerCase());
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("resize", () => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  resizeCanvas();
});

resizeCanvas();
applyUpgrades();
requestAnimationFrame(loop);

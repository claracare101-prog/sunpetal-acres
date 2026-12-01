// Sunpetal Acres — the bed grid and plot actions: till, plant, water, harvest.
// Also owns newGame() (the shared state) and the bed drawing.
function newGame(seed) {
  seed = (seed == null ? 1 : seed) | 0;
  var plots = [];
  for (var i = 0; i < CFG.ROWS * CFG.COLS; i++) plots.push(newPlot());
  var seeds = {}, harvest = {};
  CROPS.forEach(function (c) { seeds[c.id] = 0; harvest[c.id] = 0; });
  seeds.radish = 4; seeds.lettuce = 2; seeds.carrot = 2;
  var rng = makeRng(seed);
  var g = {
    seed: seed, rng: rng,
    day: 1, seasonIdx: 0, coins: CFG.START_COINS,
    screen: 'title', // title | playing | paused | seasonend
    plots: plots, seeds: seeds, harvest: harvest,
    selected: 'radish',
    player: { x: CFG.PLOT_X + 60, y: CFG.PLOT_Y + CFG.PLOT_H * 2, tx: null, ty: null, dir: 1, bob: 0 },
    weather: 'sunny', forecast: [],
    floats: [], particles: [], rain: [],
    stats: { earned: 0, harvested: 0, planted: 0, seasons: 0 },
    seasonScore: 0, bestSeason: 0, seasonEarned: 0, seasonHarvested: 0,
    msg: '', msgT: 0, fade: 0, time: 0,
    muted: false, endedSeason: null,
  };
  try {
    var b = (typeof localStorage !== 'undefined') ? localStorage.getItem('sunpetal-best') : null;
    if (b) g.bestSeason = parseInt(b, 10) || 0;
  } catch (e) {}
  rollForecast(g);
  return g;
}
function rollForecast(g) {
  // Deterministic 3-day forecast from the seeded RNG.
  g.forecast = [];
  for (var i = 0; i < 3; i++) g.forecast.push(g.rng.chance(0.3) ? 'rainy' : 'sunny');
  g.weather = g.forecast[0];
}
function season() { return SEASONS[G.seasonIdx]; }
function dayInSeason() { return ((G.day - 1) % CFG.SEASON_LEN) + 1; }
function plotRect(i) {
  var r = Math.floor(i / CFG.COLS), c = i % CFG.COLS;
  return {
    x: CFG.PLOT_X + c * (CFG.PLOT_W + CFG.PLOT_GAP),
    y: CFG.PLOT_Y + r * (CFG.PLOT_H + CFG.PLOT_GAP),
    w: CFG.PLOT_W, h: CFG.PLOT_H,
  };
}
function plotAtPixel(x, y) {
  for (var i = 0; i < G.plots.length; i++) {
    var rc = plotRect(i);
    if (x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h) return i;
  }
  return -1;
}
function say(text) { G.msg = text; G.msgT = 3.5; }
function addFloat(x, y, text, color) {
  G.floats.push({ x: x, y: y, text: text, color: color || '#f2b705', life: 1.4, max: 1.4 });
}
function burst(x, y, color, n) {
  for (var i = 0; i < (n || 10); i++) {
    var a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 70;
    G.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.7, color: color });
  }
}
function tillAt(i) {
  var p = G.plots[i];
  if (p.tilled) return false;
  p.tilled = true; p.fertility = 1;
  AudioSys.plant(); burst(plotRect(i).x + 66, plotRect(i).y + 80, '#b57a38', 8);
  return true;
}
function plantAt(i, cropId) {
  var p = G.plots[i];
  cropId = cropId || G.selected;
  if (!p.tilled) { tillAt(i); }
  if (p.crop) { say('Already planted here.'); AudioSys.error(); return false; }
  if ((G.seeds[cropId] || 0) <= 0) { say('No ' + CROP_BY_ID[cropId].name + ' seeds — buy some in the shop!'); AudioSys.error(); return false; }
  G.seeds[cropId] -= 1;
  p.crop = cropId; p.growth = 0; p.water = Math.max(p.water, 0);
  G.stats.planted += 1;
  var rc = plotRect(i);
  AudioSys.plant(); burst(rc.x + 66, rc.y + 70, '#7cc24a', 10);
  addFloat(rc.x + 66, rc.y + 30, 'Planted!', '#7cc24a');
  return true;
}
function waterAt(i) {
  var p = G.plots[i];
  if (!p.tilled) { say('Till the bed first — click an empty bed.'); AudioSys.error(); return false; }
  if (p.water >= 2) { say('Already soaked.'); return false; }
  waterSoil(p);
  var rc = plotRect(i);
  AudioSys.water();
  for (var d = 0; d < 12; d++) {
    G.particles.push({ x: rc.x + 20 + Math.random() * 92, y: rc.y + 10 + Math.random() * 10, vx: (Math.random() - 0.5) * 20, vy: 160 + Math.random() * 60, life: 0.5, color: '#5aa9e6' });
  }
  return true;
}
function harvestAt(i) {
  var p = G.plots[i];
  if (!p.crop || p.growth < 1) { say('Not ready yet — wait for the golden ring.'); AudioSys.error(); return false; }
  var id = p.crop, price = sellPrice(id);
  G.harvest[id] += 1;
  G.stats.harvested += 1; G.seasonHarvested += 1;
  p.crop = null; p.growth = 0; p.tilled = true; p.fertility = Math.min(1, p.fertility + 0.15);
  var rc = plotRect(i);
  AudioSys.harvest(); burst(rc.x + 66, rc.y + 60, CROP_BY_ID[id].color, 14);
  addFloat(rc.x + 66, rc.y + 24, CROP_BY_ID[id].name + ' +1', '#3f7d2c');
  return true;
}
function clearWeedOrPest(i) {
  var p = G.plots[i];
  if (p.weed) { p.weed = false; AudioSys.weed(); say('Weed pulled!'); return true; }
  if (p.pest) { p.pest = false; AudioSys.weed(); say('Pest shooed away!'); return true; }
  return false;
}
// One click on a bed does the smart thing: clear weed/pest, harvest if ready,
// water if dry, plant if empty-tilled, till if untilled.
function actOnPlot(i) {
  var p = G.plots[i];
  var rc = plotRect(i);
  G.player.tx = rc.x + rc.w / 2; G.player.ty = rc.y + rc.h + 6;
  if (p.weed || p.pest) return clearWeedOrPest(i);
  if (p.crop && p.growth >= 1) return harvestAt(i);
  if (p.crop && p.water < 2) return waterAt(i);
  if (p.crop) { say('Growing nicely — watered already.'); return false; }
  if (!p.tilled) { tillAt(i); return true; }
  return plantAt(i);
}
function drawBeds(ctx) {
  for (var i = 0; i < G.plots.length; i++) {
    var p = G.plots[i], rc = plotRect(i);
    // Wooden bed frame.
    ctx.fillStyle = PAL.bedWood;
    roundRect(ctx, rc.x - 4, rc.y - 4, rc.w + 8, rc.h + 8, 10); ctx.fill();
    ctx.fillStyle = soilColor(p);
    roundRect(ctx, rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4, 8); ctx.fill();
    // Soil texture dots.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (var d = 0; d < 6; d++) {
      ctx.beginPath(); ctx.arc(rc.x + 14 + ((d * 37) % 104), rc.y + 18 + ((d * 53) % 96), 3, 0, Math.PI * 2); ctx.fill();
    }
    if (p.water > 0) {
      ctx.fillStyle = 'rgba(90,169,230,0.18)';
      roundRect(ctx, rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4, 8); ctx.fill();
      ctx.fillStyle = '#5aa9e6'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('💧', rc.x + 6, rc.y + 18);
    }
    if (p.crop) {
      var c = CROP_BY_ID[p.crop];
      drawCrop(ctx, c, stageOf(p), rc.x + rc.w / 2, rc.y + rc.h - 26, 1.05, G.time);
      // Growth bar.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(rc.x + 10, rc.y + rc.h - 12, rc.w - 20, 5);
      ctx.fillStyle = stageOf(p) === 3 ? '#f2b705' : '#7cc24a';
      ctx.fillRect(rc.x + 10, rc.y + rc.h - 12, (rc.w - 20) * p.growth, 5);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(c.name, rc.x + rc.w / 2, rc.y + 16);
    } else if (p.tilled) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('empty · click to plant', rc.x + rc.w / 2, rc.y + rc.h / 2);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌿 click to till', rc.x + rc.w / 2, rc.y + rc.h / 2);
    }
    if (p.weed) {
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌿', rc.x + rc.w - 16, rc.y + 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText('WEED!', rc.x + rc.w - 20, rc.y + 44);
    }
    if (p.pest) {
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🐛', rc.x + rc.w - 16, rc.y + 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText('PEST!', rc.x + rc.w - 20, rc.y + 44);
    }
  }
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

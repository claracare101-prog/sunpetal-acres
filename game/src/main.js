// Sunpetal Acres — game loop, state machine, boot, and the __garden test API.
var canvas = null, ctx = null, lastT = 0;

function resizeCanvas() {
  if (!canvas) return;
  var scale = Math.min(window.innerWidth / CFG.W, window.innerHeight / CFG.H);
  canvas.style.width = Math.floor(CFG.W * scale) + 'px';
  canvas.style.height = Math.floor(CFG.H * scale) + 'px';
}

function frame(t) {
  var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
  lastT = t;
  if (G) {
    G.time += dt;
    if (G.msgT > 0) G.msgT -= dt;
    if (G.fade > 0) G.fade = Math.max(0, G.fade - dt * 1.6);
    if (G.screen === 'playing') updatePlayer(dt);
    G.floats.forEach(function (f) { f.life -= dt; f.y -= 12 * dt; });
    G.particles.forEach(function (p) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; });
    drawAll(ctx);
  }
  requestAnimationFrame(frame);
}

function boot() {
  canvas = document.getElementById('game');
  canvas.width = CFG.W; canvas.height = CFG.H;
  ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get('seed') || '1', 10) || 1;
  var shot = params.get('shot');
  G = newGame(seed);
  if (shot) applyShot(shot, seed);
  bindInput(canvas);
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  document.documentElement.dataset.ready = 'true';
  requestAnimationFrame(frame);
}

// Test / automation API (also used by the screenshot harness).
function exposeApi() {
  if (typeof window === 'undefined') return;
  window.__garden = {
    get state() { return G; },
    get coins() { return G ? G.coins : 0; },
    get day() { return G ? G.day : 0; },
    get season() { return G ? season().name : ''; },
    start: function () { startGame(); return G.screen; },
    plant: function (crop, plot) { return plantAt(plot, crop); },
    water: function (plot) { return waterAt(plot); },
    harvest: function (plot) { return harvestAt(plot); },
    buy: function (crop) { return buySeed(crop); },
    sell: function (crop) { return sellHarvest(crop); },
    endDay: function () { return endDay(); },
    setShot: function (name) { return applyShot(name, G ? G.seed : 1); },
  };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  exposeApi();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

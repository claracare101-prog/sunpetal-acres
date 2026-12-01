// Sunpetal Acres — keyboard + mouse input, pause/restart, click routing.
// Clickable regions: seed bag, shop buy buttons, Sell All, End Day, mute,
// season-end "next season" button, title start, and the garden beds.
function toGameCoords(canvas, clientX, clientY) {
  var r = canvas.getBoundingClientRect();
  return { x: (clientX - r.left) * (CFG.W / r.width), y: (clientY - r.top) * (CFG.H / r.height) };
}
function handleClick(x, y) {
  if (!G) return;
  if (G.screen === 'title') { startGame(); return; }
  if (G.screen === 'seasonend') {
    if (x >= 480 && x <= 800 && y >= 550 && y <= 594) nextSeason();
    return;
  }
  if (G.screen === 'paused') { G.screen = 'playing'; return; }
  // Top bar buttons.
  if (x >= 1060 && x <= 1190 && y >= 10 && y <= 50) { endDay(); return; }
  if (x >= 1200 && x <= 1266 && y >= 10 && y <= 50) { toggleMute(); return; }
  // Seed bag (left panel).
  if (x >= 16 && x <= 200) {
    for (var i = 0; i < CROPS.length; i++) {
      var sy = 164 + i * 56;
      if (y >= sy && y <= sy + 50) { G.selected = CROPS[i].id; say(CROPS[i].name + ' selected — click a tilled bed to plant.'); return; }
    }
  }
  // Shop buy buttons (right panel).
  if (x >= 1216 && x <= 1256) {
    for (var j = 0; j < CROPS.length; j++) {
      var by = 146 + j * 40;
      if (y >= by + 5 && y <= by + 29) {
        if (buySeed(CROPS[j].id)) say(CROPS[j].name + ' seed bought (' + CROPS[j].seed + 'c).');
        return;
      }
    }
  }
  // Sell All button.
  if (x >= 1084 && x <= 1264 && y >= 396 && y <= 432) { sellAll(); return; }
  // Garden beds.
  var idx = plotAtPixel(x, y);
  if (idx >= 0) { actOnPlot(idx); return; }
}
function toggleMute() {
  G.muted = !G.muted;
  AudioSys.muted = G.muted;
  say(G.muted ? 'Sound off.' : 'Sound on.');
}
function startGame() {
  if (G.screen === 'title') { G.screen = 'playing'; AudioSys.ensure(); AudioSys.day(); }
}
function bindInput(canvas) {
  canvas.addEventListener('click', function (e) {
    var p = toGameCoords(canvas, e.clientX, e.clientY);
    handleClick(p.x, p.y);
  });
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', function (e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) !== -1) e.preventDefault();
      KEYS[e.key] = true;
      KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
      if (e.key === 'Enter') {
        if (G.screen === 'title') startGame();
        else if (G.screen === 'seasonend') nextSeason();
      } else if (e.key === ' ') {
        if (G.screen === 'playing') endDay();
      } else if (e.key === 'p' || e.key === 'P') {
        if (G.screen === 'playing') G.screen = 'paused';
        else if (G.screen === 'paused') G.screen = 'playing';
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      } else if (e.key >= '1' && e.key <= '6') {
        G.selected = CROPS[parseInt(e.key, 10) - 1].id;
      } else if (e.key === 'w' || e.key === 'W') {
        var wi = nearestPlotIndex(); if (wi >= 0) waterAt(wi);
      } else if (e.key === 'h' || e.key === 'H') {
        var hi = nearestPlotIndex(); if (hi >= 0) harvestAt(hi);
      }
    });
    window.addEventListener('keyup', function (e) {
      KEYS[e.key] = false;
      KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
    });
  }
}

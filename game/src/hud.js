// Sunpetal Acres — HUD + all screen drawing: sky, beds, panels, calendar,
// inventories, shop, overlays (title / pause / season end), floats, rain.
function drawAll(ctx) {
  drawSky(ctx);
  if (G.screen === 'title') { drawTitle(ctx); return; }
  drawTopBar(ctx);
  drawCalendarStrip(ctx);
  drawLeftPanel(ctx);
  drawRightPanel(ctx);
  drawBeds(ctx);
  drawPlayer(ctx);
  drawParticles(ctx);
  drawFloats(ctx);
  drawRain(ctx);
  drawBottomBar(ctx);
  if (G.fade > 0) { ctx.fillStyle = 'rgba(20,20,40,' + (G.fade * 0.55) + ')'; ctx.fillRect(0, 0, CFG.W, CFG.H); }
  if (G.screen === 'paused') drawPause(ctx);
  if (G.screen === 'seasonend') drawSeasonEnd(ctx);
}
function drawSky(ctx) {
  var grad = ctx.createLinearGradient(0, 0, 0, CFG.H);
  grad.addColorStop(0, PAL.skyTop); grad.addColorStop(0.5, PAL.sky); grad.addColorStop(1, '#e8f3d8');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Sun.
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(1200, 52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)'; ctx.beginPath(); ctx.arc(1200, 52, 44, 0, Math.PI * 2); ctx.fill();
  // Clouds drift slowly.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  cloud(ctx, 180 + (G.time * 6 % 1400) - 100, 40); cloud(ctx, 640 + (G.time * 4 % 1400) - 200, 84);
  // Grass field behind the beds.
  ctx.fillStyle = PAL.grass; ctx.fillRect(0, 104, CFG.W, CFG.H - 104);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (var i = 0; i < 24; i++) {
    var gx = (i * 173) % CFG.W, gy = 120 + (i * 97) % 660;
    ctx.beginPath(); ctx.ellipse(gx, gy, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function cloud(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.arc(x + 20, y - 6, 22, 0, Math.PI * 2);
  ctx.arc(x + 44, y, 18, 0, Math.PI * 2); ctx.fill();
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PAL.panel; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 10); ctx.stroke();
}
function drawTopBar(ctx) {
  ctx.fillStyle = PAL.hud; ctx.fillRect(0, 0, CFG.W, 60);
  ctx.fillStyle = PAL.hudEdge; ctx.fillRect(0, 58, CFG.W, 3);
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'left'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('🌻 Sunpetal Acres', 14, 38);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#8a6d1f';
  ctx.fillText('🪙 ' + G.coins + 'c', 300, 38);
  ctx.fillStyle = PAL.ink;
  ctx.fillText('Day ' + G.day + ' · ' + season().name, 440, 38);
  ctx.fillStyle = G.weather === 'rainy' ? '#2f7fb8' : '#d97b2b';
  ctx.fillText(G.weather === 'rainy' ? '🌧 Rainy' : '☀️ Sunny', 640, 38);
  ctx.fillStyle = PAL.inkSoft; ctx.font = '15px sans-serif';
  ctx.fillText('Harvested: ' + G.stats.harvested + '  ·  Earned: ' + G.stats.earned + 'c', 780, 37);
  // End Day button.
  ctx.fillStyle = '#3f7d2c'; roundRect(ctx, 1060, 10, 130, 40, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day', 1125, 36);
  // Mute button.
  ctx.fillStyle = '#e8dcc0'; roundRect(ctx, 1200, 10, 66, 40, 9); ctx.fill();
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(G.muted ? '🔇 Mute' : '🔊 Sound', 1233, 36);
  ctx.textAlign = 'left';
}
function drawCalendarStrip(ctx) {
  var x0 = 216, y = 66, w = 42, h = 34;
  ctx.fillStyle = PAL.hud; roundRect(ctx, 200, 64, 872, 40, 8); ctx.fill();
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  var s = season();
  ctx.fillText(s.icon + ' ' + s.name, 212, 89);
  for (var d = 0; d < CFG.SEASON_LEN; d++) {
    var x = 330 + d * (w + 4);
    var cur = (d + 1) === dayInSeason();
    var past = (d + 1) < dayInSeason();
    ctx.fillStyle = cur ? '#f2b705' : past ? '#c9d6a3' : '#fff';
    ctx.strokeStyle = cur ? '#b8860b' : '#c9a86a'; ctx.lineWidth = cur ? 3 : 1;
    roundRect(ctx, x, y, w, h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), x + w / 2, y + 22);
  }
  ctx.textAlign = 'left'; ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#3f7d2c';
  ctx.fillText('★ ' + s.bonus.map(function (id) { return CROP_BY_ID[id].name; }).join(' & ') + ' +50%', 800, 80);
  ctx.fillStyle = PAL.inkSoft; ctx.font = '12px sans-serif';
  ctx.fillText('Weak: ' + CROP_BY_ID[s.weak].name + ' (½ price, slow)', 800, 98);
}
function drawLeftPanel(ctx) {
  panel(ctx, 8, 112, 200, 592);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 Seed Bag', 20, 136);
  ctx.font = '12px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('click a seed, then a bed', 20, 154);
  CROPS.forEach(function (c, i) {
    var y = 164 + i * 56;
    var sel = G.selected === c.id;
    ctx.fillStyle = sel ? '#ffe9a8' : '#fff';
    ctx.strokeStyle = sel ? '#f2b705' : '#e0c98f'; ctx.lineWidth = sel ? 3 : 1;
    roundRect(ctx, 16, y, 184, 50, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(38, y + 25, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(c.name, 56, y + 20);
    ctx.font = '12px sans-serif'; ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(c.days + 'd · ' + c.seed + 'c · sells ' + sellPrice(c.id) + 'c' + (isBonus(c.id) ? ' ★' : ''), 56, y + 38);
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('×' + (G.seeds[c.id] || 0), 192, y + 30);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🧺 Harvest Basket', 20, 516);
  var hy = 528;
  CROPS.forEach(function (c) {
    var n = G.harvest[c.id] || 0;
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(30, hy + 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = '14px sans-serif';
    ctx.fillText(c.name + '  ×' + n + '  (' + sellPrice(c.id) + 'c each)', 44, hy + 11);
    hy += 24;
  });
  ctx.fillStyle = PAL.inkSoft; ctx.font = '12px sans-serif';
  ctx.fillText('Total harvest: ' + totalHarvest(), 20, hy + 8);
}
function drawRightPanel(ctx) {
  panel(ctx, 1076, 112, 196, 592);
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🛒 Seed Shop', 1088, 136);
  CROPS.forEach(function (c, i) {
    var y = 146 + i * 40;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#e0c98f'; ctx.lineWidth = 1;
    roundRect(ctx, 1084, y, 180, 34, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.ink; ctx.font = '13px sans-serif';
    ctx.fillText(c.name + ' — ' + c.seed + 'c', 1092, y + 22);
    ctx.fillStyle = '#3f7d2c'; roundRect(ctx, 1216, y + 5, 40, 24, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Buy', 1236, y + 22); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#3f7d2c'; roundRect(ctx, 1084, 396, 180, 36, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('💰 Sell All Harvest', 1174, 419); ctx.textAlign = 'left';
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🌦 Forecast', 1088, 458);
  ctx.font = '12px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  G.forecast.forEach(function (w, i) {
    var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : 'Day after';
    ctx.fillText(label + ': ' + (w === 'rainy' ? '🌧 Rain (free water)' : '☀️ Sunny'), 1088, 480 + i * 20);
  });
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('⌨️ Controls', 1088, 556);
  ctx.font = '11px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  var lines = ['Click bed: till / plant /', 'water / harvest', '1–6 select seed', 'W water · H harvest', 'WASD / arrows walk', 'Space ends the day', 'P pause · M mute'];
  lines.forEach(function (ln, i) { ctx.fillText(ln, 1088, 576 + i * 16); });
  ctx.fillStyle = PAL.inkSoft; ctx.font = '12px sans-serif';
  ctx.fillText('Best season: ' + G.bestSeason + ' pts', 1088, 692);
}
function drawBottomBar(ctx) {
  ctx.fillStyle = 'rgba(255,247,224,0.95)'; ctx.fillRect(0, 716, CFG.W, 84);
  ctx.fillStyle = PAL.hudEdge; ctx.fillRect(0, 716, CFG.W, 2);
  // Row 1: headline tip, full width, left-aligned.
  var tip = G.msgT > 0 ? G.msg : 'Plant seeds, keep them watered, harvest when the ring turns gold.';
  ctx.fillStyle = PAL.ink; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(tip, 20, 744);
  // Row 2: season/day label on the left, hint on the right — 32px below
  // row 1, so the two rows can never touch.
  ctx.fillStyle = '#3f7d2c'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Season: ' + season().name + '  ·  Day ' + dayInSeason() + '/' + CFG.SEASON_LEN, 20, 776);
  ctx.fillStyle = PAL.inkSoft; ctx.font = '14px sans-serif';
  ctx.fillText('Click a bed to act · Space ends the day · Season score: ' + (G.seasonEarned + G.seasonHarvested * 10) + ' pts', 270, 776);
}
function drawParticles(ctx) {
  G.particles = G.particles.filter(function (p) { return p.life > 0; });
  G.particles.forEach(function (p) {
    ctx.globalAlpha = Math.max(0, p.life / 0.7);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
}
function drawFloats(ctx) {
  G.floats = G.floats.filter(function (f) { return f.life > 0; });
  G.floats.forEach(function (f) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = f.color; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y); ctx.fillText(f.text, f.x, f.y);
  });
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
function drawRain(ctx) {
  if (G.weather !== 'rainy') return;
  ctx.strokeStyle = 'rgba(90,140,200,0.55)'; ctx.lineWidth = 2;
  for (var i = 0; i < 40; i++) {
    var x = (i * 97 + G.time * 300) % CFG.W;
    var y = (i * 61 + G.time * 500) % CFG.H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
  }
}
function drawTitle(ctx) {
  drawSky(ctx);
  // Mini garden preview behind the title.
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = '#fff7e0'; roundRect(ctx, 290, 130, 700, 480, 18); ctx.fill();
  ctx.strokeStyle = PAL.hudEdge; ctx.lineWidth = 3; roundRect(ctx, 290, 130, 700, 480, 18); ctx.stroke();
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('🌻 Sunpetal Acres', 640, 220);
  ctx.font = '20px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('A tiny garden, four seasons, one golden harvest.', 640, 258);
  ctx.font = '17px sans-serif'; ctx.fillStyle = PAL.ink;
  var lines = [
    'Till beds, plant seeds, water them every day, harvest when they glow gold.',
    'Each season pays +50% for two crops and punishes one — plant smart.',
    'Rain waters everything free. Weeds and pests need a click. Sell at market.',
  ];
  lines.forEach(function (ln, i) { ctx.fillText(ln, 640, 310 + i * 28); });
  ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#3f7d2c';
  ctx.fillText('Click a bed: till · plant · water · harvest      1–6 seeds · Space end day', 640, 420);
  ctx.fillStyle = '#3f7d2c'; roundRect(ctx, 490, 460, 300, 56, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif';
  ctx.fillText('▶  Press ENTER to start', 640, 496);
  ctx.fillStyle = PAL.inkSoft; ctx.font = '14px sans-serif';
  ctx.fillText('WASD / arrows walk · W water · H harvest · P pause · M mute', 640, 560);
  ctx.fillText('Best season score: ' + G.bestSeason + ' pts', 640, 586);
  ctx.textAlign = 'left';
}
function drawPause(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = '#fff7e0'; roundRect(ctx, 440, 300, 400, 180, 14); ctx.fill();
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.font = 'bold 34px sans-serif';
  ctx.fillText('⏸ Paused', 640, 370);
  ctx.font = '17px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('Press P or click to resume.', 640, 410);
  ctx.fillText('Your garden waits patiently.', 640, 440);
  ctx.textAlign = 'left';
}
function drawSeasonEnd(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = '#fff7e0'; roundRect(ctx, 380, 170, 520, 440, 16); ctx.fill();
  ctx.strokeStyle = PAL.hudEdge; ctx.lineWidth = 3; roundRect(ctx, 380, 170, 520, 440, 16); ctx.stroke();
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('🎉 ' + (G.endedSeason ? G.endedSeason.name : 'Season') + ' Complete!', 640, 235);
  ctx.font = '20px sans-serif'; ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('The season turns. Your beds keep what they hold.', 640, 270);
  var nextName = G.endedSeason
    ? SEASONS[(SEASONS.indexOf(G.endedSeason) + 1) % SEASONS.length].name
    : season().name; // season after the one that just ended
  var rows = [
    ['Season score', String(G.seasonScore) + ' pts'],
    ['Coins earned this season', G.seasonEarned + 'c'],
    ['Crops harvested', String(G.seasonHarvested)],
    ['Total coins', G.coins + 'c'],
    ['Best season ever', G.bestSeason + ' pts'],
    ['Next season', nextName],
  ];
  ctx.font = '19px sans-serif';
  rows.forEach(function (r, i) {
    var y = 320 + i * 38;
    ctx.fillStyle = PAL.ink; ctx.textAlign = 'left'; ctx.fillText(r[0], 430, y);
    ctx.fillStyle = '#3f7d2c'; ctx.textAlign = 'right'; ctx.font = 'bold 19px sans-serif'; ctx.fillText(r[1], 850, y);
    ctx.font = '19px sans-serif';
  });
  ctx.fillStyle = '#3f7d2c'; roundRect(ctx, 480, 550, 320, 44, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('▶  Next Season (Enter)', 640, 578);
  ctx.textAlign = 'left';
}

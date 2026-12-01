// Sunpetal Acres — the gardener: movement and the watering can in hand.
var KEYS = {};
function playerSpeed() { return 260; }
function updatePlayer(dt) {
  var p = G.player;
  var dx = 0, dy = 0;
  if (KEYS.ArrowLeft || KEYS.a) dx -= 1;
  if (KEYS.ArrowRight || KEYS.d) dx += 1;
  if (KEYS.ArrowUp || KEYS.w) dy -= 1;
  if (KEYS.ArrowDown || KEYS.s) dy += 1;
  if (dx || dy) { p.tx = null; p.ty = null; }
  if (p.tx != null) {
    var ddx = p.tx - p.x, ddy = p.ty - p.y;
    var dist = Math.hypot(ddx, ddy);
    if (dist < 6) { p.tx = null; p.ty = null; }
    else { dx = ddx / dist; dy = ddy / dist; }
  }
  if (dx || dy) {
    var len = Math.hypot(dx, dy);
    p.x += (dx / len) * playerSpeed() * dt;
    p.y += (dy / len) * playerSpeed() * dt;
    if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
    p.bob += dt * 10;
  }
  p.x = Math.max(CFG.PLOT_X - 10, Math.min(CFG.PLOT_X + CFG.COLS * (CFG.PLOT_W + CFG.PLOT_GAP), p.x));
  p.y = Math.max(CFG.PLOT_Y - 6, Math.min(CFG.PLOT_Y + CFG.ROWS * (CFG.PLOT_H + CFG.PLOT_GAP) + 4, p.y));
}
function nearestPlotIndex() {
  var best = -1, bd = 1e9;
  for (var i = 0; i < G.plots.length; i++) {
    var rc = plotRect(i), cx = rc.x + rc.w / 2, cy = rc.y + rc.h / 2;
    var d = Math.hypot(cx - G.player.x, cy - G.player.y);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
function drawPlayer(ctx) {
  var p = G.player;
  var bobY = Math.sin(p.bob) * 2;
  ctx.save(); ctx.translate(p.x, p.y + bobY);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 16, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-9, 2, 7, 14); ctx.fillRect(3, 2, 7, 14);
  // Body: green apron over shirt.
  ctx.fillStyle = '#e8b64c'; roundRect(ctx, -14, -18, 28, 22, 7); ctx.fill();
  ctx.fillStyle = '#3f7d2c'; roundRect(ctx, -11, -12, 22, 16, 5); ctx.fill();
  // Arms.
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-19, -14, 6, 14); ctx.fillRect(13, -14, 6, 14);
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(0, -26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2d06b'; ctx.beginPath(); ctx.ellipse(0, -32, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(0, -33, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath(); ctx.arc(-3.5 + p.dir * 1.5, -27, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.5 + p.dir * 1.5, -27, 1.4, 0, Math.PI * 2); ctx.fill();
  // WATERING CAN in hand (right side): blue can, spout, handle, droplets.
  ctx.save(); ctx.translate(20 * p.dir, -8);
  ctx.fillStyle = '#2f7fb8';
  roundRect(ctx, -9, -8, 18, 14, 4); ctx.fill();
  ctx.fillStyle = '#4aa3dd';
  ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(20, -12); ctx.lineTo(20, -6); ctx.lineTo(9, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2f7fb8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-9, -4, 6, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#5aa9e6';
  ctx.beginPath(); ctx.arc(22, -2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(25, 4, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

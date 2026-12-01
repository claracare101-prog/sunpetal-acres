// Sunpetal Acres — crop growth stages, drawn per crop per stage.
// Stage 0 sprout, 1 growing, 2 mature, 3 harvestable (golden glow + fruit).
// Every crop is recognisable at every stage by leaf shape, colour and fruit.
function stageOf(plot) {
  if (!plot.crop) return -1;
  var c = CROP_BY_ID[plot.crop];
  var frac = plot.growth; // 0..1 across its grow days
  if (frac >= 1) return 3;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawCrop(ctx, crop, stage, cx, cy, s, t) {
  // s = scale (~1 for a plot). cy = soil line. t = animation time.
  var wob = Math.sin(t * 2 + cx * 0.05) * 0.04;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(wob);
  ctx.lineCap = 'round';
  if (stage === 0) {
    // Sprout: two tiny leaves on a short stem.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12 * s); ctx.stroke();
    leaf(ctx, 0, -12 * s, 12 * s, -0.7, crop.leaf);
    leaf(ctx, 0, -12 * s, 12 * s, 0.7, crop.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24 * s); ctx.stroke();
    leaf(ctx, 0, -16 * s, 18 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -20 * s, 18 * s, 0.9, crop.leaf);
    leaf(ctx, 0, -24 * s, 15 * s, -0.2, crop.leaf);
    if (crop.shape === 'flower') { ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(0, -28 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); }
  } else {
    drawMatureCrop(ctx, crop, stage, s, t);
  }
  ctx.restore();
  if (stage === 3) {
    // Harvestable sparkle + golden ring.
    ctx.save();
    ctx.strokeStyle = 'rgba(242,183,5,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy - 18 * s, 30 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    var tw = 0.5 + 0.5 * Math.sin(t * 4 + cx);
    ctx.globalAlpha = 0.5 + 0.5 * tw;
    ctx.font = (14 * s) + 'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', cx + 24 * s, cy - 40 * s);
    ctx.fillText('✦', cx - 26 * s, cy - 30 * s);
    ctx.restore();
  }
}
function drawMatureCrop(ctx, crop, stage, s, t) {
  var big = stage === 3;
  var sc = big ? 1.15 : 1;
  ctx.save(); ctx.scale(sc, sc);
  if (crop.shape === 'root') {
    // Leafy top + coloured root peeking out of the soil.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s); ctx.stroke();
    leaf(ctx, 0, -18 * s, 22 * s, -0.8, crop.leaf);
    leaf(ctx, 0, -22 * s, 22 * s, 0.8, crop.leaf);
    leaf(ctx, 0, -26 * s, 18 * s, 0, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.ellipse(0, -2 * s, 11 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-3 * s, -5 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    if (crop.id === 'carrot') { ctx.fillStyle = crop.color; ctx.beginPath(); ctx.moveTo(-8 * s, 0); ctx.lineTo(8 * s, 0); ctx.lineTo(0, 12 * s); ctx.closePath(); ctx.fill(); }
  } else if (crop.shape === 'leafy') {
    // Lettuce: layered green ruffles.
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#8fd45e' : '#5da83a';
      ctx.beginPath(); ctx.ellipse(0, -8 * s - i * 3 * s, (20 - i * 2.5) * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'flower') {
    // Sunflower: tall stem, big yellow head with brown centre.
    ctx.strokeStyle = '#4d8f3a'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4 * s, -22 * s, 0, -40 * s); ctx.stroke();
    leaf(ctx, 0, -18 * s, 18 * s, -0.9, '#4d8f3a');
    leaf(ctx, 0, -26 * s, 18 * s, 0.9, '#4d8f3a');
    ctx.fillStyle = '#f7c948';
    for (var p = 0; p < 10; p++) {
      var a = (p / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 15 * s, -42 * s + Math.sin(a) * 15 * s, 7 * s, 4 * s, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.arc(0, -42 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(-3 * s, -45 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4 * s, -39 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'vine') {
    // Tomato: bushy vine with red fruits.
    ctx.strokeStyle = '#3e7d33'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30 * s); ctx.stroke();
    leaf(ctx, 0, -14 * s, 20 * s, -1.0, '#3e7d33');
    leaf(ctx, 0, -20 * s, 20 * s, 1.0, '#4da34d');
    leaf(ctx, 0, -28 * s, 16 * s, -0.3, '#4da34d');
    var fruits = [[-12, -18], [12, -24], [0, -32]];
    fruits.forEach(function (f) {
      ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(f[0] * s, f[1] * s, (big ? 8 : 6) * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc((f[0] - 2) * s, (f[1] - 2) * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    });
  } else { // mound — pumpkin
    ctx.strokeStyle = '#4a7d2e'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * s, -18 * s, 22 * s, -14 * s); ctx.stroke();
    leaf(ctx, 0, -10 * s, 18 * s, -0.9, '#4a7d2e');
    leaf(ctx, 6 * s, -12 * s, 16 * s, 0.7, '#5da83a');
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.ellipse(0, -8 * s, (big ? 24 : 19) * s, (big ? 17 : 13) * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c96a12'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-8 * s, -22 * s); ctx.quadraticCurveTo(-10 * s, -8 * s, -8 * s, 4 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 * s, -22 * s); ctx.quadraticCurveTo(10 * s, -8 * s, 8 * s, 4 * s); ctx.stroke();
    ctx.strokeStyle = '#4a7d2e'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, -22 * s); ctx.quadraticCurveTo(2 * s, -30 * s, 8 * s, -30 * s); ctx.stroke();
  }
  ctx.restore();
}

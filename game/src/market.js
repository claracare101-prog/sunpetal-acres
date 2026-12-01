// Sunpetal Acres — seed shop + market: prices, season bonuses, buy/sell.
function isBonus(id) { return season().bonus.indexOf(id) !== -1; }
function isWeak(id) { return season().weak === id; }
// Sale price: base, +50% if the season rewards this crop, half if it punishes it.
function sellPrice(id) {
  var c = CROP_BY_ID[id];
  if (isBonus(id)) return Math.round(c.sell * 1.5);
  if (isWeak(id)) return Math.max(1, Math.round(c.sell * 0.5));
  return c.sell;
}
function buySeed(id) {
  var c = CROP_BY_ID[id];
  if (G.coins < c.seed) { say('Not enough coins for ' + c.name + ' seeds (' + c.seed + 'c).'); AudioSys.error(); return false; }
  G.coins -= c.seed;
  G.seeds[id] = (G.seeds[id] || 0) + 1;
  AudioSys.coin();
  return true;
}
function sellHarvest(id) {
  if ((G.harvest[id] || 0) <= 0) { say('Nothing to sell — harvest a ' + CROP_BY_ID[id].name + ' first.'); AudioSys.error(); return false; }
  var price = sellPrice(id);
  G.harvest[id] -= 1;
  G.coins += price;
  G.stats.earned += price; G.seasonEarned += price;
  AudioSys.coin();
  addFloat(G.player.x, G.player.y - 50, '+' + price + 'c', '#f2b705');
  return true;
}
function sellAll() {
  var got = 0, n = 0;
  CROPS.forEach(function (c) {
    var cnt = G.harvest[c.id] || 0;
    if (cnt > 0) { got += cnt * sellPrice(c.id); n += cnt; G.harvest[c.id] = 0; }
  });
  if (n === 0) { say('Harvest basket is empty.'); AudioSys.error(); return false; }
  G.coins += got; G.stats.earned += got; G.seasonEarned += got;
  AudioSys.coin(); AudioSys.fanfare();
  say('Sold ' + n + ' crops for ' + got + 'c!');
  return true;
}

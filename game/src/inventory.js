// Sunpetal Acres — seed + harvest inventories (counts only; drawing in hud.js).
function seedCount(id) { return G.seeds[id] || 0; }
function harvestCount(id) { return G.harvest[id] || 0; }
function totalHarvest() {
  var n = 0; CROPS.forEach(function (c) { n += G.harvest[c.id] || 0; });
  return n;
}
function totalSeeds() {
  var n = 0; CROPS.forEach(function (c) { n += G.seeds[c.id] || 0; });
  return n;
}

// Sunpetal Acres — seeded RNG (mulberry32) + helpers. Deterministic: same seed,
// same weather and pest sequence, so screenshots and smoke tests are repeatable.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed) {
  var f = mulberry32(seed >>> 0);
  return {
    next: f,
    int: function (min, max) { return min + Math.floor(f() * (max - min + 1)); },
    pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
    chance: function (p) { return f() < p; },
  };
}

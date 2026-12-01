// Sunpetal Acres — day/season progression, weather, overnight growth.
// End Day: rain waters everything free; watered crops grow; moisture decays;
// weeds/pests may appear (seeded RNG); season ends every 10 days.
function endDay() {
  if (G.screen !== 'playing') return false;
  var s = season();
  var rainy = G.weather === 'rainy';
  var grew = 0, stalled = 0;
  G.plots.forEach(function (p) {
    if (rainy && p.tilled) p.water = 2; // rain waters all beds free
    if (p.crop) {
      var r = growOvernight(p, s);
      if (r === 'grew') grew++; else stalled++;
    }
    decaySoil(p);
    // Weeds on empty tilled beds, pests on planted ones (seeded chance).
    if (!p.weed && p.tilled && !p.crop && G.rng.chance(0.08)) p.weed = true;
    if (!p.pest && p.crop && G.rng.chance(0.07)) p.pest = true;
    if (p.pest && p.crop && G.rng.chance(0.25)) {
      // Pest eats the crop if ignored.
      p.crop = null; p.growth = 0;
      say('A pest ate a crop! Click pests to shoo them.');
    }
  });
  G.day += 1;
  G.fade = 1;
  AudioSys.day();
  // Roll tomorrow's weather from the forecast queue.
  g_forecastShift();
  if (dayInSeason() === 1 && G.day > 1) {
    // Season just ended (day rolled into a new season).
    endSeason();
  } else {
    say((rainy ? 'Rain watered every bed! ' : 'Sunny day. ') + grew + ' crops grew' + (stalled ? ', ' + stalled + ' thirsty' : '') + '. Day ' + G.day + '.');
  }
  return true;
}
function g_forecastShift() {
  G.forecast.shift();
  G.forecast.push(G.rng.chance(0.3) ? 'rainy' : 'sunny');
  G.weather = G.forecast[0];
}
function endSeason() {
  var score = G.seasonEarned + G.seasonHarvested * 10 + totalHarvest() * 2;
  G.seasonScore = score;
  G.stats.seasons += 1;
  G.endedSeason = season(); // the season that just ended
  G.seasonIdx = (G.seasonIdx + 1) % SEASONS.length;
  if (score > G.bestSeason) {
    G.bestSeason = score;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem('sunpetal-best', String(score)); } catch (e) {}
  }
  G.seasonEarned = 0; G.seasonHarvested = 0;
  rollForecast(G);
  G.screen = 'seasonend';
  AudioSys.fanfare();
}
function nextSeason() {
  G.screen = 'playing';
  G.msg = 'Welcome to ' + season().name + '! ' + season().bonus.map(function (id) { return CROP_BY_ID[id].name; }).join(' & ') + ' pay +50% now.';
  G.msgT = 4;
}

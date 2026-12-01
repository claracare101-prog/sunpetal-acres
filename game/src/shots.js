// Sunpetal Acres — deterministic screenshot states.
// ?shot=cover|midseason|harvest|seasonend&seed=1 sets up an exact scene so
// every screenshot is a real render of the game's own code, repeatable.
function applyShot(name, seed) {
  seed = (seed == null ? 1 : seed) | 0;
  G = newGame(seed);
  G.screen = 'playing';
  function setPlot(i, crop, growth, water, tilled) {
    var p = G.plots[i];
    p.tilled = (tilled !== false);
    p.crop = crop || null;
    p.growth = growth || 0;
    p.water = (water == null ? 1 : water);
    p.fertility = 1;
  }
  if (name === 'cover') {
    // Full garden mid-growth: every stage visible at once.
    G.day = 3; // Spring, day 3
    var plan = [
      ['radish', 1], ['lettuce', 0.45], ['carrot', 0.7], ['tomato', 0.15], ['sunflower', 1], ['pumpkin', 0.5],
      ['lettuce', 1], ['carrot', 0.2], ['radish', 0.55], ['tomato', 0.8], ['pumpkin', 0.1], ['sunflower', 0.4],
      ['tomato', 1], ['pumpkin', 0.65], ['carrot', 1], ['lettuce', 0.3], ['radish', 0.85], ['sunflower', 0.9],
      ['sunflower', 0.2], ['radish', 1], ['lettuce', 0.75], ['pumpkin', 0.35], ['tomato', 0.45], ['carrot', 0.6],
    ];
    plan.forEach(function (pl, i) { setPlot(i, pl[0], pl[1], i % 3 === 0 ? 2 : 1); });
    G.seeds = { radish: 5, lettuce: 3, carrot: 4, sunflower: 2, tomato: 2, pumpkin: 1 };
    G.harvest = { radish: 3, lettuce: 2, carrot: 1, sunflower: 0, tomato: 1, pumpkin: 0 };
    G.coins = 128;
    G.stats.harvested = 7; G.stats.earned = 64; G.seasonEarned = 40; G.seasonHarvested = 2;
    G.player.x = CFG.PLOT_X + 3 * (CFG.PLOT_W + CFG.PLOT_GAP) + 40;
    G.player.y = CFG.PLOT_Y + 1 * (CFG.PLOT_H + CFG.PLOT_GAP) + 120;
    G.weather = 'sunny'; G.forecast = ['sunny', 'rainy', 'sunny'];
    say('Spring, day 3 — water the thirsty beds, harvest the golden ones!');
  } else if (name === 'midseason') {
    G.day = 8; G.seasonIdx = 1; // Summer, day 8
    var crops = ['tomato', 'sunflower', 'pumpkin', 'carrot', 'tomato', 'sunflower'];
    for (var i = 0; i < 24; i++) setPlot(i, crops[i % 6], i % 4 === 0 ? 0.85 : 1, 2);
    G.plots[5].weed = true; G.plots[17].pest = true;
    G.seeds = { radish: 2, lettuce: 1, carrot: 3, sunflower: 4, tomato: 5, pumpkin: 2 };
    G.harvest = { radish: 6, lettuce: 4, carrot: 5, sunflower: 3, tomato: 7, pumpkin: 1 };
    G.coins = 342; G.stats.harvested = 26; G.stats.earned = 410; G.seasonEarned = 180; G.seasonHarvested = 12;
    G.player.x = CFG.PLOT_X + 2 * (CFG.PLOT_W + CFG.PLOT_GAP) + 60;
    G.player.y = CFG.PLOT_Y + 2 * (CFG.PLOT_H + CFG.PLOT_GAP) + 110;
    G.weather = 'rainy'; G.forecast = ['rainy', 'sunny', 'sunny'];
    say('Summer rain — every bed watered free! Harvest the golden crops.');
  } else if (name === 'harvest') {
    G.day = 6; G.seasonIdx = 2; // Autumn, day 6
    var ac = ['pumpkin', 'carrot', 'pumpkin', 'carrot', 'tomato', 'radish'];
    for (var j = 0; j < 24; j++) setPlot(j, ac[j % 6], j % 5 === 0 ? 0.7 : 1, 1);
    G.seeds = { radish: 6, lettuce: 2, carrot: 5, sunflower: 1, tomato: 3, pumpkin: 4 };
    G.harvest = { radish: 9, lettuce: 5, carrot: 12, sunflower: 4, tomato: 6, pumpkin: 3 };
    G.coins = 486; G.stats.harvested = 39; G.stats.earned = 620; G.seasonEarned = 210; G.seasonHarvested = 14;
    G.player.x = CFG.PLOT_X + 4 * (CFG.PLOT_W + CFG.PLOT_GAP) + 40;
    G.player.y = CFG.PLOT_Y + 1 * (CFG.PLOT_H + CFG.PLOT_GAP) + 120;
    G.weather = 'sunny'; G.forecast = ['sunny', 'sunny', 'rainy'];
    var rc = plotRect(7);
    addFloat(rc.x + 66, rc.y + 20, '+45c', '#f2b705');
    addFloat(plotRect(14).x + 66, plotRect(14).y + 20, 'Pumpkin +1', '#3f7d2c');
    addFloat(plotRect(2).x + 66, plotRect(2).y + 20, '+16c', '#f2b705');
    G.floats.forEach(function (f) { f.life = 4; f.max = 4; }); // stay visible for the screenshot
    burst(rc.x + 66, rc.y + 60, '#e8821e', 12);
    say('Autumn harvest! Pumpkins pay +50% — sell now.');
  } else if (name === 'seasonend') {
    G.day = 10; G.seasonIdx = 0; // last day of Spring — panel recaps the season just finished
    for (var k = 0; k < 24; k++) setPlot(k, ['radish', 'lettuce', 'carrot'][k % 3], 0.5, 1);
    G.seeds = { radish: 3, lettuce: 3, carrot: 2, sunflower: 2, tomato: 2, pumpkin: 1 };
    G.harvest = { radish: 4, lettuce: 3, carrot: 2, sunflower: 1, tomato: 2, pumpkin: 0 };
    G.coins = 274; G.stats.harvested = 18; G.stats.earned = 320;
    G.seasonScore = 486; G.seasonEarned = 306; G.seasonHarvested = 18;
    G.bestSeason = 486; G.endedSeason = SEASONS[0];
    G.screen = 'seasonend';
    G.weather = 'sunny';
  } else {
    // Default: fresh playing state with a few planted beds.
    setPlot(0, 'radish', 0.4, 1); setPlot(1, 'lettuce', 0.2, 2); setPlot(6, 'carrot', 0.6, 1);
    G.plots[2].tilled = true; G.plots[3].tilled = true;
  }
  return G;
}

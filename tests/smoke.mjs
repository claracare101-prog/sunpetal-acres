// Sunpetal Acres — headless smoke checks (node, no browser).
// Loads the game logic files with tiny DOM/canvas shims and drives the
// public API directly. Prints PASS/FAIL per check, exits non-zero on failure.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const srcDir = join(root, 'game', 'src');

// --- tiny shims -----------------------------------------------------------
const sandbox = {
  console, Math, JSON, parseInt, parseFloat, isNaN,
  window: {},
  localStorage: { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); } },
};
sandbox.window.AudioContext = undefined;
vm.createContext(sandbox);

const ORDER = ['config.js', 'rng.js', 'audio.js', 'crops.js', 'soil.js', 'garden.js',
  'player.js', 'inventory.js', 'market.js', 'calendar.js', 'hud.js', 'input.js', 'shots.js'];
for (const f of ORDER) vm.runInContext(readFileSync(join(srcDir, f), 'utf8'), sandbox, { filename: f });

const S = sandbox;
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}

// 1. Boot: fresh game, title screen, 24 plots, starter seeds + coins.
S.G = S.newGame(1);
check('boot: 24 plots, title screen', S.G.plots.length === 24 && S.G.screen === 'title');
check('boot: 60 coins, starter seeds', S.G.coins === 60 && S.G.seeds.radish === 4);

// 2. Plant adds a sprout.
S.G.screen = 'playing';
const planted = S.plantAt(0, 'radish');
check('plant: radish sprout in plot 0', planted && S.G.plots[0].crop === 'radish' && S.stageOf(S.G.plots[0]) === 0);

// 3. Water marks soil wet.
const watered = S.waterAt(0);
check('water: soil wet (2)', watered && S.G.plots[0].water === 2);

// 4. endDay grows a watered crop, not an unwatered one.
S.plantAt(1, 'lettuce'); // plot 1 stays dry
S.G.weather = 'sunny'; S.G.forecast = ['sunny', 'sunny', 'sunny'];
S.G.rng = { chance: () => false, next: () => 0.5, int: (a) => a, pick: (a) => a[0] }; // no pests/weeds for this check
S.endDay();
check('endDay: watered crop grows', S.G.plots[0].growth > 0, 'growth=' + S.G.plots[0].growth);
check('endDay: unwatered crop stalls', S.G.plots[1].growth === 0, 'growth=' + S.G.plots[1].growth);
check('endDay: day advances', S.G.day === 2);

// 5. Harvest adds to harvest inventory (coins come from selling).
S.G.plots[0].growth = 1;
const harvested = S.harvestAt(0);
check('harvest: radish in basket', harvested && S.G.harvest.radish === 1 && S.G.plots[0].crop === null);
const coinsBeforeSell = S.G.coins;
const sold = S.sellHarvest('radish');
check('sell: harvest pays coins', sold && S.G.coins > coinsBeforeSell, 'coins ' + coinsBeforeSell + ' -> ' + S.G.coins);

// 6. Buy seed deducts coins and adds a seed.
const c0 = S.G.coins, s0 = S.G.seeds.tomato;
const bought = S.buySeed('tomato');
check('buy: coins down 8, tomato seed +1', bought && S.G.coins === c0 - 8 && S.G.seeds.tomato === s0 + 1);

// 7. Season bonus applies to the right crop (Spring: lettuce +50%, pumpkin weak).
S.G.seasonIdx = 0;
check('season bonus: lettuce sells 18 in Spring', S.sellPrice('lettuce') === 18, 'got ' + S.sellPrice('lettuce'));
check('season weak: pumpkin sells 23 in Spring', S.sellPrice('pumpkin') === 23, 'got ' + S.sellPrice('pumpkin'));

// 8. Determinism: same seed -> same forecast + same weather sequence.
function runDays(seed, n) {
  const g = S.newGame(seed);
  S.G = g; g.screen = 'playing';
  const seq = [g.weather];
  for (let i = 0; i < n; i++) { S.endDay(); seq.push(g.weather); if (g.screen === 'seasonend') S.nextSeason(); }
  return seq.join(',');
}
const seqA = runDays(7, 5), seqB = runDays(7, 5);
check('determinism: same seed, same weather sequence', seqA === seqB, seqA + ' vs ' + seqB);

// 9. No external URLs anywhere under game/.
let bad = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const text = readFileSync(p, 'utf8');
      if (/https?:\/\//.test(text)) bad.push(p.replace(root + '/', ''));
    }
  }
})(join(root, 'game'));
check('no http(s) URLs under game/', bad.length === 0, bad.join(', '));

// 10. Shot states build without error and show the right screen.
for (const name of ['cover', 'midseason', 'harvest', 'seasonend']) {
  try {
    S.applyShot(name, 1);
    const ok = name === 'seasonend' ? S.G.screen === 'seasonend' : S.G.screen === 'playing';
    check('shot ' + name + ' builds', ok && S.G.plots.some((p) => p.crop));
  } catch (e) { check('shot ' + name + ' builds', false, String(e)); }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

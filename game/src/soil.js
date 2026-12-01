// Sunpetal Acres — soil: moisture + fertility, carried between days.
// Wet soil is dark, dry soil pale; fertility fades as crops feed and is
// restored by a rest day or by harvesting (the bed is re-tilled).
function newPlot() {
  return { tilled: false, crop: null, growth: 0, water: 0, fertility: 1, weed: false, pest: false };
}
function soilColor(plot) {
  if (!plot.tilled) return PAL.grassDark;
  if (plot.water > 0) return PAL.soilWet;
  return PAL.soilDry;
}
// Water a plot: returns true if it changed anything.
function waterSoil(plot) {
  if (!plot.tilled) return false;
  plot.water = 2; // two waterings' worth of moisture
  return true;
}
// Overnight: moisture dries one step, fertility dips for planted beds.
function decaySoil(plot) {
  if (plot.water > 0) plot.water -= 1;
  if (plot.crop) plot.fertility = Math.max(0.4, plot.fertility - 0.08);
}
// Growth for one night. Watered crops grow; dry ones stall; the season's
// weak crop grows at half speed. Returns 'grew' | 'stalled' | 'withered'.
function growOvernight(plot, season) {
  if (!plot.crop) return 'stalled';
  if (plot.water <= 0) return 'stalled';
  var c = CROP_BY_ID[plot.crop];
  var rate = (1 / c.days) * plot.fertility;
  if (season.weak === plot.crop) rate *= 0.5;
  plot.growth = Math.min(1, plot.growth + rate);
  return 'grew';
}

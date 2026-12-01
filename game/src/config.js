// Sunpetal Acres — config: constants, crop table, seasons, palette, layout.
// One job: data only. No drawing, no logic.
var CFG = {
  W: 1280, H: 800,
  ROWS: 4, COLS: 6,
  SEASON_LEN: 10,
  START_COINS: 60,
  PLOT_X: 216, PLOT_Y: 116, PLOT_W: 132, PLOT_H: 138, PLOT_GAP: 12,
  PANEL_L: 8, PANEL_R: 1076,
};

// Own palette: golden soil, sage beds, terracotta, sky HUD.
var PAL = {
  sky: '#bfe3f2', skyTop: '#8ec9e8', grass: '#8fbf6a', grassDark: '#79a854',
  soilDry: '#c98f4e', soilWet: '#7a4a22', soilTilled: '#b57a38',
  bedWood: '#8a5a2b', bedEdge: '#6e451f',
  hud: '#fff7e0', hudEdge: '#d9b96a', panel: '#fdf3d0', panelEdge: '#c9a86a',
  ink: '#3a2a12', inkSoft: '#6b5326', gold: '#f2b705', green: '#3f7d2c',
  red: '#d94f30', blue: '#2f7fb8', white: '#ffffff',
};

var CROPS = [
  { id: 'radish',    name: 'Radish',    days: 2, seed: 3,  sell: 9,  color: '#e14b4b', leaf: '#4da34d', shape: 'root',   desc: 'Fast & cheap' },
  { id: 'lettuce',   name: 'Lettuce',   days: 3, seed: 4,  sell: 12, color: '#7cc24a', leaf: '#5da83a', shape: 'leafy',  desc: 'Steady green' },
  { id: 'carrot',    name: 'Carrot',    days: 4, seed: 5,  sell: 16, color: '#ef7d2e', leaf: '#3f9e4d', shape: 'root',   desc: 'Sweet & sure' },
  { id: 'sunflower', name: 'Sunflower', days: 4, seed: 6,  sell: 20, color: '#f7c948', leaf: '#4d8f3a', shape: 'flower', desc: 'Season star' },
  { id: 'tomato',    name: 'Tomato',    days: 5, seed: 8,  sell: 26, color: '#d9382b', leaf: '#3e7d33', shape: 'vine',   desc: 'High value' },
  { id: 'pumpkin',   name: 'Pumpkin',   days: 7, seed: 12, sell: 45, color: '#e8821e', leaf: '#4a7d2e', shape: 'mound',  desc: 'Slow jackpot' },
];
var CROP_BY_ID = {};
CROPS.forEach(function (c) { CROP_BY_ID[c.id] = c; });

// Seasons: each rewards 2 crops (+50% sale) and punishes 1 (half price, slow growth).
var SEASONS = [
  { name: 'Spring', color: '#7cc24a', bonus: ['lettuce', 'radish'],    weak: 'pumpkin',  icon: '🌱' },
  { name: 'Summer', color: '#f2a007', bonus: ['tomato', 'sunflower'],  weak: 'lettuce',  icon: '☀️' },
  { name: 'Autumn', color: '#d97b2b', bonus: ['pumpkin', 'carrot'],     weak: 'tomato',   icon: '🍂' },
  { name: 'Winter', color: '#7fb3d5', bonus: ['carrot', 'radish'],     weak: 'sunflower',icon: '❄️' },
];

// The shared game state. Created by newGame() in garden.js.
var G = null;

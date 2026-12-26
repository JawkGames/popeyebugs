export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~5958470776',
  interstitialId: 'ca-app-pub-7983529419004158/6888409063',
  rewardedId: 'ca-app-pub-7983529419004158/4262245729',
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/3952777045',
  isTestMode: false,
  interstitialCooldown: 110,
  afterRewardQuiet: 60,
};
export const C = {
  surum: '0.03',
  fps: 60,
  lowFPS: 36,
  lives: 3,
  extra: 12000,
  immune: 3,
};
export const plants = ['leaf', 'cabbage', 'shell'];
export const powers = { spinach: 8, triple: 10, shield: 5, magnet: 12 };
export const skins = ['green', 'blue', 'red', 'captain', 'engineer', 'admiral'];
export const skillKeys=['rate','shield','life','duration','magnet','start'];
export const SKILL_ADS=3, CHEST_ADS=6;
export const adsFor=cost=>cost<0?-cost:Math.max(2,Math.min(5,Math.ceil(cost/80)));
export const stock = {
  rate: [30, 75, 150],
  shield: [25, 60, 120],
  life: [100, 250],
  duration: [40, 90, 180],
  blue: [50],
  red: [90],
  captain:[180],
  engineer:[300],
  admiral:[-4],
  magnet:[55,120,230],
  start:[90,200],
};
export const foes = {
  crab: { hp: 1, speed: 202, r: 24, points: 300 },
  fly: { hp: 2, speed: 330, r: 22, points: 240, face: Math.PI / 2 },
  snail: { hp: 1, speed: 116, r: 23, points: 200 },
};
export const bosses = [
  { type: 'queen', hp: 24, period: 4.5, broods: 5, attack: 'brood' },
  { type: 'mother', hp: 22, armor: 18, period: 3.5, attack: 'charge' },
  { type: 'robot', hp: 38, period: 0.31, attack: 'spray' },
];
export const colony = [
  { color: 'ruby', speed: 1 },
  { color: 'sea', speed: 1.008 },
  { color: 'sun', speed: 1.016 },
];

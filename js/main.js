import { C, skins, stock } from './config.js';
import { World } from './game.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { platform } from './platform.js';
import { LANGUAGES, t, select, gameTitle } from './i18n.js';
import atlas from './atlas.js';
const w = new World(),
  native = platform.isNativeApp(),
  keys = new Set(),
  pads = new Map(),
  images = {};
if (location.search === '?smoke' && !native) window.bugs = { w, audio, ads };
document.title = gameTitle;
platform.applyBodyClass();
let c,
  canvas,
  buttons = [],
  popup = '',
  busy = false,
  acc = 0,
  slow = 0,
  unavailable = 0;
const ink = '#090f28',
  cream = '#fff3cd',
  red = '#df4229',
  teal = '#145277',
  gold = '#ffbf32',
  aqua = '#58f6ef';
const input = { turn: 0, thrust: 0, stick: null, fire: false };
function rect(x, y, a, b, r, col, line = 0, edge = ink) {
  c.beginPath();
  c.roundRect(x, y, a, b, r);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function text(v, x, y, size, color = cream, max = 1000, stroke = 0) {
  c.font = size + 'px Lilita, "Noto Color Emoji", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.strokeText(v, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(v, x, y, max);
}
function art(key, x, y, size, a = 0) {
  const [file, sx, sy, sw, sh] = atlas[key],
    s = size / Math.max(sw, sh);
  c.save();
  c.translate(x, y);
  if (a) c.rotate(a);
  c.drawImage(
    images[file],
    sx,
    sy,
    sw,
    sh,
    (-sw * s) / 2,
    (-sh * s) / 2,
    sw * s,
    sh * s,
  );
  c.restore();
}
function button(label, x, y, a, b, fn, col = red, size = 28) {
  buttons.push({ x, y, a, b, fn });
  rect(x - a / 2, y - b / 2 + 6, a, b, b * 0.42, ink, 4);
  rect(x - a / 2, y - b / 2, a, b, b * 0.42, col, 4);
  rect(
    x - a / 2 + 4,
    y - b / 2 + 4,
    a - 8,
    b - 8,
    b * 0.38,
    '#ffffff08',
    2,
    '#ffffff60',
  );
  text(label, x, y + 1, size, col === gold ? ink : cream, a - 20);
}
function ring(x, y, r, color, width = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
import { read, save } from './save.js';
let auto = read('auto', '0') === '1';
function hero(x, y, size, skin, pose) {
  art((skin === 'green' ? '' : skin) + pose, x, y, size);
}
function drawStage() {
  const p = w.p,
    theme = Math.floor((w.n - 1) / 5) % 4;
  c.drawImage(images[['garden', 'pier', 'night', 'rain'][theme]], 0, 0);
  if (theme === 2) {
    c.fillStyle = '#fff69925';
    c.beginPath();
    c.moveTo(588, 43);
    const x = 350 + 380 * Math.sin(w.time);
    c.lineTo(x - 125, 1060);
    c.lineTo(x + 125, 1060);
    c.fill();
  }
  if (theme === 3) {
    c.fillStyle = '#96dfff77';
    for (let i = 0; i < (w.low ? 40 : 130); i++)
      c.fillRect((i * 223) % 720, (w.time * 920 + i * 97) % 1060, 2, 20);
  }
  rect(0, 822, 720, 240, 0, '#37dfb716');
  c.save();
  c.setLineDash([12, 12]);
  rect(0, 822, 720, 240, 0, 'transparent', 2, '#a3ffdd80');
  c.restore();
  c.save();
  c.translate(
    Math.sin(w.time * 175) * w.shake * 23,
    Math.cos(w.time * 140) * w.shake * 20,
  );
  for (const o of w.plants.values()) {
    art(o.type + o.hp, o.x, o.y, 22 + o.hp * 4);
    if (o.poison) art('poison', o.x, o.y, 30);
  }
  for (const chain of w.chains) {
    if (chain.delay > 0) continue;
    const parts = chain.parts;
    c.beginPath();
    for (const b of parts) c.lineTo(b.x, b.y);
    c.lineWidth = 8;
    c.strokeStyle = '#ffc23c';
    c.stroke();
    for (let i = parts.length - 1; i >= 0; i--) {
      const o = parts[i];
      if (o.x < 0 || o.x > 720) continue;
      if (o.special) ring(o.x, o.y, 21 + 2 * Math.sin(w.time * 6), aqua);
      c.save();
      c.translate(o.x, o.y);
      if (chain.dir < 0) c.scale(-1, 1);
      art(
        chain.family.color + (i ? '' : 'Head'),
        0,
        0,
        i ? 39 : 50,
        0.09 * Math.sin(w.time * 16 + i),
      );
      c.restore();
    }
  }
  for (const o of w.enemies) {
    if (o.armor) ring(o.x, o.y, 74, '#a9d6f5', 8);
    c.globalAlpha = o.hurt > 0 ? 0.56 : 1;
    art(
      o.type,
      o.x,
      o.y,
      o.r * 2.4,
      (o.face || 0) + 0.1 * Math.sin(o.age * 10 || w.time * 3),
    );
    c.globalAlpha = 1;
  }
  for (const o of w.loot.items)
    if (o.live) art(o.type, o.x, o.y, o.type === 'coin' ? 34 : 50);
  for (const s of w.shots.items)
    if (s.live) {
      if (s.r > 30) art('fist', s.x, s.y, 106, -1.1);
      else {
        rect(
          s.x - 6,
          s.y - 11,
          12,
          22,
          6,
          s.enemy ? '#ff3c21' : '#bafa33',
          3,
          s.enemy ? '#ffd383' : '#408519',
        );
        rect(s.x - 3, s.y - 8, 5, 8, 3, 'white');
      }
    }
  if (w.power.shield) ring(p.x, p.y, 46, aqua, 5);
  if (w.power.spinach) ring(p.x, p.y, 48, '#c2ff47', 4);
  if (w.immune) c.globalAlpha = 0.68 + 0.31 * Math.cos(w.time * 30);
  hero(
    p.x,
    p.y,
    w.power.spinach ? 106 : 92,
    w.power.spinach ? 'strong' : w.profile.skin,
    w.flash
      ? 'hurt'
      : w.fire
        ? 'shoot'
        : w.walk && Math.floor(w.time * 10) % 2
          ? 'walk1'
          : 'walk0',
  );
  c.globalAlpha = 1;
  for (const o of w.fx.items)
    if (o.live) {
      c.globalAlpha = Math.min(1, o.ttl * 5);
      if (o.r > 10) art('blast', o.x, o.y, 105 - 150 * o.ttl, o.ttl);
      else rect(o.x, o.y, 7, 7, 3, gold);
    }
  c.restore();
  if (w.flash) rect(0, 0, 720, 1060, 0, '#ff33333a');
  rect(0, 0, 720, 144, 0, '#06223799');
  text('♥ ' + w.lives, 68, 42, 33, '#ff887a');
  text(t(1) + ' ' + w.n, 207, 42, 29, cream, 145);
  text(String(w.score).padStart(7, '0'), 418, 42, 37, gold);
  if (w.boss?.hp) {
    rect(162, 98, 352, 18, 9, ink);
    rect(
      165,
      101,
      (346 * w.boss.hp) / w.boss.max,
      12,
      6,
      w.boss.armor ? aqua : red,
    );
  }
  rect(0, 1062, 720, 220, 0, '#061e2ef5', 4, '#508284');
  ring(124, 1170, 84, '#76bdc5', 4);
  const s = input.stick,
    dist = (s?.force || 0) * 51;
  rect(
    84 + dist * Math.cos(s?.a || 0),
    1130 + dist * Math.sin(s?.a || 0),
    80,
    80,
    40,
    teal,
    4,
    aqua,
  );
  rect(512, 1086, 168, 168, 84, input.fire ? '#fc682e' : red, 5, '#ffcc77');
  ring(596, 1170, 73, '#ffad71');
  text(t(13), 596, 1170, 36, cream, 126, 4);
  let i = 0;
  for (const k in w.power)
    if (w.power[k]) {
      const x = 286 + (i % 2) * 132,
        y = 1137 + Math.floor(i++ / 2) * 68;
      art(k, x, y, 46);
      text(Math.ceil(w.power[k]), x + 46, y, 25);
    }
}
function panel(title) {
  rect(0, 0, 720, 1280, 0, '#02152999');
  rect(36, 190, 648, 900, 48, '#092e40fa', 5, '#ffc454');
  text(title, 360, 269, 49, gold, 560, 5);
}
function shop() {
  panel(t(12));
  const p = w.profile;
  skins.forEach((k, i) => {
    const x = 172 + i * 188,
      owned = k === 'green' || p[k];
    hero(x, 403, 156, k, 'walk0');
    button(
      p.skin === k ? '✓' : owned ? '◆' : '● ' + stock[k][0],
      x,
      530,
      146,
      64,
      () => w.buy(k),
      p.skin === k ? gold : teal,
    );
  });
  ['rate', 'shield', 'life', 'duration'].forEach((k, i) => {
    const y = 640 + i * 90,
      cost = stock[k][p[k]];
    text(t(15 + i), 209, y, 29, cream, 266);
    text('+' + p[k], 386, y, 30, aqua);
    button(
      cost ? '● ' + cost : '✓',
      535,
      y,
      158,
      61,
      () => w.buy(k),
      cost ? gold : teal,
    );
  });
}
function paint() {
  buttons = [];
  const menu = w.mode === 'menu';
  if (menu) c.drawImage(images.cover, 0, 0);
  else drawStage();
  if (popup) {
    if (popup === 'shop') shop();
    if (popup === 'lang') {
      panel(t(10));
      LANGUAGES.forEach(({ flag, name, code }, i) =>
        button(
          flag + ' ' + name,
          211 + 298 * (i % 2),
          357 + Math.floor(i / 2) * 79,
          278,
          62,
          () => {
            select(code);
            popup = '';
          },
          teal,
          26,
        ),
      );
    }
    if (popup === 'settings') {
      panel(t(19));
      button(
        t(14) + '   ' + (auto ? '✓' : '×'),
        360,
        488,
        470,
        92,
        () => {
          auto = !auto;
          save('auto', +auto);
        },
        auto ? gold : teal,
        36,
      );
      button(
        ['♫  +  ♪', '♪', '×'][audio.mode],
        360,
        634,
        270,
        85,
        () => audio.cycle(),
        teal,
        39,
      );
      text('v' + C.surum, 360, 836, 28);
    }
    button('×', 360, 1015, 110, 73, () => (popup = ''), red, 46);
  } else {
    if (menu) {
      text('★  ' + t(8) + '   ' + w.best, 360, 819, 32, cream, 550, 5);
      button(t(0), 360, 922, 438, 106, () => w.start(), gold, 59);
      button(t(12), 360, 1048, 438, 85, () => (popup = 'shop'), '#168663', 40);
      button(t(10), 244, 1162, 213, 76, () => (popup = 'lang'), teal, 31);
      button(t(19), 476, 1162, 213, 76, () => (popup = 'settings'), teal, 31);
    } else if (w.mode === 'play') {
      button('', 61, 107, 78, 55, pause, teal);
      for (const x of [50, 64]) rect(x, 95, 8, 24, 2, cream);
    } else {
      const paused = w.mode === 'paused',
        clear = w.mode === 'clear';
      panel(t(paused ? 2 : clear ? 7 : 5));
      text(t(1) + ' ' + w.n, 360, 386, 37);
      text(w.score, 360, 475, 64, gold);
      if (clear) text('●  +' + w.earned, 360, 554, 36, gold);
      if (clear || (!paused && !w.used))
        button(
          clear ? '▶  ● ×2' : '▶  ' + t(6),
          360,
          667,
          480,
          92,
          clear ? () => advance(true) : revive,
          gold,
          39,
        );
      button(
        t(paused || clear ? 3 : 11),
        360,
        794,
        480,
        90,
        paused ? pause : clear ? () => advance(false) : () => w.start(),
        '#168663',
        39,
      );
      button(t(4), 360, 934, 330, 78, () => (w.mode = 'menu'), red, 34);
    }
    button(
      ['♫', '♪', '×'][audio.mode],
      menu ? 58 : 145,
      menu ? 60 : 107,
      74,
      55,
      () => audio.cycle(),
      teal,
      31,
    );
    if (!native) button('⛶', 663, 110, 78, 55, full, teal, 32);
  }
  rect(544, 13, 162, 54, 27, '#092235ed', 2, gold);
  art('coin', 576, 40, 41);
  text(w.profile.gold, 645, 41, 29, gold, 90);
  if (unavailable > performance.now())
    text('⚠ AdMob', 360, 1040, 30, cream, 430, 5);
}
async function advance(double) {
  busy = true;
  try {
    if (double) {
      if (!(await ads.showRewardedInterstitial())) {
        unavailable = performance.now() + 2000;
        return;
      }
      w.credit(w.earned);
    }
    if (w.n % 3 === 0) await ads.maybeInterstitial();
    w.stage(w.n + 1);
  } finally {
    busy = false;
  }
}
async function revive() {
  busy = true;
  try {
    if (await ads.showRewarded()) {
      w.used = true;
      w.lives = 1;
      w.immune = C.immune;
      w.mode = 'play';
    } else unavailable = performance.now() + 2000;
  } finally {
    busy = false;
  }
}
async function full() {
  if (native) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('portrait');
    }
  } catch {}
}
function pause() {
  keys.clear();
  pads.clear();
  if (w.mode === 'play') w.mode = 'paused';
  else if (w.mode === 'paused') w.mode = 'play';
}
window.bugsBack = () => {
  if (busy) return true;
  if (popup) popup = false;
  else if (w.mode === 'menu') return false;
  else if (w.mode === 'over' || w.mode === 'clear') w.mode = 'menu';
  else pause();
  return true;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (w.mode === 'play') {
      w.mode = 'paused';
      pads.clear();
      keys.clear();
    }
    audio.ctx?.suspend();
  } else if (!busy) audio.ctx?.resume();
});
window.onkeydown = (e) => {
  if (e.repeat || busy) return;
  audio.init();
  keys.add(e.code);
  if (!native && e.code === 'KeyO') full();
  if (e.code === 'KeyP' || e.code === 'Escape') window.bugsBack();
  if (e.code === 'Enter' && !popup) {
    if (w.mode === 'menu') w.start();
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  pads.clear();
};
function pointer(e) {
  if (busy) return;
  const r = canvas.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 720) / r.width,
    y = ((e.clientY - r.top) * 1280) / r.height;
  if (e.type === 'pointerdown') {
    audio.init();
    canvas.setPointerCapture(e.pointerId);
    const b = buttons.find(
      (b) => Math.abs(b.x - x) < b.a / 2 && Math.abs(b.y - y) < b.b / 2,
    );
    if (b) {
      audio.play('click');
      buttons = [];
      b.fn();
      return;
    }
    if (w.mode !== 'play') return;
    if (Math.hypot(x - 596, y - 1170) < 101) {
      pads.set(e.pointerId, 'fire');
      return;
    }
    if (x > 252 || y < 1062) return;
  } else if (typeof pads.get(e.pointerId) !== 'object') return;
  const u = x - 124,
    v = y - 1170;
  pads.set(e.pointerId, {
    a: Math.atan2(v, u),
    force: Math.min(1, Math.max(0, (Math.hypot(u, v) - 9) / 67)),
  });
}
const key = (a, b) => Number(keys.has(a) || keys.has(b));
function tick() {
  if (busy || document.hidden) return;
  if (w.mode !== 'play') {
    pads.clear();
    return;
  }
  input.turn = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA');
  input.thrust = key('ArrowUp', 'KeyW') - key('ArrowDown', 'KeyS');
  input.fire = auto || keys.has('Space');
  input.stick = null;
  for (const pad of pads.values()) {
    if (typeof pad === 'string') input[pad] = true;
    else if (pad.force) input.stick = pad;
  }
  w.step(input);
}
class Garden extends Phaser.Scene {
  create() {
    canvas = this.game.canvas;
    canvas.onpointerdown = canvas.onpointermove = pointer;
    canvas.onpointerup = canvas.onpointercancel = (e) =>
      pads.delete(e.pointerId);
    this.surface = this.textures.createCanvas('garden', 720, 1280);
    c = this.surface.context;
    this.add.image(0, 0, 'garden').setOrigin(0);
    paint();
    document.querySelector('#load').remove();
    ads.init(audio);
  }
  update(time, delta) {
    acc += Math.min(120, delta);
    while (acc >= 1000 / C.fps) {
      tick();
      acc -= 1000 / C.fps;
    }
    slow = Math.max(0, slow + (delta > 1000 / C.lowFPS ? 1 : -1));
    if (slow > 70 && !w.low) {
      w.low = true;
      c.imageSmoothingQuality = 'low';
      c.imageSmoothingEnabled = false;
    }
    paint();
  }
}
await Promise.all([
  document.fonts.load('32px Lilita'),
  document.fonts.load('32px Lilita', 'Ş'),
]);
await new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(resolve)),
);
let loaded = 0;
await Promise.all(
  ['cover', 'garden', 'atlas', 'pier', 'night', 'rain'].map(async (name) => {
    const img = new Image();
    img.src = 'assets/' + name + '.webp';
    try {
      await img.decode();
      images[name] = img;
    } catch (e) {
      throw e;
    }
    document.querySelector('#color').style.clipPath =
      'inset(0 ' + (100 - (++loaded * 100) / 6) + '% 0 0)';
  }),
);
await new Promise((resolve) => setTimeout(resolve, 120));
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 720,
  height: 1280,
  scene: Garden,
  banner: false,
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE },
});

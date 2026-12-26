import {
  C,
  plants,
  powers,
  skins,
  stock,
  foes,
  bosses,
  colony,
} from './config.js';
import { read, save } from './save.js';
import { audio } from './audio.js';
import {wavePlan,waveRng,waveChoices} from './waves.js';
import * as economy from './economy.js';

const dt = 1 / C.fps,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (a,rng=Math.random) => a[Math.floor(rng() * a.length)];
const hit = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r;
const X = (i) => 20 + 40 * i,
  Y = (j) => 164 + 40 * j;
const cell = (x, y) => Math.floor(x / 40) + 18 * Math.floor((y - 144) / 40);
const powerKeys = Object.keys(powers);

class Pool {
  constructor(n) {
    this.items = Array.from({ length: n }, () => ({ live: false }));
  }
  add(props) {
    const item = this.items.find((o) => !o.live);
    if (item) Object.assign(item, props, { live: true });
    return item;
  }
  reset() {
    for (const o of this.items) o.live = false;
  }
}

export class World {
  constructor() {
    this.mode = 'menu';
    const best=+read('best',0);this.best=Number.isFinite(best)&&best>=0?best:0;
    let raw={};try{raw=JSON.parse(read('profile','{}'))}catch{}
    this.profile=economy.migrate(raw);this.random=waveRng(1);
    this.shots = new Pool(100);
    this.loot = new Pool(60);
    this.fx = new Pool(130);
    this.grid = Array.from({ length: 18 * 23 }, () => []);
    this.plants = new Map();
  }
  credit(value) {
    this.profile.gold += value;
    save('profile', JSON.stringify(this.profile));
  }
  buy(k) {const ok=economy.buy(this.profile,k);if(ok)this.credit(0);return ok}
  progress(k){const ok=economy.progress(this.profile,k);if(ok)this.credit(0);return ok}
  chest(ad){const p=economy.chestSpin(this.profile,ad);if(p)this.credit(0);return p}
  start(n=1) {
    n=Number.isSafeInteger(n)?clamp(n,1,this.profile.unlocked):1;
    this.time = this.score = 0;
    this.lives = C.lives + this.profile.life;
    this.used = false;
    this.extra = false;
    this.plants.clear();
    this.random=waveRng(n,0x52fd13);
    const plan=wavePlan(n);
    for (let j = 2; j < 19; j++)
      for (let i = 0; i < 18; i++) if (this.random() < plan.density) this.plant(i, j);
    this.stage(n);
  }
  stage(n, boosts=[]) {
    this.plan=wavePlan(n);this.random=waveRng(n,0x9182d4);
    this.n = n;
    this.mode = 'play';
    this.earned = 0;
    this.clearAwarded=false;this.pauseBoosted=false;this.reinforcements=this.plan.reinforcements;
    this.chains = [];
    this.enemies = [];
    this.boss = null;
    this.p = { x: 360, y: 960 };
    this.power = {};
    if(this.profile.start)this.power.spinach=3+this.profile.start*2;
    for(const k of new Set(boosts.filter(k=>powerKeys.includes(k))))this.power[k]=Math.max(this.power[k]||0,powers[k]);
    this.immune = 2;
    this.cool = this.flash = this.shake = this.fist = this.fire = 0;
    this.nextEnemy = 4;
    this.nextHead = 9;
    this.round = 0;
    for (const pool of [this.shots, this.fx, this.loot]) pool.reset();
    for(const q of this.plan.entries)this.chain(q.i,q.j,q.dir,q.length,q.delay);
    if (this.plan.boss>=0) {
      const spec = bosses[this.plan.boss];
      const hp = spec.hp + this.plan.bossBonus;
      this.boss = {...spec,x:360,y:320,hp,max:hp,r:58,wait:spec.period,phase:0,points:3000};
      this.enemies.push(this.boss);
    }
  }
  plant(i, j) {
    if (i < 0 || i >= 18 || j < 0 || j > 22) return;
    const o = {
      i,
      j,
      x: X(i),
      y: Y(j),
      type: pick(plants,this.random),
      hp: 4,
      r: 16,
      plant: true,
    };
    this.plants.set(i + j * 18, o);
    return o;
  }
  chain(i, j, dir, length, delay = 0) {
    const family = colony[(this.chains.length + this.n - 1) % 3];
    const c = {
      dir,
      dy: j === 22 ? -1 : 1,
      dive: false,
      progress: 0,
      delay,
      family,
      parts: [],
    };
    for (let k = 0; k < length; k++) {
      const col = i - k * dir;
      c.parts.push({
        chain: c,
        i: col,
        j,
        x: X(col),
        y: Y(j),
        fromX: X(col),
        fromY: Y(j),
        hp: 1,
        r: 18,
        special: k % 6 === 4 ? pick(powerKeys,this.random) : null,
      });
    }
    this.chains.push(c);
    return c;
  }
  // Each body follows the previous cell of its predecessor. Cuts retain the current interpolation.
  move(c) {
    if ((c.delay -= dt) > 0) return;
    c.progress += dt * this.plan.speed * c.family.speed;
    const parts = c.parts,
      h = parts[0];
    if (c.progress >= 1) {
      c.progress -= 1;
      let i = h.i + c.dir,
        j = h.j;
      const obstacle = i >= 0 && i < 18 && this.plants.get(i + j * 18);
      if (obstacle?.poison && j < 17) c.dive = true;
      if (h.i >= 0 && h.i < 18 && (c.dive || i < 0 || i > 17 || obstacle)) {
        if (j === 22) c.dy = -1;
        if (j === 17 && c.dy === -1) c.dy = 1;
        i = h.i;
        j += c.dy;
        c.dir *= -1;
        if (j >= 17) c.dive = false;
        this.plants.delete(i + j * 18);
      }
      for (let k = parts.length - 1; k >= 0; k--) {
        const b = parts[k];
        b.fromX = X(b.i);
        b.fromY = Y(b.j);
        b.i = k ? parts[k - 1].i : i;
        b.j = k ? parts[k - 1].j : j;
      }
    }
    for (const b of parts) {
      b.x = b.fromX + (X(b.i) - b.fromX) * c.progress;
      b.y = b.fromY + (Y(b.j) - b.fromY) * c.progress;
    }
  }
  split(b) {
    const c = b.chain,
      index = c.parts.indexOf(b),
      tail = c.parts.splice(index + 1);
    c.parts.pop();
    if (!c.parts.length) this.chains.splice(this.chains.indexOf(c), 1);
    if (tail.length) {
      const h = tail[0];
      const next = {
        ...c,
        parts: tail,
        dive: false,
        dir: h.i < 0 ? 1 : h.i > 17 ? -1 : Math.sign(X(h.i) - h.fromX) || c.dir,
      };
      for (const part of tail) part.chain = next;
      this.chains.push(next);
    }
    this.plant(b.i, b.j);
  }
  award(points) {
    this.score += points;
    if (!this.extra && this.score >= C.extra) {
      this.extra = true;
      this.lives++;
      audio.play('pickup');
    }
    if (this.score > this.best) {
      this.best = this.score;
      save('best', this.score);
    }
  }
  burst(o) {
    this.shake = Math.max(this.shake, 0.11);
    for (let i = 0; i < (this.low ? 3 : 9); i++)
      this.fx.add({
        x: o.x,
        y: o.y,
        vx: (Math.random() - 0.5) * 270,
        vy: (Math.random() - 0.5) * 270,
        ttl: 0.32,
        r: i ? 6 : 45,
      });
  }
  damage(o) {
    if (!o.hp) return;
    if (o.armor > 0) {
      o.armor--;
      audio.play('shield');
      if (!o.armor) this.burst(o);
      return;
    }
    o.hp--;
    o.hurt = 0.09;
    if (o.hp) {
      audio.play('squash');
      return;
    }
    if (o.plant) this.plants.delete(o.i + 18 * o.j);
    if (o.chain) {
      this.award(o.chain.parts[0] === o ? 120 : 60);
      this.split(o);
    } else this.award(o.points || 10);
    if (!o.plant && (o.special || this.random() < 0.45 || o === this.boss))
      this.loot.add({ type: o.special || 'coin', x: o.x, y: o.y });
    this.burst(o);
    audio.play('pop');
  }
  hurt() {
    if (this.immune || this.power.shield || this.mode !== 'play') return;
    this.lives--;
    this.flash = 0.32;
    this.shake = 0.35;
    this.immune = C.immune;
    audio.play('die');
    navigator.vibrate?.(65);
    if (!this.lives) this.mode = 'over';
  }
  spawn(type) {
    const dir = this.random() < 0.5 ? 1 : -1;
    this.enemies.push({
      ...foes[type],
      type,
      x:
        type === 'fly'
          ? X(Math.floor(this.random() * 18))
          : dir > 0
            ? -22
            : 742,
      y:
        type === 'crab'
          ? 930
          : type === 'fly'
            ? 145
            : Y(3 + Math.floor(this.random() * 12)),
      dir,
      age: 0,
      last: -1,
    });
  }
  enemy(o) {
    if (o.attack) {
      o.phase += dt;
      o.x = 360 + 266 * Math.sin(o.phase * 1.24);
      o.y =
        300 +
        (o.charge > 0
          ? 665 * Math.sin((Math.PI * o.charge) / 1.7)
          : 36 * Math.sin(o.phase * 3));
      if (o.charge > 0) o.charge -= dt;
      if ((o.wait -= dt) <= 0) {
        o.wait = o.period;
        if (o.attack === 'brood' && o.broods > 0 && this.chains.length < 9) {
          o.broods--;
          this.chain(Math.floor(o.x / 40), 4, o.x > 360 ? -1 : 1, 3);
        }
        if (o.attack === 'charge') o.charge = 1.7;
        if (o.attack === 'spray')
          this.shots.add({
            enemy: true,
            x: o.x,
            y: o.y,
            vx: 175 * Math.sin(o.phase * 4),
            vy: 360,
            r: 9,
          });
      }
      return;
    }
    o.age += dt;
    if (o.type === 'fly') o.y += o.speed * dt;
    else o.x += o.speed * dt * o.dir;
    if (o.type === 'crab') o.y = 1000 - 142 * Math.abs(Math.sin(o.age * 3.7));
    if (o.x < -35 || o.x > 755 || o.y > 1060) {
      o.hp = 0;
      return;
    }
    if (o.x < 0 || o.x >= 720) return;
    const key = cell(o.x, o.y);
    if (o.last === key) return;
    o.last = key;
    if (o.type === 'crab') this.plants.delete(key);
    if (o.type === 'snail' && this.plants.has(key))
      this.plants.get(key).poison = true;
    if (o.type === 'fly' && this.random() < 0.26)
      this.plant(key % 18, Math.floor(key / 18) - 1);
  }
  index(o) {
    if (o.x < 0 || o.x >= 720 || !o.hp) return;
    if (o.hurt > 0) o.hurt -= dt;
    if (!o.plant && hit(o, this.p, o.r + 19)) this.hurt();
    const reach = o.r > 32 ? 1 : 0;
    const i = Math.floor(o.x / 40),
      j = Math.floor((o.y - 144) / 40);
    for (let y = j - reach; y <= j + reach; y++)
      for (let x = i - reach; x <= i + reach; x++)
        if (x >= 0 && x < 18) this.grid[x + 18 * y]?.push(o);
  }
  projectile(s) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.x < 0 || s.x >= 720 || s.y < 137 || s.y > 1064) {
      s.live = false;
      return;
    }
    if (s.enemy) {
      if (hit(s, this.p, 27)) {
        this.hurt();
        s.live = false;
      }
      return;
    }
    const i = Math.floor(s.x / 40),
      j = Math.floor((s.y - 144) / 40),
      reach = s.r > 20 ? 2 : 1;
    for (let y = Math.max(0, j - reach); y <= Math.min(22, j + reach); y++)
      for (let x = Math.max(0, i - reach); x <= Math.min(17, i + reach); x++) {
        for (const o of this.grid[x + y * 18]) {
          if (!o.hp || s.seen?.has(o) || !hit(s, o, o.r + s.r)) continue;
          this.damage(o);
          if (!s.seen) {
            s.live = false;
            return;
          }
          s.seen.add(o);
        }
      }
  }
  collect(o) {
    const dx = this.p.x - o.x,
      dy = this.p.y - o.y,
      d = Math.hypot(dx, dy);
    if (d < 41+(o.type==='coin'?this.profile.magnet*13:0)) {
      o.live = false;
      audio.play('pickup');
      if (o.type === 'coin') {
        this.credit(1);
        this.earned++;
      } else
        this.power[o.type] = Math.max(
          this.power[o.type] || 0,
          powers[o.type] +
            (o.type === 'shield'
              ? this.profile.shield
              : this.profile.duration) *
              2,
        );
    } else if (o.type === 'coin' && (this.power.magnet||(this.profile.magnet>0&&d<85+this.profile.magnet*35))) {
      o.x += (dx / d) * 690 * dt;
      o.y += (dy / d) * 690 * dt;
    } else if ((o.y += 205 * dt) > 1080) o.live = false;
  }
  clear() {
    if(this.clearAwarded||this.mode!=='play')return;this.clearAwarded=true;
    for (const o of this.plants.values()) {
      if (o.j >= 17 && (o.hp < 4 || o.poison))
        this.award(25 * (4 - o.hp + Number(!!o.poison)));
      o.hp = 4;
      o.poison = false;
    }
    const bonus = 5 + Math.min(95,this.n);
    this.earned += bonus;
    this.profile.unlocked=Math.max(this.profile.unlocked,Math.min(Number.MAX_SAFE_INTEGER,this.n+1));
    this.credit(bonus);this.choices=waveChoices(this.n+1);this.choice=this.choices[0];this.extraChoice=null;
    this.mode = 'clear';
    audio.play('clear');
  }
  step(input) {
    this.time += dt;
    this.round += dt;
    for (const k of ['shake', 'immune', 'flash', 'fire', 'cool', 'fist'])
      this[k] = Math.max(0, this[k] - dt);
    for (const k in this.power) this.power[k] = Math.max(0, this.power[k] - dt);
    const p = this.p,
      stick = input.stick;
    let dx = stick ? stick.force * Math.cos(stick.a) : input.turn,
      dy = stick ? stick.force * Math.sin(stick.a) : -input.thrust;
    const speed = (394 * dt) / Math.max(1, Math.hypot(dx, dy));
    this.walk = !!(dx || dy);
    p.x = clamp(p.x + dx * speed, 29, 691);
    p.y = clamp(p.y + dy * speed, 842, 1009);
    if (input.fire && !this.cool) {
      const strong = this.power.spinach;
      this.cool = strong ? 0.09 : 0.21 - this.profile.rate * 0.025;
      this.fire = 0.083;
      for (const vx of this.power.triple ? [-230, 0, 230] : [0])
        this.shots.add({
          enemy: false,
          x: p.x,
          y: p.y - 21,
          vx,
          vy: -860,
          r: 8,
          seen: strong ? new Set() : null,
        });
      if (strong && !this.fist) {
        this.fist = 0.85;
        this.shots.add({
          enemy: false,
          x: p.x,
          y: p.y - 18,
          vx: 0,
          vy: -620,
          r: 54,
          seen: new Set(),
        });
      }
      audio.play('shield');
    }
    if ((this.nextEnemy -= dt) <= 0) {
      if(this.enemies.length<12)this.spawn(pick(Object.keys(foes),this.random));
      this.nextEnemy = this.plan.spawnEvery;
    }
    if (
      (this.nextHead -= dt) <= 0 && this.reinforcements>0 && this.chains.length<14 &&
      this.chains.some((c) => c.parts[0].j >= 17)
    ) {
      this.nextHead = 8;
      this.reinforcements--;const left = this.random() < 0.5;
      this.chain(left ? 0 : 17, 22, left ? 1 : -1, 1);
    }
    for (const bucket of this.grid) bucket.length = 0;
    for (const c of this.chains) {
      this.move(c);
      if (c.delay <= 0) for (const b of c.parts) this.index(b);
    }
    for (const o of this.enemies)
      if (o.hp) {
        this.enemy(o);
        this.index(o);
      }
    for (const o of this.plants.values()) this.index(o);
    for (const s of this.shots.items) if (s.live) this.projectile(s);
    for (const o of this.loot.items) if (o.live) this.collect(o);
    for (const o of this.fx.items)
      if (o.live) {
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.live = (o.ttl -= dt) > 0;
      }
    for (let i = this.enemies.length - 1; i >= 0; i--)
      if (!this.enemies[i].hp) this.enemies.splice(i, 1);
    if (!this.chains.length && !this.boss?.hp && this.mode === 'play')
      this.clear();
  }
}

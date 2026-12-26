// Start with npm test. Requires Playwright and a local Chromium installation.
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const server = createServer((req, res) => {
  let url = req.url.split('?')[0];
  const file = path.resolve(root, '.' + (url === '/' ? '/index.html' : url));
  if (
    !file.startsWith(root + path.sep) ||
    !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'Content-Type',
    {
      '.js': 'text/javascript',
      '.html': 'text/html',
      '.webp': 'image/webp',
      '.ogg': 'audio/ogg',
      '.woff2': 'font/woff2',
    }[path.extname(file)] || 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 640 },
      hasTouch: true,
      locale: 'tr-TR',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (req) => {
      if (
        !req.url().startsWith('http://127.0.0.1:') &&
        !req.url().startsWith('data:')
      )
        errors.push(req.url());
    });
    await page.goto('http://127.0.0.1:' + server.address().port + '/?smoke');
    await page.waitForFunction(
      () => window.bugs && !document.querySelector('#load'),
    );
    const frame = () =>
      page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r(true))),
          ),
      );
    await frame();
    if (process.env.PREVIEW) await page.screenshot({ path: '/tmp/menu.jpg' });
    await page.keyboard.press('Enter');
    await page.keyboard.down('Space');
    await page.waitForFunction(
      () => bugs.w.shots.items.filter((s) => s.live).length > 1,
    );
    await page.keyboard.up('Space');
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: 98, y: 585, id: 1 },
        { x: 298, y: 585, id: 2 },
      ],
    });
    await page.waitForFunction(() => bugs.w.p.x > 425 && bugs.w.fire > 0);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await page.waitForFunction(() => bugs.w.round > 3);
    if (process.env.PREVIEW) await page.screenshot({ path: '/tmp/game.jpg' });
    await page.evaluate(() => {
      const { w, ads } = bugs;
      const check = (value, msg) => {
        if (!value) throw Error(msg);
      };
      w.start();
      w.plants.clear();
      w.chains = [];
      let chain = w.chain(10, 3, 1, 8);
      const part = chain.parts[3];
      w.shots.add({
        x: part.x,
        y: part.y + 8,
        r: 8,
        vx: 0,
        vy: -480,
        enemy: false,
        seen: null,
      });
      const step = () => w.step({ turn: 0, thrust: 0 });
      step();
      check(
        w.chains.length === 2 &&
          chain.parts.length === 3 &&
          w.chains[1].parts.length === 4,
        'split',
      );
      const plant = w.plants.get(7 + 18 * 3);
      check(plant?.hp === 4, 'plant');
      for (let i = 0; i < 20; i++) step();
      check(chain.dir === 1 && w.chains[1].dir === -1, 'independent movement');
      for (let i = 3; i >= 0; i--) {
        w.damage(plant);
        check(plant.hp === i, 'damage');
      }
      check(!w.plants.has(61), 'plant removal');
      w.plant(12, 3).poison = true;
      for (let i = 0; i < 40; i++) step();
      check(
        chain.dive && chain.parts[0].i === 11 && chain.parts[0].j >= 5,
        'poison',
      );
      w.collect({ ...w.p, type: 'spinach' });
      check(w.power.spinach === 8, 'spinach timer');
      w.collect({ ...w.p, type: 'triple' });
      w.step({ turn: 0, thrust: 0, fire: true });
      check(
        w.shots.items.filter((s) => s.live && s.seen).length === 4,
        'triple piercing + fist',
      );
      w.award(12000);
      check(w.lives === 4, 'extra life');
      for (const [n, type] of [
        [5, 'queen'],
        [10, 'mother'],
        [15, 'robot'],
      ]) {
        w.stage(n);
        const b = w.boss;
        check(b.type === type, 'boss type');
        b.wait = 0;
        const count = w.chains.length;
        step();
        if (n === 5) {
          check(w.chains.length === count + 1, 'brood');
          for (let i = 0; i < 8; i++) {
            b.wait = 0;
            step();
          }
          check(b.broods === 0 && w.chains.length === count + 5, 'brood limit');
        }
        if (n === 10) {
          w.damage(b);
          check(b.armor === 17 && b.hp === b.max && b.charge > 0, 'armor');
        }
        if (n === 15)
          check(
            w.shots.items.some((x) => x.live && x.enemy),
            'sweep',
          );
        while (b.hp) w.damage(b);
        w.chains = [];
        step();
        check(w.mode === 'clear', 'boss clear');
      }
      w.start();
      w.stage(3);
      w.chains = [];
      const damaged = w.plant(1, 19);
      damaged.hp = 2;
      step();
      check(damaged.hp === 4 && w.score === 50, 'repair');
      window.before = w.profile.gold + w.earned;
      window.transitions = 0;
      const show = ads.maybeInterstitial.bind(ads);
      ads.maybeInterstitial = () => {
        window.transitions++;
        return show();
      };
    });
    await frame();
    await page.touchscreen.tap(180, 419);
    await page.waitForFunction(() => bugs.w.n === 4);
    assert(
      await page.evaluate(
        () => transitions === 1 && bugs.w.profile.gold === before,
      ),
    );
    await page.evaluate(() => {
      bugs.w.lives = 1;
      bugs.w.immune = 0;
      bugs.w.power = {};
      bugs.w.hurt();
    });
    await frame();
    await page.touchscreen.tap(180, 334);
    await page.waitForFunction(() => bugs.w.mode === 'play' && bugs.w.used);
    assert(await page.evaluate(() => bugs.w.lives === 1 && bugs.w.immune > 0));
    assert.deepEqual(errors, []);
    console.log(
      'PASS Chromium, rapid fire, multitouch, split, obstacle, poison, extra life, 3 bosses, repair, interstitial cadence, double gold and revive',
    );
  } finally {
    await browser.close();
  }
}
server.listen(0, '127.0.0.1', () =>
  test()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => server.close()),
);

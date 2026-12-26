import sharp from 'sharp';
import { openSync } from 'fontkit';
import { writeFile } from 'node:fs/promises';
const root = 'assets/src/',
  frames = {},
  atlas = [],
  cuts = {};
async function add(name, input) {
  const { data, info } = await sharp(input)
    .trim({ threshold: 32 })
    .resize(188, 188, { fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = (atlas.length % 8) * 192 + 2,
    top = Math.floor(atlas.length / 8) * 192 + 2;
  frames[name] = ['atlas', left, top, info.width, info.height];
  atlas.push({ input: data, left, top });
  cuts[name] = await sharp(input).trim({ threshold: 32 }).png().toBuffer();
}
async function sheet(file, names, xs, ys, inset = 0) {
  const n = xs.length - 1;
  for (const [k, name] of names.split(' ').entries()) {
    const i = k % n,
      j = Math.floor(k / n);
    const data = await sharp(root + file + '.png')
      .extract({
        left: xs[i] + inset,
        top: ys[j] + inset,
        width: xs[i + 1] - xs[i] - 2 * inset,
        height: ys[j + 1] - ys[j] - 2 * inset,
      })
      .png()
      .toBuffer();
    await add(name, data);
  }
}
const grid = [0, 314, 627, 941, 1254];
await sheet(
  'bugs',
  'rubyHead ruby seaHead sea sunHead sun crab fly snail queen mother robot spinach triple shield magnet',
  grid,
  grid,
  6,
);
await sheet(
  'plants',
  'leaf4 leaf3 leaf2 leaf1 cabbage4 cabbage3 cabbage2 cabbage1 shell4 shell3 shell2 shell1 coin blast fist poison',
  [0, 319, 628, 946, 1254],
  [0, 300, 620, 919, 1254],
);
await sheet('hero', 'walk0 walk1 shoot hurt', [0, 627, 1254], [0, 585, 1254]);
for (const [prefix, hue] of [
  ['red', 135],
  ['blue', -38],
  ['strong', 62],
]) {
  for (const k of ['walk0', 'walk1', 'shoot', 'hurt']) {
    const { data, info } = await sharp(cuts[k])
      .raw()
      .toBuffer({ resolveWithObject: true });
    const recolor = await sharp(cuts[k])
      .modulate({ hue, saturation: 1.4 })
      .raw()
      .toBuffer();
    for (let i = 0; i < data.length; i += 4)
      if (data[i + 2] > data[i] * 1.3 && data[i + 2] > data[i + 1] * 1.1)
        data.set(recolor.subarray(i, i + 3), i);
    await add(prefix + k, await sharp(data, { raw: info }).png().toBuffer());
  }
}
// Generated alpha source: 3 distinct costumes × 4 gameplay poses, gutters measured
// around the actual artwork, retaining all original atlas frame positions.
await sheet('costumes',
  'captainwalk0 captainwalk1 captainshoot captainhurt engineerwalk0 engineerwalk1 engineershoot engineerhurt admiralwalk0 admiralwalk1 admiralshoot admiralhurt',
  [0, 345, 700, 1065, 1448], [0, 364, 720, 1086]);
await sheet('ui','uiChest uiGift uiAd uiSpeaker uiMute uiGlobe uiPause uiFull uiSkill',[0,423,826,1254],[0,424,823,1254]);
await sharp({
  create: { width: 1536, height: Math.ceil(atlas.length/8)*192, channels: 4, background: '#00000000' },
})
  .composite(atlas)
  .webp({ quality: 94 })
  .toFile('assets/atlas.webp');
await writeFile(
  'js/atlas.js',
  'export default ' + JSON.stringify(frames, null, 2) + ';\n',
);
async function layer(name, size, left, top, flip = false) {
  return {
    input: await sharp(cuts[name])
      .resize(size, size, { fit: 'inside' })
      .flop(flip)
      .png()
      .toBuffer(),
    left,
    top,
  };
}
await sharp({
  create: { width: 512, height: 512, channels: 4, background: '#00000000' },
})
  .composite([
    await layer('walk0', 500, 18, 6),
    await layer('rubyHead', 245, 265, 254, true),
  ])
  .png()
  .toFile('assets/icon.png');
await sharp(root + 'garden.png')
  .resize(720, 1280)
  .webp({ quality: 91 })
  .toFile('assets/garden.webp');
const font = openSync('assets/lilita-one-latin-400-normal.woff2');
function title(word, y, width, fill) {
  let x = 0;
  const paths = font
    .layout(word)
    .glyphs.map((g) => {
      const path =
        '<path transform="translate(' + x + ' 0)" d="' + g.path.toSVG() + '"/>';
      x += g.advanceWidth;
      return path;
    })
    .join('');
  const s = width / x;
  return [
    [13, 154, '#080e27'],
    [10, 82, '#bd361a'],
    [0, 72, '#14132d'],
    [0, 0, fill],
  ]
    .map(
      ([dy, stroke, color]) =>
        `<g transform="translate(${360 - width / 2} ${y + dy}) scale(${s} ${-s})" fill="${color}" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round">${paths}</g>`,
    )
    .join('');
}
const label = Buffer.from(
  `<svg width="720" height="1280" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="a" x2="0" y2="1"><stop offset=".48" stop-color="#031b24" stop-opacity="0"/><stop offset=".71" stop-color="#031b24" stop-opacity=".89"/></linearGradient></defs><path fill="url(#a)" d="M0 0H720V1280H0Z"/><g transform="rotate(-5 360 180)">${title('POPEYE', 185, 456, '#fff3d3')}${title('BUGS', 317, 394, '#ffbc21')}</g></svg>`,
);
await sharp('assets/garden.webp')
  .composite([
    await layer('leaf4', 230, 0, 590),
    await layer('cabbage4', 232, 490, 593),
    await layer('walk0', 485, 75, 315),
    await layer('rubyHead', 255, 422, 358, true),
    await layer('sun', 117, 510, 563),
    await layer('sea', 95, 10, 345),
    { input: label },
  ])
  .webp({ quality: 94 })
  .toFile('assets/cover.webp');
for (const theme of ['rain', 'night', 'pier'])
  await sharp('assets/src/' + theme + '.png')
    .resize(720, 1280)
    .webp({ quality: 90 })
    .toFile('assets/' + theme + '.webp');

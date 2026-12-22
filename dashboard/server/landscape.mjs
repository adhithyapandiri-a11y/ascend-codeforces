import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
const w = 600,
  h = 140,
  img = new PNG({ width: w, height: h });
let seed = 909;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function px(x, y, c) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  img.data.writeUInt32BE(c * 256 + 255, 4 * (x + y * w));
}
function rect(x, y, W, H, c) {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) px(x + i, y + j, c);
}
function blend(a, b, t) {
  return [16, 8, 0].reduce(
    (n, i) =>
      n + (Math.round(((a >> i) & 255) * (1 - t) + ((b >> i) & 255) * t) << i),
    0,
  );
}
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const d = Math.hypot(x - 398, y - 58);
    let sky = blend(0x703646, 0xff7042, Math.min(y / 46, 1));
    if (y > 46) sky = blend(0xff7042, 0xffdb83, Math.min(1, (y - 46) / 43));
    px(
      x,
      y,
      d < 25
        ? blend(0xfff4b6, 0xffcd67, (y - 32) / 51)
        : blend(sky, 0xffad4b, Math.pow(Math.max(0, 1 - d / 126), 2)),
    );
  }
for (let i = 0; i < 56; i++) {
  let x = 230 + rand() * 390,
    y = rand() * 74,
    l = rand() * 46 + 4;
  if (Math.abs(x - 393) < 38 && y < 62) continue;
  const c = y > 45 ? 0xffb45b : y > 20 ? 0xff8753 : 0xc85645;
  for (let j = 0; j < 6; j++)
    rect(
      x + rand() * l,
      y + rand() * 4,
      l * rand(),
      1 + Math.floor(rand() * 2),
      c,
    );
  rect(x - 6, y + 6, l, 1, c);
}
for (let [x, y] of [
  [351, 39],
  [361, 35],
  [368, 42],
  [451, 23],
]) {
  for (let i = -3; i <= 3; i++)
    px(x + i, y - Math.round(Math.abs(i) / 2), 0x622e33);
  px(x, y + 1, 0x622e33);
}
function pine(x, y, H, c) {
  rect(x, y - H, 1, H, c);
  for (let i = 2; i < H * 0.9; i++) {
    const s = i * 0.205 * (0.65 + rand() * 0.5);
    for (let j = -s; j <= s; j++)
      px(Math.round(x + j), y - H + i + Math.abs(j) * 0.56, c);
  }
}
function range(nodes, c, lit, rough, trees = 0) {
  let n = 1,
    r = 0,
    shine = 0;
  for (let x = 0; x < w; x++) {
    while (x > nodes[n][0]) n++;
    let [a, b] = nodes[n - 1],
      [d, e] = nodes[n],
      s = (e - b) / (d - a);
    r = r * 0.88 + (rand() - 0.5) * rough;
    const y = Math.round(b + s * (x - a) + r);
    rect(x, y, 1, h - y, c);
    shine = Math.max(0, shine * 0.82 + (rand() - 0.45) * 5);
    let depth = (x < 398 ? s : -s) * 7 + shine + rand() * 3;
    for (let j = 0; j < depth; j++) if (rand() > 0.12) px(x, y + j, lit);
    if (trees && rand() < 0.26) pine(x, y + 2, 2 + rand() * trees, c);
  }
}
range(
  [
    [0, 50],
    [255, 43],
    [320, 69],
    [350, 53],
    [375, 70],
    [394, 67],
    [423, 73],
    [466, 40],
    [500, 69],
    [600, 39],
  ],
  0xdf5d3a,
  0xff9f4f,
  3,
);
range(
  [
    [0, 60],
    [232, 49],
    [282, 72],
    [308, 55],
    [320, 62],
    [342, 46],
    [368, 80],
    [387, 86],
    [418, 78],
    [437, 55],
    [456, 66],
    [492, 37],
    [537, 64],
    [600, 31],
  ],
  0x9b3d37,
  0xf5743d,
  3.2,
);
range(
  [
    [0, 74],
    [241, 44],
    [287, 84],
    [321, 70],
    [354, 88],
    [390, 99],
    [439, 82],
    [484, 68],
    [600, 66],
  ],
  0x652e35,
  0xb74531,
  1.8,
  2,
);
rect(280, 96, 243, 42, 0xeb6b3d);
for (let i = 0; i < 560; i++)
  rect(
    280 + rand() * 225,
    96 + rand() * 29,
    rand() * 14,
    1,
    rand() > 0.5 ? 0xff9852 : 0xbf5032,
  );
for (let i = 0; i < 70; i++)
  rect(389 + rand() * 22, 96 + rand() * 25, rand() * 12, 1, 0xffcb66);
range(
  [
    [0, 87],
    [260, 61],
    [306, 84],
    [347, 99],
    [385, 108],
    [397, 123],
    [464, 82],
    [600, 64],
  ],
  0x402232,
  0x773334,
  1.1,
  6,
);
range(
  [
    [0, 120],
    [284, 90],
    [332, 111],
    [390, 130],
    [407, 141],
    [444, 100],
    [471, 84],
    [481, 65],
    [496, 63],
    [513, 80],
    [546, 95],
    [600, 64],
  ],
  0x241c27,
  0x5e2a2c,
  2.6,
);
range(
  [
    [0, 80],
    [265, 99],
    [308, 116],
    [364, 136],
    [410, 154],
    [474, 115],
    [530, 108],
    [600, 67],
  ],
  0x171620,
  0x291d26,
  1.4,
  16,
);
for (let [x, y, H] of [
  [270, 112, 81],
  [299, 129, 58],
  [320, 137, 47],
  [342, 140, 34],
  [566, 131, 82],
  [590, 103, 86],
  [544, 130, 61],
  [528, 137, 43],
  [505, 144, 35],
  [461, 151, 36],
])
  pine(x, y, H, 0x14141b);
rect(490, 26, 2, 40, 0x321922);
for (let j = 0; j < 15; j++)
  for (let i = 0; i < 27 - j * 0.45; i++)
    px(492 + i, 27 + j + 2 * Math.sin(i / 5), i < 11 ? 0xff5816 : 0xd82e19);
rect(490, 26, 1, 34, 0xffbc6a);
rect(489, 24, 3, 3, 0x392025);
writeFileSync("public/ridge.png", PNG.sync.write(img));

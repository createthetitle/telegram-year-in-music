'use strict';
const W = 402,
  H = 874,
  M = W / 2,
  TAU = 2 * Math.PI,
  { sin, cos, pow, abs, min, max, round, floor } = Math;
const ink = '#101116',
  white = '#ffffff',
  accent = '#008aff';
const view = document.getElementById('view'),
  main = view.getContext('2d', { alpha: false });
let c = main,
  data = sampleRecap,
  images = {},
  stickers = {};
async function loadStickers() {
  await Promise.all(
    Object.entries(resources.animations).map(async ([key, data]) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = key === 'note' ? 192 : 768;
      const player = lottie.loadAnimation({
        renderer: 'canvas',
        loop: true,
        autoplay: false,
        animationData: data,
        rendererSettings: { context: canvas.getContext('2d'), clearCanvas: true },
      });
      if (!player.isLoaded) await new Promise((resolve) => player.addEventListener('DOMLoaded', resolve));
      stickers[key] = { canvas, player, fps: data.fr };
    }),
  );
}
function drawSticker(key, t, x, y, size) {
  const { canvas, player, fps } = stickers[key];
  player.goToAndStop((max(0, t) * fps) % player.totalFrames, true);
  c.drawImage(canvas, x - size / 2, y - size / 2, size, size);
}
const clamp = (x) => min(1, max(0, x)),
  lerp = (a, b, k) => a + (b - a) * k,
  ease = (x) => 1 - pow(1 - clamp(x), 4),
  smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  enter = (t, d = 0, l = 0.58) => ease((t - d) / l),
  pop = (x) => {
    x = clamp(x) - 1;
    return 1 + 2.2 * x * x * x + 1.2 * x * x;
  };
function layer(w, h, r, draw) {
  const surface = document.createElement('canvas');
  surface.width = w * r;
  surface.height = h * r;
  const old = c;
  c = surface.getContext('2d');
  c.scale(r, r);
  draw();
  c = old;
  return surface;
}
function at(x, y, angle, s, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);
  draw();
  c.restore();
}
function fade(a, draw) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= clamp(a);
  draw();
  c.restore();
}
function gradient(g, colors) {
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
function linear(x, y, u, v, ...colors) {
  return gradient(c.createLinearGradient(x, y, u, v), colors);
}
function radial(x, y, r, ...colors) {
  return gradient(c.createRadialGradient(x, y, 0, x, y, r), colors);
}
function paint(color, width = 0) {
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function rect(x, y, w, h, r, col, width = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(col, width);
}
function clip(x, y, w, h, r, draw) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  draw();
  c.restore();
}
function dot(x, y, r, col, width = 0) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  paint(col, width);
}
function path(d, col, w = 0) {
  let p = new Path2D(d);
  if (w) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(p);
  } else {
    c.fillStyle = col;
    c.fill(p);
  }
}
function line(x, y, u, v, col, w) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  paint(col, w);
}
const nativeApple = /iPhone|Macintosh|iPad/.test(navigator.userAgent);
function txt(s, x, y, size, weight = 600, col = ink, align = 'center', tracking = -0.035, limit = 390) {
  c.save();
  c.translate(x, y);
  c.font = weight + ' ' + size + 'px -apple-system, BlinkMacSystemFont, Recap, sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = size * tracking + 'px';
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillStyle = col;
  let width = c.measureText(s).width;
  if (width > limit) c.scale(limit / width, 1);
  c.fillText(s, 0, 0);
  c.restore();
  return min(limit, width);
}
function shine(x, y, r, col, angle = 0) {
  at(x, y, angle, r / 20, () => path('M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20Z', col));
}
function imageAt(key, x, y, size) {
  c.drawImage(images[key], x - size / 2, y - size / 2, size, size);
}
function telegram(x, y, r) {
  clip(x - r, y - r, 2 * r, 2 * r, r, () => imageAt('telegram', x, y, 2 * r));
}
function status(color) {
  txt('9:41', 70, 37, 17, 650, color, 'center', -0.025);
  for (let i = 0; i < 4; i++) rect(293 + i * 4.6, 35 - 5 - i * 2.25, 3.5, 5 + i * 2.25, 1, color);
  at(324, 30, 0, 1, () => {
    path(
      'M-9 -3.5Q0 -12 9 -3.5L7 -1.3Q0 -7.9 -7 -1.3Z M-5.8 .1 Q0 -5.5 5.8 .1L3.8 2.2Q0 -1.4 -3.8 2.2Z M-2.65 3.45Q0 .65 2.65 3.45L.66 5.8Q0 6.4 -.66 5.8Z',
      color,
    );
  });
  rect(340, 23.5, 24, 12, 3.6, color + '77', 1);
  rect(342, 25.5, 20, 8, 2, color);
  rect(365.5, 27.5, 1.5, 4, 1, color + '80');
}
function island() {
  rect(138, 11, 126, 36, 20, '#030304');
  dot(246, 29, 7, '#0c0c10');
  dot(246, 29, 5, radial(247, 27, 6, '#23254a', '#101126', '#05050a'));
  dot(247, 27, 1.2, '#2e3261');
  rect(160, 20, 54, 18, 10, '#000');
}
let bezel;
function buildBezel() {
  bezel = layer(446, 916, 3, () => {
    c.translate(22, 21);
    for (let [x, y, h] of [
      [-16, 153, 33],
      [-16, 222, 65],
      [-16, 301, 65],
      [412, 242, 99],
      [412, 581, 84],
    ]) {
      rect(
        x,
        y,
        6,
        h,
        3,
        linear(x, y, x, y + h, '#59575a', '#fff', '#a09d9e', '#b5b3b0', '#605e66', '#f5f4f4', '#57555a'),
      );
    }
    const rim = (a, col) => rect(-a, -a, W + a * 2, H + a * 2, 60 + a, col);
    rim(14, '#3c3942');
    rim(
      13.5,
      linear(
        0,
        -14,
        0,
        H + 14,
        '#f7f5f3',
        '#706c75',
        '#dfd9d7',
        '#f7f1e8',
        '#a29e9b',
        '#f9f6f5',
        '#938e8e',
        '#fff',
        '#6a676d',
      ),
    );
    rim(
      12.1,
      linear(-14, 0, 416, 0, '#4e4c53', '#fffcf6', '#a4a1a4', '#605d66', '#f9f4eb', '#b1aeb3', '#403e48'),
    );
    for (let [x, y] of [
      [60, 60],
      [342, 60],
      [60, 814],
      [342, 814],
    ]) {
      let g = c.createConicGradient(0, x, y);
      gradient(g, [
        '#909099',
        '#fff',
        '#757379',
        '#413f45',
        '#dfdfdb',
        '#ffffff',
        '#88868c',
        '#444249',
        '#dedcd8',
        '#fff',
        '#87828a',
        '#f7f6f2',
        '#909099',
      ]);
      clip(x - 74, y - 74, 148, 148, 0, () => {
        dot(x, y, 72.5, g, 2.5);
        dot(x, y, 71, g, 1.2);
      });
    }
    for (let x of [-13.8, 410]) for (let y of [87, 783]) rect(x, y, 5.6, 5, 0, '#75737a');
    rim(10.6, '#211f25');
    rim(9.8, '#67656a');
    rim(9, '#030306');
    rim(1, '#0b0b0e');
    rect(152, -8.4, 98, 3.1, 2, '#161618');
    rect(155, -8.4, 92, 2, 1, '#29272b');
  });
}

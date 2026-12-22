const palettes = [
  ['#1251b3', '#31caff', '#715bfa', '#052651'],
  ['#1346a5', '#0ce0dd', '#219fff', '#052c50'],
  ['#362a99', '#a890ff', '#f66bba', '#221444'],
  ['#31227b', '#a572ed', '#536fff', '#16163f'],
  ['#1e4899', '#17cfc1', '#68a0fa', '#0b304f'],
  ['#143887', '#5dbdff', '#5752ee', '#061f4d'],
  ['#1d48ab', '#35cdff', '#917aff', '#041c48'],
];
const portraits = ['tylericon', 'pinkpantheressicon', 'labrinth', 'charlixcxicon', 'tameimpala'];
const num = (n) => n.toLocaleString('en-US'),
  soft = '#ecf4ffed';
const skies = [];
function makeSky(i) {
  if (skies[i]) return skies[i];
  const [a, b, d, e] = palettes[i];
  return (skies[i] = layer(450, 940, 2, () => {
    rect(0, 0, 450, 940, 0, linear(70, 20, 360, 850, a, e));
    rect(0, 0, 450, 940, 0, radial(12, 193, 448, b + 'ce', b + '00'));
    rect(0, 0, 450, 940, 0, radial(434, 366, 440, d + 'ca', d + '00'));
    rect(0, 0, 450, 940, 0, radial(18, 837, 404, b + '58', b + '00'));
    rect(0, 0, 450, 940, 0, linear(0, 0, 0, 940, '#00153347', '#00153300', '#020b280e', '#020b2842'));
  }));
}
function sky(i, t) {
  c.drawImage(makeSky(i), -24 + 17 * sin(t * 0.69), -33 + 19 * sin(t * 0.48 + 1), 450, 940);
  // Subtle light drifting in the background of the story.
  for (let k = 0; k < 34; k++) {
    const x = (k * 127.237 + 46) % 405,
      y = ((k * 263.12 + 27) % 871) - 7 * t;
    const r = 0.5 + 1.1 * abs(cos(2.68 * k));
    fade(0.06 + 0.13 * pow(sin(t * 1.5 + k), 2), () =>
      dot(x + 7 * sin(k + t * 0.86), (y + 874) % 874, r, white),
    );
  }
}
function glass(x, y, w, h, r) {
  rect(x, y, w, h, r, linear(x, y, x + w * 0.18, y + h, '#ffffff3c', '#ffffff18'));
  rect(
    x + 0.4,
    y + 0.4,
    w - 0.8,
    h - 0.8,
    r,
    linear(x, y, x + w * 0.4, y + h, '#ffffff73', '#ffffff1f'),
    0.85,
  );
}
function reveal(t, delay, draw, dy = 22, duration = 0.66) {
  const u = clamp((t - delay) / duration);
  if (u === 0) return;
  if (u === 1) {
    draw();
    return;
  }
  const q = 1 - pow(1 - u, 3.4),
    alpha = smooth(u * 1.4),
    blur = 8 * (1 - q);
  c.save();
  c.translate(0, (1 - q) * dy);
  c.globalAlpha *= alpha;
  if ('filter' in c && blur > 0.15) {
    const factor = c.getTransform().a;
    c.filter = 'blur(' + max(0.1, blur * factor).toFixed(2) + 'px)';
    draw();
  } else if (!('filter' in c) && blur > 0.15) {
    for (let j = 0; j < 12; j++)
      fade(1 / 12, () => at((cos(j * 2.4) * blur * j) / 12, (sin(j * 2.4) * blur * j) / 12, 0, 1, draw));
  } else draw();
  c.restore();
}
function header(i, t, d, paused) {
  for (let j = 0; j < 7; j++) {
    const x = 11 + 55 * j;
    rect(x, 59, 50.5, 2.5, 1.25, '#ffffff55');
    let f = j < i ? 1 : j === i ? clamp(t / d) : 0;
    if (f) rect(x, 59, 50.5 * f, 2.5, 1.25, white);
  }
  telegram(32, 93, 18);
  txt('Telegram', 59, 90, 15, 660, white, 'left', -0.018);
  at(137, 84.5, 0, 1, () => {
    for (let a = 0; a < 12; a++) dot(5.4 * sin((a * TAU) / 12), 5.4 * cos((a * TAU) / 12), 1.92, '#fff');
    dot(0, 0, 6, '#fff');
    path('M-3 0L-1 2 3 -2', '#208ed8', 1.6);
  });
  txt('1 hour ago', 59, 107, 12.4, 430, '#ffffffce', 'left', -0.012);
  at(283, 93, 0, 1, () => {
    path('M-10 -3.6H-6L-.5 -8.5Q.5 -9 .5 -7V7Q.5 9 -.5 8.5L-6 3.6H-10Z', white);
    if (muted) path('M4 -3L10 3 M4 3L10 -3', white, 1.8);
    else path('M4 -4Q8 0 4 4M7 -7Q14 0 7 7', white, 1.8);
  });
  if (paused) path('M321 85L334 93 321 101Z', white);
  else for (let x of [320, 327]) rect(x, 85, 3.5, 16, 1.75, white);
  line(363, 85, 379, 101, white, 2.1);
  line(379, 85, 363, 101, white, 2.1);
}
function equalizer(i, t, x, y, n, w, gap, h, col) {
  const vals = bands(i, t);
  for (let j = 0; j < n; j++) {
    let a = vals[(j * 3 + 1) % 8] / 100,
      level = (0.15 + 0.85 * a) * (0.62 + 0.38 * abs(sin(j * 2.3 + t * 3)));
    if (n > 12) level *= 0.2 + 0.8 * pow(sin((Math.PI * j) / (n - 1)), 0.62);
    let size = max(w, level * h);
    rect(x + (j - (n - 1) * 0.5) * (w + gap) - w / 2, y - size / 2, w, size, w / 2, col);
  }
}
const trackWidths = [266, 244, 210, 195, 201, 271, 210];
function trackLabel(i) {
  const song = score.pages[i];
  return song.artist + '  –  ' + song.title;
}
function nowPlaying(i, t) {
  const w = trackWidths[i];
  reveal(t, 0.31, () => {
    glass(M - w / 2, 766, w, 38, 20);
    equalizer(i, t, M - w / 2 + 23, 785, 5, 2.1, 1.6, 23, white);
    txt(trackLabel(i), M + 14, 790, 13.5, 545, white, 'center', -0.017, w - 54);
  }, 10, 0.52);
}

// Keep one glass surface when changing songs. Only the label rolls over.
// Fade both labels vertically inside the clipped pill as the width settles.
function switchTrack(old, i, t) {
  const p = smooth(t / 0.44);
  const w = lerp(trackWidths[old.i], trackWidths[i], p);
  const dir = old.i < i ? 1 : -1;
  glass(M - w / 2, 766, w, 38, 20);
  equalizer(i, t, M - w / 2 + 23, 785, 5, 2.1, 1.6, 23, white);
  clip(M - w / 2 + 40, 769, w - 51, 32, 0, () => {
    const move = (item, shift, opacity) => {
      fade(opacity, () => {
        if ('filter' in c && opacity < 0.96)
          c.filter = 'blur(' + (1 - opacity) * 2.3 * c.getTransform().a + 'px)';
        txt(trackLabel(item), M + 14, 790 + dir * shift, 13.5, 545, white, 'center', -0.017, w - 54);
      });
    };
    const away = smooth(t / 0.24), incoming = smooth((t - 0.12) / 0.32);
    move(old.i, -14 * away, 1 - away);
    move(i, 14 * (1 - incoming), incoming);
  });
}
function portrait(k, x, y, r) {
  clip(x - r, y - r, 2 * r, 2 * r, r, () => imageAt(portraits[k], x, y, r * 2));
  dot(x, y, r - 0.4, '#ffffff53', 0.9);
}
function halo(x, y, r, t) {
  for (let j = 0; j < 8; j++) {
    let a = j * 2.4 + 0.18 * sin(t + j),
      b = r + 9 * sin(t * 1.9 + j);
    fade(0.55 + 0.39 * cos(j + t * 2.5), () =>
      shine(x + b * cos(a), y + b * 0.71 * sin(a), j % 3 ? 3.4 : 7.7, white, a * 0.13),
    );
  }
}
function greeting(t) {
  let z = pop((t - 0.07) / 0.76);

  fade(enter(t, 0.1), () => {
    halo(M, 333, 128, t);
    at(M, 334, 0, z, () => drawSticker('hello', t, 0, 0, 224));
  });
  reveal(t, 0.31, () => txt('Hello, ' + data.name + '.', M, 518, 47, 754, white, 'center', -0.047, 350));
  reveal(t, 0.59, () => txt('This is your Year In Music.', M, 569, 23, 510, white, 'center', -0.025, 360));
  reveal(t, 0.8, () => txt("Let's take a look.", M, 599, 23, 505, white, 'center', -0.025));
}
// Precompute the teaser at very low resolution. Even without Canvas filters,
// no original portrait is drawn to the screen until the next story.
let obscured = [];
function buildHiddenPortraits() {
  obscured = portraits.map((key) => {
    let tiny = layer(4, 4, 1, () => {
      c.imageSmoothingQuality = 'high';
      c.drawImage(images[key], 0, 0, 4, 4);
    });
    return layer(192, 192, 1, () => {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      if ('filter' in c) c.filter = 'blur(32px)';
      c.drawImage(tiny, -40, -40, 272, 272);
      c.filter = 'none';
      rect(0, 0, 192, 192, 0, linear(0, 0, 165, 190, '#9ad9ff61', '#19275499'));
    });
  });
}
function mysteryPortrait(j, step, r) {
  clip(-r, -r, r * 2, r * 2, r, () => c.drawImage(obscured[j], -r, -r, 2 * r, 2 * r));
  dot(0, 0, r - 1, linear(0, -r, 0, r, '#ffffffec', '#cce5ffac'), 2);
  const size = r * 1.08;
  c.save();
  c.shadowColor = '#06133240';
  c.shadowBlur = 6;
  txt('?', Math.sign(step) * (step === 0 ? 0 : 8), size * 0.36, size, 680, white);
  c.restore();
}
// Reconstruct the teaser at the actual playhead, including early taps.
function artistPose(j, t, priorTime) {
  const step = j - 2, order = [3, 1, 0, 2, 4][j];
  const intro = enter(priorTime, 0.035, 0.68);
  const spread = enter(priorTime, 0.05 + order * 0.075, 0.59);
  const drift = 3 * cos((priorTime + t) * 2.4);
  const scale = 0.8 + 0.2 * intro;
  const x0 = M + step * 62 * spread * scale;
  const y0 = 285 + 24 * (1 - intro) + drift + scale * (abs(step) * 7 + 12 * (1 - spread));
  // Quintic easing starts and ends with zero acceleration. The longer
  // paths settle last, so the column unfolds from the top down.
  const u = clamp(t / (0.77 + 0.0675 * j));
  const p = u * u * u * (10 + u * (6 * u - 15));
  const arc = 4 * p * (1 - p);
  const r0 = (55 - abs(step) * 7) * scale * spread;
  return {
    x: lerp(x0, 101, p) + (4 + 8.5 * j) * arc,
    y: lerp(y0, 331 + 83 * j, p) + 10 * j * arc,
    r: lerp(r0, 29.5, smooth(t / (0.66 + j * 0.05))),
    alpha: lerp(intro * spread, 1, smooth(t / 0.35))
  };
}

// A short virtual shutter integrates the changing position and radius,
// without smearing text, the background, or a stationary portrait.
const shutter = 0.042;
let stampCanvas, exposureCanvas;
function drawMovingArtist(j, t, priorTime, paintFace) {
  const pose = dt => artistPose(j, max(0, t + dt), priorTime);
  const a = pose(-shutter / 2), b = pose(shutter / 2), m = pose(0);
  // A fast swipe can interrupt a teaser before its outer circles exist.
  // Wait until there is room for the inset border before drawing them.
  if (m.r <= 1 || m.alpha <= 0) return;
  const travel = Math.hypot(b.x - a.x, b.y - a.y) + abs(b.r - a.r);
  if (travel < 0.55 || m.r < 5) {
    fade(m.alpha, () => at(m.x, m.y, 0, 1, () => paintFace(m.r)));
    return;
  }
  stampCanvas ??= layer(120, 120, 2, () => {});
  exposureCanvas ??= layer(160, 160, 2, () => {});
  const mainContext = c;
  c = stampCanvas.getContext('2d');
  c.clearRect(0, 0, 120, 120);
  at(60, 60, 0, 1, () => paintFace(m.r));
  c = mainContext;

  const dst = exposureCanvas.getContext('2d');
  dst.clearRect(0, 0, 160, 160);
  dst.save();
  dst.globalCompositeOperation = 'lighter';
  // A cosine window softens the ends of the trail. Quantize cumulative
  // weights so the centre of an opaque sprite stays opaque in 8-bit Canvas.
  const n = min(29, max(5, 2 * Math.ceil(travel * 0.4) + 1));
  let prev = 0;
  for (let k = 0; k < n; k++) {
    const f = (k + 1) / n;
    const total = round(255 * (f - 0.7 * sin(TAU * f) / TAU));
    dst.globalAlpha = (total - prev) / 255;
    prev = total;
    const v = pose(shutter * ((k + 0.5) / n - 0.5));
    const half = 60 * v.r / m.r;
    dst.drawImage(stampCanvas, 80 + v.x - m.x - half, 80 + v.y - m.y - half, 2 * half, 2 * half);
  }
  dst.restore();
  fade(m.alpha, () => c.drawImage(exposureCanvas, m.x - 80, m.y - 80, 160, 160));
}

function revealArtists(t, priorTime) {
  for (const j of [4, 0, 3, 1, 2]) {
    const show = smooth((t - 0.35 - j * 0.105) / 0.36);
    drawMovingArtist(j, t, priorTime, r => {
      if (show > 0) portrait(j, 0, 0, r);
      if (show < 1) fade(1 - show, () => mysteryPortrait(j, j - 2, r));
      const glint = clamp((t - 0.64 - j * 0.105) / 0.39);
      if (glint > 0 && glint < 1)
        shine(r * 0.78, -r * 0.7, 8.5 * sin(Math.PI * glint), white, glint * 0.7);
    });
  }
}
function stat(i, t, showTeaser = true) {
  let a = enter(t, 0.035, 0.68);
  fade(a, () =>
    at(M, 285 + 24 * (1 - a) + 3 * cos(t * 2.4), 0, 0.8 + 0.2 * a, () => {
      if (i === 1) {
        halo(0, 0, 115, t);
        drawSticker('minutes', t, 0, 0, 196);
      } else if (i === 2) {
        halo(0, 0, 119, t);
        drawSticker('songs', t, 0, 0, 198);
      } else if (showTeaser) {
        for (let j of [4, 3, 2, 1, 0]) {
          const step = [0, -1, 1, -2, 2][j],
            p = enter(t, 0.05 + j * 0.075, 0.59);
          fade(p, () =>
            at(step * 62 * p, abs(step) * 7 + 12 * (1 - p), 0, p, () => {
              let r = 55 - abs(step) * 7;
              mysteryPortrait(step + 2, step, r);
            }),
          );
        }
      }
    }),
  );
  reveal(t, 0.145, () =>
    txt(i === 4 ? 'You listened to' : "You've listened to", M, 429, 25, 545, soft, 'center', -0.025),
  );
  let count = [0, data.minutes, data.songCount, 0, data.artistCount][i];
  reveal(
    t,
    0.3,
    () => {
      const size = i === 1 ? 96 : 107;
      txt(num(count), M, 529, size, 760, white, 'center', -0.052, 350);
    },
    30,
    0.76,
  );
  reveal(t, 0.47, () =>
    txt(i === 1 ? 'minutes.' : i === 2 ? 'songs.' : 'artists.', M, 591, 42, 650, white, 'center', -0.046),
  );
  const lines =
    i === 1
      ? ["That's " + Math.round(data.minutes / 1440) + ' days. Wow.']
      : i === 2
        ? ['But these 5 songs really', 'touched your soul.']
        : ['But your top 5 are amazing.'];
  lines.forEach((line, j) =>
    reveal(t, 0.87 + j * 0.14, () => txt(line, M, 652 + j * 28, 21, 480, soft, 'center', -0.018, 355)),
  );
}
function ranking(i, t, showPortraits = true) {
  const songs = i === 3;
  reveal(t, 0.05, () => equalizer(i, t, M, 183, 25, 4, 3.1, 58, '#deefff'), 12);
  reveal(t, 0.16, () =>
    txt(
      songs ? 'Your top 5 songs:' : 'Your top 5 artists.',
      M,
      251,
      36.5,
      735,
      white,
      'center',
      -0.043,
      355,
    ),
  );
  for (let j = 0; j < 5; j++) {
    let y = 331 + j * 83;
    reveal(
      t,
      songs ? 0.29 + j * 0.14 : 0.59 + j * 0.105,
      () => {
        txt(j + 1, 43, y + 8, 23, 600, '#e0efffe6');
        if (songs) {
          txt(data.songs[j][0], 80, y - 1, 23, 690, white, 'left', -0.027, 284);
          txt(data.songs[j][1], 81, y + 23, 17, 450, '#e5eeffdb', 'left', -0.014, 280);
          if (j === 0) equalizer(i, t, 345, y, 5, 3.5, 3.2, 35, '#fff');
        } else {
          if (showPortraits) portrait(j, 101, y, 29.5);
          txt(data.artists[j], 149, y + 8, 21.8, 646, white, 'left', -0.028, 235);
        }
        if (j < 4) line(songs ? 81 : 148, y + 43, 367, y + 43, '#ffffff32', 0.78);
      },
      22,
      0.63,
    );
  }
}
function shareIcon(x, y) {
  glass(x - 27, y - 27, 54, 54, 27);
  at(x, y, 0, 0.94, () =>
    path(
      'M-13 10C-12 -1 -8 -6 1 -7L1 -13Q1 -15 3 -13L15 -2Q16 -1 15 0L3 11Q1 13 1 11V5Q-7 4 -12 11Q-14 13 -13 10',
      white,
    ),
  );
}
function summary(t, exporting = false) {
  reveal(t, 0.07, () => equalizer(6, t, M, 183, 37, 4, 2.8, 63, '#dcfaff'), 15);
  reveal(t, 0.21, () => txt('Year In Music', M, 257, 43, 735, white, 'center', -0.048));
  reveal(t, 0.32, () => txt(num(data.minutes), M, 367, 84, 745, white, 'center', -0.047, 330));
  reveal(t, 0.48, () => txt('Minutes listened', M, 415, 21.4, 535, soft, 'center', -0.022));
  const pos = [22, 209];
  for (let j = 0; j < 2; j++) {
    let x = pos[j];
    reveal(t, 0.52 + 0.12 * j, () =>
      txt(j ? 'Top Songs' : 'Top Artists', x, 486, 21.5, 680, white, 'left', -0.03),
    );
    for (let k = 0; k < 5; k++)
      reveal(
        t,
        0.64 + j * 0.08 + 0.081 * k,
        () => {
          let y = 530 + 39 * k;
          txt(k + 1, x, y, 15.5, 570, '#cddef7', 'left');
          txt(
            j ? data.songs[k][0] : data.artists[k],
            x + 19,
            y,
            17.3,
            575,
            white,
            'left',
            -0.02,
            j ? 159 : 163,
          );
        },
        16,
        0.56,
      );
  }
  reveal(t, 0.96, () => {
    line(23, 736, 379, 736, '#ffffff4a', 0.85);
    telegram(45, 792, 20);
    txt('Telegram', 72, 799, 20.5, 665, white, 'left', -0.022);
    if (!exporting) shareIcon(347, 792);
    else txt(data.name, 377, 799, 20.5, 575, white, 'right', -0.025, 190);
  });
}
function content(i, t, includeTrack = true) {
  if (i === 0) greeting(t);
  else if (i === 6) summary(t);
  else if (i === 3 || i === 5) ranking(i, t);
  else stat(i, t);
  if (includeTrack && i !== 6) nowPlaying(i, t);
}
function story(i, t, d, paused) {
  sky(i, t);
  content(i, t);
  header(i, t, d, paused);
}

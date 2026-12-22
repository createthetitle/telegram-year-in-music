let chatHead, chatRows, banner;
const contacts = {
  cat: ['cat_face', '#a4eaff', '#51bde9'],
  leila: ['butterfly', '#ade8ff', '#86a6ff'],
};
function avatar(key, x, y, r) {
  if (key === 'telegram') {
    telegram(x, y, r);
    return;
  }
  if (images[key]) {
    const img = images[key];
    // Both profile buttons use the same square around the kitten's face.
    const side = key === 'alice' ? 570 : key === 'mom' ? 368 : Math.min(img.naturalWidth, img.naturalHeight);
    const left = (img.naturalWidth - side) / 2,
      top = key === 'alice' ? 428 : (img.naturalHeight - side) * (key === 'trip' ? 0.81 : key === 'mom' ? 0.62 : 0.5);
    clip(x - r, y - r, 2 * r, 2 * r, r, () =>
      c.drawImage(img, left, top, side, side, x - r, y - r, 2 * r, 2 * r),
    );
    dot(x, y, r - 0.3, '#15152c1c', 0.6);
    return;
  }
  let [emoji, light, dark] = contacts[key];
  dot(x, y, r, linear(x, y - r, x, y + r, light, dark));
  clip(x - r, y - r, 2 * r, 2 * r, r, () => imageAt(emoji, x, y + r * 0.045, r * 1.86));
}
function pill(x, y, w, h, r = 25, col = '#ffffffdf') {
  c.save();
  c.shadowColor = '#2237521c';
  c.shadowBlur = 24;
  c.shadowOffsetY = 4;
  rect(x, y, w, h, r, col);
  c.restore();
  rect(x, y, w, h, r, '#ffffffee', 0.75);
}
function badge(x, y, n, color = accent, label = white) {
  dot(x, y, 9.8, color);
  txt(n, x, y + 4.5, 12.6, 530, label);
}
function buildChats() {
  chatHead = layer(W, 254, 4, () => {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.imageSmoothingQuality = 'high';
    rect(0, 0, W, 254, 0, linear(0, 0, 0, 254, '#f4f4f8', '#f0f0f5'));
    pill(15, 63, 54, 43);
    txt('Edit', 42, 90, 17, 480, '#101116');
    txt('Chats', M, 90, 17.5, 620, '#050506');
    pill(300, 63, 88, 43);
    path(
      'M321 74 A10 10 0 1 0 321 94 M325 75L327 76 M330 80L330 84 M329 88L327 91 M316 84H326 M321 79V89 M366 76H357Q354 76 354 79V90Q354 93 357 93H368Q371 93 371 90V83 M362 85L372 75 M374 73L374.1 73',
      '#101013',
      1.55,
    );
    const users = [
      ['My Story', 'alice'],
      ['16Bit Team', 'berry'],
      ['Telegram', 'telegram'],
      ['Dog', 'dog'],
      ['Pepe', 'frog'],
      ['Cat', 'cat'],
    ];
    users.forEach(([name, key], i) => {
      let x = 43 + 74.5 * i;
      if (i > 0) {
        c.save();
        if (i === 2 || i === 3) c.setLineDash(i === 2 ? [23.7, 3] : [41.65, 5]);
        dot(
          x,
          149,
          29.7,
          linear(x, 119, x, 178, i === 1 ? '#ff2d55' : '#00cb79', i === 1 ? '#f93265' : '#009bff'),
          2.25,
        );
        c.restore();
      }
      avatar(key, x, 149, 26.5);
      if (i === 0) {
        dot(x + 18, 168, 10.6, '#f7f8ff');
        dot(x + 18, 168, 9.1, accent);
        line(x + 13, 168, x + 23, 168, white, 1.75);
        line(x + 18, 163, x + 18, 173, white, 1.75);
      }
      if (i === 1) {
        rect(x - 14, 166, 28, 15, 7, '#fff');
        rect(x - 13, 167, 26, 13, 7, '#ff2555');
        txt('LIVE', x, 177, 9, 690, '#fff', 'center', 0);
      }
      txt(name, x, 195, 12, 445, '#0c0c0e', 'center', -0.018);
    });
    pill(15, 207, 372, 37, 19, '#ffffffb8');
    rect(18, 210, 82, 31, 16, '#e8e9ef');
    txt('All', 59, 231, 14.5, 600, ink);
    txt('Groups', 142, 231, 14.2, 510);
    badge(180, 225.5, 6, '#e3e3e6', '#1c1c1e');
    txt('WORK', 234, 231, 13.6, 520);
    badge(270, 225.5, 2);
    txt('Bots', 335, 231, 14.2, 520);
  });
  banner = layer(W, 68, 4, () => {
    c.lineCap = 'round';
    c.imageSmoothingQuality = 'high';
    rect(0, 0, W, 68, 0, '#ffffff');

    txt('Your', 67, 28, 15.7, 430, ink, 'left', -0.022);
    txt('Year In Music', 104, 28, 15.7, 690, ink, 'left', -0.023);
    txt('is ready!', 207, 28, 15.7, 430, ink, 'left', -0.022);
    txt('Open your Stories to check it out!', 67, 48.5, 15.4, 415, ink, 'left', -0.023, 288);
    path('M373 28l5.5 5.5 -5.5 5.5', '#b4b5bc', 2.2);
    line(0, 67.6, W, 67.6, '#d0d2db', 0.6);
  });
  chatRows = layer(W, 640, 3, () => {
    c.lineCap = c.lineJoin = 'round';
    c.imageSmoothingQuality = 'high';
    rect(0, 0, W, 640, 0, '#fff');
    const chats = [
      ['anna', 'Anna', ['Have you seen your Year In Music yet?', "It's amazing!"], '9:38', 1],
      ['trip', 'Nyc', ['Rustam', 'Who has the photos from Brooklyn?'], '9:24', 2],
      [
        'design',
        'Creators',
        ['Did you see the finale of the new South', 'Park season? It’s wild!'],
        '9:21',
        0,
      ],
      ['mom', 'Mom', ['Love you too'], '9:05'],
      ['max', 'Max', ['Let’s go to the concert!'], '8:47'],
      ['leila', 'Leila', ['See you in December!'], 'Tue'],
      ['telegram', 'Telegram', ['Your Year In Music is ready!'], 'Tue'],
    ];
    chats.forEach(([key, name, lines, time, n], i) => {
      const y = 79 * i;
      const active = key === 'anna' || key === 'max';
      if (active) {
        dot(44, y + 39.5, 30.5, linear(44, y + 9, 44, y + 70, '#00cc78', '#009aff'), 2.2);
      }
      avatar(key, 44, y + 39.5, active ? 27 : 30);
      if (active) {
        dot(65, y + 61, 7.3, '#fff');
        dot(65, y + 61, 5.5, '#27c56c');
      }
      const end = 85 + txt(name, 85, y + 24, 16.9, 592, '#101013', 'left', -0.024);
      // Preserve the supplied transparent PNG and position it relative to the live font.
      if (key === 'anna') imageAt('premiumbadge', end + 12.4, y + 17.45, 20.25);
      const stamp = 386 - txt(time, 386, y + 24, 13.5, 410, '#88888e', 'right', -0.02);
      if (key === 'mom' || key === 'max') {
        at(stamp - 20, y + 19, 0, 1, () =>
          path('M0 0L3.8 4L11 -4 M6.8 2L8.7 4L16 -4', accent, 1.15));
      }
      lines.forEach((s, j) =>
        txt(
          s,
          85,
          y + 44 + j * 18.8,
          15.15,
          408,
          i === 1 && j === 0 ? ink : '#818189',
          'left',
          -0.017,
          j === 1 && n ? 266 : 300,
        ),
      );
      if (n) badge(375, y + 56, n);
      if (key === 'mom') imageAt('red_heart', 190, y + 39, 17);
      line(85, y + 79, W, y + 79, '#d5d5d9', 0.45);
    });
  });
}
function chats(t) {
  let b = pop((t - 0.15) / 0.58),
    y = 254 + b * 68;
  rect(0, 0, W, H, 0, '#fff');
  c.drawImage(chatRows, 0, y, W, 640);
  clip(0, 252, W, max(0.01, y - 252), 0, () =>
    fade(smooth((b - 0.32) / 0.68), () => {
      let q = 1 - 0.025 * smooth((t - 2.05) / 0.22) * (1 - smooth((t - 2.32) / 0.15));
      at(M, y - 34 * min(1, b), 0, q * (0.90 + 0.10 * min(1, b)), () => {
        c.drawImage(banner, -M, -34, W, 68);
        drawSticker('note', t, 37 - M, 0, 49);
      });
    }),
  );
  c.drawImage(chatHead, 0, 0, W, 254);
  tabBar(y);
}
// Diffuse the chat list once, then sample it under the navigation surfaces.
// A small low-resolution buffer also works where Canvas filters are unavailable.
let blurredRows;
function prepareBackdrop() {
  const small = layer(60, 96, 1, () => {
    c.imageSmoothingQuality = 'high';
    c.drawImage(chatRows, 0, 0, 60, 96);
  });
  blurredRows = layer(W, 640, 1, () => {
    c.fillStyle = white;
    c.fillRect(0, 0, W, 640);
    if ('filter' in c) c.filter = 'blur(7px) saturate(165%)';
    c.drawImage(small, 0, 0, W, 640);
  });
}
function liquidPill(x, y, w, h, scrollY) {
  const r = h * 0.5;
  // The outer penumbra and the contact shadow have different falloffs.
  c.save();
  const scale = Math.abs(c.getTransform().a);
  for (const [radius, offset, col] of [
    [14, 5, '#14264438'],
    [3, 1.3, '#15224428'],
  ]) {
    c.shadowColor = col;
    c.shadowBlur = radius * scale;
    c.shadowOffsetY = offset * scale;
    rect(x + 1, y + 1, w - 2, h - 2, r - 1, '#f3f7fe99');
  }
  c.restore();
  clip(x, y, w, h, r, () => {
    // Magnification increases towards the beveled edge.
    c.drawImage(blurredRows, 0, scrollY, W, 640);
    for (let j = 0; j < 6; j++) {
      const a = 1 - j / 6;
      const pad = 6 * a * a;
      c.save();
      c.beginPath();
      c.roundRect(x + j, y + j, w - 2 * j, h - 2 * j, r - j);
      c.clip();
      c.drawImage(blurredRows, x + pad, y - scrollY + pad, w - 2 * pad, h - 2 * pad, x, y, w, h);
      c.restore();
    }
    rect(
      x,
      y,
      w,
      h,
      0,
      linear(x, y, x, y + h, '#ffffffdf', '#eef4ffb0', '#e3e8f5a0', '#d8dfef90', '#ffffffd9'),
    );
    rect(x, y, w, h, 0, radial(x + 8, y - 3, h * 1.4, '#fffffff0', '#ffffff00'));
    rect(x, y, w, h, 0, radial(x + w * 0.88, y + h * 1.42, h * 1.16, '#dce9ffa0', '#ffffff00'));
    const hue = linear(x, y, x + w, y + h, '#9fb4d84d', '#e7efff00', '#fffaff44', '#ffffff00', '#98afda55');
    rect(x, y, w, h, 0, hue);
    rect(
      x + 1.6,
      y + 1.6,
      w - 3.2,
      h - 3.2,
      r - 1.6,
      linear(x, y, x, y + h, '#ffffffee', '#ffffff11', '#b5c2dd66', '#ffffffc0'),
      2.4,
    );
    rect(
      x + 0.6,
      y + 0.6,
      w - 1.2,
      h - 1.2,
      r - 0.6,
      linear(x, y, x + w, y + h, '#ffffff', '#f8faffbc', '#c2cfea96', '#ffffff', '#ffffffc4'),
      1.2,
    );
  });
}
function tabBar(y) {
  if (!blurredRows) prepareBackdrop();
  const top = 774,
    center = 807;
  // Soften the list behind the bar but keep the colors in the lens.
  rect(0, 748, W, 126, 0, linear(0, 748, 0, 874, '#ffffff00', '#ffffff60', '#ffffffea'));
  liquidPill(13, top, 303, 66, y);
  liquidPill(325, top, 66, 66, y);
  const x = 166,
    w = 74;
  rect(x, top + 4, w, 58, 29, linear(x, top, x, top + 65, '#b1d4faec', '#cbe5ffff', '#e3f1ff'));
  rect(
    x + 1,
    top + 5,
    w - 2,
    56,
    28,
    linear(x, top, x, top + 66, '#78ade659', '#ffffff08', '#ffffffef'),
    1.3,
  );
  ['Contacts', 'Calls', 'Chats', 'Settings'].forEach((label, i) => {
    const px = 53 + 75 * i,
      col = i === 2 ? '#007af5' : '#11131a';
    txt(label, px, 827, 11.15, 595, col, 'center', -0.017);
    at(px, 799, 0, 1, () => {
      if (i === 0) {
        c.beginPath();
        c.arc(0, 0, 11.4, 0, TAU);
        c.arc(0, -2.55, 3.68, 0, TAU, true);
        c.moveTo(-7.5, 6.7);
        c.bezierCurveTo(-6, 1.7, 6, 1.7, 7.5, 6.7);
        c.quadraticCurveTo(0, 13, -7.5, 6.7);
        c.fillStyle = col;
        c.fill('evenodd');
      }
      if (i === 1)
        path(
          'M-10 -6Q-12 -10 -7 -11L-4 -11Q-3 -11 -2 -9L0 -5Q1 -3 -3 -1Q-1 3 3 4L5 2Q6 1 8 2L11 4Q13 5 12 7Q10 12 6 11Q-6 8 -10 -6Z',
          col,
          1.8,
        );
      if (i === 2) {
        path('M-4 5Q-4 10 5 10Q9 13 13 12Q11 10 11 8C17 3 14 -5 7 -7Q12 4 -4 5Z', col);
        path('M-11 4C-18 -3 -11 -11 -3 -11C3 -11 8 -7 8 -2C8 4 3 8 -5 7Q-8 10 -13 9Q-11 7 -11 4Z', col);
      }
      if (i === 3) avatar('alice', 0, 0, 11.6);
    });
  });
  dot(356, 805, 9.3, ink, 2.45);
  line(362.5, 811.5, 369, 818, ink, 2.45);
}

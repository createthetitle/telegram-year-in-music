const params = new URLSearchParams(location.search),
  capture = params.has('render'),
  demo = params.has('demo');
const native = !!window.webkit?.messageHandlers?.recap;
const controls = document.getElementById('controls'),
  info = document.getElementById('info');
let ratio,
  stageX,
  stageY,
  scale,
  phone = true,
  page = -1,
  elapsed = 0,
  paused = false,
  pressed = null,
  prior = null,
  transition = 1,
  ready = false;
let wallpaper;
function wall() {
  const w = view.width,
    h = view.height;
  if (!wallpaper || wallpaper.width !== w || wallpaper.height !== h) {
    wallpaper = layer(w, h, 1, () => {
      rect(0, 0, w, h, 0, linear(0, 0, w, h, '#aecce7', '#c5d7f4', '#88a9dd'));
      rect(0, 0, w, h, 0, radial(w * 0.17, h * 0.23, w * 0.83, '#c8f4ffad', '#c1e4ff00'));
      rect(0, 0, w, h, 0, radial(w * 0.94, h * 0.81, w * 0.68, '#7d96df78', '#8aa7f100'));
    });
  }
  c.drawImage(wallpaper, 0, 0);
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  ratio = capture ? 1 : min(3, devicePixelRatio || 1);
  view.width = round(w * ratio);
  view.height = round(h * ratio);
  phone = !native && (demo || capture || w / h > 0.67);
  if (!phone) {
    view.style.background = '#08080c';
  }
  if (ready && !capture && !demo) render();
}
function camera(t) {
  // Single pullback at the moment the first story opens.
  const closing = smooth((t - (starts[7] - 0.93)) / 0.85);
  const k = smooth((t - 2.33) / 0.94) * (1 - closing);
  return [lerp(671, 964, k), lerp(304, 437, k)];
}
function device(w, h, t) {
  let middle = H / 2,
    sz = 970;
  if (t != null) [sz, middle] = camera(t);
  if (phone) scale = min(w / 464, h / sz);
  else scale = min(w / W, h / H);
  stageX = w / 2 - M * scale;
  stageY = h / 2 - middle * scale;
  c.translate(stageX, stageY);
  c.scale(scale, scale);
  if (phone) {
    c.save();
    c.shadowColor = '#15142c66';
    c.shadowBlur = scale * 26;
    c.shadowOffsetY = scale * 19;
    rect(-12, -11, W + 24, H + 24, 71, '#20222d');
    c.restore();
    c.drawImage(bezel, -22, -21, 446, 916);
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
}
function touch(t, x, y, full = false) {
  if (t < -0.56 || t > 0.21) return;
  const open = smooth((t + 0.56) / 0.23),
    press = smooth((t + 0.29) / 0.17),
    release = smooth((t + 0.03) / 0.23);
  const r = (full ? 64 : 56) * open * (1 - 0.47 * press + 0.16 * release);
  if (r < 0.8) return;
  // A translucent contact ring contracts just before the UI responds.
  c.save();
  if ('filter' in c) c.filter = 'blur(' + max(0.35, c.getTransform().a * 1.05) + 'px)';
  const tint = linear(x, y - r, x, y + r, '#9caecc', '#c4d2ec', '#9ebae8');
  fade((full ? 0.65 : 0.81) * open * (1 - release), () => dot(x, y, r, tint, 0.47 * r));
  c.restore();
}
function drawPages(i, t, d, old, u, freeze) {
  if (i === -1) {
    chats(t);
    return;
  }
  if (!native && i === 0 && old?.i === -1 && u < 1) {
    chats(2.5 + t);
    // Round off the start of the expansion without moving the tap cue.
    const phase = clamp(t / 0.57);
    u = ease(phase * (1 - pow(1 - phase, 10)));
    fade(u * 0.56, () => rect(0, 0, W, H, 0, '#000'));
    let z = lerp(0.15, 1, u);
    at(201, lerp(287, 437, u), 0, z, () => {
      c.translate(-M, -437);
      clip(0, 0, W, H, lerp(180, 0, u), () => fade(smooth(t / 0.09), () => story(i, t, d, freeze)));
    });
  } else if (old?.i === 4 && i === 5 && t < 1.66) {
    const blend = smooth(t / 0.57);
    const leave = smooth(t / 0.33);
    if (blend < 1) {
      sky(4, old.t + t);
      fade(blend, () => sky(5, t));
      fade(1 - leave, () => at(0, -18 * leave, 0, 1, () => {
        stat(4, old.t, false);
        if (old.t < 0.83) nowPlaying(4, old.t);
      }));
    } else sky(5, t);
    ranking(5, t, false);
    revealArtists(t, old.t);
    if (old.t >= 0.83 && t < 0.83) switchTrack(old, i, t);
    else nowPlaying(5, t);
    header(i, t, d, freeze);
  } else if (old && old.i >= 0 && t < 0.83) {
    const shared = old.i < 6 && i < 6 && old.t >= 0.83;
    const blend = smooth(t / 0.39);
    const leave = smooth(t / 0.175);
    if (blend < 1) {
      sky(old.i, old.t + t);
      fade(blend, () => sky(i, t));
      fade(1 - leave, () => at(0, -18 * leave, 0, 1, () => {
        if ('filter' in c && leave > 0.05)
          c.filter = 'blur(' + (leave * 2.5 * c.getTransform().a) + 'px)';
        content(old.i, old.t, !shared);
      }));
    } else sky(i, t);
    // Separate outgoing and incoming sticker silhouettes while the sky blends.
    fade(smooth((t - 0.115) / 0.18), () => content(i, t, !shared));
    if (shared) switchTrack(old, i, t);
    header(i, t, d, freeze);
  } else story(i, t, d, freeze);
}
// Collapse the recap into Telegram's avatar and land on the pre-banner
// chats layout. The first and last demo frames use the same camera and UI.
function closeDemo(t, d, q) {
  chats(0);
  if (q >= 1) return;
  fade(0.45 * (1 - q), () => rect(0, 0, W, H, 0, '#000'));
  const z = lerp(1, 53 / W, q);
  at(lerp(M, 192, q), lerp(H / 2, 149, q), 0, z, () => {
    // Keep the summary legible while it shrinks. Hand off to the logo
    // before the round mask could crop the top and bottom of the card.
    const roundness = smooth((q - 0.43) / 0.57);
    const h = lerp(H, W, roundness);
    const dissolve = smooth((q - 0.23) / 0.54);
    const radius = lerp(60, M, roundness);
    clip(-M, -h / 2, W, h, radius, () => {
      c.translate(-M, -H / 2);
      sky(6, t);
      fade(1 - dissolve, () => {
        summary(t);
        header(6, t, d, false);
      });
      const logo = smooth((q - 0.52) / 0.48);
      fade(logo, () => telegram(M, H / 2, lerp(142, M, logo)));
    });
  });
}
// Integrate real animation samples only while the scene moves. Frames are
// opaque, so a normalized running average preserves brightness and contrast.
let exposure;
function shutterSamples(time) {
  if (time === null) {
    if (paused || pressed || native) return 1;
    return (page === 0 && prior?.i === -1 && elapsed > 0.02 && elapsed < 0.35) ||
      (page === -1 && elapsed > 0.16 && elapsed < 0.44) ? 3 : 1;
  }
  const into = time - starts[0], left = starts[7] - time;
  if (time > 0.16 && time < 0.48) return capture ? 5 : 3;
  if (into > -0.09 && into < 0.72 || left < 1.02 && left > 0.11) {
    if (!capture) return 3;
    return (into > 0 && into < 0.29 || left > 0.40 && left < 0.93) ? 9 : 5;
  }
  return 1;
}
function render(time = null) {
  const n = shutterSamples(time);
  if (n === 1) return renderSample(time);
  if (!exposure || exposure.width !== view.width || exposure.height !== view.height) {
    exposure = document.createElement('canvas');
    exposure.width = view.width;
    exposure.height = view.height;
  }
  const mix = exposure.getContext('2d', {alpha:false});
  // A half-frame shutter at 60 fps. Shorter exposure for the live preview.
  const interval = capture ? 1 / 120 : 0.005;
  let sum = 0;
  for (let k = 0; k < n; k++) {
    // Centre sample last, so gesture geometry is exact after rendering.
    const j = k === n - 1 ? 0 : (k % 2 ? 1 : -1) * (1 + floor(k / 2));
    const f = j / (n - 1);
    const dt = f * interval;
    const weight = 1 + 0.48 * cos(TAU * f);
    renderSample(time === null ? null : time + dt, dt);
    sum += weight;
    mix.globalAlpha = weight / sum;
    mix.drawImage(view, 0, 0);
  }
  mix.globalAlpha = 1;
  main.drawImage(exposure, 0, 0);
}
function renderSample(timeline = null, offset = 0) {
  let i = page,
    t = elapsed + offset,
    old = prior,
    u = ease(transition + offset / (page === 0 ? 0.57 : 0.37)),
    time = timeline;
  if (time !== null) {
    i = -1;
    while (i < 6 && time >= starts[i + 1]) i++;
    t = i < 0 ? time : time - starts[i];
    old = i < 0 ? null : { i: i - 1, t: motionTime[i - 1], d: motionTime[i - 1] };
    u = i < 0 ? 1 : ease(t / (i === 0 ? 0.57 : 0.37));
  }
  const d = time !== null ? motionTime[i] : durations[i];
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (phone) wall();
  else rect(0, 0, view.width, view.height, 0, i < 0 ? '#f8f9fc' : palettes[i][0]);
  device(view.width, view.height, time);
  clip(0, 0, W, H, phone ? 60 : 0, () => {
    const q = time === null ? 0 : smooth((time - (starts[7] - 1.03)) / 0.75);
    if (q > 0) closeDemo(t, d, q);
    else drawPages(i, t, d, old, u, paused && time === null);
    const opening = i === 0 && old?.i === -1 && !native;
    const light = i >= 0 && q < 0.05 && (!opening || t >= 0.22);
    if (!native) status(light ? '#ffffff' : '#000000');
    if (phone) island();
    if (!native) rect(137, 861, 128, 5, 3, light ? '#ffffff' : '#111111');
  });
  if (time !== null) touch(time - starts[0], 170, 288, true);
  else if (tapState && page <= 0)
    touch((performance.now() - tapState.t) / 1000 - 0.4, tapState.x, tapState.y, true);
  c.restore();
  if (time === null) positionControls();
}
function summaryCanvas() {
  return layer(W, 752, 3, () => {
    c.translate(0, -104);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    sky(6, 2.3);
    summary(2.3, true);
  });
}
async function share() {
  const still = summaryCanvas();
  const wasPaused = paused;
  paused = true;
  stopAudio();
  try {
    if (native) {
      window.webkit.messageHandlers.recap.postMessage({
        type: 'share',
        png: still.toDataURL().split(',')[1],
      });
      return;
    }
    let blob = await new Promise((resolve) => still.toBlob(resolve, 'image/png'));
    let file = new File([blob], 'YearInMusic.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      try {
        await navigator.share({ files: [file], title: 'My Year In Music' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.download = file.name;
    a.href = URL.createObjectURL(file);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  } finally {
    paused = wasPaused;
    labelControls();
    resumeAudio();
  }
}
function go(i) {
  stopAudio();
  if (i < 0 || i > 6) i = -1;
  if (native && i === -1) {
    window.webkit.messageHandlers.recap.postMessage({ type: 'close' });
    paused = true;
    return;
  }
  prior = { i: page, t: elapsed, d: durations[page] };
  transition = 0;
  page = i;
  if (native) window.webkit.messageHandlers.recap.postMessage({ type: 'style', light: page >= 0 });
  elapsed = page < 0 ? 2 : 0;
  paused = false;
  labelControls();
  render();
  resumeAudio();
}
function advance(n) {
  if (page < 0) go(0);
  else if (page === 0 && n < 0) go(0);
  else go(page + n);
}
function toggle() {
  if (page >= 0) {
    paused = !paused;
    if (paused) stopAudio();
    else resumeAudio();
    labelControls();
    render();
  } else go(0);
}
function labelControls() {
  controls.replaceChildren();
  const descriptions = [
    'Hello, ' + data.name + '. This is your Year In Music.',
    num(data.minutes) + ' minutes.',
    num(data.songCount) + ' songs.',
    data.songs.map((x) => x.join(' by ')).join(', '),
    num(data.artistCount) + ' artists.',
    data.artists.join(', '),
    'Summary. ' +
      num(data.minutes) +
      ' minutes. ' +
      data.artists.join(', ') +
      '. ' +
      data.songs.map((x) => x[0]).join(', '),
  ];
  info.textContent = page < 0 ? 'Chats. Your Year In Music is ready!' : descriptions[page];
  function button(label, x, y, w, h, fn) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', label);
    b.onclick = fn;
    b.box = [x, y, w, h];
    controls.append(b);
  }
  if (page < 0) {
    button('Open Year In Music', 0, 254, W, 68, () => go(0));
    button('Telegram Stories', 158, 114, 66, 86, () => go(0));
  } else {
    button(muted ? 'Unmute' : 'Mute', 260, 69, 43, 44, toggleAudio);
    button(paused ? 'Play' : 'Pause', 303, 69, 44, 44, toggle);
    button('Close', 348, 69, 47, 44, () => go(-1));
    if (page === 6) button('Share summary', 314, 766, 66, 66, share);
  }
  positionControls();
}
function positionControls() {
  for (let b of controls.children) {
    let [x, y, w, h] = b.box;
    Object.assign(b.style, {
      left: (stageX + x * scale) / ratio + 'px',
      top: (stageY + y * scale) / ratio + 'px',
      width: (w * scale) / ratio + 'px',
      height: (h * scale) / ratio + 'px',
    });
  }
}
let tapState = null;
document.addEventListener(
  'pointerdown',
  (e) => {
    if (capture) return;
    if (demo) {
      syncDemo(true);
      return;
    }
    const [x, y] = local(e);
    tapState = page < 0 && controls.contains(e.target) ? { x, y, t: performance.now() } : null;
  },
  true,
);
function local(e) {
  return [(e.clientX * ratio - stageX) / scale, (e.clientY * ratio - stageY) / scale];
}
view.onpointerdown = (e) => {
  if (page < 0 || demo || capture) return;
  const [x, y] = local(e);
  if (x < 0 || x > W || y < 0 || y > H) return;
  stopAudio();
  pressed = { x, y, when: performance.now(), id: e.pointerId };
  view.setPointerCapture(e.pointerId);
};
view.onpointercancel = () => {
  pressed = null;
  resumeAudio();
};
view.onpointerup = (e) => {
  if (!pressed || pressed.id !== e.pointerId) return;
  const [x, y] = local(e),
    dx = x - pressed.x,
    dy = y - pressed.y,
    dt = performance.now() - pressed.when;
  pressed = null;
  if (dy > 70 && dy > abs(dx)) go(-1);
  else if (abs(dx) > 40) advance(dx < 0 ? 1 : -1);
  else if (dt < 350 && abs(dy) < 30) advance(x < 0.32 * W ? -1 : 1);
  else resumeAudio();
};
addEventListener('keydown', (e) => {
  if (capture || demo || !ready || (e.target.tagName === 'BUTTON' && ['Enter', ' '].includes(e.key)))
    return;
  const f = {
    ArrowLeft: () => advance(-1),
    ArrowRight: () => advance(1),
    Escape: () => go(-1),
    ' ': toggle,
    Enter: toggle,
    s: () => page === 6 && share(),
  }[e.key];
  if (f) {
    e.preventDefault();
    f();
  }
});
addEventListener('resize', resize);
let last = 0,
  clock = 0,
  demoPage = -1;
function syncDemo(force = false) {
  const k = starts.findLastIndex((x) => x <= clock);
  if (force || demoPage !== k) {
    demoPage = k;
    if (k < 0) stopAudio();
    else playAudio(k, clock - starts[k], motionTime[k] - (k === 6 ? 0.2 : 0));
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAudio();
    pressed = null;
  } else if (demo) syncDemo(true);
  else resumeAudio();
});
function tick(now) {
  let dt = min(0.08, (now - (last || now)) / 1000);
  last = now;
  if (!document.hidden) {
    if (demo) {
      clock = (clock + dt) % starts[7];
      syncDemo();
      render(clock);
    } else if (!pressed && !paused) {
      elapsed += dt;
      transition += dt / (page === 0 ? 0.57 : 0.37);
      if (page >= 0 && elapsed >= durations[page]) {
        if (page === 6) {
          paused = true;
          stopAudio();
          labelControls();
        } else go(page + 1);
      }
      render();
    } else if (tapState) render();
    if (tapState && now - tapState.t > 790) tapState = null;
  }
  requestAnimationFrame(tick);
}
async function init() {
  await Promise.all([
    document.fonts.load('440 16px Recap'),
    document.fonts.load('850 72px Recap'),
    ...Object.keys(resources.pictures).map(async (name) => {
      const img = (images[name] = new Image());
      img.src = resources.pictures[name];
      await img.decode();
    }),
  ]);
  await loadStickers();
  buildHiddenPortraits();
  buildBezel();
  buildChats();
  resize();
  window.yearInMusic = {
    open(payload = sampleRecap) {
      if (
        !payload ||
        typeof payload.name !== 'string' ||
        ![payload.minutes, payload.songCount, payload.artistCount].every(
          (n) => Number.isSafeInteger(n) && n >= 0,
        ) ||
        ![payload.songs, payload.artists].every((a) => Array.isArray(a) && a.length === 5) ||
        !payload.artists.every((a) => typeof a === 'string') ||
        !payload.songs.every(
          (s) => Array.isArray(s) && s.length === 2 && s.every((x) => typeof x === 'string'),
        )
      )
        throw Error('Invalid Year In Music data');
      data = payload;
      go(0);
      if (native) {
        prior = null;
        render();
      }
    },
    close: () => go(-1),
    share,
    get page() {
      return page;
    },
    get paused() {
      return paused;
    },
    get elapsed() {
      return elapsed;
    },
    fromListeningEvents,
    drawDemo: render,
    summaryCanvas,
    get playing() {
      return track?.index ?? -1;
    },
    get muted() {
      return muted;
    },
  };
  ready = true;
  if (!capture && !demo && !native) labelControls();
  if (native) {
    paused = true;
    window.webkit.messageHandlers.recap.postMessage({ type: 'ready' });
  } else render(capture || demo ? 0 : null);
  if (!capture) requestAnimationFrame(tick);
}
init().catch((e) => {
  console.error(e);
  document.body.textContent = e.message;
});

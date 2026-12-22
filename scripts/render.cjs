// Record the same Canvas renderer as the live experience with a deterministic clock.
// Install Playwright and its Chromium browser for development. ffmpeg must be in PATH.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const score = require('../src/score.json');
const fps = 60,
  frames = Math.round((score.intro + score.pages.reduce((s, p) => s + p.demo, 0)) * fps),
  width = 1920;
const first = Number(process.env.FIRST || 0),
  end = Number(process.env.END || frames);
async function record() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--disable-gpu', '--disable-dev-shm-usage'],
  });
  try {
    const p = await browser.newPage({ viewport: { width, height: width } });
    p.on('pageerror', (e) => console.error(e));
    await p.goto(pathToFileURL(join(__dirname, '../index.html')).href + '?render');
    await p.waitForFunction(() => !!window.yearInMusic);
    const ff = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-framerate',
        String(fps),
        '-i',
        '-',
        '-vf',
        'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-threads',
        '2',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '14',
        '-movflags',
        '+faststart',
        process.argv[2] || 'silent.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = once(ff, 'exit');
    for (let n = first; n < end; n += 6) {
      let batch = await p.evaluate(
        ({ n, fps, end }) => {
          let canvas = document.getElementById('view'),
            out = [];
          for (let i = n; i < Math.min(end, n + 6); i++) {
            window.yearInMusic.drawDemo(i / fps);
            out.push(canvas.toDataURL('image/jpeg', 0.987).split(',')[1]);
          }
          return out;
        },
        { n, fps, end },
      );
      for (let b of batch) if (!ff.stdin.write(Buffer.from(b, 'base64'))) await once(ff.stdin, 'drain');
      if (n % 60 === 0) console.log(n, Date.now());
    }
    ff.stdin.end();
    if ((await done)[0]) throw Error('Encoding failed');
  } finally {
    await browser.close();
  }
}
record().catch((e) => {
  console.error(e);
  process.exit(1);
});

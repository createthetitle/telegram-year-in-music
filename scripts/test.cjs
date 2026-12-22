const { chromium } = require('playwright');
const { strict: assert } = require('node:assert');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ['--disable-gpu'],
  });
  try {
    // Check the exact icon resource loaded by the Swift banner.
    const icon = await browser.newPage({ viewport: { width: 49, height: 49 } });
    await icon.goto(pathToFileURL(join(__dirname, '../iOS/note.html')).href);
    await icon.waitForFunction(() => notePlayer.isLoaded && notePlayer.currentFrame > 1);
    const frame = await icon.evaluate(() => document.getElementById('icon').toDataURL());
    await icon.waitForTimeout(375);
    assert.notEqual(frame, await icon.evaluate(() => document.getElementById('icon').toDataURL()));
    await icon.close();
    console.log('Animated iOS icon resource OK');
    const demoPage = await browser.newPage({ viewport: { width: 600, height: 600 } });
    await demoPage.goto(pathToFileURL(join(__dirname, '../index.html')).href + '?render');
    await demoPage.waitForFunction(() => !!window.yearInMusic);
    const result = await demoPage.evaluate(() => {
      const check = (id, t1, t2) => {
        yearInMusic.drawDemo(t1);
        const a = stickers[id].canvas.toDataURL();
        yearInMusic.drawDemo(t2);
        return a !== stickers[id].canvas.toDataURL();
      };
      // Verify that the uploaded artwork is in the offline bundle.
      if (images.premiumbadge.naturalWidth !== 56 || images.mom.naturalHeight !== 499)
        throw new Error('Missing chat artwork');
      let count = 0,
        marks = 0;
      const original = portrait,
        drawText = txt;
      portrait = (...a) => {
        count++;
        original(...a);
      };
      txt = (...a) => {
        if (a[0] === '?') marks++;
        drawText(...a);
      };
      yearInMusic.drawDemo(19.4);
      const hidden = count === 0 && marks === 5;
      yearInMusic.drawDemo(21.1);
      const duringReveal = count > 0 && count < 5 && marks > 5;
      count = 0;
      yearInMusic.drawDemo(23.2);
      return [
        hidden,
        duringReveal,
        count === 5,
        check('note', 1, 1.6),
        check('hello', 3.4, 4.3),
        check('minutes', 7.1, 8.3),
        check('songs', 10.2, 11.4),
      ];
    });
    assert.deepEqual(result, Array(7).fill(true));
    const motion = await demoPage.evaluate(() => {
      const render = yearInMusic.drawDemo;
      for (const priorTime of [0, 0.08, 0.29, 0.72]) {
        for (let frame = 0; frame < 14; frame++)
          revealArtists(frame / 60, priorTime);
      }
      const settled = [0,1,2,3,4].every(j => {
        const p = artistPose(j, 1.1, 3.2);
        return p.x === 101 && p.y === 331 + 83*j && p.r === 29.5;
      });
      const draw = drawMovingArtist;
      let samples = 0;
      const ctx = exposureCanvas.getContext('2d');
      const blit = ctx.drawImage.bind(ctx);
      ctx.drawImage = (...args) => { samples++; blit(...args); };
      render(21.22);
      const moving = samples > 20;
      const blurred = view.toDataURL();
      drawMovingArtist = (j,t,from,paint) => {
        const p = artistPose(j,t,from);
        at(p.x,p.y,0,1,() => paint(p.r));
      };
      render(21.22);
      const different = blurred !== view.toDataURL();
      drawMovingArtist = draw;
      samples = 0;
      render(22.13);
      const sharp = samples === 0;
      render(21.22);
      const repeatable = blurred === view.toDataURL();
      ctx.drawImage = blit;
      return [settled, moving, different, sharp, repeatable];
    });
    assert.deepEqual(motion, Array(5).fill(true));
    console.log('Motion blur, sharp endpoints and deterministic seek OK');
    const polish = await demoPage.evaluate(() => {
      const result = [];
      for (const t of [0.26, 2.64, 29.12, 1.4, 4.5, 28.1]) {
        yearInMusic.drawDemo(t);
        const integrated = view.toDataURL();
        renderSample(t);
        result.push(integrated !== view.toDataURL());
      }
      const orig = glass, widths = [];
      glass = (...args) => {
        if (args[1] === 766) widths.push(args[2]);
        orig(...args);
      };
      for (const t of [6.1,6.21,6.32,6.43,6.55]) yearInMusic.drawDemo(t);
      glass = orig;
      return { result, widths };
    });
    assert.deepEqual(polish.result, [true,true,true,false,false,false]);
    assert.equal(polish.widths.length, 5);
    assert.equal(polish.widths[0], 266);
    assert.equal(polish.widths[4], 244);
    assert(polish.widths.slice(1).every((w, j) => w < polish.widths[j]));
    console.log('Exposure during motion, sharp resting frames and continuous track changes OK');
    const checkLoop = await demoPage.evaluate(() => {
      const render = yearInMusic.drawDemo;
      render(0);
      const first = view.toDataURL();
      render(starts[7] - 1 / 60);
      const last = view.toDataURL();
      const names = [], taps = [];
      const drawText = txt, drawTouch = touch;
      txt = (...args) => { names.push(args[0]); return drawText(...args); };
      const aliceSizes = [];
      const drawAvatar = avatar;
      avatar = (key, x, y, radius) => {
        if (key === 'alice') aliceSizes.push(radius);
        drawAvatar(key, x, y, radius);
      };
      buildChats();
      render(0);
      if (images.alice.naturalWidth !== 1080 || aliceSizes.join(',') !== '26.5,11.6')
        throw new Error('Alice must appear in My Story and Settings');
      avatar = drawAvatar;
      touch = (t, ...args) => {
        if (t >= -0.56 && t <= 0.21) taps.push(args);
        drawTouch(t, ...args);
      };
      for (const t of starts.slice(0, 7)) render(t - 0.12);
      return { same: first === last, taps: taps.length, names: names.filter(
        n => ['Anna', 'Nyc', 'Creators', 'Mom', 'Max'].includes(n)) };
    });
    assert.deepEqual(checkLoop, { same: true, taps: 1, names: ['Anna', 'Nyc', 'Creators', 'Mom', 'Max'] });
    console.log('Matching loop endpoints, one opening tap and chat names OK');
    await demoPage.close();
    console.log('All four Lottie players and hidden / revealed artist states OK');
    for (let native of [false, true]) {
      const p = await browser.newPage({ viewport: { width: 402, height: 874 }, acceptDownloads: true });
      let errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      if (native)
        await p.addInitScript(() => {
          window.messages = [];
          window.webkit = { messageHandlers: { recap: { postMessage: (m) => window.messages.push(m) } } };
        });
      await p.goto(pathToFileURL(join(__dirname, '../index.html')).href);
      await p.waitForFunction(() => window.yearInMusic);
      const aggregated = await p.evaluate(() => {
        const input = Array.from({ length: 6 }, (_, i) => ({
          trackId: i,
          artistId: i,
          title: 'T' + i,
          artist: 'A' + i,
          playedMs: 60000,
        }));
        input.push(input[4]);
        return yearInMusic.fromListeningEvents('Alice', input);
      });
      assert.equal(aggregated.songCount, 6);
      assert.equal(aggregated.artistCount, 6);
      assert.equal(aggregated.minutes, 7);
      assert.equal(aggregated.artists[0], 'A4');
      let idx = () => p.evaluate(() => yearInMusic.page);
      let click = (name) => p.getByRole('button', { name, exact: true }).click();
      let drag = async (x, y, X, Y) => {
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(X, Y, { steps: 4 });
        await p.mouse.up();
      };
      if (native) {
        assert.equal(await p.evaluate(() => messages[0].type), 'ready');
        await p.evaluate(() => yearInMusic.open());
      } else {
        assert.equal(await idx(), -1);
        await click('Open Year In Music');
      }
      assert.equal(await idx(), 0);
      assert.match(await p.locator('#info').innerText(), /Hello, Alice\./);
      await p.waitForTimeout(800);
      const playing = (i) => p.waitForFunction((k) => yearInMusic.playing === k, i, { timeout: 5000 });
      await playing(0);
      await click('Mute');
      await playing(-1);
      await click('Unmute');
      await playing(0);
      await click('Pause');
      await playing(-1);
      let before = await p.evaluate(() => yearInMusic.elapsed);
      await p.waitForTimeout(125);
      assert.equal(await p.evaluate(() => yearInMusic.elapsed), before);
      await click('Play');
      await playing(0);
      await p.mouse.move(150, 410);
      await p.mouse.down();
      await playing(-1);
      await p.waitForTimeout(405);
      await p.mouse.up();
      await playing(0);
      assert.equal(await idx(), 0);
      await drag(332, 450, 85, 450);
      assert.equal(await idx(), 1);
      await p.mouse.click(46, 520);
      assert.equal(await idx(), 0);
      await p.mouse.click(330, 480);
      assert.equal(await idx(), 1);
      await playing(1);
      for (let i = 2; i <= 6; i++) {
        await p.keyboard.press('ArrowRight');
        assert.equal(await idx(), i);
        await playing(i);
        if (i === 3) {
          const songs = await p.locator('#info').innerText();
          assert(songs.includes('Do It by underscores') && songs.includes('Yeah by Charli Xcx'));
        }
      }
      await p.waitForTimeout(800);
      if (native) {
        await click('Share summary');
        assert(
          await p.evaluate(
            () => messages.at(-1).type === 'share' && messages.at(-1).png.startsWith('iVBOR'),
          ),
        );
        await click('Close');
        assert.equal(await p.evaluate(() => messages.at(-1).type), 'close');
      } else {
        const download = p.waitForEvent('download');
        await click('Share summary');
        const d = await download;
        assert.equal(d.suggestedFilename(), 'YearInMusic.png');
        let png = require('node:fs').readFileSync(await d.path());
        assert.equal(png.readUInt32BE(16), 1206);
        assert.equal(png.readUInt32BE(20), 2256);
        await drag(206, 280, 206, 600);
        assert.equal(await idx(), -1);
        await p.setViewportSize({ width: 990, height: 890 });
        await click('Telegram Stories');
        await p.waitForFunction(() => yearInMusic.page === 1, null, { timeout: 15000 });
        await click('Close');
        assert.equal(await idx(), -1);
        await p.evaluate(() => yearInMusic.open({ ...sampleRecap, name: 'Maya', minutes: 1500 }));
        assert.match(await p.locator('#info').innerText(), /Maya/);
        await p.keyboard.press('ArrowRight');
        assert.match(await p.locator('#info').innerText(), /1,500/);
        assert(
          await p.evaluate(() => {
            try {
              yearInMusic.open({});
              return false;
            } catch {
              return true;
            }
          }),
        );
      }
      assert.deepEqual(errors, []);
      console.log(native ? 'Mocked WKWebView messages OK' : 'Browser flow and PNG OK');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

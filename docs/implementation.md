# Implementation guide

[Back to Year In Music](../README.md)

## Source map

| File | Responsibility |
| --- | --- |
| [chats.js](../src/chats.js) | Chat list, avatars, story rings, animated banner and navigation |
| [app.js](../src/app.js) | Input, playback clock, opening and closing transitions, sharing |
| [stories.js](../src/stories.js) | Seven story layouts, artist reveal, waveform and summary |
| [graphics.js](../src/graphics.js) | Canvas drawing, font and Lottie setup |
| [audio.js](../src/audio.js) | Local decoding, pause, seek and mute |
| [listening.js](../src/listening.js) | Ranking by total audible time |
| [YearInMusic.swift](../iOS/YearInMusic.swift) | UIKit banner, viewer and share sheet |

Edit the files in `src/` and `assets/`, then run `npm run build`. The build writes the standalone [viewer](../index.html) and the two HTML resources in [iOS](../iOS/). The web and iOS viewers use the same compiled HTML.

## Supply listening data

For a fixed recap, replace [data.js](../src/data.js) and rebuild. After the viewer initializes, a host can also call `window.yearInMusic.open(snapshot)`. The snapshot contains a name, minutes, distinct song and artist counts, five song pairs in the form `[title, artist]` and five artist names.

To rank raw listening events, first filter them to the listener’s calendar year and time zone. Each event needs `trackId`, `title`, `artistId`, `artist` and `playedMs`.

```js
function showRecap(name, events) {
  const viewer = window.yearInMusic
  const snapshot = viewer.fromListeningEvents(name, events)
  if (snapshot) viewer.open(snapshot)
}
```

The adapter skips zero-duration plays, counts distinct IDs and ranks by total listening time. Ties retain first appearance. It returns `null` if fewer than five songs or five artists qualify. Artwork and music are bundled separately. Update both to match new rankings.

On iOS, pass a `MusicRecap` to `MusicStoriesController(recap:)`. Omitting it loads Alice’s sample. The host passes structured arguments into the local page and handles close, status bar and PNG share messages. No Telegram backend is included.

## Motion and sound

The [score](../src/score.json) defines the interactive reading times, the shorter demo timeline and the start offsets in the original tracks. The viewer plays each trimmed file from the beginning.

| Start | Scene | Music | Source offset |
| --- | --- | --- | --- |
| 00:00.0 | Chats | Silent | — |
| 00:02.5 | Greeting | Justice · Flower In A Hurricane | 01:01 |
| 00:06.1 | Minutes | PinkPantheress · Stateside | 01:00 |
| 00:09.5 | Song count | ADÉLA · Nicole Kidman | 00:13 |
| 00:12.9 | Top songs | Steve Lacy · oh yeah? | 00:11 |
| 00:17.5 | Artist count | Tame Impala · Loser | 00:00 |
| 00:20.7 | Top artists | Tyler, The Creator · Ring Ring Ring | 01:03 |
| 00:25.0 | Summary | ADÉLA · Nicole Kidman | 00:13 |

At 20.7 seconds, `artistPose` moves each obscured portrait along a curved path into the ranking. `drawMovingArtist` samples that path over 42 ms during the move. Stationary elements render once so the names stay sharp.

The final story stays open in interactive mode. In demo mode, the summary folds back into the Telegram avatar for a seamless replay.

## Test and record

Run the [browser tests](../scripts/test.cjs) after rebuilding. They exercise the two entry points, timed and manual navigation, hold, mute, track switching, ranking, PNG export, loop endpoints and a mock WKWebView bridge. To use a local Chromium installation, set the `CHROME` environment variable to its executable path.

The recording script also needs FFmpeg with libx264, Python 3, NumPy and SciPy. From the repository root, after installing the browser dependencies, run the following commands.

```sh
python3 -m pip install numpy scipy
npm run build
npm run render -- silent.mp4
python3 scripts/music.py music.wav
ffmpeg -i silent.mp4 -i music.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart YearInMusic.mp4
```

The default render is 1,788 frames at 1920 × 1920 and 60 fps. The [README video](demo.mp4) is a compact 1080 × 1080 encode of the same 29.8-second loop.

To regenerate excerpts and spectrum measurements, put the original MP3s in a separate folder. Use one file per artist, with filenames starting with the artist name from the score followed by ` - `. Run `python3 scripts/music.py --extract /path/to/originals music.wav`, then rebuild. The repository includes only the excerpts.

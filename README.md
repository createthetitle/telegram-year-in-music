[![Year In Music for Telegram on iOS. An animated walkthrough of Alice’s seven stories.](docs/preview.webp)](docs/demo.mp4)

# Year In Music

A year of listening, told in seven Telegram Stories. Open the music banner in Chats, see which songs you kept coming back to, and share the highlights as a single card.

**[Watch the 30-second demo with sound](docs/demo.mp4)** · [Try it offline](#try-it-offline) · [Add it to iOS](#add-it-to-ios) · [Explore the code](src/)

## Try it offline

Download [index.html](index.html) using **Download raw file** and open it in a browser. Everything runs locally, including the music and animations. No account, server or build step is required.

Tap **Your Year In Music** above the chats or open the **Telegram** story. The surrounding chats are there to show where the feature fits.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Next or previous story | Tap right or left, or swipe horizontally | → or ← |
| Pause | Hold the story or tap pause | Space |
| Return to Chats | Swipe down or tap × | Esc |

Tap the speaker to toggle sound. On the last story, tap the share arrow to send a PNG or save it locally.

## Inside the recap

Alice listened for **34,759 minutes**. That’s 24 days of music across **1,294 songs** and **1,481 artists**. The demo uses a sample listening history.

- **The artist reveal.** Five blurred portraits move into their ranked positions before their names appear. The motion blur follows each portrait and clears as it settles.
- **The soundtrack.** Each story has its own cue. The waveform follows the recorded audio, and holding a story pauses the music with it.
- **The share card.** The last story combines minutes, top songs and top artists. The exported image leaves out the player controls and device frame.

The [interactive viewer](src/app.js) and [video renderer](scripts/render.cjs) draw the same scenes. Add `?demo` to the local file URL to watch the timed loop. Tap once if the browser blocks audio.

## Add it to iOS

Open this folder as a local Swift package in Xcode and link **YearInMusic** to an iOS 16+ UIKit app. In a view controller with a vertical chat list stack, insert the banner above the chats.

```swift
import YearInMusic

let banner = MusicRecapBanner { [weak self] in
    self?.present(MusicStoriesController(), animated: true)
}
stack.insertArrangedSubview(banner, at: 0)
```

The [Swift package](iOS/YearInMusic.swift) provides a native banner and a full-screen WKWebView. The host can pass a `MusicRecap` snapshot and present the system share sheet. The browser tests cover the message bridge with a mock. The package still needs an Xcode build and device testing.

## Work with the code

```sh
npm ci
npx playwright install chromium
npm run build
npm test
```

Use Node.js 20 or later. See the [implementation guide](docs/implementation.md) for listening data, music cues and video export.

---

Independent feature concept for Telegram on iOS. The demo runs on sample data and does not access Telegram accounts. [Media and credits](docs/credits.md)

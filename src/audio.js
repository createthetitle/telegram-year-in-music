// Play trimmed local excerpts only. Resume a paused page at its current playhead.
const { score, sound, spectrum } = resources;
const starts = [score.intro],
  durations = [],
  motionTime = [];
for (const item of score.pages) {
  durations.push(item.live);
  motionTime.push(item.demo);
  starts.push(Math.round((starts.at(-1) + item.demo) * 60) / 60);
}
let audioContext,
  track,
  muted = false,
  generation = 0;
const decoded = new Map();
function stopAudio() {
  generation++;
  if (!track) return;
  const now = audioContext.currentTime;
  track.gain.gain.cancelScheduledValues(now);
  track.gain.gain.setTargetAtTime(0, now, 0.009);
  track.source.stop(now + 0.045);
  track = null;
}
function decodeTrack(id) {
  if (!decoded.has(id)) {
    const binary = atob(sound[id]),
      bytes = new Uint8Array(binary.length);
    for (let k = 0; k < binary.length; k++) bytes[k] = binary.charCodeAt(k);
    decoded.set(id, audioContext.decodeAudioData(bytes.buffer));
  }
  return decoded.get(id);
}
async function playAudio(index, t = 0, limit = durations[index]) {
  stopAudio();
  if (capture || muted || index < 0 || t >= limit || document.hidden) return;
  const token = generation,
    item = score.pages[index];
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state !== 'running') await audioContext.resume();
    if (generation !== token) return;
    const buffer = await decodeTrack(item.id);
    if (generation !== token) return;
    if (!demo) t = elapsed;
    const remaining = Math.min(buffer.duration, limit) - t;
    if (remaining <= 0.015) return;
    const now = audioContext.currentTime,
      source = audioContext.createBufferSource(),
      gain = audioContext.createGain();
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(audioContext.destination);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.92, now + min(remaining * 0.2, 0.015));
    gain.gain.setValueAtTime(0.92, now + remaining - min(remaining * 0.45, index === 6 ? (demo ? 0.7 : 0.38) : 0.087));
    gain.gain.linearRampToValueAtTime(0, now + remaining);
    track = { source, gain, index };
    source.start(now, t, remaining);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (track?.source === source) track = null;
    };
  } catch (e) {
    console.warn('Playback unavailable', e);
    muted = true;
  }
}
function resumeAudio() {
  if (!paused && !pressed && page >= 0) playAudio(page, elapsed);
}
function toggleAudio() {
  muted = !muted;
  if (muted) stopAudio();
  else resumeAudio();
  labelControls();
  render();
}
function bands(i, t) {
  const frames = spectrum[score.pages[i].id];
  return frames[round(t * 60) % frames.length];
}

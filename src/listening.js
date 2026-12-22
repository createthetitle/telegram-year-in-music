// Aggregate playback events already filtered to the requested calendar year.
// Count distinct track and artist IDs, rank by total audible time and use first
// occurrence as the tie breaker. Skip zero-time entries, such as skipped tracks.
function fromListeningEvents(name, events) {
  const songs = new Map(),
    artists = new Map();
  let total = 0;
  function add(map, id, value, ms) {
    if (!map.has(id)) map.set(id, { value, ms: 0 });
    map.get(id).ms += ms;
  }
  for (const { trackId, title, artistId, artist, playedMs } of events) {
    if (!Number.isSafeInteger(playedMs) || playedMs < 0) throw RangeError('Invalid playback duration');
    if (playedMs === 0) continue;
    if (trackId == null || artistId == null || !title || !artist)
      throw TypeError('Track and artist metadata required');
    total += playedMs;
    add(songs, trackId, [title, artist], playedMs);
    add(artists, artistId, artist, playedMs);
  }
  if (songs.size < 5 || artists.size < 5) return null;
  const top = (m) =>
    Array.from(m.values())
      .sort((a, b) => b.ms - a.ms)
      .slice(0, 5)
      .map((x) => x.value);
  return {
    name,
    minutes: Math.floor(total / 60000),
    songCount: songs.size,
    artistCount: artists.size,
    songs: top(songs),
    artists: top(artists),
  };
}

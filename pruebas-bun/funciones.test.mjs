import test from "node:test";
import assert from "node:assert/strict";
import { YouTubeMusicDataGetter } from "../activity/dataGetter.ts";
test("Reproduce, pausa y recupera datos del reproductor alternativo", (t) => {
  const media = Object.getOwnPropertyDescriptor(navigator, "mediaSession");
  const doc = globalThis.document;
  t.after(() => {
    globalThis.document = doc;
    if (media) Object.defineProperty(navigator, "mediaSession", media);
    else delete navigator.mediaSession;
  });
  const video = { duration: 120, paused: false, currentTime: 3 },
    artista = { textContent: "Autor", href: "https://ejemplo.invalid/artista" },
    album = { textContent: "Disco", href: "https://ejemplo.invalid/disco" };
  const elementos = {
    ".video-stream": video,
    ".ytmusicTrackInfoTitle, .title.ytmusic-player-bar": { textContent: " Tema " },
    ".ytmusicTrackInfoByline a, .byline.ytmusic-player-bar a": artista,
    ".ytmusicTrackInfoByline a[href], .byline a[href]": artista,
    "#song-image img": { src: "https://yt3.googleusercontent.com/prueba=w60-h60" },
    'ytmusic-player-bar[slot="player-bar"]': { getAttribute: () => "ALL" },
  };
  globalThis.document = {
    querySelector: (s) => elementos[s] ?? null,
    querySelectorAll: () => [artista, album],
  };
  Object.defineProperty(navigator, "mediaSession", { configurable: true, value: undefined });
  const pista = new YouTubeMusicDataGetter();
  assert.equal(pista.getMediaData().title, "Tema");
  assert.match(pista.getMediaData().artwork, /w544-h544/);
  assert.equal(pista.getArtistLink(), artista.href);
  assert.equal(pista.getAlbumArtistLink(), artista.href);
  assert.equal(pista.getRepeatMode(), "ALL");
  assert.ok(pista.isPlaying());
  assert.ok(pista.hasValidPlaybackState());
  video.paused = true;
  assert.equal(pista.isPlaying(), false);
  assert.equal(pista.getMediaData().playbackState, "paused");
  delete elementos[".ytmusicTrackInfoTitle, .title.ytmusic-player-bar"];
  assert.equal(pista.getAlbumArtistLink(), album.href);
  assert.equal(pista.getCurrentAndTotalTime(), null);
  elementos[".ytMusicMiniPlayerTimeInfo"] = { textContent: "0:02 / 2:00" };
  assert.deepEqual(pista.getCurrentAndTotalTime(), ["0:02", "2:00"]);
  elementos["#left-controls > span"] = { textContent: "0:04 / 1:00" };
  assert.deepEqual(pista.getCurrentAndTotalTime(), ["0:04", "1:00"]);
  elementos["#left-controls > span"].textContent = "otra vista";
  assert.equal(pista.getCurrentAndTotalTime(), null);
  elementos[".time-info"] = {
    querySelector: (s) => ({ textContent: s.endsWith("current") ? "0:05" : "2:00" }),
  };
  assert.deepEqual(pista.getCurrentAndTotalTime(), ["0:05", "2:00"]);
  document.querySelectorAll = () => [artista];
  assert.equal(pista.getMediaData().album, undefined);
  elementos[".complex-string.ytmusic-player-bar"] = {
    querySelector: () => ({ textContent: " Disco alternativo " }),
  };
  assert.equal(pista.getMediaData().album, "Disco alternativo");
  delete elementos[".video-stream"];
  delete elementos["#song-image img"];
  assert.equal(pista.getMediaData().playbackState, "none");
  Object.defineProperty(navigator, "mediaSession", {
    configurable: true,
    value: { metadata: { title: "Otra", artist: "Otro", album: "B" }, playbackState: "playing" },
  });
  const alternativa = new YouTubeMusicDataGetter();
  assert.ok(alternativa.hasValidPlaybackState());
  assert.ok(alternativa.isPlaying());
  assert.equal(alternativa.getMediaData().title, "Otra");
});

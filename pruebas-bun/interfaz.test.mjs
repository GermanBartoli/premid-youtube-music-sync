import test from "node:test";
import assert from "node:assert/strict";
import { YouTubeMusicDataGetter } from "../activity/dataGetter.ts";
test("Lee la canción de la página y recurre al enlace del reproductor si no hay identificador", () => {
  const antes = globalThis.document;
  try {
    const pista = {
      location: { href: "https://music.youtube.com/watch?v=abcd123&list=lista" },
      querySelector: () => ({ href: "https://music.youtube.com/watch?v=tema456#inicio" }),
    };
    globalThis.document = pista;
    const lector = new YouTubeMusicDataGetter();
    assert.equal(lector.getWatchId(), "abcd123");
    pista.location.href = "https://music.youtube.com/";
    assert.equal(lector.getWatchId(), "tema456");
    pista.querySelector = () => null;
    assert.equal(lector.getWatchId(), undefined);
  } finally {
    globalThis.document = antes;
  }
});

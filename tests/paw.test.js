import test from "node:test";
import assert from "node:assert/strict";
import { renderPawGaugeSVG, renderHandoverSVG, renderEmptySceneSVG } from "../js/svg-art.js";

test("paw pad clamps the fill while preserving the multi-cycle value", () => {
  for (const [ratio, height, label] of [[0, 0, "0%"], [.5, 28, "50%"], [1, 56, "100%"], [1.5, 56, "1.5×"]]) {
    const svg = renderPawGaugeSVG(ratio);
    assert.equal(svg.match(/class="paw-toe"/g).length, 4);
    assert.ok(svg.includes(`aria-label="剩余价值 ${label}"`));
    assert.ok(svg.includes(`width="84" height="${height}"`));
  }
});

test("the train and welcome illustration can share a page with the paw gauge", () => {
  const art = renderHandoverSVG() + renderEmptySceneSVG() + renderPawGaugeSVG(.58);
  const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
  assert.match(art, /prefers-reduced-motion/);
});

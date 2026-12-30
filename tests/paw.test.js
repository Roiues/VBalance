import test from "node:test";
import assert from "node:assert/strict";
import { renderPawGaugeSVG } from "../js/svg-art.js";

test("paw pad clamps the fill while preserving the multi-cycle value", () => {
  for (const [ratio, height, label] of [[0, 0, "0%"], [.5, 28, "50%"], [1, 56, "100%"], [1.5, 56, "1.5×"]]) {
    const svg = renderPawGaugeSVG(ratio);
    assert.equal(svg.match(/class="paw-toe"/g).length, 4);
    assert.ok(svg.includes(`aria-label="剩余价值 ${label}"`));
    assert.ok(svg.includes(`width="84" height="${height}"`));
  }
});

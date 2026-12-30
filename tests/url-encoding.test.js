import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  encodeQueryComponent,
  serializeQueryParams,
  encodeStateToQuery,
  decodeStateFromQuery,
  calculateBundle,
  formatDateISO,
  addDays,
} from "../js/calc.js";
import { DEFAULT_RATES } from "../js/rates.js";
import {
  CARD_THEMES,
  buildCardQuery,
  buildCardUrl,
  buildCardEmbeds,
  buildListingPost,
  generateCardSVG,
} from "../js/card-generator.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

function makeSampleState(overrides = {}) {
  return {
    targetCurrency: "CNY",
    saleMode: "bundle",
    priceInputMode: "total",
    resaleTotal: "88",
    premiumInput: "",
    premiumUnit: "amt",
    fxMode: "ref",
    useCustomRate: false,
    customRate: "",
    items: [
      {
        id: "item-1",
        name: "RN New York 2025 黑五 2C2.5G45G 6T",
        cycle: "annual",
        price: "18.66",
        currency: "USD",
        inputMode: "date",
        expiryDate: "2027-03-16",
        expiryTime: "23:59",
        useTime: false,
        remainingDays: "",
        resalePrice: "",
        specs: { cpu: "2", ram: "2.5GB", disk: "45GB", bw: "", traffic: "" },
        traits: [],
      },
    ],
    ...overrides,
  };
}

test("encodeQueryComponent uses RFC 3986 encodeURIComponent (%20 not +)", () => {
  assert.equal(
    encodeQueryComponent("RN New York 2025 黑五 2C2.5G45G 6T"),
    "RN%20New%20York%202025%20%E9%BB%91%E4%BA%94%202C2.5G45G%206T"
  );
  assert.equal(encodeQueryComponent("a + b"), "a%20%2B%20b");
  assert.equal(encodeQueryComponent("VPS (副本)!'*"), "VPS%20%28%E5%89%AF%E6%9C%AC%29%21%27%2A");
  assert.equal(encodeQueryComponent("2C|2.5GB|45GB"), "2C%7C2.5GB%7C45GB");
  assert.equal(encodeQueryComponent("a&b=c#d?e/f%20"), "a%26b%3Dc%23d%3Fe%2Ff%2520");
});

test("NodeSeek repro: buildCardQuery encodes spaces as %20 with zero + and preserves Chinese & spec separators", () => {
  const state = makeSampleState();
  const qs = buildCardQuery(state, { themeId: "squad", liveMode: true, showSpecs: true });

  assert.equal(qs.includes("+"), false, `Query string must not contain '+': ${qs}`);
  assert.match(qs, /n=RN%20New%20York%202025%20%E9%BB%91%E4%BA%94%202C2\.5G45G%206T(&|$)/);
  assert.match(qs, /specs=2C%7C2\.5GB%7C45GB(&|$)/);
  assert.equal(qs.includes("d="), false, "liveMode=true must omit snapshot date `d`");

  const parsed = new URL(`https://770600.xyz/card.svg?${qs}`).searchParams;
  assert.equal(parsed.get("n"), "RN New York 2025 黑五 2C2.5G45G 6T");
  assert.equal(parsed.get("specs"), "2C|2.5GB|45GB");
  assert.equal(parsed.get("theme"), "squad");
  assert.equal(parsed.get("p"), "18.66");
  assert.equal(parsed.get("r"), "88");
});

test("special characters, Chinese traits, note, and literal + encode once without double-encoding", () => {
  const trickyName = "搬瓦工 (副本) 1C+1G & Pro #1? 50% %20";
  const trickyNote = "带原邮 + Push! 100% 稳 (US/JP)";
  const state = makeSampleState({
    items: [
      {
        ...makeSampleState().items[0],
        name: trickyName,
        specs: { cpu: "1", ram: "1GB", disk: "20GB", bw: "2.5G", traffic: "" },
        traits: ["CN2 GIA", "三网优化", "A+B&C"],
      },
    ],
  });

  const qs = buildCardQuery(state, {
    themeId: "squad",
    liveMode: false,
    showSpecs: true,
    note: trickyNote,
  });

  assert.equal(qs.includes("+"), false);
  assert.equal(qs.includes("("), false);
  assert.equal(qs.includes(")"), false);
  // Literal "%20" in name must become "%2520" (encoded once), never "%252520"
  assert.match(qs, /%2520/);
  assert.equal(qs.includes("%252520"), false);
  // Snapshot date present when liveMode=false
  assert.match(qs, new RegExp(`d=${formatDateISO(new Date())}(&|$)`));

  const parsed = new URL(`https://770600.xyz/card.svg?${qs}`).searchParams;
  assert.equal(parsed.get("n"), trickyName);
  assert.equal(parsed.get("note"), trickyNote);
  assert.equal(parsed.get("traits"), "CN2 GIA|三网优化|A+B&C");
  assert.equal(parsed.get("specs"), "1C|1GB|20GB|2.5G");
});

test("buildCardUrl, buildCardEmbeds, and buildListingPost share identical URL without double-encoding", () => {
  const state = makeSampleState({
    items: [
      {
        ...makeSampleState().items[0],
        name: "RN New York (副本) 1C+1G",
        traits: ["CN2 GIA", "三网优化"],
      },
    ],
  });
  const url = buildCardUrl("https://770600.xyz/", state, { themeId: "squad", liveMode: true });
  assert.ok(url.startsWith("https://770600.xyz/card.svg?v=1&"));
  assert.equal(url.includes("+//"), false);
  assert.equal(url.includes("+"), false, `Card URL must not contain '+': ${url}`);
  assert.equal(url.includes("%2520"), false, `Card URL must not double-encode spaces: ${url}`);
  assert.equal(url.includes("("), false);
  assert.equal(url.includes(")"), false);

  const embeds = buildCardEmbeds(url, true);
  assert.equal(embeds.url, url);
  assert.equal(embeds.markdown, `![Vbalance 动态估值卡片](${url})`);
  assert.equal(embeds.bbcode, `[img]${url}[/img]`);
  assert.equal(
    embeds.html.replace(/&amp;/g, "&").replace(/&quot;/g, '"'),
    `<img src="${url}" alt="Vbalance 动态估值卡片" width="720" height="420" />`
  );

  const calc = calculateBundle(state, DEFAULT_RATES);
  const mdPost = buildListingPost(calc, state, "markdown", "带原邮", url, true);
  const bbPost = buildListingPost(calc, state, "bbcode", "带原邮", url, true);
  const htmlPost = buildListingPost(calc, state, "html", "带原邮", url, true);
  const textPost = buildListingPost(calc, state, "text", "带原邮", url, true);

  assert.ok(mdPost.startsWith(`![Vbalance 动态估值卡片](${url})\n\n`));
  assert.ok(bbPost.startsWith(`[img]${url}[/img]\n\n`));
  assert.ok(htmlPost.includes(`<img src="${url.replace(/&/g, "&amp;")}"`));
  assert.ok(textPost.includes(`动态卡片：${url}`));
});

test("buildCardQuery resolves inputMode='days' accurately", () => {
  const state = makeSampleState({
    items: [
      {
        ...makeSampleState().items[0],
        inputMode: "days",
        remainingDays: "100",
        expiryDate: "2020-01-01",
      },
    ],
  });
  const qs = buildCardQuery(state, { themeId: "squad", liveMode: true });
  const parsed = new URL(`https://770600.xyz/card.svg?${qs}`).searchParams;
  assert.equal(parsed.get("e"), formatDateISO(addDays(new Date(), 100)));
});

test("encodeStateToQuery and decodeStateFromQuery encode %20, preserve special chars, and keep legacy + support", () => {
  const state = makeSampleState({
    items: [
      {
        ...makeSampleState().items[0],
        name: "RN New York 2025 黑五 1C+1G (副本) & %20",
        traits: ["CN2 GIA", "三网优化"],
      },
    ],
    priceInputMode: "premium",
    premiumInput: "50",
    premiumUnit: "amt",
  });

  const qs = encodeStateToQuery(state);
  assert.equal(qs.includes("+"), false, `Share link query must not contain '+': ${qs}`);
  assert.match(qs, /%20/);
  assert.match(qs, /%2B/);
  assert.match(qs, /%7C/);
  assert.match(qs, /%2520/);

  const decoded = decodeStateFromQuery(`?${qs}`);
  assert.ok(decoded);
  assert.equal(decoded.targetCurrency, "CNY");
  assert.equal(decoded.priceInputMode, "premium");
  assert.equal(decoded.premiumInput, "50");
  assert.equal(decoded.items[0].name, "RN New York 2025 黑五 1C+1G (副本) & %20");
  assert.deepEqual(decoded.items[0].traits, ["CN2 GIA", "三网优化"]);

  // Legacy URLs using '+' for spaces must remain decodable
  const legacyDecoded = decodeStateFromQuery("?v=1&t=CNY&i=18.66,USD,annual,2027-03-16,RN+New+York,,2,2.5GB,45GB,,,CN2+GIA|三网优化");
  assert.ok(legacyDecoded);
  assert.equal(legacyDecoded.items[0].name, "RN New York");
  assert.deepEqual(legacyDecoded.items[0].traits, ["CN2 GIA", "三网优化"]);
});

test("serializeQueryParams drops null/undefined values and encodes keys once", () => {
  const out = serializeQueryParams([
    ["a b", "c d"],
    ["skipNull", null],
    ["skipUndef", undefined],
    ["k", "v=1&2+3"],
  ]);
  assert.equal(out, "a%20b=c%20d&k=v%3D1%262%2B3");
});

test("bundle sanity: encodeStateToQuery and buildCardQuery do not serialize via URLSearchParams", () => {
  const bundle = fs.readFileSync(path.join(ROOT_DIR, "js/app.bundle.js"), "utf8");
  const encStart = bundle.indexOf("function encodeStateToQuery(");
  const decStart = bundle.indexOf("function decodeStateFromQuery(");
  const cardStart = bundle.indexOf("function buildCardQuery(");
  const cardEnd = bundle.indexOf("function buildCardUrl(");
  assert.ok(encStart !== -1 && decStart > encStart);
  assert.ok(cardStart !== -1 && cardEnd > cardStart);
  assert.equal(bundle.slice(encStart, decStart).includes("URLSearchParams"), false);
  assert.equal(bundle.slice(cardStart, cardEnd).includes("URLSearchParams"), false);
});

test("live /card.svg endpoint parses %20, %2B, %7C, Chinese, special chars, and legacy + spaces", async () => {
  const port = 18080 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(ROOT_DIR, "server.js")], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", ADMIN_PASSWORD: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("server startup timeout")), 5000);
      child.stdout.on("data", (chunk) => {
        if (chunk.toString().includes("running on")) {
          clearTimeout(timer);
          resolve();
        }
      });
      child.once("exit", (code) => {
        clearTimeout(timer);
        reject(new Error(`server exited early with ${code}`));
      });
    });

    const state = makeSampleState({
      items: [
        {
          ...makeSampleState().items[0],
          name: "RN New York 1C+1G & 黑五",
          traits: ["CN2 GIA", "三网优化"],
        },
      ],
    });
    const url = buildCardUrl(`http://127.0.0.1:${port}`, state, { themeId: "squad", liveMode: true });
    assert.equal(url.includes("+"), false);

    const res = await fetch(url);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") || "", /image\/svg\+xml/);
    assert.equal(res.headers.get("cdn-cache-control"), "public, max-age=300");
    assert.equal(res.headers.get("cross-origin-resource-policy"), "cross-origin");
    const svg = await res.text();
    assert.ok(svg.includes("RN New York 1C+1G &amp; 黑五"));
    assert.ok(svg.includes(">2C<"));
    assert.ok(svg.includes(">2.5GB<"));
    assert.ok(svg.includes(">45GB<"));
    assert.ok(svg.includes(">CN2 GIA<"));

    // Legacy '+'-space URL must still succeed
    const legacyUrl = `http://127.0.0.1:${port}/card.svg?v=1&p=18.66&c=USD&cy=annual&e=2027-03-16&t=CNY&n=RN+New+York+2025+%E9%BB%91%E4%BA%94&r=88&theme=squad&specs=2C%7C2.5GB%7C45GB`;
    const legacyRes = await fetch(legacyUrl);
    assert.equal(legacyRes.status, 200);
    const legacySvg = await legacyRes.text();
    assert.ok(legacySvg.includes("RN New York 2025 黑五"));
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = new Promise((resolve) => child.once("exit", resolve));
      child.kill("SIGTERM");
      await exited;
    }
  }
});

test("all 9 themes include rich CSS @keyframes in live mode, have no transform attribute conflicts, and omit animations on staticExport", () => {
  const state = makeSampleState({
    items: [
      {
        ...makeSampleState().items[0],
        name: "搬瓦工 CN2 GIA",
        traits: ["CN2 GIA", "三网优化"],
      },
    ],
  });
  const calc = calculateBundle(state, DEFAULT_RATES, new Date("2026-12-19T12:00:00Z"));
  const requiredKeyframes = [
    "@keyframes vb-cat-breathe",
    "@keyframes vb-tail-wag",
    "@keyframes vb-blink",
    "@keyframes vb-seg-in",
    "@keyframes vb-stamp-slam",
    "@keyframes vb-live-ring",
    "@keyframes vb-rise",
    "@keyframes vb-price-pop",
    "@keyframes vb-sheen",
    "@keyframes vb-dash-march",
  ];

  for (const theme of CARD_THEMES) {
    const liveSvg = generateCardSVG(calc, state, {
      themeId: theme.id,
      liveMode: true,
      staticExport: false,
      refDateISO: "2026-12-19",
    });
    assert.ok(liveSvg.includes('xmlns:xlink="http://www.w3.org/1999/xlink"'), `${theme.id} live SVG missing xmlns:xlink`);
    assert.ok(
      liveSvg.includes('<image x="-16" y="-16" width="32" height="32" href="data:image/png;base64,'),
      `${theme.id} live SVG missing embedded logo image`
    );
    assert.ok(liveSvg.includes("<style>"), `${theme.id} live SVG must contain <style>`);
    const stationCard = theme.id === "squad";
    if (stationCard) {
      assert.match(liveSvg, /星夜列车/);
      assert.doesNotMatch(liveSvg, /ticket_clip|vb-stamp-slam/);
    }
    const stationFrames = [
      "star-breathe", "star-tail", "star-blink", "star-tilt", "star-meteor",
      "star-flash", "star-drift", "rail-dawn", "rail-moon", "rail-glint",
    ].map(part => "@keyframes " + part);
    for (const kf of stationCard ? stationFrames : requiredKeyframes) {
      assert.ok(liveSvg.includes(kf), `${theme.id} live SVG missing ${kf}`);
    }
    // No element with a vb-* animation class may also carry an SVG transform="..." attribute
    const conflictRe = /<[^>]*\bclass="vb-[^"]*"[^>]*\btransform="/g;
    const conflictRe2 = /<[^>]*\btransform="[^"]*"[^>]*\bclass="vb-/g;
    assert.equal(conflictRe.test(liveSvg), false, `${theme.id} has class+transform conflict`);
    assert.equal(conflictRe2.test(liveSvg), false, `${theme.id} has transform+class conflict`);

    const staticSvg = generateCardSVG(calc, state, {
      themeId: theme.id,
      liveMode: true,
      staticExport: true,
      refDateISO: "2026-12-19",
    });
    assert.ok(staticSvg.includes('xmlns:xlink="http://www.w3.org/1999/xlink"'), `${theme.id} static SVG missing xmlns:xlink`);
    assert.ok(
      staticSvg.includes('<image x="-16" y="-16" width="32" height="32" href="data:image/png;base64,'),
      `${theme.id} static SVG missing embedded logo image`
    );
    assert.equal(staticSvg.includes("<style>"), false, `${theme.id} static SVG must omit <style>`);
    assert.equal(staticSvg.includes("@keyframes"), false, `${theme.id} static SVG must omit @keyframes`);
    assert.equal(staticSvg.includes("animation-delay"), false, `${theme.id} static SVG must omit animation-delay`);
    assert.equal(staticSvg.includes("vb-sheen"), false, `${theme.id} static SVG must omit sheen`);
    assert.equal(staticSvg.includes("vb-live-ring"), false, `${theme.id} static SVG must omit live ring`);
  }
});

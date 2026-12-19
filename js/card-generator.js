// 9-Theme Dynamic SVG Trade Card Generator, Live Daily /card.svg URL Builder, PNG Exporter & Forum Post Builder
import { formatMoney, CURRENCIES } from "./rates.js";
import { formatDateISO, addDays, serializeQueryParams } from "./calc.js";

export const CARD_THEMES = [
  {
    id: "squad", name: "橘子小队", dot: "#ff9d25", custom: true,
    bg1: "#fffbed", bg2: "#ffefac", panel: "#fff0ce", border: "#48261c",
    ink: "#48261c", muted: "#795644", accent: "#ff831d", accentSoft: "#ffe393",
    good: "#3f9b5e", bad: "#f05b40",
  },
  {
    id: "tangerine", name: "橘光", dot: "#ff7a14",
    bg1: "#2b1608", bg2: "#160d07", panel: "rgba(255,148,36,0.1)", border: "rgba(255,138,24,0.38)",
    ink: "#fff4e6", muted: "#f0b985", accent: "#ff851b", accentSoft: "rgba(255,126,20,0.22)",
    good: "#34d399", bad: "#ff5c3a",
  },
  {
    id: "obsidian", name: "墨夜", dot: "#f0923a",
    bg1: "#181512", bg2: "#100e0c", panel: "#221e1a", border: "#3d352d",
    ink: "#f5efe6", muted: "#a89f92", accent: "#f0923a", accentSoft: "#3a2819",
    good: "#34d399", bad: "#f15244",
  },
  {
    id: "sunset", name: "落日", dot: "#ff7e5f",
    bg1: "#3b1d2a", bg2: "#1d1522", panel: "rgba(255,255,255,0.08)", border: "rgba(255,160,122,0.32)",
    ink: "#fff5ee", muted: "#f2bfb0", accent: "#ff8c69", accentSoft: "rgba(255,140,105,0.2)",
    good: "#6ee7b7", bad: "#ff6b6b",
  },
  {
    id: "aurora", name: "极光", dot: "#2dd4bf",
    bg1: "#0c2229", bg2: "#0d1624", panel: "rgba(45,212,191,0.09)", border: "rgba(45,212,191,0.3)",
    ink: "#ecfeff", muted: "#99d6d3", accent: "#2dd4bf", accentSoft: "rgba(45,212,191,0.2)",
    good: "#34d399", bad: "#fb7185",
  },
  {
    id: "terminal", name: "终端", dot: "#22c55e",
    bg1: "#0a100c", bg2: "#050806", panel: "#101a13", border: "#1f4d2e",
    ink: "#d8ffe0", muted: "#6cb882", accent: "#22c55e", accentSoft: "#0e2917",
    good: "#4ade80", bad: "#f87171",
  },
  {
    id: "matcha", name: "抹茶", dot: "#6b8f5e",
    bg1: "#f1f5eb", bg2: "#e3ebd9", panel: "#ffffff", border: "#cbd8bd",
    ink: "#222e1d", muted: "#5f7056", accent: "#4d7c3f", accentSoft: "#e4eddc",
    good: "#15803d", bad: "#c83e32",
  },
  {
    id: "glacier", name: "冰川", dot: "#0ea5e9",
    bg1: "#eff8ff", bg2: "#dceeff", panel: "#ffffff", border: "#bdd8f0",
    ink: "#0f2438", muted: "#4e6d88", accent: "#0284c7", accentSoft: "#e0f2fe",
    good: "#059669", bad: "#dc2626",
  },
  {
    id: "sakura", name: "樱花", dot: "#e87ea1",
    bg1: "#fff2f6", bg2: "#fce2eb", panel: "#ffffff", border: "#f2c3d4",
    ink: "#3a1e29", muted: "#8c5c6d", accent: "#d94f7d", accentSoft: "#ffe4ed",
    good: "#059669", bad: "#cf2e44",
  },
];

// Embedded two-tone tangerine slice icon for non-squad themes
const EMBED_LOGO_URI = "data:image/png;base64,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PDnj3Llz6uuvvx6zdevWmTfffPPH6P07I4qY/d5tt91m37Zt284f//jHI9LS0kzV1dV6XV1d15EjR8zTpk0TFy9ebHzttdfM48aNu+XKK69s3blzZ/KAAQP8LpfL3NDQcE1mZmb57NmzjY2NjUpHR4e+bt26jClTpiRkZWXtPXPmzM8SExOdxcXF9pKSkkP/93//17J79+5uAN8E8D8A3u0P96u4BsA3ATgBbO6r89fV1Rlp4+3fv9+7cOHCzT//+c+vysjIUJ9++mlPZWVl1pNPPnkIQENf3f8r7gH4u3HSpEmz9+zZk1xbW2tOSUkRLl26JOTk5JhKSkrM6enpqfT82bNn1R07drSvXr06eujQoR0TJ04cOm7cOGNhYaHjzJkzrQsXLrR4vd7O5ORkc1FR0eQrr7zyNQAJAJYCWNpXFX911/o392/293gA3n///e6ysjLv6tWrH77rrrviPv3009YXXnihcM6cOSVOp1NdtWpV/vbt21cAiO2r+wPAAgDbNm7ceE12dnbK/v37lY8++ijq5ptvjjl//rz64osv6gB2A7jv/vvvN5WUlMzKzs4+c+7cuaiXXnrp6cTERFVRFGXFihUZP/rRj74aMWLEkKioKOvNN9+8cM2aNbsApPZlR3a7c76t3+c76F9WVlY2NDRsHzBgwOCLLrro9dOnTz+2evXq+gceeOCxW2655Z2+vD8AJAM4tm3bNltRUdHVJ0+e1E+cOGH87LPPYpYsWaI7HA7D6NGjf4P/D7n33nvv2QcffHCi0WhsPX78uHLs2LGZOTk57S0tLR0XLlwwnDp1yjFkyBD7oEGD9CeeeKIVwKAA6m/sD/4V9957r7R69eo5J0+etN544432gQMHNvv9fmXLli2tGzZsGFpQUOBH35sA0fvvv+9av369c82aNWOzs7NTH374YUdOTo7W2tpqTE1NlU0m0w0//elPAaAaQAOA5Xfeeec7ycnJtTfffLMFwB4A41966aWHx4wZsy8tLc1z5swZe1lZmeC9H72/D0B0uJX8f+G6667r9Pv9RrfbbTx37pxp586d+ltvvRV14cIF46uvvtqMvm9C0R999JH86KOPDj927JgFwI1//vOf3ampqaakpCRh/fr1dRs3btxaXl4+qaurS0hNTRUXLVpUn52dnfvZZ5+VLV++XAZwC4CPKysrm9asWfOXO++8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";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Compute approximate text width for pill sizing (CJK chars ~1.8x ASCII)
function approxWidth(str, fontSize = 11.5) {
  let units = 0;
  for (const ch of String(str)) {
    units += /[^\x00-\xff]/.test(ch) ? 1.05 : 0.62;
  }
  return units * fontSize;
}

// Build compact /card.svg query string (omits `d` when liveMode is true for daily auto-updates)
// Uses single-pass RFC 3986 encodeURIComponent so spaces encode as %20 (never '+') for Markdown proxy compatibility.
export function buildCardQuery(state, options = {}) {
  const first = state.items[0];
  if (!first) return "";
  const expiryISO = first.inputMode === "days"
    ? formatDateISO(addDays(new Date(), Number(first.remainingDays) || 0))
    : (first.expiryDate || formatDateISO(new Date()));
  const entries = [
    ["v", "1"],
    ["p", first.price || "0"],
    ["c", first.currency || "USD"],
    ["cy", first.cycle || "annual"],
    ["e", expiryISO],
    ["t", state.targetCurrency || "CNY"],
  ];
  if (first.name) entries.push(["n", first.name]);
  if (state.priceInputMode === "total" && state.resaleTotal !== "") {
    entries.push(["r", state.resaleTotal]);
  } else if (state.priceInputMode === "premium" && state.premiumInput !== "") {
    entries.push(["pm", `${state.premiumInput}:${state.premiumUnit}`]);
  }
  if (state.useCustomRate && state.customRate) entries.push(["fx", state.customRate]);
  entries.push(["theme", options.themeId || "squad"]);
  if (options.showSpecs !== false) {
    const sp = [
      first.specs?.cpu ? `${first.specs.cpu}C` : "",
      first.specs?.ram || "",
      first.specs?.disk || "",
      first.specs?.bw || "",
    ].filter(Boolean);
    if (sp.length) entries.push(["specs", sp.join("|")]);
    if (first.traits?.length) entries.push(["traits", first.traits.slice(0, 4).join("|")]);
  }
  if (options.note) entries.push(["note", options.note.trim()]);
  // If NOT liveMode (locked snapshot), freeze date `d`
  if (options.liveMode === false) {
    entries.push(["d", formatDateISO(new Date())]);
  }
  return serializeQueryParams(entries);
}

// Build full /card.svg URL once without re-encoding query parameters
export function buildCardUrl(baseOrigin, state, options = {}) {
  const qs = buildCardQuery(state, options);
  if (!qs) return "";
  const origin = String(baseOrigin || "").replace(/\/+$/, "");
  return `${origin}/card.svg?${qs}`;
}

// Build Markdown, BBCode, HTML, and direct embed snippets from an already-encoded card URL
export function buildCardEmbeds(url, liveMode = true) {
  if (!url) return { url: "", markdown: "", bbcode: "", html: "" };
  const label = liveMode ? "Vbalance 动态估值卡片" : "Vbalance 估值快照卡片";
  const htmlSrc = String(url).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return {
    url,
    markdown: `![${label}](${url})`,
    bbcode: `[img]${url}[/img]`,
    html: `<img src="${htmlSrc}" alt="${label}" width="680" height="390" />`,
  };
}

// Render the signature animated 橘子小队 ("Orange Squad") ticket card
function renderOrangeSquadSVG(calc, state, options = {}) {
  const note = (options.note || "").trim();
  const showSpecs = options.showSpecs !== false;
  const liveMode = options.liveMode !== false;
  const staticExport = options.staticExport === true;

  const first = calc.validItems[0];
  const title =
    calc.validItems.length > 1
      ? `${first.item.name || "VPS 打包单"} 等 ${calc.validItems.length} 台`
      : first.item.name || "VPS 剩余价值评估";

  const mainVal = formatMoney(calc.totalRemainingTarget, state.targetCurrency);
  const origVal = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  const dailyVal = formatMoney(calc.totalDailyTarget, state.targetCurrency);
  const refDateStr = options.refDateISO || formatDateISO(new Date());
  const todayDot = refDateStr.replace(/-/g, ".");
  const expStr = formatDateISO(calc.primaryExpiry);
  const clampedRatio = Math.max(0, Math.min(1, calc.avgRatio));
  const meterW = (138.9 * clampedRatio).toFixed(3);
  const meterText = calc.avgRatio > 1.005 ? `${calc.avgRatio.toFixed(1)}×` : `${calc.avgPercent.toFixed(2)}%`;

  // Auto-scale hero price font size so long amounts stay strictly left of x=346
  const valLen = mainVal.length;
  const priceSize = valLen <= 7 ? 56 : valLen <= 9 ? 48 : valLen <= 11 ? 41 : 35;

  // Auto-scale machine title so long names never overlap the scalloped playfield (max ~325px from x=30)
  let displayTitle = title;
  const rawTitleUnits = approxWidth(displayTitle, 1);
  let titleSize = Math.min(25, Math.max(15.5, rawTitleUnits > 0 ? 325 / rawTitleUnits : 25));
  if (approxWidth(displayTitle, titleSize) > 325) {
    while (displayTitle.length > 4 && approxWidth(`${displayTitle}…`, titleSize) > 325) {
      displayTitle = displayTitle.slice(0, -1);
    }
    displayTitle = `${displayTitle}…`;
  }

  // Build yellow spec pills + green trait pills capped cleanly before x=348
  const specItems = [];
  if (showSpecs) {
    if (first.item.specs?.cpu) specItems.push({ t: `${first.item.specs.cpu}C`, bg: "#ffe393" });
    if (first.item.specs?.ram) specItems.push({ t: first.item.specs.ram, bg: "#ffe393" });
    if (first.item.specs?.disk) specItems.push({ t: first.item.specs.disk, bg: "#ffe393" });
    if (first.item.specs?.bw) specItems.push({ t: first.item.specs.bw, bg: "#ffe393" });
    (first.item.traits || []).slice(0, 4).forEach((t) => specItems.push({ t, bg: "#d7efa6" }));
  }
  let pillX = 0;
  const pillSVGs = [];
  for (const item of specItems) {
    const w = Math.max(34, approxWidth(item.t, 11.2) + 13);
    if (pillX + w > 338) break;
    pillSVGs.push(
      `<g transform="translate(${pillX.toFixed(1)} 0)"><rect x="0" y="0" width="${w.toFixed(1)}" height="24" rx="10.5" fill="${item.bg}" stroke="#48261c" stroke-width="1.4"/><text x="${(w / 2).toFixed(1)}" y="16.4" font-size="11.2" font-weight="750" fill="#48261c" text-anchor="middle">${esc(item.t)}</text></g>`
    );
    pillX += w + 5.6;
  }

  // Wax seal color & label
  const hasStamp = calc.verdict !== "none";
  const sealColor = calc.verdict === "profit" ? "#f05b40" : calc.verdict === "discount" ? "#3f9b5e" : "#d98a1c";
  const sealLabel = calc.verdict === "profit" ? "溢价" : calc.verdict === "discount" ? "折价" : "平价";
  const deltaStr = calc.premium !== null ? formatMoney(calc.premium, state.targetCurrency, true) : "";
  const resaleDisplay = calc.resalePrice !== null ? formatMoney(calc.resalePrice, state.targetCurrency) : `${origVal}`;
  const thirdColLabel = calc.resalePrice !== null ? "转让报价" : "购买原价";

  // 20 scalloped wax seal petals
  let petals = "";
  for (let i = 0; i < 20; i++) {
    petals += `<g transform="rotate(${i * 18})"><ellipse cx="0" cy="-39.5" rx="7.8" ry="7.8" fill="${sealColor}"/></g>`;
  }

  const badgeText = liveMode ? "动态估值" : "锁定快照";
  const badgeBg = liveMode ? "#ddf3b3" : "#ffe8a3";
  const badgeDot = liveMode ? "#6bc66a" : "#ff9d25";
  const currName = CURRENCIES[state.targetCurrency]?.name || state.targetCurrency;

  // Meter animation omitted on staticExport so PNG rasterizer draws full filled bar
  const meterAnimStyle = staticExport ? "" : `style="animation:op-meter 0.9s ease-in-out 0.04s 1 both"`;
  const motionCSS = staticExport ? "" : `
@keyframes op-hug{0%{transform:translate(0px,0px) rotate(-1deg) scale(1,1)}24%{transform:translate(0px,-4px) rotate(1.5deg) scale(1,1.01)}50%{transform:translate(0px,0px) rotate(-1deg) scale(1,1)}75%{transform:translate(0px,-3px) rotate(-2.5deg) scale(1,1.01)}100%{transform:translate(0px,0px) rotate(-1deg) scale(1,1)}}
@keyframes op-blink{0%,22%,26%,68%,72%,100%{transform:scale(1,1)}24%,70%{transform:scale(1,0.08)}}
@keyframes op-bud{0%{transform:rotate(-3deg)}26%{transform:translateY(-1px) rotate(5deg)}49%{transform:rotate(-2deg)}74%{transform:translateY(-1px) rotate(4deg)}100%{transform:rotate(-3deg)}}
@keyframes op-hop{0%,32%,64%,81%,100%{transform:translate(0,0) rotate(0) scale(1,1)}8%{transform:translate(0,2px) scale(1.04,0.95)}17%{transform:translate(0,-9px) rotate(-8deg) scale(0.99,1.04)}25%{transform:translate(0,1px) rotate(2deg) scale(1.03,0.97)}72%{transform:translate(0,-5px) rotate(4deg)}}
@keyframes op-fly{0%,50%,100%{transform:translate(0,0) rotate(-3deg)}25%{transform:translate(2px,-8px) rotate(6deg)}75%{transform:translate(-3px,-6px) rotate(-8deg)}}
@keyframes op-twinkle{0%,100%{transform:rotate(-9deg) scale(0.78)}50%{transform:rotate(7deg) scale(1.12)}}
@keyframes op-heart{0%,50%,100%{transform:translate(0,0) scale(1)}24%{transform:translate(0,-3px) rotate(5deg) scale(1.09)}}
@keyframes op-mark{0%{transform:translateY(-3px) rotate(8deg) scale(1.16)}45%{transform:rotate(-3deg) scale(0.92)}73%{transform:rotate(1deg) scale(1.055)}100%{transform:rotate(0) scale(1)}}
@keyframes op-meter{0%{transform:scale(0.001,1)}100%{transform:scale(1,1)}}
@media (prefers-reduced-motion:reduce){.op-motion{animation:none!important}}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="680" height="390" viewBox="0 0 680 390" role="img" aria-labelledby="op-title op-desc" stroke-linejoin="round" stroke-linecap="round" font-family="Arial,'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif">
<title id="op-title">Vbalance · ${esc(title)} · ${esc(mainVal)}</title>
<desc id="op-desc">橘子小队。剩余价值占原价 ${calc.avgPercent.toFixed(2)}%，${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天，到期日期 ${esc(expStr)}。Vbalance · VPS 剩余价值计算器</desc>
<defs>
  <clipPath id="op-card"><path d="M31 2H649Q678 2 678 31V260A11 11 0 0 0 678 282V359Q678 388 649 388H31Q2 388 2 359V282A11 11 0 0 0 2 260V31Q2 2 31 2Z" fill="white"/></clipPath>
  <clipPath id="op-play"><path d="M406 -5C386 7 386 34 398 46C363 48 353 84 377 104C342 114 345 155 372 165C347 185 355 216 379 221C356 245 371 270 396 283H700V-5Z" fill="white"/></clipPath>
  <pattern id="op-check" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="18" height="36" fill="#ffce47" opacity=".23"/><rect width="36" height="18" fill="#ffce47" opacity=".23"/></pattern>
  <g id="op-flower"><g transform="rotate(0)"><ellipse cx="0" cy="-7" rx="5.4" ry="7.5" fill="#fffef6"/></g><g transform="rotate(72)"><ellipse cx="0" cy="-7" rx="5.4" ry="7.5" fill="#fffef6"/></g><g transform="rotate(144)"><ellipse cx="0" cy="-7" rx="5.4" ry="7.5" fill="#fffef6"/></g><g transform="rotate(216)"><ellipse cx="0" cy="-7" rx="5.4" ry="7.5" fill="#fffef6"/></g><g transform="rotate(288)"><ellipse cx="0" cy="-7" rx="5.4" ry="7.5" fill="#fffef6"/></g><ellipse cx="0" cy="0" rx="4.4" ry="4.4" fill="#ffdc44" stroke="#48261c" stroke-width="1.6"/></g>
  <g id="op-leaf"><path d="M0 0C6-23 29-35 60-23C53-5 32 13 0 0Z" fill="#94d348" stroke="#48261c" stroke-width="3.8"/><path d="M2-1Q30-18 57-22C45-4 27 9 2-1Z" fill="#63be67"/><path d="M0 0Q20-11 40-15" fill="none" stroke="#48261c" stroke-width="2.8"/></g>
  <g id="op-heart"><path d="M0 12C-9 5-18-2-12-10Q-6-17 0-8Q7-17 13-10C20-1 7 9 0 12Z" fill="#ff7867" stroke="#48261c" stroke-width="2.7"/></g>
  <g id="op-spark"><path d="M0-14Q2-3 12 0Q2 3 0 14Q-2 3-12 0Q-2-3 0-14Z" fill="#ffdc44" stroke="#48261c" stroke-width="2.7"/></g>
  <g id="op-eye"><ellipse cx="0" cy="0" rx="6.2" ry="8.8" fill="#40251c"/><ellipse cx="1.7" cy="-3.1" rx="1.95" ry="1.95" fill="#fffcee"/></g>
  <g id="op-cheek"><ellipse cx="0" cy="0" rx="12.7" ry="6.9" fill="#ff7867"/><path d="M-5 1l2-3M1 2l2-3" fill="none" stroke="#ffb799" stroke-width="1.75"/></g>
  <g id="op-star"><path d="M0-6L2-2 6-1.4 3 1.6 3.8 5.8 0 3.8-3.8 5.8-3 1.6-6-1.4-2-2Z" fill="#fff6c9"/></g>
  <g id="op-wedge"><path d="M-47 0Q-50 0-49 5C-42 62 42 62 49 5Q50 0 47 0Z" fill="#ff962b" stroke="#48261c" stroke-width="3.7"/><path d="M-42 4C-36 52 36 52 42 4Z" fill="#fff5bd"/><g transform="translate(0 3) rotate(-72)"><path d="M-2 7Q0 2 2 7L9 29Q11 34 6 34.5Q0 36-6 34.5Q-11 34-9 29Z" fill="#ffbc24"/></g><g transform="translate(0 3) rotate(-36)"><path d="M-2 7Q0 2 2 7L9 29Q11 34 6 34.5Q0 36-6 34.5Q-11 34-9 29Z" fill="#ff8b20"/></g><g transform="translate(0 3) rotate(0)"><path d="M-2 7Q0 2 2 7L9 29Q11 34 6 34.5Q0 36-6 34.5Q-11 34-9 29Z" fill="#ffbc24"/></g><g transform="translate(0 3) rotate(36)"><path d="M-2 7Q0 2 2 7L9 29Q11 34 6 34.5Q0 36-6 34.5Q-11 34-9 29Z" fill="#ff8b20"/></g><g transform="translate(0 3) rotate(72)"><path d="M-2 7Q0 2 2 7L9 29Q11 34 6 34.5Q0 36-6 34.5Q-11 34-9 29Z" fill="#ffbc24"/></g></g>
  <g id="op-logo"><path d="M-19 0Q-22 0-21 3C-17 27 17 27 21 3Q22 0 19 0Z" fill="#ff9027" stroke="#48261c" stroke-width="2.6"/><path d="M-17 2C-14 21 14 21 17 2Z" fill="#fff5c3"/><g transform="translate(0 2) rotate(-60)"><path d="M0 2L6 11Q0 15-6 11Z" fill="#ffb824"/></g><g transform="translate(0 2) rotate(0)"><path d="M0 2L6 11Q0 15-6 11Z" fill="#ff831d"/></g><g transform="translate(0 2) rotate(60)"><path d="M0 2L6 11Q0 15-6 11Z" fill="#ffb824"/></g></g>
  <clipPath id="op-meter"><rect x="0" y="0" width="${meterW}" height="21" rx="0" fill="#fff"/></clipPath>
  <style>${motionCSS}</style>
</defs>
<g clip-path="url(#op-card)">
  <rect x="0" y="0" width="680" height="390" fill="#fffbed"/>
  <path d="M406 -5C386 7 386 34 398 46C363 48 353 84 377 104C342 114 345 155 372 165C347 185 355 216 379 221C356 245 371 270 396 283H700V-5Z" fill="#ffefac"/>
  <g clip-path="url(#op-play)"><rect x="318" y="0" width="365" height="283" fill="url(#op-check)"/></g>

  <!-- Right Playfield: 橘子小队 -->
  <g>
    <use xlink:href="#op-flower" transform="translate(649 36) rotate(17) scale(0.92)"/>
    <use xlink:href="#op-flower" transform="translate(380 130) rotate(13) scale(0.64)"/>
    <use xlink:href="#op-flower" transform="translate(661 230) rotate(21) scale(0.7)"/>
    <g transform="translate(410 82) rotate(-10) scale(0.88)"><g class="op-motion" style="animation:op-twinkle 2s ease-in-out -0.4s infinite"><use xlink:href="#op-spark"/></g></g>
    <g transform="translate(613 53) rotate(11) scale(0.85)"><g class="op-motion" style="animation:op-twinkle 2s ease-in-out -1.1s infinite"><use xlink:href="#op-spark"/></g></g>
    <g transform="translate(656 168) rotate(10) scale(0.72)"><g class="op-motion" style="animation:op-twinkle 2s ease-in-out -1.5s infinite"><use xlink:href="#op-spark"/></g></g>
    <g transform="translate(388 96) scale(0.47)"><g class="op-motion" style="animation:op-twinkle 2s ease-in-out -0.9s infinite"><use xlink:href="#op-spark"/></g></g>
    <g transform="translate(427 33) rotate(-17) scale(0.99)"><g class="op-motion" style="animation:op-heart 2s ease-in-out -0.48s infinite"><use xlink:href="#op-heart"/></g></g>
    <g transform="translate(644 70) rotate(12) scale(0.49)"><g class="op-motion" style="animation:op-heart 2s ease-in-out 0s infinite"><use xlink:href="#op-heart"/></g></g>
    <ellipse cx="400" cy="53" rx="2.6" ry="2.6" fill="#f6a52c"/>
    <ellipse cx="597" cy="32" rx="3.1" ry="3.1" fill="#fffefa"/>
    <ellipse cx="657" cy="195" rx="2.7" ry="2.7" fill="#ffc02c"/>

    <!-- Big Hugging Tangerine -->
    <g transform="translate(517 145)"><g class="op-motion" style="animation:op-hug 4s ease-in-out 0s infinite">
      <path d="M-1-79C-41-89-85-60-88-9C-92 46-54 77-1 77C56 77 92 46 88-9C84-60 45-90-1-79Z" fill="#ff9d25" stroke="#48261c" stroke-width="4.4"/>
      <path d="M-83 1C-74 64 52 80 85-9C90 36 59 75 0 75C-52 75-84 46-83 1Z" fill="#ff8027"/>
      <g transform="translate(-2 -78)"><g class="op-motion" style="animation:op-bud 4s ease-in-out 0s infinite">
        <path d="M-3 5Q-3-9-9-17Q-7-22-1-21Q6-11 4 4Z" fill="#af6c33" stroke="#48261c" stroke-width="3.3"/>
        <g transform="translate(0 -4) rotate(18) scale(-.83 .81)"><use xlink:href="#op-leaf"/></g>
        <use xlink:href="#op-leaf" transform="translate(2 -2) rotate(-5) scale(1.01)"/>
      </g></g>
      <path d="M-65-36Q-56-51-41-55" fill="none" stroke="#ffe8a0" stroke-width="6.2"/>
      <ellipse cx="-70" cy="-25" rx="3.3" ry="3.3" fill="#ffe8a0"/>
      <use xlink:href="#op-cheek" transform="translate(-50 8) rotate(-3) scale(1.04)"/>
      <use xlink:href="#op-cheek" transform="translate(50 8) rotate(3) scale(1.04)"/>
      <g transform="translate(0 -4)"><g class="op-motion" style="animation:op-blink 4s ease-in-out 0s infinite">
        <use xlink:href="#op-eye" transform="translate(-35 0)"/>
        <use xlink:href="#op-eye" transform="translate(35 0)"/>
      </g></g>
      <path d="M-13 7Q0 11 13 7C13 34-14 34-13 7Z" fill="#48261c" stroke="#48261c" stroke-width="3.1"/>
      <path d="M-9 19Q0 12 9 19Q0 31-9 19Z" fill="#ff8c85"/>
      <path d="M-41-24Q-36-27-32-25M32-25Q36-27 41-24" fill="none" stroke="#48261c" stroke-width="2.9"/>
    </g></g>

    <!-- Hopping Mini Kumquat -->
    <g transform="translate(411 172) rotate(-13)"><g class="op-motion" style="animation:op-hop 4s ease-in-out 0s infinite">
      <path d="M0-34C-49-41-54 32 0 35C54 33 49-40 0-34Z" fill="#ffb728" stroke="#48261c" stroke-width="3.4"/>
      <use xlink:href="#op-leaf" transform="translate(0 -34) rotate(-12) scale(0.52)"/>
      <path d="M-1-33Q-2-41-8-43" fill="none" stroke="#48261c" stroke-width="3.2"/>
      <ellipse cx="-24" cy="6" rx="6.2" ry="3.9" fill="#ff7867"/>
      <ellipse cx="24" cy="6" rx="6.2" ry="3.9" fill="#ff7867"/>
      <g transform="translate(-15 -1)"><g class="op-motion" style="animation:op-blink 4s ease-in-out -0.62s infinite"><ellipse cx="0" cy="0" rx="3.5" ry="5.1" fill="#40251c"/></g></g>
      <path d="M12-5L19-1L12 2M-5 5Q0 11 5 5" fill="none" stroke="#48261c" stroke-width="2.8"/>
      <path d="M-27-15L-20-21" fill="none" stroke="#fff0b3" stroke-width="3.5"/>
    </g></g>

    <!-- Flying Orange Wedge -->
    <g transform="translate(619 104) rotate(-23) scale(0.84)"><g class="op-motion" style="animation:op-fly 4s ease-in-out 0s infinite">
      <use xlink:href="#op-wedge"/>
      <ellipse cx="-24" cy="19" rx="5.6" ry="3.5" fill="#ff7867"/>
      <ellipse cx="24" cy="19" rx="5.6" ry="3.5" fill="#ff7867"/>
      <path d="M-19 15Q-15 8-11 15M11 15Q15 8 19 15M-5 20Q0 27 5 20" fill="none" stroke="#48261c" stroke-width="3.1"/>
      <path d="M-16-11L-21-21M-5-12L-5-23" fill="none" stroke="#48261c" stroke-width="3.2"/>
    </g></g>

    <!-- Meter Bar Held by Cute Paws -->
    <g transform="translate(388 193)">
      <rect x="0" y="4" width="258" height="54" rx="24" fill="#48261c" stroke="#48261c" stroke-width="3.6"/>
      <rect x="0" y="0" width="258" height="54" rx="24" fill="#fffef3" stroke="#48261c" stroke-width="3.6"/>
      <g transform="translate(16 17)">
        <rect x="0" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="14.1" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="28.2" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="42.3" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="56.4" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="70.5" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="84.6" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="98.7" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="112.8" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/><rect x="126.9" y="1" width="12" height="19" rx="5.4" fill="#f6e6cc"/>
        <g class="op-motion" ${meterAnimStyle}><g clip-path="url(#op-meter)">
          <rect x="0" y="1" width="12" height="19" rx="5.4" fill="#ff9e20"/><rect x="14.1" y="1" width="12" height="19" rx="5.4" fill="#ff8928"/><rect x="28.2" y="1" width="12" height="19" rx="5.4" fill="#ff9e20"/><rect x="42.3" y="1" width="12" height="19" rx="5.4" fill="#ff8928"/><rect x="56.4" y="1" width="12" height="19" rx="5.4" fill="#ff9e20"/><rect x="70.5" y="1" width="12" height="19" rx="5.4" fill="#ff8928"/><rect x="84.6" y="1" width="12" height="19" rx="5.4" fill="#ff9e20"/><rect x="98.7" y="1" width="12" height="19" rx="5.4" fill="#ff8928"/><rect x="112.8" y="1" width="12" height="19" rx="5.4" fill="#ff9e20"/><rect x="126.9" y="1" width="12" height="19" rx="5.4" fill="#ff8928"/>
        </g></g>
      </g>
      <text x="204" y="34.5" font-size="${meterText.length > 6 ? "18" : "21"}" font-weight="900" fill="#48261c" text-anchor="middle" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,'Microsoft YaHei','PingFang SC',sans-serif" letter-spacing="-.65">${esc(meterText)}</text>
    </g>
    <g transform="translate(457 193) rotate(-5)"><path d="M-15 2C-17-7-11-15-1-15C10-15 16-7 15 3C14 14-13 14-15 2Z" fill="#ffad34" stroke="#48261c" stroke-width="3.5"/><path d="M-5 3L-5 8M4 3L4 8" fill="none" stroke="#48261c" stroke-width="2.35"/></g>
    <g transform="translate(577 193) rotate(5)"><path d="M-15 2C-17-7-11-15-1-15C10-15 16-7 15 3C14 14-13 14-15 2Z" fill="#ffad34" stroke="#48261c" stroke-width="3.5"/><path d="M-5 3L-5 8M4 3L4 8" fill="none" stroke="#48261c" stroke-width="2.35"/></g>
  </g>

  <!-- Left Header & Brand -->
  <use xlink:href="#op-logo" transform="translate(47 32) rotate(-24) scale(0.94)"/>
  <text x="73" y="44" font-size="21.856" font-weight="900" fill="#48261c" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,'Microsoft YaHei','PingFang SC',sans-serif" letter-spacing="-.7" stroke="#48261c" stroke-width=".5">Vbalance</text>
  <rect x="182" y="22" width="88" height="26" rx="13" fill="${badgeBg}" stroke="#48261c" stroke-width="1.55"/>
  <ellipse cx="196" cy="35" rx="4" ry="4" fill="${badgeDot}" stroke="#48261c" stroke-width="1.35"/>
  <text x="207" y="39.4" font-size="12.1" font-weight="700" fill="#48261c">${badgeText}</text>

  <!-- Dynamic Machine Name & Hero Value -->
  <text x="30" y="89" font-size="${titleSize.toFixed(1)}" font-weight="800" fill="#48261c" stroke="#48261c" stroke-width="${titleSize < 20 ? ".25" : ".4"}">${esc(displayTitle)}</text>
  <text x="31" y="116" font-size="14.2" font-weight="700" fill="#795644">剩余价值（${esc(currName)}）</text>

  <!-- Dynamic Chunky Outlined Value Typography -->
  <g transform="translate(31 180)">
    <text x="0" y="3" font-size="${priceSize}" font-weight="900" fill="#48261c" stroke="#48261c" stroke-width="11" paint-order="stroke fill" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,sans-serif" letter-spacing="-1">${esc(mainVal)}</text>
    <text x="0" y="0" font-size="${priceSize}" font-weight="900" fill="#ff831d" stroke="#48261c" stroke-width="10" paint-order="stroke fill" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,sans-serif" letter-spacing="-1">${esc(mainVal)}</text>
  </g>

  <text x="31" y="215" font-size="13.5" font-weight="600" fill="#795644">原价 <tspan font-size="15.5" font-weight="800" fill="#48261c" dx="3">${esc(origVal)}</tspan>  <tspan fill="#cc9465">·</tspan>  日均 <tspan font-size="15.5" font-weight="800" fill="#48261c" dx="3">${esc(dailyVal)}</tspan></text>

  <!-- Dynamic Spec & Trait Pills -->
  <g transform="translate(30 231)">${pillSVGs.join("")}</g>

  <!-- Custard Bottom Ticket Strip -->
  <path d="M0 271H680V390H0Z" fill="#fff0ce"/>
  <path d="M17 271H664" fill="none" stroke="#48261c" stroke-width="2.1" stroke-dasharray="5 6"/>
  <path d="M172 292V333M346 292V333" fill="none" stroke="#dcb185" stroke-width="1.45"/>

  <g transform="translate(30 0)">
    <g transform="translate(0 291.5)"><rect x="0" y="1" width="14" height="13" rx="3" fill="#fff9ec" stroke="#48261c" stroke-width="1.7"/><path d="M1 6V4Q1 2 3 2H11Q13 2 13 4V6Z" fill="#ff8464"/><path d="M4-1V3M10-1V3M1 6H13M4 10H7" fill="none" stroke="#48261c" stroke-width="1.55"/></g>
    <text x="21" y="303.5" font-size="12.9" font-weight="650" fill="#795644">到期日期</text>
    <text x="0" y="332" font-size="20" font-weight="850" fill="#48261c" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,'Microsoft YaHei','PingFang SC',sans-serif">${esc(expStr)}</text>
  </g>
  <g transform="translate(194 0)">
    <g transform="translate(0 291.5)"><ellipse cx="7" cy="7" rx="7" ry="7" fill="#fffefa" stroke="#48261c" stroke-width="1.7"/><path d="M7 3V7L10 9" fill="none" stroke="#48261c" stroke-width="1.8"/></g>
    <text x="21" y="303.5" font-size="12.9" font-weight="650" fill="#795644">剩余 / 总时长</text>
    <text x="0" y="332" font-size="20" font-weight="850" fill="#48261c" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,'Microsoft YaHei','PingFang SC',sans-serif">${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天</text>
  </g>
  <g transform="translate(369 0)">
    <g transform="translate(0 291.5)"><path d="M0 7V1Q0 0 2 0H7L15 8L8 15Z" fill="#ffcf62" stroke="#48261c" stroke-width="1.7"/><ellipse cx="4" cy="4" rx="1.3" ry="1.3" fill="#48261c"/></g>
    <text x="21" y="303.5" font-size="12.9" font-weight="650" fill="#795644">${thirdColLabel}</text>
    <text x="0" y="332" font-size="24" font-weight="850" fill="#df4d19" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,'Microsoft YaHei','PingFang SC',sans-serif">${esc(resaleDisplay)}</text>
  </g>

  <path d="M30 347H523" fill="none" stroke="#e5bf8a" stroke-width="1.2"/>
  <text x="30" y="371" font-size="12.3" font-weight="550" fill="#795644">${note ? esc(note) : "Vbalance  ·  VPS 剩余价值计算器"}</text>
  <text x="523" y="371" font-size="12.5" font-weight="700" fill="#795644" text-anchor="end" letter-spacing=".6">${todayDot}</text>

  ${hasStamp ? `
    <g transform="translate(598 330) rotate(-12)">
      <g class="op-motion" ${staticExport ? "" : `style="animation:op-mark 0.62s ease-in-out 0.58s 1 both"`}>
        <ellipse cx="0" cy="0" rx="44" ry="44" fill="${sealColor}"/>
        ${petals}
        <circle r="40" fill="none" stroke="#fff8d9" stroke-width="1.8"/>
        <circle r="36.7" fill="none" stroke="#fff8d9" stroke-width="1.3" stroke-dasharray="1 3.3"/>
        <use xlink:href="#op-star" transform="translate(0 -26) scale(0.72)"/>
        <use xlink:href="#op-star" transform="translate(-12 -24) scale(0.4)"/>
        <use xlink:href="#op-star" transform="translate(12 -24) scale(0.4)"/>
        <text x="0" y="3" font-size="21" font-weight="900" fill="#fffef0" text-anchor="middle" stroke="#fffef0" stroke-width=".45">${sealLabel}</text>
        <rect x="-33" y="8" width="66" height="16" rx="5" fill="#fff9de"/>
        <text x="0" y="20" font-size="${deltaStr.length > 9 ? "9.5" : "11.2"}" font-weight="900" fill="${sealColor}" text-anchor="middle">${esc(deltaStr)}</text>
        <ellipse cx="0" cy="29" rx="1.65" ry="1.65" fill="#fff2be"/>
      </g>
    </g>
  ` : ""}
</g>
<path d="M31 2H649Q678 2 678 31V260A11 11 0 0 0 678 282V359Q678 388 649 388H31Q2 388 2 359V282A11 11 0 0 0 2 260V31Q2 2 31 2Z" fill="none" stroke="#48261c" stroke-width="3.7"/>
</svg>`;
}

export function generateCardSVG(calc, state, options = {}) {
  const theme = CARD_THEMES.find((t) => t.id === options.themeId) || CARD_THEMES[0];
  if (theme.id === "squad") {
    return renderOrangeSquadSVG(calc, state, options);
  }

  const note = (options.note || "").trim();
  const showSpecs = options.showSpecs !== false;
  const liveMode = options.liveMode !== false;
  const staticExport = options.staticExport === true;

  const first = calc.validItems[0];
  const title =
    calc.validItems.length > 1
      ? `${first.item.name || "VPS 打包单"} 等 ${calc.validItems.length} 台`
      : first.item.name || "VPS 剩余价值评估";

  const mainVal = formatMoney(calc.totalRemainingTarget, state.targetCurrency);
  const origVal = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  const dailyVal = `${formatMoney(calc.totalDailyTarget, state.targetCurrency)}/天`;
  const pct = calc.avgPercent.toFixed(2);
  const refDateStr = options.refDateISO || formatDateISO(new Date());
  const todayStr = refDateStr.replace(/-/g, ".");
  const expStr = formatDateISO(calc.primaryExpiry);

  const circum = 2 * Math.PI * 30;
  const clampedRatio = Math.max(0, Math.min(1, calc.avgRatio));
  const dashOffset = circum * (1 - clampedRatio);

  const traits = [];
  if (showSpecs) {
    if (first.item.specs?.cpu) traits.push(`${first.item.specs.cpu}C`);
    if (first.item.specs?.ram) traits.push(first.item.specs.ram);
    if (first.item.specs?.disk) traits.push(first.item.specs.disk);
    if (first.item.specs?.bw) traits.push(first.item.specs.bw);
    (first.item.traits || []).slice(0, 4).forEach((t) => traits.push(t));
  }
  const pills = traits.slice(0, 6);
  let pillX = 36;
  const pillSVG = pills
    .map((p) => {
      const w = Math.max(42, approxWidth(p, 11.5) + 18);
      const out = `<g transform="translate(${pillX.toFixed(1)}, 238)">
        <rect width="${w.toFixed(1)}" height="24" rx="12" fill="${theme.accentSoft}" stroke="${theme.border}" stroke-width="1"/>
        <text x="${(w / 2).toFixed(1)}" y="16" text-anchor="middle" font-size="11.5" font-weight="600" fill="${theme.accent}">${esc(p)}</text>
      </g>`;
      pillX += w + 8;
      return out;
    })
    .join("");

  const hasStamp = calc.verdict !== "none";
  const stampColor = calc.verdict === "profit" ? theme.bad : calc.verdict === "discount" ? theme.good : theme.accent;
  const stampLabel = calc.verdict === "profit" ? "溢价" : calc.verdict === "discount" ? "折价" : "平价";
  const deltaStr = calc.premium !== null ? formatMoney(calc.premium, state.targetCurrency, true) : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="680" height="390" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">
  <defs>
    <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
    <pattern id="cgrid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1.1" fill="${theme.accent}" fill-opacity="0.16"/>
    </pattern>
    <style>
      .card-ring { stroke-dasharray: ${circum.toFixed(2)}; stroke-dashoffset: ${staticExport ? dashOffset.toFixed(2) : circum.toFixed(2)}; ${staticExport ? "" : "animation: drawRing 0.9s cubic-bezier(.22,1,.36,1) 0.15s forwards;"} }
      @keyframes drawRing { to { stroke-dashoffset: ${dashOffset.toFixed(2)}; } }
      .card-stamp { transform-origin: 570px 294px; ${staticExport ? "transform: rotate(-14deg);" : "animation: cardSlam 0.6s cubic-bezier(.2,.8,.2,1) 0.3s both;"} }
      @keyframes cardSlam { 0% { opacity: 0; transform: scale(1.9) rotate(-26deg); } 45% { opacity: 1; transform: scale(0.92) rotate(-10deg); } 100% { opacity: 0.94; transform: scale(1) rotate(-14deg); } }
      .card-rise { ${staticExport ? "" : "animation: cardRise 0.55s cubic-bezier(.2,.8,.2,1) both;"} }
      @keyframes cardRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    </style>
  </defs>
  <rect width="680" height="390" rx="22" fill="url(#cbg)"/>
  <rect width="680" height="390" rx="22" fill="url(#cgrid)"/>
  <rect x="1" y="1" width="678" height="388" rx="21" fill="none" stroke="${theme.border}" stroke-width="1.5"/>
  <g class="card-rise">
    <image x="34" y="26" width="32" height="32" href="${EMBED_LOGO_URI}" preserveAspectRatio="xMidYMid meet"/>
    <text x="74" y="47" font-size="16" font-weight="700" fill="${theme.ink}">${esc(title)}</text>
    <rect x="520" y="29" width="124" height="26" rx="13" fill="${theme.accentSoft}" stroke="${theme.border}"/>
    <circle cx="536" cy="42" r="4" fill="${liveMode ? theme.good : theme.muted}"/>
    <text x="548" y="46" font-size="11.5" font-weight="600" fill="${theme.ink}">${liveMode ? "每天自动更新" : `快照 ${todayStr}`}</text>
  </g>
  <g class="card-rise" style="animation-delay:80ms">
    <text x="36" y="96" font-size="13" font-weight="600" fill="${theme.muted}">剩余价值（${esc(CURRENCIES[state.targetCurrency]?.name || state.targetCurrency)}）</text>
    <text x="36" y="160" font-family="ui-monospace, 'SF Mono', Menlo, monospace" font-size="${mainVal.length > 9 ? "50" : "60"}" font-weight="800" fill="${theme.ink}" letter-spacing="-2">${esc(mainVal)}</text>
    <text x="36" y="192" font-size="14" fill="${theme.muted}">占购买原价 ${pct}%  ·  原价 ${esc(origVal)}  ·  日均 ${esc(dailyVal)}</text>
  </g>
  <g transform="translate(596, 134) rotate(-90)">
    <circle r="30" fill="none" stroke="${theme.border}" stroke-width="7"/>
    <circle r="30" fill="none" stroke="${theme.accent}" stroke-width="7" stroke-linecap="round" class="card-ring"/>
  </g>
  <text x="596" y="137" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="${theme.ink}">${calc.avgRatio > 1.005 ? `${calc.avgRatio.toFixed(1)}×` : `${Math.round(calc.avgPercent)}%`}</text>
  <text x="596" y="152" text-anchor="middle" font-size="10" fill="${theme.muted}">${calc.avgRatio > 1.005 ? "多期" : "剩余"}</text>
  <rect x="36" y="210" width="608" height="8" rx="4" fill="${theme.panel}" stroke="${theme.border}" stroke-width="0.5"/>
  <rect x="36" y="210" width="${Math.max(12, 608 * clampedRatio).toFixed(1)}" height="8" rx="4" fill="${theme.accent}"/>
  ${pillSVG}
  <line x1="36" y1="280" x2="644" y2="280" stroke="${theme.border}" stroke-width="1.5" stroke-dasharray="6 6"/>
  <g class="card-rise" style="animation-delay:140ms">
    <text x="36" y="308" font-size="12" fill="${theme.muted}">到期日期</text>
    <text x="36" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.ink}">${esc(expStr)}</text>
    <text x="190" y="308" font-size="12" fill="${theme.muted}">剩余 / 总时长</text>
    <text x="190" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.ink}">${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天</text>
    ${calc.resalePrice !== null ? `<text x="358" y="308" font-size="12" fill="${theme.muted}">转让报价</text><text x="358" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.accent}">${esc(formatMoney(calc.resalePrice, state.targetCurrency))}</text>` : ""}
    <text x="36" y="366" font-size="12" fill="${theme.muted}">${note ? esc(note) : "Vbalance · VPS 剩余价值计算器 · 剥开即知，鲜算明价"}</text>
    <text x="644" y="366" text-anchor="end" font-family="monospace" font-size="11.5" fill="${theme.muted}">${todayStr}</text>
  </g>
  ${hasStamp ? `<g class="card-stamp"><circle cx="570" cy="294" r="44" fill="none" stroke="${stampColor}" stroke-width="3"/><circle cx="570" cy="294" r="38" fill="none" stroke="${stampColor}" stroke-width="1.2" opacity="0.7"/><text x="570" y="294" text-anchor="middle" font-family="'Kaiti SC','STKaiti',serif" font-size="23" font-weight="700" fill="${stampColor}">${stampLabel}</text><rect x="541" y="302" width="58" height="16" rx="3" fill="${stampColor}"/><text x="570" y="314" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#ffffff">${esc(deltaStr)}</text></g>` : ""}
</svg>`;
}

export function buildListingPost(calc, state, format = "markdown", note = "", embedUrl = "", liveMode = true) {
  const first = calc.validItems[0];
  const title =
    calc.validItems.length > 1
      ? `【出】${first.item.name || "VPS 打包"} 等 ${calc.validItems.length} 台`
      : `【出】${first.item.name || "优质 VPS"}`;
  const rem = formatMoney(calc.totalRemainingTarget, state.targetCurrency);
  const orig = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  const resale = calc.resalePrice !== null ? formatMoney(calc.resalePrice, state.targetCurrency) : "私聊/明盘";
  const delta = calc.premium !== null ? `${formatMoney(calc.premium, state.targetCurrency, true)} (${calc.premiumPct >= 0 ? "+" : ""}${calc.premiumPct.toFixed(2)}%)` : "—";
  const traits = (first.item.traits || []).join(" / ") || "无";
  const specs = [
    first.item.specs?.cpu ? `${first.item.specs.cpu}核` : "",
    first.item.specs?.ram,
    first.item.specs?.disk,
    first.item.specs?.bw,
    first.item.specs?.traffic,
  ].filter(Boolean).join(" · ") || "详见账单";
  const embeds = buildCardEmbeds(embedUrl, liveMode);
  const cardLabel = liveMode ? "动态卡片" : "快照卡片";

  if (format === "bbcode") {
    const imgLine = embeds.bbcode ? `${embeds.bbcode}\n\n` : "";
    return `${imgLine}[b]${title}[/b]

[list]
[*]配置规格：${specs}
[*]线路标签：${traits}
[*]购买原价：${orig}（${first.cycle.label}）
[*]到期时间：${formatDateISO(calc.primaryExpiry)}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）
[*]剩余价值：[b]${rem}[/b]（${calc.avgPercent.toFixed(2)}%）
[*]转让报价：[color=#ff6e00][b]${resale}[/b][/color]（溢折价：${delta}）
[/list]${note ? `\n备注：${note}\n` : ""}
由 Vbalance 剩余价值计算器生成`;
  }

  if (format === "html") {
    const imgLine = embeds.html ? `<p>${embeds.html}</p>\n` : "";
    return `${imgLine}<h3>${esc(title)}</h3>
<ul>
  <li><strong>配置规格</strong>：${esc(specs)}</li>
  <li><strong>线路标签</strong>：${esc(traits)}</li>
  <li><strong>购买原价</strong>：${esc(orig)}（${esc(first.cycle.label)}）</li>
  <li><strong>到期时间</strong>：${esc(formatDateISO(calc.primaryExpiry))}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）</li>
  <li><strong>剩余价值</strong>：<strong>${esc(rem)}</strong>（占总价 ${calc.avgPercent.toFixed(2)}%）</li>
  <li><strong>转让报价</strong>：<strong>${esc(resale)}</strong>（溢折价：${esc(delta)}）</li>
</ul>${note ? `\n<blockquote>${esc(note)}</blockquote>` : ""}
<p><em>由 Vbalance 剩余价值计算器生成</em></p>`;
  }

  if (format === "text") {
    return `${title}
——————————————
配置规格：${specs}
线路标签：${traits}
购买原价：${orig}（${first.cycle.label}）
到期时间：${formatDateISO(calc.primaryExpiry)}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）
剩余价值：${rem}（${calc.avgPercent.toFixed(2)}%）
转让报价：${resale}（溢折价：${delta}）${note ? `\n备注：${note}` : ""}${embeds.url ? `\n${cardLabel}：${embeds.url}` : ""}
——————————————
由 Vbalance 剩余价值计算器生成`;
  }

  const mdImg = embeds.markdown ? `${embeds.markdown}\n\n` : "";
  return `${mdImg}### ${title}

- **配置规格**：${specs}
- **线路标签**：${traits}
- **购买原价**：${orig}（${first.cycle.label}）
- **到期时间**：${formatDateISO(calc.primaryExpiry)}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）
- **剩余价值**：**${rem}**（占总价 ${calc.avgPercent.toFixed(2)}%）
- **转让报价**：**${resale}**（溢折价：${delta}）
${note ? `\n> ${note}\n` : ""}
*由 Vbalance 剩余价值计算器生成*`;
}

export function svgToPngBlob(svgString, scale = 2) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 680 * scale;
      canvas.height = 390 * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((png) => (png ? resolve(png) : reject(new Error("PNG export failed"))), "image/png");
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

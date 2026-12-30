// 9-Theme Mochi Cat Dynamic SVG Trade Card Generator, Live Daily /card.svg URL Builder, PNG Exporter & Forum Post Builder
import { formatMoney, CURRENCIES } from "./rates.js";
import { formatDateISO, addDays, serializeQueryParams } from "./calc.js";

const FONT_SANS = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Fira Code', 'SFMono-Regular', Consolas, 'Noto Sans CJK SC', monospace";

const TICKET_PATH = "M 26,0 L 694,0 Q 720,0 720,26 L 720,271 A 11,11 0 0,0 720,293 L 720,394 Q 720,420 694,420 L 26,420 Q 0,420 0,394 L 0,293 A 11,11 0 0,0 0,271 L 0,26 Q 0,0 26,0 Z";
import { CAT_SILHOUETTE, renderMochiCat } from "./mochi.js";
const SCALLOPED_STAMP_PATH = "M 675.00,344.00 Q 675.00,344.00 672.50,347.45 Q 670.01,350.90 671.43,354.92 Q 672.85,358.93 669.49,361.54 Q 666.12,364.15 666.35,368.40 Q 666.59,372.65 662.62,374.21 Q 658.65,375.76 657.68,379.91 Q 656.71,384.05 652.46,384.43 Q 648.22,384.80 646.12,388.51 Q 644.02,392.21 639.84,391.37 Q 635.66,390.54 632.60,393.50 Q 629.54,396.46 625.77,394.48 Q 622.00,392.50 618.23,394.48 Q 614.46,396.46 611.40,393.50 Q 608.34,390.54 604.16,391.37 Q 599.98,392.21 597.88,388.51 Q 595.78,384.80 591.54,384.43 Q 587.29,384.05 586.32,379.91 Q 585.35,375.76 581.38,374.21 Q 577.41,372.65 577.65,368.40 Q 577.88,364.15 574.51,361.54 Q 571.15,358.93 572.57,354.92 Q 573.99,350.90 571.50,347.45 Q 569.00,344.00 571.50,340.55 Q 573.99,337.10 572.57,333.08 Q 571.15,329.07 574.51,326.46 Q 577.88,323.85 577.65,319.60 Q 577.41,315.35 581.38,313.79 Q 585.35,312.24 586.32,308.09 Q 587.29,303.95 591.54,303.57 Q 595.78,303.20 597.88,299.49 Q 599.98,295.79 604.16,296.63 Q 608.34,297.46 611.40,294.50 Q 614.46,291.54 618.23,293.52 Q 622.00,295.50 625.77,293.52 Q 629.54,291.54 632.60,294.50 Q 635.66,297.46 639.84,296.63 Q 644.02,295.79 646.12,299.49 Q 648.22,303.20 652.46,303.57 Q 656.71,303.95 657.68,308.09 Q 658.65,312.24 662.62,313.79 Q 666.59,315.35 666.35,319.60 Q 666.12,323.85 669.49,326.46 Q 672.85,329.07 671.43,333.08 Q 670.01,337.10 672.50,340.55 Z";
const BRAND_LOGO_DATA_URI = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAADAFBMVEUAAAD5iAP6ZgD6VgD6fQD/AAD+kgT4ZgDzZQD3ZgD3ZQDsZQDxZQD1ZQD3iAP4hwPzhgP//wD0hQP2hQPvhQStVgDqhwHtXQD/qgDWWgDUeQHwewL/PwB/fwDUaAD1fgP9cgH/lwC/fwC/PwDzXgDyfAN/PwDfTwAA/wCZMwCZZgDMMwD4XwD/vwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5SROhAAABAHRSTlMA+vsFBQH+zk+wjhQxbKzQUQFtkDEEFSsDCgwuBAIJcPwFBARQSQQQAQUFBfsEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAomt/hwAABKFJREFUeNrtWdlyqzgQbVsSiFWA2WxiO+u9s/7/702LRQgQCbZx1TzQD66U4pxWn17VAdhkk0022eR/Key58IQCpc+7PMGP49OMoBKeO7bjP0UDQXgvsPdSPEZX5wbv7Lv7Vlwgq8LHEs539r2QNUmS1Htch9/vA3hZMSwV9b04sI4TWAk69WtzJLnJBty8qp/4427Optw4jr1WHNUpO+TGdn2AX+4qTmhTVod3edactzbYDzhBwlBua8TbgQeyxMXl3xC0px7Ed3ITS27sETVSTieAd/Db4+IujqYp6/DGmXkUip2IsJY+EEaSG6JTbwd+h76zrN3O2qUQ23cqYDJlfT0sHX6smWnRpVgHAKcrFuR2btyRX9EoDV0qEOwuBRNuXP88RZciaKdgOUVsXM4c7jXo1ghdKrjcqmCSsk1QTu/eKjj3CrLFOeUML0/p8WBERwnhYi/OgxE3r83lafYOyQy8jCJvaSaPuXHacgDwLxxmFSTA2xT5YD9yc9S4cf0/mrkhTYGyaE4BJlrQVVOyvA12MQ/nPESac3YJZzSIU58GL4u54Rc8SKMcNUjyrRBrg5hzQedjf84Cyc2vnpumVGYyKncp+xBWWw9SswUR48rHbI4b0nPTpFQWiZ1VOzBVrjRrwDx2v3HBmJsmpfJENEGPsF14WliWI4OCBLz5WsrQKWeNm9axHXyNqnxrpUYNtAtSw9TCBnHj8D/lYXrYaeGS51rVzOlUwwEye26mYHDp26DkJh7DY/BoiJY4vUEyNkC52B/XiTjuyGu4wYEtDXfDYI8GCYz6ypGGBM4tiBOP6xDpvC/HDXgzwCNDpRjFfAkHvc4R5YGpi1WbwAz0Mgk/yaFwHJkYVW+6horRbibKJjnQW8DPHiIZKkEUT2pohBrUVb6gx5jGaG8dWgChKYlywzEWvvf29ApqIjIlGQPS+YDFfwljJ8kNmZszcgqbCKXHLkx80wNN4wiMFiQsMlZPxEqEuKLdvRdNZY6yrhPZlJrqDB1ETG/Yuawbl6dmUudsLqNEfSMwVYEQqJhpYWUZx0flQyyj5l7M6LviEKa3NTPUOD/G+/OfXzYUio4kb6ohNzNUxyrpa9y38xyBz07DcawhBCJmFFCq4bvfvl5fVCQ5qCEZdqpqBv8LTQ+0hxn7fg5yNJYq7c6nSeVsLauw4WkLBPr9rMJiomoqevpy6As9M+WGfG+Aby/Gl45WGmTCQdXCVnCaukAkMh4DbXtAf372UfitmqYre2Z1EK+igniSBWGUDV9TfAl+bUP/N4EciI54T1rCdYCeVHX69gMCUrpw+0H7qot/xt9k/Jayg15rG4QIr19Nqg5m+t/LtytMC2vZQEkdX3IspRVV6z46eAtyuOW9hONR4Qze8N7oGx7X38nSWeS2Vz3Rg6NOPDfwC0+KzwO31v6P+p0Pt7+IMR6IaQk0lRr+nqUEmdkzDUUOUPduYWNi2pQNLq+ePI/sswrXnkEv2mH8oW3lh/wsPl1HX67Y6HFS27jG5pI2+XMiRfHJuV8UxGvNW221yygZgsXkJVt9Nc0YpRkhGaXxk/87sMkmm2yyySb3yX9NVzoa00jY5QAAAABJRU5ErkJggg==";

function renderBrandIcon(staticExport = false) {
  const img = `<image x="-16" y="-16" width="32" height="32" href="${BRAND_LOGO_DATA_URI}" xlink:href="${BRAND_LOGO_DATA_URI}" preserveAspectRatio="xMidYMid meet"/>`;
  return staticExport
    ? `<g transform="translate(48,39)">${img}</g>`
    : `<g transform="translate(48,39)"><g class="vb-wiggle">${img}</g></g>`;
}

export const CARD_THEMES = [
  { id: "squad", name: "窗边小憩", dot: "#8969C4", bgPreview: "#EEE5FF", dark: false },
  { id: "tangerine", name: "暖阳猫", dot: "#FF6B1A", bgPreview: "#FFF4E6", dark: false },
  { id: "obsidian", name: "墨夜", dot: "#F2994A", bgPreview: "#181C2B", dark: true },
  { id: "sunset", name: "落日", dot: "#EE5B66", bgPreview: "#FFEFE9", dark: false },
  { id: "aurora", name: "极光", dot: "#3CE5D3", bgPreview: "#0D1E36", dark: true },
  { id: "terminal", name: "终端", dot: "#22C55E", bgPreview: "#09110C", dark: true },
  { id: "matcha", name: "抹茶", dot: "#6D8C63", bgPreview: "#F6F8F1", dark: false },
  { id: "glacier", name: "冰川", dot: "#28A0F0", bgPreview: "#EBF7FF", dark: false },
  { id: "sakura", name: "樱花", dot: "#E87EA1", bgPreview: "#FFF0F5", dark: false },
];

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Compute approximate text width for pill & title sizing (CJK chars ~1.05em, ASCII ~0.60em)
function approxWidth(str, fontSize = 12) {
  let units = 0;
  for (const ch of String(str)) {
    units += /[^\x00-\xff]/.test(ch) ? 1.05 : 0.6;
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
    html: `<img src="${htmlSrc}" alt="${label}" width="720" height="420" />`,
  };
}

// Full visual specs for all 9 Mochi Cat themes (1:1 faithful to the 720x420 artwork)
const THEME_SPECS = {
  tangerine: {
    prefix: "m2",
    label: "暖阳猫",
    font: FONT_SANS,
    baseFill: "url(#m2_card_bg)",
    overlayFill: "",
    outerBorder: "#F7CFA8",
    defs: `
      <clipPath id="m2_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m2_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFDF9"/><stop offset="55%" stop-color="#FFF4E6"/><stop offset="100%" stop-color="#FFE6CC"/>
      </linearGradient>
      <linearGradient id="m2_price_grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF9A2E"/><stop offset="100%" stop-color="#EE4E0E"/>
      </linearGradient>
      <radialGradient id="m2_sun_glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFB257" stop-opacity="0.72"/><stop offset="55%" stop-color="#FF7C2B" stop-opacity="0.24"/><stop offset="100%" stop-color="#FF6B1A" stop-opacity="0"/>
      </radialGradient>`,
    backdrop: `
      <g>
        <g transform="translate(562,130)"><g class="vb-aura-pulse"><circle cx="0" cy="0" r="140" fill="url(#m2_sun_glow)"/></g></g>
        <g transform="translate(448,58)"><g class="vb-float-slow"><circle cx="0" cy="0" r="10" fill="#FFB35C" fill-opacity="0.35"/></g></g>
        <g transform="translate(660,56)"><g class="vb-spark"><path d="M -4,-4 L 0,-16 L 4,-4 L 16,0 L 4,4 L 0,16 L -4,4 L -16,0 Z" fill="#FFFFFF" fill-opacity="0.9"/></g></g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m2_cat_clip",
      tailFill: "#FFBA6B",
      bodyFill: "#FFBA6B",
      innerEarFill: "#FFD7B8",
      inkStroke: "#662C0D",
      eyeStyle: "happy",
      furMarkings: `
        <rect x="-14" y="-58" width="5" height="17" rx="2.5" fill="#E67A22"/>
        <rect x="-2.5" y="-58" width="5" height="20" rx="2.5" fill="#E67A22"/>
        <rect x="9" y="-58" width="5" height="17" rx="2.5" fill="#E67A22"/>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFBA6B" stroke="#662C0D" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFBA6B" stroke="#662C0D" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#E58B4B", meterStrokeW: "2.4",
    segFill: "url(#m2_price_grad)", segEmpty: "#FDE8D4", meterText: "#C94A08",
    brandFill: "#C94A08",
    badgeBg: "#FFF0E0", badgeStroke: "#FF9B52", badgeDot: "#FF6B1A", badgeText: "#B84306",
    snapBg: "#FFE8D1", snapStroke: "#E58B4B", snapDot: "#B84306", snapText: "#8C3205",
    titleFill: "#3D1E0B", mutedFill: "#946547", strongFill: "#4D230B",
    priceFill: "url(#m2_price_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#FFF1E2", pillStroke: "#F7B783", pillText: "#A64008",
    traitBg: "#FFE5CF", traitStroke: "#F29D5C", traitText: "#9E3906",
    perfStroke: "#E5B78E", dividerStroke: "#F3D9C0",
    iconStroke: "#E86A1E", tagStroke: "#FF6B1A", resaleFill: "#E84B1C", footerFill: "#A3785C",
    stampStyle: "scalloped",
    stampProfit: { fill: "#FF5B2E", stroke: "#D93B14", dash: "#FFE3D6", text: "#FFFFFF", pillBg: "#FFF6F0", pillText: "#D93B14" },
    stampDiscount: { fill: "#2FA364", stroke: "#1E7D4A", dash: "#DCFCE7", text: "#FFFFFF", pillBg: "#F2FDF6", pillText: "#1E7D4A" },
    stampFlat: { fill: "#E89122", stroke: "#B86B0C", dash: "#FEF3C7", text: "#FFFFFF", pillBg: "#FFFBEB", pillText: "#B86B0C" },
  },

  obsidian: {
    prefix: "m3",
    label: "墨夜",
    font: FONT_SANS,
    baseFill: "url(#m3_card_bg)",
    overlayFill: "",
    outerBorder: "#383D56",
    defs: `
      <clipPath id="m3_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m3_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#11131C"/><stop offset="60%" stop-color="#181C2B"/><stop offset="100%" stop-color="#202336"/>
      </linearGradient>
      <linearGradient id="m3_gold_grad" x1="0" y1="0" x2="1" y2="0.8">
        <stop offset="0%" stop-color="#FFE0A3"/><stop offset="55%" stop-color="#F2994A"/><stop offset="100%" stop-color="#D97228"/>
      </linearGradient>
      <radialGradient id="m3_moon_aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F2994A" stop-opacity="0.32"/><stop offset="100%" stop-color="#F2994A" stop-opacity="0"/>
      </radialGradient>`,
    backdrop: `
      <g>
        <g transform="translate(562,132)"><g class="vb-aura-pulse"><circle cx="0" cy="0" r="126" fill="url(#m3_moon_aura)"/></g></g>
        <g class="vb-twinkle-1" fill="#FFE2B0">
          <circle cx="446" cy="54" r="2.2"/><circle cx="662" cy="48" r="2.4"/><circle cx="438" cy="144" r="1.7"/>
        </g>
        <g class="vb-twinkle-2" fill="#FFE2B0">
          <circle cx="478" cy="36" r="1.8"/><circle cx="684" cy="96" r="1.8"/>
        </g>
        <g transform="translate(464,63)"><g class="vb-float-slow">
          <path d="M 0,-17 A 18,18 0 1,0 0,17 A 13.5,13.5 0 1,1 0,-17 Z" fill="#FFD28E" opacity="0.9"/>
        </g></g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m3_cat_clip",
      tailFill: "#2A2F4A",
      bodyFill: "#2A2F4A",
      innerEarFill: "#6D5C82",
      inkStroke: "#0A0C14",
      eyeStyle: "open",
      eyeColor: "#FFD466",
      blushFill: "#F2994A",
      mouthStroke: "#FFD466",
      furMarkings: `<path d="M 3,-38 A 7.5,7.5 0 1,0 3,-24 A 5.8,5.8 0 1,1 3,-38 Z" fill="#FFD466"/>`,
      props: `<g transform="translate(55,-53)"><g class="vb-spark"><path d="M -3,-3 L 0,-11 L 3,-3 L 11,0 L 3,3 L 0,11 L -3,3 L -11,0 Z" fill="#FFE09E"/></g></g>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#2A2F4A" stroke="#0A0C14" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#2A2F4A" stroke="#0A0C14" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#181B28", meterStroke: "#6B563E", meterStrokeW: "2.2",
    segFill: "url(#m3_gold_grad)", segEmpty: "#2A2F45", meterText: "#FFD28E",
    brandFill: "#F7C57E",
    badgeBg: "#232638", badgeStroke: "#574836", badgeDot: "#F2994A", badgeText: "#F5C484",
    snapBg: "#262B40", snapStroke: "#626A8C", snapDot: "#B8C0E0", snapText: "#D2D7EE",
    titleFill: "#F1F3FA", mutedFill: "#8E95B0", strongFill: "#E5E8F5",
    priceFill: "url(#m3_gold_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#23273A", pillStroke: "#444A69", pillText: "#E0B67B",
    traitBg: "#2B253A", traitStroke: "#6A5643", traitText: "#FFD28E",
    perfStroke: "#3C425E", dividerStroke: "#2B3047",
    iconStroke: "#F2994A", tagStroke: "#F2994A", resaleFill: "#FF8B6A", footerFill: "#6F7694",
    stampStyle: "scalloped",
    stampProfit: { fill: "#C9473A", stroke: "#F2994A", dash: "#FFD28E", text: "#FFF4E6", pillBg: "#1B1E2C", pillText: "#FFD28E" },
    stampDiscount: { fill: "#23805B", stroke: "#5EEAD4", dash: "#A7F3D0", text: "#ECFDF5", pillBg: "#122126", pillText: "#6EE7B7" },
    stampFlat: { fill: "#B57622", stroke: "#FCD34D", dash: "#FDE68A", text: "#FFFBEB", pillBg: "#1E1B16", pillText: "#FCD34D" },
  },

  sunset: {
    prefix: "m4",
    label: "落日",
    font: FONT_SANS,
    baseFill: "url(#m4_card_bg)",
    overlayFill: "",
    outerBorder: "#F4C2B8",
    defs: `
      <clipPath id="m4_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m4_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF9F7"/><stop offset="100%" stop-color="#FFEFE9"/>
      </linearGradient>
      <linearGradient id="m4_price_grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF8C5A"/><stop offset="60%" stop-color="#EE5B66"/><stop offset="100%" stop-color="#9A487A"/>
      </linearGradient>
      <linearGradient id="m4_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#765696"/><stop offset="45%" stop-color="#DF6E78"/><stop offset="80%" stop-color="#FF9673"/><stop offset="100%" stop-color="#FFD896"/>
      </linearGradient>
      <clipPath id="m4_arch">
        <path d="M 424,22 Q 424,0 446,0 L 720,0 L 720,282 L 424,282 Q 402,220 416,144 Q 426,80 424,22 Z"/>
      </clipPath>`,
    backdrop: `
      <g clip-path="url(#m4_arch)">
        <rect x="404" y="0" width="316" height="282" fill="url(#m4_sky)"/>
        <g transform="translate(562,136)"><g class="vb-aura-pulse"><circle cx="0" cy="0" r="64" fill="#FFE49E" fill-opacity="0.9"/></g></g>
        <g class="vb-cloud-l"><path d="M 432,58 Q 456,44 484,56 Q 502,50 516,62 Z" fill="#FFC4A8" fill-opacity="0.55"/></g>
        <g class="vb-cloud-r"><path d="M 624,52 Q 648,40 672,50 Q 688,46 702,58 Z" fill="#F7A8B0" fill-opacity="0.5"/></g>
        <rect x="404" y="180" width="316" height="102" fill="#5A3768" fill-opacity="0.82"/>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m4_cat_clip",
      tailFill: "#FF8B6B",
      bodyFill: "#FFF9F4",
      innerEarFill: "#FFC7BE",
      inkStroke: "#4A2033",
      eyeStyle: "open",
      furMarkings: `
        <circle cx="-36" cy="-42" r="28" fill="#FF8C69"/>
        <circle cx="44" cy="-34" r="24" fill="#82578A"/>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFF9F4" stroke="#4A2033" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFF9F4" stroke="#4A2033" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#E38B82", meterStrokeW: "2.4",
    segFill: "url(#m4_price_grad)", segEmpty: "#FBE2DC", meterText: "#8C2E47",
    brandFill: "#A63A48",
    badgeBg: "#FFEAE5", badgeStroke: "#F59C8C", badgeDot: "#FF7E67", badgeText: "#A63A48",
    snapBg: "#F6E8F2", snapStroke: "#C895B8", snapDot: "#9A487A", snapText: "#75325B",
    titleFill: "#3D1F2B", mutedFill: "#8E6370", strongFill: "#4F2333",
    priceFill: "url(#m4_price_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#FFEBE6", pillStroke: "#F5A89A", pillText: "#9E3B4A",
    traitBg: "#F7E9F2", traitStroke: "#D6A1C4", traitText: "#7C3764",
    perfStroke: "#DFABA4", dividerStroke: "#F2D3CD",
    iconStroke: "#D95D68", tagStroke: "#FF7E67", resaleFill: "#D94350", footerFill: "#9B717D",
    stampStyle: "scalloped",
    stampProfit: { fill: "#D94B5A", stroke: "#B03242", dash: "#FFE0DF", text: "#FFFFFF", pillBg: "#FFF5F4", pillText: "#C43849" },
    stampDiscount: { fill: "#2F9669", stroke: "#1E734E", dash: "#D1FAE5", text: "#FFFFFF", pillBg: "#F0FDF6", pillText: "#1E734E" },
    stampFlat: { fill: "#D98636", stroke: "#AD641F", dash: "#FEF3C7", text: "#FFFFFF", pillBg: "#FFFBEB", pillText: "#AD641F" },
  },

  aurora: {
    prefix: "m5",
    label: "极光",
    font: FONT_SANS,
    baseFill: "url(#m5_card_bg)",
    overlayFill: "",
    outerBorder: "#214A6B",
    defs: `
      <clipPath id="m5_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m5_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#081324"/><stop offset="60%" stop-color="#0D1E36"/><stop offset="100%" stop-color="#132947"/>
      </linearGradient>
      <linearGradient id="m5_price_grad" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0%" stop-color="#6BF7E4"/><stop offset="55%" stop-color="#3CE5D3"/><stop offset="100%" stop-color="#7B93FF"/>
      </linearGradient>
      <linearGradient id="m5_ribbon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3CE5D3" stop-opacity="0.65"/><stop offset="55%" stop-color="#818CF8" stop-opacity="0.38"/><stop offset="100%" stop-color="#0D1E36" stop-opacity="0"/>
      </linearGradient>`,
    backdrop: `
      <g>
        <g class="vb-aurora-wave">
          <path d="M 412,118 C 472,22 552,138 624,42 C 660,-4 698,28 720,14 L 720,148 C 674,116 618,172 552,140 C 488,108 446,178 412,172 Z" fill="url(#m5_ribbon)"/>
        </g>
        <g class="vb-twinkle-1" fill="#D8FFF9" opacity="0.88">
          <circle cx="446" cy="36" r="2"/><circle cx="648" cy="34" r="2.4"/><circle cx="436" cy="116" r="1.6"/>
        </g>
        <g class="vb-twinkle-2" fill="#D8FFF9" opacity="0.88">
          <circle cx="492" cy="24" r="2.2"/><circle cx="686" cy="84" r="1.8"/>
        </g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m5_cat_clip",
      tailFill: "#C4F2F5",
      bodyFill: "#F2FCFF",
      innerEarFill: "#8FF2E6",
      inkStroke: "#163554",
      eyeStyle: "open",
      blushFill: "#7DD3FC",
      props: `<g transform="translate(0,-62)"><g class="vb-spark"><path d="M 0,-14 L 4,-4 L 14,0 L 4,4 L 0,14 L -4,4 L -14,0 L -4,-4 Z" fill="#7DF9EC" stroke="#163554" stroke-width="1.8" stroke-linejoin="round"/></g></g>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#F2FCFF" stroke="#163554" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#F2FCFF" stroke="#163554" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#0B1B2E", meterStroke: "#2C7B85", meterStrokeW: "2.2",
    segFill: "url(#m5_price_grad)", segEmpty: "#1A3552", meterText: "#7DF9EC",
    brandFill: "#7CF5E8",
    badgeBg: "#112D42", badgeStroke: "#2C7E82", badgeDot: "#3CE5D3", badgeText: "#8FF5EA",
    snapBg: "#1B2848", snapStroke: "#5D6FD4", snapDot: "#818CF8", snapText: "#C7D2FE",
    titleFill: "#EAF7FF", mutedFill: "#84A7C4", strongFill: "#D7F2FF",
    priceFill: "url(#m5_price_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#112A42", pillStroke: "#286582", pillText: "#74EFE3",
    traitBg: "#18274A", traitStroke: "#4859A8", traitText: "#A5B4FC",
    perfStroke: "#275170", dividerStroke: "#1A3957",
    iconStroke: "#3CE5D3", tagStroke: "#5CE1E6", resaleFill: "#FF7E93", footerFill: "#6489A8",
    stampStyle: "scalloped",
    stampProfit: { fill: "#E04E6D", stroke: "#FF8DA3", dash: "#FFE3E9", text: "#FFFFFF", pillBg: "#111D30", pillText: "#FF8DA3" },
    stampDiscount: { fill: "#1A9988", stroke: "#5EEAD4", dash: "#CCFBF1", text: "#FFFFFF", pillBg: "#0B1D26", pillText: "#5EEAD4" },
    stampFlat: { fill: "#C48324", stroke: "#FCD34D", dash: "#FEF3C7", text: "#FFFFFF", pillBg: "#191C26", pillText: "#FCD34D" },
  },

  terminal: {
    prefix: "m6",
    label: "终端",
    font: FONT_MONO,
    baseFill: "#09110C",
    overlayFill: "url(#m6_grid)",
    outerBorder: "#22C55E",
    defs: `
      <clipPath id="m6_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <clipPath id="m6_term_clip"><rect x="418" y="22" width="260" height="176" rx="10"/></clipPath>
      <linearGradient id="m6_scan_grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#22C55E" stop-opacity="0"/>
        <stop offset="50%" stop-color="#4ADE80" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#22C55E" stop-opacity="0"/>
      </linearGradient>
      <pattern id="m6_grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24,0 L 0,0 0,24" fill="none" stroke="#22C55E" stroke-width="0.6" stroke-opacity="0.16"/>
      </pattern>`,
    backdrop: `
      <g>
        <rect x="418" y="22" width="260" height="176" rx="10" fill="#060D08" stroke="#1E6B3A" stroke-width="1.4" stroke-dasharray="4 3"/>
        <g clip-path="url(#m6_term_clip)">
          <rect class="vb-scanline" x="418" y="0" width="260" height="30" fill="url(#m6_scan_grad)"/>
        </g>
        <text x="430" y="42" font-family="monospace" font-size="10.5" fill="#22C55E" opacity="0.8">$ cat /proc/vps</text>
        <rect class="vb-cursor-blink" x="530" y="33" width="6" height="11" rx="1" fill="#4ADE80"/>
        <text class="vb-twinkle-1" x="668" y="42" text-anchor="end" font-family="monospace" font-size="10.5" fill="#4ADE80" opacity="0.8">[MEOW]</text>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m6_cat_clip",
      tailFill: "#0E1F15",
      bodyFill: "#0E1F15",
      innerEarFill: "#16522D",
      inkStroke: "#22C55E",
      eyeStyle: "happy",
      eyeColor: "#4ADE80",
      blushFill: "#22C55E",
      mouthStroke: "#4ADE80",
      props: `
        <g transform="translate(0,28)"><g class="vb-prop-wobble">
          <path d="M 0,0 L -11,-6 L -11,6 Z M 0,0 L 11,-6 L 11,6 Z" fill="#22C55E"/>
          <circle cx="0" cy="0" r="3" fill="#86EFAC"/>
        </g></g>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#0E1F15" stroke="#22C55E" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#0E1F15" stroke="#22C55E" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#0B1910", meterStroke: "#22C55E", meterStrokeW: "2",
    segFill: "#22C55E", segEmpty: "#153622", meterText: "#4ADE80",
    brandFill: "#4ADE80",
    badgeBg: "#0E2417", badgeStroke: "#22C55E", badgeDot: "#22C55E", badgeText: "#86EFAC",
    snapBg: "#1F1A0B", snapStroke: "#D97706", snapDot: "#FBBF24", snapText: "#FDE68A",
    titleFill: "#DCFCE7", mutedFill: "#6EA380", strongFill: "#BBF7D0",
    priceFill: "#22C55E", priceStroke: "", priceStrokeW: "",
    pillBg: "#0D2115", pillStroke: "#1F6E3D", pillText: "#4ADE80",
    traitBg: "#102819", traitStroke: "#22C55E", traitText: "#86EFAC",
    perfStroke: "#1E5C35", dividerStroke: "#163B24",
    iconStroke: "#22C55E", tagStroke: "#4ADE80", resaleFill: "#FBBF24", footerFill: "#528263",
    stampStyle: "terminal",
    stampProfit: { fill: "#F59E0B", stroke: "#F59E0B", text: "#FCD34D", pillText: "#F59E0B" },
    stampDiscount: { fill: "#22C55E", stroke: "#22C55E", text: "#86EFAC", pillText: "#4ADE80" },
    stampFlat: { fill: "#38BDF8", stroke: "#38BDF8", text: "#BAE6FD", pillText: "#38BDF8" },
  },

  matcha: {
    prefix: "m7",
    label: "抹茶",
    font: FONT_SANS,
    baseFill: "#F6F8F1",
    overlayFill: "",
    outerBorder: "#C7D6BE",
    defs: `
      <clipPath id="m7_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m7_arch_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E4EFE0"/><stop offset="100%" stop-color="#D4E3CC"/>
      </linearGradient>`,
    backdrop: `
      <g>
        <path d="M 432,140 A 130,130 0 0,1 692,140 L 692,260 L 432,260 Z" fill="url(#m7_arch_bg)"/>
        <g transform="translate(466,74)"><g class="vb-float-slow"><path d="M -12,4 C -6,-10 8,-10 12,0 C 2,8 -8,10 -12,4 Z" fill="#7D9E72"/></g></g>
        <g transform="translate(664,66)"><g class="vb-float-slow-2"><path d="M -12,0 C 0,-10 12,-4 12,8 C 0,12 -10,8 -12,0 Z" fill="#89AD7B"/></g></g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m7_cat_clip",
      tailFill: "#87A67B",
      bodyFill: "#FFFDF7",
      innerEarFill: "#F2BEB0",
      inkStroke: "#2C3D28",
      eyeStyle: "wink",
      furMarkings: `<circle cx="-38" cy="-42" r="26" fill="#8BA87F"/>`,
      props: `
        <g transform="translate(0,-56)"><g class="vb-leaf-sway">
          <path d="M 0,0 C -4,-18 -20,-18 -20,-6 C -10,-1 -4,0 0,0 Z" fill="#6D8C63" stroke="#2C3D28" stroke-width="2" stroke-linejoin="round"/>
          <path d="M 0,0 C 6,-18 20,-16 20,-4 C 10,1 4,0 0,0 Z" fill="#8AB07D" stroke="#2C3D28" stroke-width="2" stroke-linejoin="round"/>
        </g></g>
        <path d="M -36,30 Q 0,44 36,30" fill="none" stroke="#C84B31" stroke-width="6.5" stroke-linecap="round"/>
        <g transform="translate(0,34)"><g class="vb-bell-swing">
          <circle cx="0" cy="6" r="7.5" fill="#F5D061" stroke="#2C3D28" stroke-width="2"/>
        </g></g>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFFDF7" stroke="#2C3D28" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFFDF7" stroke="#2C3D28" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#88A67D", meterStrokeW: "2.4",
    segFill: "#6D8C63", segEmpty: "#E5EDE0", meterText: "#3C5736",
    brandFill: "#3C5736",
    badgeBg: "#E4EFE0", badgeStroke: "#92B086", badgeDot: "#5C8550", badgeText: "#3C5736",
    snapBg: "#F4EFE0", snapStroke: "#C4B488", snapDot: "#B88A2E", snapText: "#6E5520",
    titleFill: "#2A3B26", mutedFill: "#6E8068", strongFill: "#334A2E",
    priceFill: "#3D5C37", priceStroke: "", priceStrokeW: "",
    pillBg: "#E8F0E3", pillStroke: "#A9C29F", pillText: "#3F5C3A",
    traitBg: "#F2EFE2", traitStroke: "#C7BC97", traitText: "#5C5332",
    perfStroke: "#B3C4AA", dividerStroke: "#DCE5D5",
    iconStroke: "#6D8C63", tagStroke: "#5C8550", resaleFill: "#C84B31", footerFill: "#7C8E76",
    stampStyle: "matcha",
    stampProfit: { fill: "#C84B31", stroke: "#A33620", dash: "#FCE3DC", text: "#FFF8F5", pillBg: "#FFF6F2", pillText: "#B83D25" },
    stampDiscount: { fill: "#457B48", stroke: "#2F5B32", dash: "#E3F5E4", text: "#F6FBF6", pillBg: "#F2FBF2", pillText: "#2F5B32" },
    stampFlat: { fill: "#B8832A", stroke: "#8C621B", dash: "#FEF3C7", text: "#FFFBEB", pillBg: "#FFFBF0", pillText: "#8C621B" },
  },

  glacier: {
    prefix: "m8",
    label: "冰川",
    font: FONT_SANS,
    baseFill: "url(#m8_card_bg)",
    overlayFill: "",
    outerBorder: "#A5D8FA",
    defs: `
      <clipPath id="m8_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m8_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F7FCFF"/><stop offset="60%" stop-color="#EBF7FF"/><stop offset="100%" stop-color="#D7EFFF"/>
      </linearGradient>
      <linearGradient id="m8_price_grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38B2FF"/><stop offset="100%" stop-color="#0D6BC2"/>
      </linearGradient>`,
    backdrop: `
      <g>
        <g transform="translate(562,130)"><g class="vb-aura-pulse"><circle cx="0" cy="0" r="118" fill="#BCE3FF" fill-opacity="0.5"/></g></g>
        <polygon points="424,254 484,126 534,254" fill="#CBEAFF" fill-opacity="0.7"/>
        <polygon points="598,254 662,118 718,254" fill="#A6DBFF" fill-opacity="0.65"/>
        <g stroke="#28A0F0" stroke-width="1.6" stroke-linecap="round" opacity="0.65">
          <g transform="translate(454,58)"><g class="vb-snow-1">
            <line x1="-10" y1="0" x2="10" y2="0"/><line x1="0" y1="-10" x2="0" y2="10"/>
            <line x1="-7" y1="-7" x2="7" y2="7"/><line x1="-7" y1="7" x2="7" y2="-7"/>
          </g></g>
          <g transform="translate(668,62) scale(0.85)"><g class="vb-snow-2">
            <line x1="-10" y1="0" x2="10" y2="0"/><line x1="0" y1="-10" x2="0" y2="10"/>
            <line x1="-7" y1="-7" x2="7" y2="7"/><line x1="-7" y1="7" x2="7" y2="-7"/>
          </g></g>
        </g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m8_cat_clip",
      tailFill: "#A8D7FA",
      bodyFill: "#DCF0FF",
      innerEarFill: "#A1D4FA",
      inkStroke: "#144270",
      eyeStyle: "open",
      props: `
        <path d="M -52,24 Q 0,40 52,24 C 54,36 52,44 48,44 Q 0,58 -48,44 C -52,44 -54,36 -52,24 Z" fill="#28A0F0" stroke="#144270" stroke-width="2.2"/>
        <path d="M -26,34 L -26,48 M 0,37 L 0,51 M 26,34 L 26,48" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#DCF0FF" stroke="#144270" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#DCF0FF" stroke="#144270" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#7CC5F7", meterStrokeW: "2.4",
    segFill: "url(#m8_price_grad)", segEmpty: "#DDF0FC", meterText: "#0F6AB8",
    brandFill: "#0F6AB8",
    badgeBg: "#E0F3FF", badgeStroke: "#6EC0F7", badgeDot: "#28A0F0", badgeText: "#0E62AB",
    snapBg: "#EEF2FF", snapStroke: "#93A8F4", snapDot: "#4F6FE0", snapText: "#354DB8",
    titleFill: "#102E4A", mutedFill: "#5B7D9C", strongFill: "#12385C",
    priceFill: "url(#m8_price_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#E3F4FF", pillStroke: "#8ACBF7", pillText: "#1267B3",
    traitBg: "#DCF4F7", traitStroke: "#7ACBD6", traitText: "#0E6A78",
    perfStroke: "#9AC9EA", dividerStroke: "#CDE7FA",
    iconStroke: "#28A0F0", tagStroke: "#198CE0", resaleFill: "#E04862", footerFill: "#6889A8",
    stampStyle: "scalloped",
    stampProfit: { fill: "#E04862", stroke: "#B83249", dash: "#FFE3E8", text: "#FFFFFF", pillBg: "#FFF5F7", pillText: "#C7364F" },
    stampDiscount: { fill: "#0F9675", stroke: "#0B7057", dash: "#CCFBF1", text: "#FFFFFF", pillBg: "#F0FDF9", pillText: "#0B7057" },
    stampFlat: { fill: "#1D80D9", stroke: "#135FA3", dash: "#DBEAFE", text: "#FFFFFF", pillBg: "#EFF8FF", pillText: "#135FA3" },
  },

  sakura: {
    prefix: "m9",
    label: "樱花",
    font: FONT_SANS,
    baseFill: "url(#m9_card_bg)",
    overlayFill: "",
    outerBorder: "#F5C2D4",
    defs: `
      <clipPath id="m9_cat_clip"><path d="${CAT_SILHOUETTE}"/></clipPath>
      <linearGradient id="m9_card_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF9FB"/><stop offset="60%" stop-color="#FFF0F5"/><stop offset="100%" stop-color="#FFE3EC"/>
      </linearGradient>
      <linearGradient id="m9_price_grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F27BA3"/><stop offset="100%" stop-color="#C7386A"/>
      </linearGradient>
      <radialGradient id="m9_blush" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFC4D9" stop-opacity="0.78"/><stop offset="100%" stop-color="#FFC4D9" stop-opacity="0"/>
      </radialGradient>`,
    backdrop: `
      <g>
        <g transform="translate(562,130)"><g class="vb-aura-pulse"><circle cx="0" cy="0" r="118" fill="url(#m9_blush)"/></g></g>
        <path d="M 720,38 C 674,52 632,74 596,82" fill="none" stroke="#8C4A5E" stroke-width="3.5" stroke-linecap="round"/>
        <g transform="translate(450,58) rotate(24)"><g class="vb-petal-1"><path d="M -2,8 C -10,-4 0,-12 6,0 C 8,6 2,12 -2,8 Z" fill="#F79BB9" opacity="0.88"/></g></g>
        <g transform="translate(674,110) rotate(-26)"><g class="vb-petal-2"><path d="M -2,8 C -10,-4 0,-12 6,0 C 8,6 2,12 -2,8 Z" fill="#F285A8" opacity="0.85"/></g></g>
        <g transform="translate(444,152) rotate(38)"><g class="vb-petal-3"><path d="M -2,6 C -8,-4 0,-10 4,0 C 6,4 2,10 -2,6 Z" fill="#FFB3CC" opacity="0.9"/></g></g>
        <g transform="translate(658,48) rotate(-14)"><g class="vb-petal-4"><path d="M -2,6 C -8,-4 0,-10 4,0 C 6,4 2,10 -2,6 Z" fill="#F79BB9" opacity="0.85"/></g></g>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m9_cat_clip",
      tailFill: "#FFD6E5",
      bodyFill: "#FFF5F8",
      innerEarFill: "#FFA8C8",
      inkStroke: "#59223B",
      eyeStyle: "open",
      props: `
        <g transform="translate(0,-60) scale(0.68)"><g class="vb-prop-wobble">
          <g fill="#FFB8D0" stroke="#59223B" stroke-width="2">
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(0)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(72)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(144)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(216)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(288)"/>
          </g>
          <circle cx="0" cy="0" r="5" fill="#F25C8A"/>
          <circle cx="0" cy="0" r="2.2" fill="#FFE082"/>
        </g></g>`,
    }),
    paws: `
      <g>
        <g transform="translate(504,212)"><g class="vb-paw-l"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFF5F8" stroke="#59223B" stroke-width="2.6"/></g></g>
        <g transform="translate(620,212)"><g class="vb-paw-r"><ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#FFF5F8" stroke="#59223B" stroke-width="2.6"/></g></g>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#EE9AB6", meterStrokeW: "2.4",
    segFill: "url(#m9_price_grad)", segEmpty: "#FCE4EC", meterText: "#B83D6B",
    brandFill: "#B83D6B",
    badgeBg: "#FFEAF1", badgeStroke: "#F29BB8", badgeDot: "#E87EA1", badgeText: "#B03A66",
    snapBg: "#F7EDF5", snapStroke: "#CCA3C2", snapDot: "#9E5C8E", snapText: "#7A3D6B",
    titleFill: "#451E2E", mutedFill: "#946478", strongFill: "#572438",
    priceFill: "url(#m9_price_grad)", priceStroke: "", priceStrokeW: "",
    pillBg: "#FFECF2", pillStroke: "#F4A6C0", pillText: "#B33E6A",
    traitBg: "#FFF3E0", traitStroke: "#F0C38E", traitText: "#9E5E24",
    perfStroke: "#E6AFC2", dividerStroke: "#F5D5E0",
    iconStroke: "#D95D88", tagStroke: "#E87EA1", resaleFill: "#D93D66", footerFill: "#9E7082",
    stampStyle: "scalloped",
    stampProfit: { fill: "#E04A6E", stroke: "#BA3253", dash: "#FFE3EC", text: "#FFFFFF", pillBg: "#FFF5F8", pillText: "#C43558" },
    stampDiscount: { fill: "#3A9E73", stroke: "#287A57", dash: "#DCFCE7", text: "#FFFFFF", pillBg: "#F0FDF6", pillText: "#287A57" },
    stampFlat: { fill: "#D98A36", stroke: "#AD681F", dash: "#FEF3C7", text: "#FFFFFF", pillBg: "#FFFBEB", pillText: "#AD681F" },
  },
};

function renderProgressSegments(spec, clampedRatio, staticExport = false) {
  const filledUnits = clampedRatio * 10;
  let out = "";
  for (let i = 0; i < 10; i++) {
    const x = (430 + i * 13.7).toFixed(1);
    const delay = (0.08 + i * 0.055).toFixed(3);
    const segAnim = staticExport ? "" : ` class="vb-seg" style="animation-delay:${delay}s"`;
    if (filledUnits >= i + 0.999) {
      out += staticExport
        ? `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segFill}"/>`
        : `<g transform="translate(${x},233)"><rect${segAnim} x="0" y="-10" width="9.5" height="20" rx="4" fill="${spec.segFill}"/></g>`;
    } else if (filledUnits > i + 0.02) {
      const partW = Math.max(2.6, Math.min(9.5, (filledUnits - i) * 9.5)).toFixed(1);
      out += `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segEmpty}"/>`;
      out += staticExport
        ? `<rect x="${x}" y="223" width="${partW}" height="20" rx="3.5" fill="${spec.segFill}"/>`
        : `<g transform="translate(${x},233)"><rect${segAnim} x="0" y="-10" width="${partW}" height="20" rx="3.5" fill="${spec.segFill}"/></g>`;
    } else {
      out += `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segEmpty}"/>`;
    }
  }
  return out;
}

function renderStamp(spec, verdict, deltaStr, staticExport = false) {
  if (verdict === "none") return "";
  const label = verdict === "profit" ? "溢价" : verdict === "discount" ? "折价" : "平价";
  const palette = verdict === "profit" ? spec.stampProfit : verdict === "discount" ? spec.stampDiscount : spec.stampFlat;
  const deltaSize = deltaStr.length > 9 ? "10" : deltaStr.length > 7 ? "11.2" : "12.5";

  const wrap = (cx, cy, deg, inner) =>
    staticExport
      ? `<g transform="translate(${cx},${cy}) rotate(${deg})"><g transform="translate(${-cx},${-cy})">${inner}</g></g>`
      : `<g transform="translate(${cx},${cy}) rotate(${deg})"><g class="vb-stamp-slam"><g transform="translate(${-cx},${-cy})">${inner}</g></g></g>`;

  if (spec.stampStyle === "terminal") {
    return wrap(
      622,
      344,
      -8,
      `<rect x="556" y="306" width="132" height="72" rx="6" fill="${palette.fill}" fill-opacity="0.16" stroke="${palette.stroke}" stroke-width="2" stroke-dasharray="5 3"/>
      <rect x="562" y="312" width="120" height="60" rx="4" fill="none" stroke="${palette.stroke}" stroke-width="1" stroke-opacity="0.7"/>
      <text x="622" y="336" text-anchor="middle" font-family="${spec.font}" font-size="16" font-weight="800" fill="${palette.text}">[ ${label} ]</text>
      <text x="622" y="360" text-anchor="middle" font-family="${spec.font}" font-size="${deltaStr.length > 9 ? "12" : "14"}" font-weight="700" fill="${palette.pillText}">${esc(deltaStr)}</text>`
    );
  }

  if (spec.stampStyle === "matcha") {
    const pillW = deltaStr.length > 8 ? 76 : 68;
    const pillX = (624 - pillW / 2).toFixed(1);
    return wrap(
      624,
      344,
      -10,
      `<rect x="576" y="298" width="96" height="92" rx="14" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="2.5"/>
      <rect x="583" y="305" width="82" height="78" rx="9" fill="none" stroke="${palette.dash}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="624" y="340" text-anchor="middle" font-family="${spec.font}" font-size="23" font-weight="800" fill="${palette.text}">${label}</text>
      <rect x="${pillX}" y="351" width="${pillW}" height="22" rx="11" fill="${palette.pillBg}"/>
      <text x="624" y="366.5" text-anchor="middle" font-family="${spec.font}" font-size="${deltaSize}" font-weight="800" fill="${palette.pillText}">${esc(deltaStr)}</text>`
    );
  }

  const pillW = deltaStr.length > 8 ? 80 : 72;
  const pillX = (622 - pillW / 2).toFixed(1);
  return wrap(
    622,
    344,
    -11,
    `<path d="${SCALLOPED_STAMP_PATH}" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.5"/>
    <circle cx="622" cy="344" r="42" fill="none" stroke="${palette.dash}" stroke-width="1.4" stroke-dasharray="3 3"/>
    <text x="622" y="321" text-anchor="middle" font-family="${spec.font}" font-size="9" fill="${palette.text}" opacity="0.9">★  ★  ★</text>
    <text x="622" y="348" text-anchor="middle" font-family="${spec.font}" font-size="22" font-weight="800" fill="${palette.text}">${label}</text>
    <rect x="${pillX}" y="356" width="${pillW}" height="21" rx="10.5" fill="${palette.pillBg}"/>
    <text x="622" y="370.5" text-anchor="middle" font-family="${spec.font}" font-size="${deltaSize}" font-weight="800" fill="${palette.pillText}">${esc(deltaStr)}</text>`
  );
}

// The window card has its own canvas, illustration and motion, independent of the ticket skins.
function renderWindowCard({ calc, rawTitle, mainVal, origVal, dailyVal, currName, expStr, todayDot,
  meterText, clampedRatio, pillItems, note, liveMode, staticExport, currency }) {
  const ink = "#29263F", muted = "#69647C";
  function caption(x, y, value, size, width, weight = 500, color = ink) {
    const chars = Array.from(value);
    const fit = Math.max(12, Math.min(size, width / (approxWidth(value, 1) * 1.06)));
    const limit = Math.floor(width / fit / .6);
    let shown = chars.slice(0, limit).join("");
    while (approxWidth(shown, fit) > width) shown = Array.from(shown).slice(0, -1).join("");
    if (shown !== value) shown = Array.from(shown).slice(0, -2).join("") + "…";
    return `<text x="${x}" y="${y}" font-size="${fit}" font-weight="${weight}" fill="${color}">${esc(shown)}</text>`;
  }
  const specs = [];
  let specWidth = 0;
  for (const { t } of pillItems) {
    const width = approxWidth(t, 14) + (specs.length ? 18 : 0);
    if (specWidth + width > 350) continue;
    specs.push(`<tspan>${esc(t)}</tspan>`);
    specWidth += width;
  }
  const quoted = calc.resalePrice !== null;
  const verdict = { profit: "溢价", discount: "折价", flat: "平价" }[calc.verdict];
  const metrics = [
    ["到期日期", expStr],
    ["剩余 / 总天数", `${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum}`],
    [quoted ? "转让报价" : "购买原价", quoted ? formatMoney(calc.resalePrice, currency) : origVal],
    [quoted ? verdict : "日均成本", quoted ? formatMoney(calc.premium, currency, true) : dailyVal],
  ];
  const motion = staticExport ? "" : `<style>
    @media (prefers-reduced-motion: no-preference) {
      @keyframes sill-night { 0%,14%,100% { opacity:0 } 42%,76% { opacity:1 } }
      @keyframes sill-set { 0%,14%,100% { transform:none } 42%,76% { transform:translateY(132px) } }
      @keyframes sill-moon { 0%,22%,97%,100% { transform:translateY(106px) } 48%,73% { transform:none } }
      @keyframes sill-twinkle { 50% { opacity:.28; transform:scale(.6) } }
      @keyframes sill-meteor {
        0%,51%,60%,100% { opacity:0 }
        51% { transform:translate(0,0) }
        53%,57% { opacity:1 }
        60%,100% { transform:translate(-170px,76px) }
      }
      @keyframes sill-dream {
        0%,100% { opacity:0 }
        22%,60% { opacity:1 }
        from { transform:translate(472px,156px) scale(.5) }
        to { transform:translate(443px,87px) scale(1.3) rotate(-12deg) }
      }
      @keyframes sill-sleep { 0%,76%,98%,100% { opacity:1 } 80%,94% { opacity:0 } }
      @keyframes sill-wake { 0%,80%,83%,90%,93%,100% { opacity:0 } 81%,82%,84%,89%,91%,92% { opacity:1 } }
      @keyframes sill-glint { 0% { transform:translateX(-84px) } 60%,100% { transform:translateX(560px) } }
      .sill-night { animation:sill-night 14s ease-in-out infinite }
      .sill-sun { animation:sill-set 14s ease-in-out infinite }
      .sill-moon { animation:sill-moon 14s ease-in-out infinite }
      .sill-star { animation:sill-twinkle 2s ease-in-out infinite }
      .sill-meteor { animation:sill-meteor 14s linear infinite }
      .sill-dream { animation:sill-dream 3.6s linear infinite }
      .sill-sleep { animation:sill-sleep 14s linear infinite }
      .sill-wake { animation:sill-wake 14s linear infinite }
      .sill-glint { animation:sill-glint 4s ease-in-out infinite }
      @keyframes sill-breathe { 50% { transform:scaleY(1.055) } }
      @keyframes sill-ear { 42%,51% { transform:rotate(0) } 46% { transform:rotate(-12deg) } }
      @keyframes sill-cloud { to { transform:translateX(22px) } }
      @keyframes sill-tail { 50% { transform:rotate(9deg) } }
      .sill-back { transform-origin:560px 233px; animation:sill-breathe 3.8s ease-in-out infinite }
      .sill-ear { transform-origin:456px 185px; animation:sill-ear 5s infinite }
      .sill-cloud { animation:sill-cloud 12s ease-in-out infinite alternate }
      .sill-tail { transform-origin:651px 218px; animation:sill-tail 4.2s ease-in-out infinite }
    }
  </style>`;
  const stars = [[454,48,4],[525,85,3],[564,43,5],[493,64,3],[676,49,4],[647,97,5],[478,106,4],[535,34,2],[591,89,3]];
  const night = staticExport ? "" : `<g class="sill-night" opacity="0">
    <rect x="423" y="24" width="271" height="210" fill="url(#sill-nightfall)"/>
    ${stars.map(([x,y,r], i) => `<g transform="translate(${x} ${y}) scale(${r/5})">
      <path class="sill-star" style="animation-delay:-${i*.3}s" d="M0-7Q0 0 6 0Q0 0 0 7Q0 0-6 0Q0 0 0-7" fill="#FFF6C5"/>
    </g>`).join("")}
    <g class="sill-moon">
      <circle cx="613" cy="68" r="32" fill="#FFF4CC" opacity=".13"/>
      <path d="M618 46A23 23 0 1 0 635 75A20 20 0 0 1 618 46" fill="#FFF4CC"/>
    </g>
    <g class="sill-meteor" opacity="0" fill="#FFFBE5">
      <path d="M639 37l59-24-56 28Z"/><circle cx="641" cy="39" r="3"/>
    </g>
  </g>`;
  const skyline = [62,39,48,30,44,67,54,34,59,42,72,48].map((h,i) =>
    `<path d="M${414+i*25} 212v-${h}h26v${h}" fill="#9B89B8"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="720" height="420" viewBox="0 0 720 420" role="img">
    <title>Vbalance · ${esc(rawTitle)} · ${esc(mainVal)}</title>
    <desc>窗边小憩 · 剩余价值占原价 ${meterText}，到期日期 ${esc(expStr)}</desc>
    <defs>
      <linearGradient id="sill-sky" x2="0" y2="1">
        <stop stop-color="#9389D7"/><stop offset=".54" stop-color="#FFC2AD"/><stop offset="1" stop-color="#FFF1C9"/>
      </linearGradient>
      <linearGradient id="sill-nightfall" x2="0" y2="1">
        <stop stop-color="#272451"/><stop offset="1" stop-color="#B18BCE"/>
      </linearGradient>
      <clipPath id="sill-meter"><rect x="34" y="283" width="${556*clampedRatio}" height="8" rx="4"/></clipPath>
      <clipPath id="sill-frame"><rect x="423" y="24" width="271" height="207" rx="22"/></clipPath>
    </defs>
    ${motion}
    <rect x="1" y="1" width="718" height="418" rx="26" fill="#FFFCF8" stroke="#E5DFEB" stroke-width="2"/>
    <g clip-path="url(#sill-frame)">
      <rect x="423" y="24" width="271" height="210" fill="url(#sill-sky)"/>
      <g class="sill-sun">
      <circle cx="613" cy="94" r="44" fill="#FFF6C5" opacity=".23"/>
      <circle cx="613" cy="94" r="32" fill="#FFF3C7"/>
      </g>
      ${night}
      <g class="sill-cloud" fill="#FFF9F1" opacity=".66">
        <path d="M408 93Q424 74 447 80C455 51 501 48 513 79Q535 74 550 93Z"/>
        <path d="M592 122Q607 109 627 113Q650 76 683 108Q700 101 722 122Z"/>
      </g>
      <path d="M410 157Q468 109 528 145T715 117V224H410Z" fill="#C68EA3" opacity=".48"/>
      ${skyline}
      <path d="M443 162h9m65-5h7m101 6h8m42-10h8m-8 9h8" stroke="#FFE4A9" stroke-width="4"/>
      ${staticExport ? "" : `<g class="sill-night" opacity="0">
        <path d="M423 123H695V227H423Z" fill="#282049" opacity=".35"/>
        <path d="M430 157h7m5 0h7m37 15h6m35 8h6m127-20h7m8 0h7m-22 8h7m-7 8h7m8-8h7" stroke="#FFDB84" stroke-width="4"/>
      </g>`}
      <path d="M509 24V226M423 123H695" stroke="#FFF6ED" stroke-width="7"/>
      <path d="M542 71q7-3 11 4q3-8 11-7m0-14q5-1 8 4q1-5 7-5" fill="none" stroke="#61557B" stroke-width="2" stroke-linecap="round"/>
    </g>
    <rect x="407" y="227" width="295" height="13" rx="6.5" fill="#D6B7A8"/>
    <rect x="407" y="225" width="295" height="9" rx="4.5" fill="#F4D6BF"/>
    <ellipse cx="550" cy="231" rx="110" ry="6" fill="#916456" opacity=".21"/>
    <!-- Sleeping calico -->
    <g stroke="#493644" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <g class="sill-back">
        <path d="M495 222C500 135 622 119 654 190Q672 232 633 232H494Z" fill="#FFF6E6"/>
        <path d="M540 159Q553 201 592 182L612 151Q577 142 540 159" fill="#EFA469" stroke="none"/>
        <path d="M598 149Q591 189 655 202Q649 162 598 149" fill="#62546A" stroke="none"/>
      </g>
      <path class="sill-tail" d="M644 207Q673 204 673 230C673 259 650 267 628 261C615 258 618 242 630 243Q654 247 650 230" fill="#EFA469"/>
      <g class="sill-ear">
      <path d="M444 191Q437 142 450 147L481 167" fill="#EFA469"/>
      <path d="M449 184L447 156L468 171" fill="#FFB1AC" stroke="none"/>
      </g>
      <path d="M444 182C463 162 490 157 509 167L531 148Q542 143 538 183C558 217 529 235 488 235C438 235 423 207 444 182Z" fill="#FFF6E6"/>
      <path d="M444 183Q457 168 479 167Q478 188 461 192L437 198Q437 191 444 183" fill="#EFA469" stroke="none"/>
      <path d="M509 169L532 150Q540 150 536 185Q513 196 509 169" fill="#62546A" stroke="none"/>
      <path d="M519 171L532 158L531 176Z" fill="#FFBAB3" stroke="none"/>
      <path d="M459 201q7 8 15 0m27 0q8 8 15 0M482 212q3 5 7 0q4 5 7 0" fill="none"/>
      ${staticExport ? "" : `<g class="sill-wake" opacity="0" stroke="none">
        ${[467,509].map(x => `<ellipse cx="${x}" cy="202" rx="10" ry="6" fill="#FFF6E6"/>
          <ellipse cx="${x}" cy="201" rx="5" ry="7" fill="#493644"/>
          <circle cx="${x-1.5}" cy="198" r="1.8" fill="white"/>`).join("")}
      </g>`}
      <path d="M486 209h6l-3 3Z" fill="#493644"/>
      <path d="M450 207l-22-3m23 10-20 4m93-12 21-4m-21 11 20 3" stroke-width="1.7"/>
      <path d="M459 211h6m45 0h6" stroke="#F6AEA5" stroke-width="5"/>
      <path d="M453 234C449 218 480 217 481 234Q468 240 453 234ZM504 234C501 217 531 217 533 233Q523 240 504 234Z" fill="#FFF6E6"/>
    </g>
    ${staticExport ? "" : `<g class="sill-sleep" fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${[0,1.2,2.4].map(delay => `<g class="sill-dream" opacity="0" style="animation-delay:-${delay}s">
        <path stroke="#FFFCF8" stroke-width="5" d="M-5-5H5L-5 5H5"/>
        <path stroke="#664681" stroke-width="2.5" d="M-5-5H5L-5 5H5"/>
      </g>`).join("")}
    </g>`}
    <g font-family="${FONT_SANS}">
      ${renderBrandIcon(true)}
      ${caption(69,46,"Vbalance",21,130,800)}
      <circle cx="207" cy="39" r="4" fill="${liveMode ? "#238867" : "#8774B2"}"/>
      ${caption(218,44,liveMode ? "动态估值" : "锁定快照",13,100,600,muted)}
      ${caption(34,93,rawTitle,24,355,750)}
      <text x="34" y="119" font-size="14" fill="${muted}">${specs.join(" · ")}</text>
      ${caption(34,164,`剩余价值（${currName}）`,15,350,600,muted)}
      ${caption(30,226,mainVal,68,362,800)}
      ${caption(34,258,quoted ? `原价 ${origVal}    ·    日均 ${dailyVal}` : "按剩余天数折算",14,360,500,muted)}
      <rect x="34" y="283" width="556" height="8" rx="4" fill="#EBE5F3"/>
      <rect x="34" y="283" width="${556*clampedRatio}" height="8" rx="4" fill="#8969C4"/>
      ${staticExport ? "" : `<g clip-path="url(#sill-meter)">
        <path class="sill-glint" d="M36 291l6-8h16l-6 8Zm22 0 6-8h5l-6 8Z" fill="white" opacity=".42"/>
      </g>`}
      <text x="686" y="293" text-anchor="end" fill="#68469D" font-size="17" font-weight="750">${meterText}</text>
      ${metrics.map(([label,value],i)=> caption(34+i*167,325,label,13,150,500,muted) +
        caption(34+i*167,354,value,21,152,750,i===3 && quoted ? (calc.verdict==="discount" ? "#15745A" : "#AD4060") : ink)).join("")}
      <path d="M34 375H686" stroke="#E7E1EC"/>
      ${caption(34,401,note || "VPS 剩余价值计算器",13,508,500,muted)}
      <text x="686" y="401" text-anchor="end" fill="${muted}" font-size="13">${esc(todayDot)}</text>
    </g>
  </svg>`;
}

export function generateCardSVG(calc, state, options = {}) {
  const themeId = Object.hasOwn(THEME_SPECS, options.themeId) ? options.themeId : "squad";

  const note = (options.note || "").trim();
  const showSpecs = options.showSpecs !== false;
  const liveMode = options.liveMode !== false;
  const staticExport = options.staticExport === true;

  const first = calc.validItems[0];
  const rawTitle =
    calc.validItems.length > 1
      ? `${first.item.name || "VPS 打包单"} 等 ${calc.validItems.length} 台`
      : first.item.name || "VPS 剩余价值评估";

  // Auto-scale plan title so long names stay strictly left of mascot zone (x=34..394, max 356px)
  let displayTitle = rawTitle;
  const rawUnits = approxWidth(displayTitle, 1);
  const titleSize = Math.min(18.5, Math.max(14.2, rawUnits > 0 ? 356 / rawUnits : 18.5));
  if (approxWidth(displayTitle, titleSize) > 356) {
    while (displayTitle.length > 4 && approxWidth(`${displayTitle}…`, titleSize) > 356) {
      displayTitle = displayTitle.slice(0, -1);
    }
    displayTitle = `${displayTitle}…`;
  }

  const mainVal = formatMoney(calc.totalRemainingTarget, state.targetCurrency);
  const origVal = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  const dailyVal = formatMoney(calc.totalDailyTarget, state.targetCurrency);
  const refDateStr = options.refDateISO || formatDateISO(new Date());
  const todayDot = refDateStr.replace(/-/g, ".");
  const expStr = formatDateISO(calc.primaryExpiry);
  const currName = CURRENCIES[state.targetCurrency]?.name || state.targetCurrency;

  // Auto-scale hero price so large amounts stay strictly left of x=396
  const valLen = mainVal.length;
  const priceSize = valLen <= 7 ? 60 : valLen <= 9 ? 50 : valLen <= 11 ? 42 : 35;

  // Progress meter & multi-cycle formatting
  const clampedRatio = Math.max(0, Math.min(1, calc.avgRatio));
  const meterText = calc.avgRatio > 1.005 ? `${calc.avgRatio.toFixed(1)}×` : `${calc.avgPercent.toFixed(2)}%`;
  const meterFontSize = meterText.length > 6 ? "16.5" : "19";

  // Spec & Trait pills capped left of x=396
  const pillItems = [];
  if (showSpecs) {
    if (first.item.specs?.cpu) pillItems.push({ t: `${first.item.specs.cpu}C`, isTrait: false });
    if (first.item.specs?.ram) pillItems.push({ t: first.item.specs.ram, isTrait: false });
    if (first.item.specs?.disk) pillItems.push({ t: first.item.specs.disk, isTrait: false });
    if (first.item.specs?.bw) pillItems.push({ t: first.item.specs.bw, isTrait: false });
    (first.item.traits || []).slice(0, 4).forEach((t) => pillItems.push({ t, isTrait: true }));
  }
  if (themeId === "squad") {
    return renderWindowCard({ calc, rawTitle, mainVal, origVal, dailyVal, currName, expStr, todayDot,
      meterText, clampedRatio, pillItems, note, liveMode, staticExport, currency: state.targetCurrency });
  }
  const spec = THEME_SPECS[themeId];
  let pillX = 34;
  const pillSVGs = [];
  pillItems.forEach((item, idx) => {
    const w = Math.max(40, approxWidth(item.t, 12) + 18);
    if (pillX + w > 396) return;
    const bg = item.isTrait ? spec.traitBg : spec.pillBg;
    const st = item.isTrait ? spec.traitStroke : spec.pillStroke;
    const tx = item.isTrait ? spec.traitText : spec.pillText;
    const pillAnim = staticExport ? "" : ` class="vb-rise" style="animation-delay:${(0.18 + idx * 0.05).toFixed(2)}s"`;
    pillSVGs.push(
      `<g${pillAnim}>` +
      `<rect x="${pillX.toFixed(1)}" y="241" width="${w.toFixed(1)}" height="24" rx="12" fill="${bg}" stroke="${st}" stroke-width="1.2"/>` +
      `<text x="${(pillX + w / 2).toFixed(1)}" y="257" text-anchor="middle" font-family="${spec.font}" font-size="12" font-weight="700" fill="${tx}">${esc(item.t)}</text>` +
      `</g>`
    );
    pillX += w + 8;
  });

  // Status badge (live daily vs locked snapshot)
  const badgeBg = liveMode ? spec.badgeBg : spec.snapBg;
  const badgeStroke = liveMode ? spec.badgeStroke : spec.snapStroke;
  const badgeDot = liveMode ? spec.badgeDot : spec.snapDot;
  const badgeTextColor = liveMode ? spec.badgeText : spec.snapText;
  const badgeLabel = liveMode ? "动态估值" : "锁定快照";

  // Bottom third column (resale or original fallback)
  const thirdLabel = calc.resalePrice !== null ? "转让报价" : "购买原价";
  const thirdVal = calc.resalePrice !== null ? formatMoney(calc.resalePrice, state.targetCurrency) : origVal;
  const thirdSize = thirdVal.length > 9 ? "18.5" : "22";

  // Stamp
  const deltaStr = calc.premium !== null ? formatMoney(calc.premium, state.targetCurrency, true) : "";
  const stampSVG = renderStamp(spec, calc.verdict, deltaStr, staticExport);

  // Rich pure-CSS animations (omitted on staticExport so PNG rasterization always captures crisp settled state)
  const motionCSS = staticExport ? "" : `
    @keyframes vb-cat-breathe { 0%, 100% { transform: translateY(0px) scale(1, 1); } 50% { transform: translateY(-4px) scale(1.018, 0.985); } }
    @keyframes vb-tail-wag { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(10deg); } }
    @keyframes vb-blink { 0%, 42%, 46%, 88%, 92%, 100% { transform: scaleY(1); } 44%, 90% { transform: scaleY(0.08); } }
    @keyframes vb-blink-2 { 0%, 28%, 32%, 72%, 76%, 100% { transform: scaleY(1); } 30%, 74% { transform: scaleY(0.1); } }
    @keyframes vb-happy-eye { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.6px); } }
    @keyframes vb-whisker-l { 0%, 100% { transform: rotate(0deg); } 35% { transform: rotate(-4deg); } 70% { transform: rotate(3deg); } }
    @keyframes vb-whisker-r { 0%, 100% { transform: rotate(0deg); } 35% { transform: rotate(4deg); } 70% { transform: rotate(-3deg); } }
    @keyframes vb-hug { 0%, 100% { transform: translateY(0px) rotate(-1.2deg) scale(1, 1); } 25% { transform: translateY(-4px) rotate(1.6deg) scale(1.015, 0.99); } 50% { transform: translateY(0px) rotate(-1deg) scale(1, 1); } 75% { transform: translateY(-3px) rotate(-2.2deg) scale(0.99, 1.015); } }
    @keyframes vb-hop { 0%, 34%, 64%, 82%, 100% { transform: translateY(0px) scale(1, 1) rotate(0deg); } 8% { transform: translateY(2px) scale(1.06, 0.93) rotate(0deg); } 17% { transform: translateY(-10px) scale(0.97, 1.05) rotate(-7deg); } 26% { transform: translateY(1px) scale(1.04, 0.96) rotate(2deg); } 73% { transform: translateY(-5px) scale(0.99, 1.02) rotate(4deg); } }
    @keyframes vb-fly { 0%, 100% { transform: translate(0px, 0px) rotate(-3deg); } 25% { transform: translate(2px, -8px) rotate(6deg); } 50% { transform: translate(0px, -1px) rotate(-2deg); } 75% { transform: translate(-3px, -6px) rotate(-7deg); } }
    @keyframes vb-peek { 0%, 40%, 100% { transform: translateY(0px); } 18% { transform: translateY(-6px); } 65% { transform: translateY(-2px); } }
    @keyframes vb-leaf-sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(5deg); } }
    @keyframes vb-heart { 0%, 100% { transform: translateY(0px) scale(1); } 22% { transform: translateY(-4px) scale(1.14); } 48% { transform: translateY(0px) scale(0.98); } 70% { transform: translateY(-2px) scale(1.06); } }
    @keyframes vb-spark { 0%, 100% { transform: scale(0.76) rotate(-10deg); opacity: 0.72; } 50% { transform: scale(1.16) rotate(12deg); opacity: 1; } }
    @keyframes vb-wiggle { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(6deg); } }
    @keyframes vb-paw-l { 0%, 100% { transform: translateY(0px); } 20% { transform: translateY(-3px); } 40% { transform: translateY(0px); } }
    @keyframes vb-paw-r { 0%, 50%, 100% { transform: translateY(0px); } 70% { transform: translateY(-3px); } 90% { transform: translateY(0px); } }
    @keyframes vb-paw-m { 0%, 30%, 100% { transform: translateY(0px); } 45% { transform: translateY(-2.5px); } 60% { transform: translateY(0px); } }
    @keyframes vb-aura-pulse { 0%, 100% { transform: scale(0.95); opacity: 0.85; } 50% { transform: scale(1.07); opacity: 1; } }
    @keyframes vb-float-slow { 0%, 100% { transform: translate(0px, 0px) rotate(-3deg); } 50% { transform: translate(2px, -6px) rotate(4deg); } }
    @keyframes vb-float-slow-2 { 0%, 100% { transform: translate(0px, 0px) rotate(3deg); } 50% { transform: translate(-2px, -5px) rotate(-4deg); } }
    @keyframes vb-spin-slow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @keyframes vb-twinkle-1 { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.25; } }
    @keyframes vb-twinkle-2 { 0%, 100% { opacity: 0.28; } 50% { opacity: 0.96; } }
    @keyframes vb-cloud-l { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(10px); } }
    @keyframes vb-cloud-r { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(-10px); } }
    @keyframes vb-aurora-wave { 0%, 100% { transform: translate(0px, 0px); opacity: 0.88; } 50% { transform: translate(-8px, -5px); opacity: 1; } }
    @keyframes vb-cursor-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @keyframes vb-scanline { 0% { transform: translateY(-20px); } 100% { transform: translateY(205px); } }
    @keyframes vb-prop-wobble { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
    @keyframes vb-bell-swing { 0%, 100% { transform: rotate(-10deg); } 50% { transform: rotate(10deg); } }
    @keyframes vb-snow-1 { 0% { transform: translateY(-3px) rotate(0deg); } 50% { transform: translateY(3px) rotate(180deg); } 100% { transform: translateY(-3px) rotate(360deg); } }
    @keyframes vb-snow-2 { 0% { transform: translateY(3px) rotate(360deg); } 50% { transform: translateY(-3px) rotate(180deg); } 100% { transform: translateY(3px) rotate(0deg); } }
    @keyframes vb-petal-1 { 0%, 100% { transform: translate(0px, 0px) rotate(-10deg); } 50% { transform: translate(-5px, 6px) rotate(14deg); } }
    @keyframes vb-petal-2 { 0%, 100% { transform: translate(0px, 0px) rotate(8deg); } 50% { transform: translate(-6px, 7px) rotate(-12deg); } }
    @keyframes vb-petal-3 { 0%, 100% { transform: translate(0px, 0px) rotate(-6deg); } 50% { transform: translate(5px, -5px) rotate(16deg); } }
    @keyframes vb-petal-4 { 0%, 100% { transform: translate(0px, 0px) rotate(10deg); } 50% { transform: translate(-4px, 6px) rotate(-14deg); } }
    @keyframes vb-seg-in { 0% { opacity: 0; transform: scaleY(0.15); } 65% { opacity: 1; transform: scaleY(1.12); } 100% { opacity: 1; transform: scaleY(1); } }
    @keyframes vb-stamp-slam { 0% { opacity: 0; transform: scale(1.48); } 55% { opacity: 1; transform: scale(0.92); } 78% { transform: scale(1.04); } 100% { opacity: 1; transform: scale(1); } }
    @keyframes vb-live-ring { 0% { transform: scale(0.8); opacity: 0.9; } 80%, 100% { transform: scale(2.6); opacity: 0; } }
    @keyframes vb-live-dot { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.18); } }
    @keyframes vb-rise { 0% { opacity: 0; transform: translateY(9px); } 100% { opacity: 1; transform: translateY(0px); } }
    @keyframes vb-price-pop { 0% { opacity: 0; transform: translateY(8px) scale(0.92); } 65% { opacity: 1; transform: translateY(-2px) scale(1.03); } 100% { opacity: 1; transform: translateY(0px) scale(1); } }
    @keyframes vb-sheen { 0%, 62% { transform: translateX(-260px); opacity: 0; } 68% { opacity: 0.42; } 88% { opacity: 0.42; } 96%, 100% { transform: translateX(980px); opacity: 0; } }
    @keyframes vb-dash-march { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
    .vb-cat-breathe { animation: vb-cat-breathe 3.6s ease-in-out infinite; }
    .vb-tail-wag { animation: vb-tail-wag 2.2s ease-in-out infinite; }
    .vb-blink { animation: vb-blink 4.2s ease-in-out infinite; }
    .vb-blink-2 { animation: vb-blink-2 4.8s ease-in-out infinite; }
    .vb-happy-eye { animation: vb-happy-eye 2.8s ease-in-out infinite; }
    .vb-whisker-l { animation: vb-whisker-l 3.4s ease-in-out infinite; }
    .vb-whisker-r { animation: vb-whisker-r 3.4s ease-in-out infinite; }
    .vb-hug { animation: vb-hug 4s ease-in-out infinite; }
    .vb-hop { animation: vb-hop 3.8s ease-in-out infinite; }
    .vb-fly { animation: vb-fly 3.6s ease-in-out infinite; }
    .vb-peek { animation: vb-peek 4.4s ease-in-out infinite; }
    .vb-leaf-sway { animation: vb-leaf-sway 2.8s ease-in-out infinite; }
    .vb-heart { animation: vb-heart 2.4s ease-in-out infinite; }
    .vb-spark { animation: vb-spark 2.2s ease-in-out infinite; }
    .vb-wiggle { animation: vb-wiggle 3.2s ease-in-out infinite; }
    .vb-paw-l { animation: vb-paw-l 2.8s ease-in-out infinite; }
    .vb-paw-r { animation: vb-paw-r 2.8s ease-in-out infinite; }
    .vb-paw-m { animation: vb-paw-m 3.2s ease-in-out infinite; }
    .vb-aura-pulse { animation: vb-aura-pulse 4.6s ease-in-out infinite; }
    .vb-float-slow { animation: vb-float-slow 4.2s ease-in-out infinite; }
    .vb-float-slow-2 { animation: vb-float-slow-2 4.8s ease-in-out infinite; }
    .vb-spin-slow { animation: vb-spin-slow 16s linear infinite; }
    .vb-twinkle-1 { animation: vb-twinkle-1 2.4s ease-in-out infinite; }
    .vb-twinkle-2 { animation: vb-twinkle-2 2.9s ease-in-out infinite; }
    .vb-cloud-l { animation: vb-cloud-l 8s ease-in-out infinite; }
    .vb-cloud-r { animation: vb-cloud-r 9s ease-in-out infinite; }
    .vb-aurora-wave { animation: vb-aurora-wave 6.5s ease-in-out infinite; }
    .vb-cursor-blink { animation: vb-cursor-blink 1s step-end infinite; }
    .vb-scanline { animation: vb-scanline 3.8s linear infinite; }
    .vb-prop-wobble { animation: vb-prop-wobble 3s ease-in-out infinite; }
    .vb-bell-swing { animation: vb-bell-swing 2.1s ease-in-out infinite; }
    .vb-snow-1 { animation: vb-snow-1 9s linear infinite; }
    .vb-snow-2 { animation: vb-snow-2 11s linear infinite; }
    .vb-petal-1 { animation: vb-petal-1 4.2s ease-in-out infinite; }
    .vb-petal-2 { animation: vb-petal-2 4.8s ease-in-out -1s infinite; }
    .vb-petal-3 { animation: vb-petal-3 3.9s ease-in-out -0.6s infinite; }
    .vb-petal-4 { animation: vb-petal-4 4.5s ease-in-out -1.8s infinite; }
    .vb-seg { animation: vb-seg-in 0.46s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .vb-stamp-slam { animation: vb-stamp-slam 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.48s both; }
    .vb-live-ring { animation: vb-live-ring 2s ease-out infinite; }
    .vb-live-dot { animation: vb-live-dot 2s ease-in-out infinite; }
    .vb-rise { animation: vb-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .vb-price-pop { animation: vb-price-pop 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both; }
    .vb-sheen { animation: vb-sheen 6.5s ease-in-out infinite; }
    .vb-dash-march { animation: vb-dash-march 2.4s linear infinite; }
    @media (prefers-reduced-motion: reduce) {
      svg * { animation: none !important; }
    }`;

  const sheenDefs = staticExport ? "" : `
    <linearGradient id="${spec.prefix}_sheen_grad" x1="0" y1="0" x2="1" y2="0.25">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>`;

  const liveRingSVG = (liveMode && !staticExport)
    ? `<g transform="translate(208,39)"><circle class="vb-live-ring" cx="0" cy="0" r="4.2" fill="none" stroke="${badgeDot}" stroke-width="1.6"/></g>`
    : "";
  const liveDotSVG = (liveMode && !staticExport)
    ? `<g transform="translate(208,39)"><circle class="vb-live-dot" cx="0" cy="0" r="4.2" fill="${badgeDot}"/></g>`
    : `<circle cx="208" cy="39" r="4.2" fill="${badgeDot}"/>`;

  const priceStrokeAttr = spec.priceStroke
    ? `stroke="${spec.priceStroke}" stroke-width="${spec.priceStrokeW}" paint-order="stroke fill" stroke-linejoin="round"`
    : "";

  const footerLeft = note || "Vbalance · VPS 剩余价值计算器";

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 720 420" width="720" height="420" role="img" aria-label="Vbalance 团子猫主题卡片 - ${spec.label}">
  <title>Vbalance · ${esc(rawTitle)} · ${esc(mainVal)}</title>
  <desc>${spec.label}。剩余价值占原价 ${calc.avgPercent.toFixed(2)}%，${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天，到期日期 ${esc(expStr)}。Vbalance · VPS 剩余价值计算器</desc>
  <defs>
    <clipPath id="${spec.prefix}_ticket_clip"><path d="${TICKET_PATH}"/></clipPath>
    ${spec.defs}
    ${sheenDefs}
    ${motionCSS ? `<style>${motionCSS}</style>` : ""}
  </defs>

  <g clip-path="url(#${spec.prefix}_ticket_clip)">
    <rect x="0" y="0" width="720" height="420" fill="${spec.baseFill}"/>
    ${spec.overlayFill ? `<rect x="0" y="0" width="720" height="420" fill="${spec.overlayFill}"/>` : ""}
    ${spec.backdrop}
    ${spec.mascot}

    <!-- Progress Pill + Mochi Paws -->
    <g>
      <rect x="414" y="210" width="266" height="46" rx="23" fill="${spec.meterBg}" stroke="${spec.meterStroke}" stroke-width="${spec.meterStrokeW}"/>
      ${renderProgressSegments(spec, clampedRatio, staticExport)}
      <text x="664" y="239" text-anchor="end" font-family="${spec.font}" font-size="${meterFontSize}" font-weight="800" fill="${spec.meterText}">${esc(meterText)}</text>
    </g>
    ${spec.paws}

    <!-- Header: Brand + Badge -->
    <g${staticExport ? "" : ` class="vb-rise" style="animation-delay:0s"`}>
      ${renderBrandIcon(staticExport)}
      <text x="68" y="47" font-family="${spec.font}" font-size="22" font-weight="800" fill="${spec.brandFill}">Vbalance</text>
      <rect x="192" y="25" width="96" height="28" rx="14" fill="${badgeBg}" stroke="${badgeStroke}" stroke-width="1.4"/>
      ${liveRingSVG}
      ${liveDotSVG}
      <text x="219" y="43.5" font-family="${spec.font}" font-size="12.5" font-weight="700" fill="${badgeTextColor}">${badgeLabel}</text>
    </g>

    <!-- VPS Plan Title & Value -->
    <text${staticExport ? "" : ` class="vb-rise" style="animation-delay:0.06s"`} x="34" y="92" font-family="${spec.font}" font-size="${titleSize.toFixed(1)}" font-weight="800" fill="${spec.titleFill}">${esc(displayTitle)}</text>
    <text${staticExport ? "" : ` class="vb-rise" style="animation-delay:0.08s"`} x="34" y="122" font-family="${spec.font}" font-size="13.5" font-weight="600" fill="${spec.mutedFill}">剩余价值（${esc(currName)}）</text>
    <g transform="translate(34,175)">
      <text${staticExport ? "" : ` class="vb-price-pop"`} x="0" y="20" font-family="${spec.font}" font-size="${priceSize}" font-weight="900" letter-spacing="-1.5" fill="${spec.priceFill}" ${priceStrokeAttr}>${esc(mainVal)}</text>
    </g>
    <text${staticExport ? "" : ` class="vb-rise" style="animation-delay:0.16s"`} x="34" y="226" font-family="${spec.font}" font-size="14" font-weight="600" fill="${spec.mutedFill}">原价 <tspan font-weight="800" fill="${spec.strongFill}">${esc(origVal)}</tspan>  ·  日均 <tspan font-weight="800" fill="${spec.strongFill}">${esc(dailyVal)}</tspan></text>

    <!-- Spec & Trait Pills -->
    <g>${pillSVGs.join("")}</g>

    <!-- Ticket Perforation Line -->
    <line${staticExport ? "" : ` class="vb-dash-march"`} x1="16" y1="282" x2="704" y2="282" stroke="${spec.perfStroke}" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round"/>

    <!-- Bottom Metrics Row -->
    <g${staticExport ? "" : ` class="vb-rise" style="animation-delay:0.22s"`}>
      <rect x="34" y="307" width="14" height="14" rx="3" fill="none" stroke="${spec.iconStroke}" stroke-width="1.5"/>
      <line x1="34" y1="312" x2="48" y2="312" stroke="${spec.iconStroke}" stroke-width="1.4"/>
      <line x1="38" y1="305" x2="38" y2="309" stroke="${spec.iconStroke}" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="44" y1="305" x2="44" y2="309" stroke="${spec.iconStroke}" stroke-width="1.5" stroke-linecap="round"/>
      <text x="54" y="319" font-family="${spec.font}" font-size="12.5" font-weight="600" fill="${spec.mutedFill}">到期日期</text>
      <text x="34" y="350" font-family="${spec.font}" font-size="21" font-weight="800" fill="${spec.titleFill}">${esc(expStr)}</text>

      <line x1="194" y1="308" x2="194" y2="354" stroke="${spec.dividerStroke}" stroke-width="1.2"/>

      <circle cx="220" cy="314" r="7" fill="none" stroke="${spec.iconStroke}" stroke-width="1.5"/>
      <polyline points="220,310 220,314 223,316" fill="none" stroke="${spec.iconStroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="233" y="319" font-family="${spec.font}" font-size="12.5" font-weight="600" fill="${spec.mutedFill}">剩余 / 总时长</text>
      <text x="213" y="350" font-family="${spec.font}" font-size="21" font-weight="800" fill="${spec.titleFill}">${Math.round(calc.remainingDaysSum)} <tspan font-size="16" font-weight="600" fill="${spec.mutedFill}">/ ${calc.totalDaysSum} 天</tspan></text>

      <line x1="382" y1="308" x2="382" y2="354" stroke="${spec.dividerStroke}" stroke-width="1.2"/>

      <path d="M 402,311 L 408,307 L 415,314 L 409,321 L 402,315 Z" fill="none" stroke="${spec.tagStroke}" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="406.5" cy="312" r="1.2" fill="${spec.tagStroke}"/>
      <text x="421" y="319" font-family="${spec.font}" font-size="12.5" font-weight="600" fill="${spec.mutedFill}">${thirdLabel}</text>
      <text x="401" y="350" font-family="${spec.font}" font-size="${thirdSize}" font-weight="800" fill="${spec.resaleFill}">${esc(thirdVal)}</text>
    </g>

    <!-- Bottom Footer -->
    <line x1="34" y1="372" x2="544" y2="372" stroke="${spec.dividerStroke}" stroke-width="1"/>
    <text x="34" y="396" font-family="${spec.font}" font-size="12" font-weight="600" fill="${spec.footerFill}">${esc(footerLeft)}</text>
    <text x="544" y="396" text-anchor="end" font-family="${spec.font}" font-size="12" font-weight="700" fill="${spec.footerFill}">${todayDot}</text>

    ${stampSVG}
    ${staticExport ? "" : `<g class="vb-sheen" pointer-events="none"><rect x="0" y="-20" width="140" height="460" fill="url(#${spec.prefix}_sheen_grad)" transform="skewX(-18)"/></g>`}
  </g>

  <path d="${TICKET_PATH}" fill="none" stroke="${spec.outerBorder}" stroke-width="2"/>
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
      canvas.width = 720 * scale;
      canvas.height = 420 * scale;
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

// 9-Theme Mochi Cat Dynamic SVG Trade Card Generator, Live Daily /card.svg URL Builder, PNG Exporter & Forum Post Builder
import { formatMoney, CURRENCIES } from "./rates.js";
import { formatDateISO, addDays, serializeQueryParams } from "./calc.js";

const FONT_SANS = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Fira Code', 'SFMono-Regular', Consolas, 'Noto Sans CJK SC', monospace";

const TICKET_PATH = "M 26,0 L 694,0 Q 720,0 720,26 L 720,271 A 11,11 0 0,0 720,293 L 720,394 Q 720,420 694,420 L 26,420 Q 0,420 0,394 L 0,293 A 11,11 0 0,0 0,271 L 0,26 Q 0,0 26,0 Z";
const CAT_SILHOUETTE = "M -64,68 C -76,40 -74,-10 -56,-34 C -60,-62 -52,-76 -38,-72 C -28,-69 -20,-58 -14,-54 C -5,-56 5,-56 14,-54 C 20,-58 28,-69 38,-72 C 52,-76 60,-62 56,-34 C 74,-10 76,40 64,68 Z";
const SCALLOPED_STAMP_PATH = "M 675.00,344.00 Q 675.00,344.00 672.50,347.45 Q 670.01,350.90 671.43,354.92 Q 672.85,358.93 669.49,361.54 Q 666.12,364.15 666.35,368.40 Q 666.59,372.65 662.62,374.21 Q 658.65,375.76 657.68,379.91 Q 656.71,384.05 652.46,384.43 Q 648.22,384.80 646.12,388.51 Q 644.02,392.21 639.84,391.37 Q 635.66,390.54 632.60,393.50 Q 629.54,396.46 625.77,394.48 Q 622.00,392.50 618.23,394.48 Q 614.46,396.46 611.40,393.50 Q 608.34,390.54 604.16,391.37 Q 599.98,392.21 597.88,388.51 Q 595.78,384.80 591.54,384.43 Q 587.29,384.05 586.32,379.91 Q 585.35,375.76 581.38,374.21 Q 577.41,372.65 577.65,368.40 Q 577.88,364.15 574.51,361.54 Q 571.15,358.93 572.57,354.92 Q 573.99,350.90 571.50,347.45 Q 569.00,344.00 571.50,340.55 Q 573.99,337.10 572.57,333.08 Q 571.15,329.07 574.51,326.46 Q 577.88,323.85 577.65,319.60 Q 577.41,315.35 581.38,313.79 Q 585.35,312.24 586.32,308.09 Q 587.29,303.95 591.54,303.57 Q 595.78,303.20 597.88,299.49 Q 599.98,295.79 604.16,296.63 Q 608.34,297.46 611.40,294.50 Q 614.46,291.54 618.23,293.52 Q 622.00,295.50 625.77,293.52 Q 629.54,291.54 632.60,294.50 Q 635.66,297.46 639.84,296.63 Q 644.02,295.79 646.12,299.49 Q 648.22,303.20 652.46,303.57 Q 656.71,303.95 657.68,308.09 Q 658.65,312.24 662.62,313.79 Q 666.59,315.35 666.35,319.60 Q 666.12,323.85 669.49,326.46 Q 672.85,329.07 671.43,333.08 Q 670.01,337.10 672.50,340.55 Z";

export const CARD_THEMES = [
  { id: "squad", name: "橘子小队", dot: "#FF9626", bgPreview: "#FFF9EE", dark: false },
  { id: "tangerine", name: "橘光", dot: "#FF6B1A", bgPreview: "#FFF4E6", dark: false },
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

// Helper to render the seamless Mochi Cat mascot shared across themes 2..9
function renderMochiCat({
  clipId,
  tailFill,
  bodyFill,
  innerEarFill,
  inkStroke,
  eyeStyle = "open", // "open" | "happy" | "wink"
  eyeColor,
  blushFill = "#FF9EB5",
  mouthStroke,
  furMarkings = "",
  props = "",
}) {
  const eyeFill = eyeColor || inkStroke;
  const mouthCol = mouthStroke || inkStroke;
  let eyesSVG = "";
  if (eyeStyle === "happy") {
    eyesSVG = `
      <path d="M -36,-2 Q -28,-12 -20,-2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 20,-2 Q 28,-12 36,-2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (eyeStyle === "wink") {
    eyesSVG = `
      <ellipse cx="-28" cy="-4" rx="5.8" ry="7" fill="${eyeFill}"/>
      <circle cx="-30" cy="-6.5" r="2.2" fill="#FFFFFF"/>
      <path d="M 20,-2 Q 28,-11 36,-2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>`;
  } else {
    eyesSVG = `
      <ellipse cx="-28" cy="-4" rx="5.8" ry="7" fill="${eyeFill}"/>
      <circle cx="-30" cy="-6.5" r="2.2" fill="#FFFFFF"/>
      <ellipse cx="28" cy="-4" rx="5.8" ry="7" fill="${eyeFill}"/>
      <circle cx="26" cy="-6.5" r="2.2" fill="#FFFFFF"/>`;
  }

  return `
    <g transform="translate(562, 148)">
      <g class="vb-cat-bob">
        <path d="M 56,52 C 92,48 104,16 90,-4 C 82,-14 70,-8 74,4 C 78,16 74,34 56,38 Z" fill="${tailFill}" stroke="${inkStroke}" stroke-width="2.8" stroke-linejoin="round"/>
        <g clip-path="url(#${clipId})">
          <path d="${CAT_SILHOUETTE}" fill="${bodyFill}"/>
          <path d="M -48,-40 C -50,-56 -44,-63 -36,-60 C -30,-58 -24,-50 -22,-46 Z" fill="${innerEarFill}"/>
          <path d="M 48,-40 C 50,-56 44,-63 36,-60 C 30,-58 24,-50 22,-46 Z" fill="${innerEarFill}"/>
          <ellipse cx="0" cy="48" rx="40" ry="26" fill="#FFFFFF" fill-opacity="0.35"/>
          ${furMarkings}
        </g>
        <path d="${CAT_SILHOUETTE}" fill="none" stroke="${inkStroke}" stroke-width="3" stroke-linejoin="round"/>
        ${eyesSVG}
        <ellipse cx="-43" cy="6" rx="9" ry="4.8" fill="${blushFill}" fill-opacity="0.52"/>
        <ellipse cx="43" cy="6" rx="9" ry="4.8" fill="${blushFill}" fill-opacity="0.52"/>
        <path d="M -9,4 Q -4.5,11 0,5.5 Q 4.5,11 9,4" fill="none" stroke="${mouthCol}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <g stroke="${inkStroke}" stroke-width="1.8" stroke-linecap="round" opacity="0.6">
          <line x1="-58" y1="-2" x2="-69" y2="-4"/><line x1="-59" y1="6" x2="-70" y2="7"/>
          <line x1="58" y1="-2" x2="69" y2="-4"/><line x1="59" y1="6" x2="70" y2="7"/>
        </g>
        ${props}
      </g>
    </g>`;
}

// Full visual specs for all 9 Mochi Cat themes (1:1 faithful to the 720x420 artwork)
const THEME_SPECS = {
  squad: {
    prefix: "m1",
    label: "橘子小队",
    font: FONT_SANS,
    baseFill: "#FFF9EE",
    overlayFill: "",
    outerBorder: "#E9D6B5",
    defs: `
      <linearGradient id="m1_price_grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFA933"/><stop offset="100%" stop-color="#F26B1D"/>
      </linearGradient>
      <pattern id="m1_gingham" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="#FFF4B8"/>
        <rect width="12" height="24" fill="#FFE680" fill-opacity="0.55"/>
        <rect width="24" height="12" fill="#FFE680" fill-opacity="0.55"/>
      </pattern>
      <radialGradient id="m1_orange_body" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#FFB84D"/><stop offset="60%" stop-color="#FF8A1F"/><stop offset="100%" stop-color="#E66210"/>
      </radialGradient>`,
    backdrop: `
      <g>
        <path d="M 426,0 L 720,0 L 720,282 L 426,282 Q 402,260 422,235 Q 396,210 416,184 Q 394,158 416,132 Q 396,106 418,80 Q 400,54 424,28 Q 408,10 426,0 Z" fill="url(#m1_gingham)"/>
        <path class="vb-twinkle" d="M 454,38 C 454,30 464,28 468,35 C 472,28 482,30 482,38 C 482,47 468,55 468,55 C 468,55 454,47 454,38 Z" fill="#F26B5B" stroke="#5A2D0C" stroke-width="2" transform="rotate(-12 468 42)"/>
        <path class="vb-twinkle" d="M 442,90 L 446,78 L 450,90 L 462,94 L 450,98 L 446,110 L 442,98 L 430,94 Z" fill="#FFD452" stroke="#5A2D0C" stroke-width="1.5"/>
        <g transform="translate(674, 48) rotate(16)" fill="#FF9E5E" opacity="0.82">
          <ellipse cx="0" cy="4" rx="6.5" ry="5"/>
          <circle cx="-6.5" cy="-3" r="2.4"/><circle cx="-2" cy="-5.8" r="2.4"/><circle cx="2.8" cy="-5.5" r="2.4"/><circle cx="7" cy="-2" r="2.3"/>
        </g>
      </g>`,
    mascot: `
      <g class="vb-cat-bob">
        <g transform="translate(550,144)">
          <path d="M -2,-60 C -12,-88 -40,-88 -44,-70 C -30,-58 -14,-56 -2,-60 Z" fill="#63B848" stroke="#5A2D0C" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M 2,-60 C 16,-90 44,-86 48,-68 C 32,-56 16,-56 2,-60 Z" fill="#7AD15B" stroke="#5A2D0C" stroke-width="2.5" stroke-linejoin="round"/>
          <line x1="0" y1="-54" x2="0" y2="-68" stroke="#5A2D0C" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="0" cy="6" rx="70" ry="64" fill="url(#m1_orange_body)" stroke="#5A2D0C" stroke-width="3.2"/>
          <ellipse cx="-30" cy="-24" rx="14" ry="8" fill="#FFD78A" fill-opacity="0.65" transform="rotate(-28 -30 -24)"/>
          <ellipse cx="-24" cy="4" rx="5.5" ry="7.5" fill="#5A2D0C"/><circle cx="-26" cy="1.5" r="2" fill="#FFFFFF"/>
          <ellipse cx="24" cy="4" rx="5.5" ry="7.5" fill="#5A2D0C"/><circle cx="22" cy="1.5" r="2" fill="#FFFFFF"/>
          <ellipse cx="-40" cy="16" rx="9" ry="5" fill="#FF6B6B" fill-opacity="0.6"/>
          <ellipse cx="40" cy="16" rx="9" ry="5" fill="#FF6B6B" fill-opacity="0.6"/>
          <path d="M -11,14 Q 0,34 11,14 Z" fill="#8C2626" stroke="#5A2D0C" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M -6,21 Q 0,27 6,21 Z" fill="#FF7B7B"/>
        </g>
        <g transform="translate(460,176)">
          <path d="M -4,-32 C -8,-46 6,-48 8,-34 Z" fill="#63B848" stroke="#5A2D0C" stroke-width="2.2"/>
          <circle cx="0" cy="0" r="32" fill="#FFA833" stroke="#5A2D0C" stroke-width="2.8"/>
          <circle cx="-10" cy="-2" r="3.4" fill="#5A2D0C"/>
          <path d="M 6,-4 Q 11,-9 16,-4" fill="none" stroke="#5A2D0C" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M -4,7 Q 2,13 8,7" fill="none" stroke="#5A2D0C" stroke-width="2.2" stroke-linecap="round"/>
          <ellipse cx="-19" cy="6" rx="5" ry="3" fill="#FF7066" fill-opacity="0.55"/>
        </g>
        <g transform="translate(656,112) rotate(-20)">
          <path d="M -34,0 A 34,34 0 0,0 34,0 Z" fill="#FF8C24" stroke="#5A2D0C" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M -27,0 A 27,27 0 0,0 27,0 Z" fill="#FFD369"/>
          <path d="M -11,10 Q -7,6 -3,10" fill="none" stroke="#5A2D0C" stroke-width="2" stroke-linecap="round"/>
          <path d="M 3,10 Q 7,6 11,10" fill="none" stroke="#5A2D0C" stroke-width="2" stroke-linecap="round"/>
          <path d="M -3,16 Q 0,19 3,16" fill="none" stroke="#5A2D0C" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(646, 184)">
          <path d="M -28,32 C -34,14 -32,-8 -22,-18 C -24,-32 -19,-38 -12,-35 C -8,-33 -4,-28 0,-28 C 4,-28 8,-33 12,-35 C 19,-38 24,-32 22,-18 C 32,-8 34,14 28,32 Z" fill="#FFFDF8" stroke="#5A2D0C" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="-10" cy="-2" r="3" fill="#5A2D0C"/><circle cx="10" cy="-2" r="3" fill="#5A2D0C"/>
          <ellipse cx="-17" cy="4" rx="4.5" ry="2.5" fill="#FF9EB5" fill-opacity="0.6"/>
          <ellipse cx="17" cy="4" rx="4.5" ry="2.5" fill="#FF9EB5" fill-opacity="0.6"/>
          <path d="M -5,2 Q -2.5,6 0,3 Q 2.5,6 5,2" fill="none" stroke="#5A2D0C" stroke-width="1.9" stroke-linecap="round"/>
        </g>
      </g>`,
    paws: `
      <g>
        <ellipse cx="496" cy="212" rx="13" ry="8.5" fill="#FF9429" stroke="#5A2D0C" stroke-width="2.6"/>
        <ellipse cx="604" cy="212" rx="13" ry="8.5" fill="#FF9429" stroke="#5A2D0C" stroke-width="2.6"/>
        <ellipse cx="646" cy="212" rx="9.5" ry="6.5" fill="#FFFDF8" stroke="#5A2D0C" stroke-width="2.2"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#5A2D0C", meterStrokeW: "3",
    segFill: "#FF841F", segEmpty: "#F4E4CE", meterText: "#4A2711",
    brandIcon: `
      <g transform="translate(32,26)">
        <path d="M 0,14 A 15,15 0 0,0 28,14 Z" fill="#FF9626" stroke="#5A2D0C" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 4,14 A 11,11 0 0,0 24,14 Z" fill="#FFD166"/>
      </g>`,
    brandFill: "#5A2D0C",
    badgeBg: "#E9F5D8", badgeStroke: "#84B859", badgeDot: "#52A832", badgeText: "#3C6E25",
    snapBg: "#FFF0C2", snapStroke: "#E8B95B", snapDot: "#FF9626", snapText: "#7A4815",
    titleFill: "#4A2711", mutedFill: "#8C6D53", strongFill: "#5A2D0C",
    priceFill: "url(#m1_price_grad)", priceStroke: "#5A2D0C", priceStrokeW: "3.5",
    pillBg: "#FFF0C2", pillStroke: "#E8B95B", pillText: "#7A4815",
    traitBg: "#E9F5D8", traitStroke: "#84B859", traitText: "#3C6E25",
    perfStroke: "#C4A882", dividerStroke: "#EADBC4",
    iconStroke: "#B36A3E", tagStroke: "#D97724", resaleFill: "#E5533C", footerFill: "#9B7E64",
    stampStyle: "scalloped",
    stampProfit: { fill: "#E8564A", stroke: "#C93E33", dash: "#FFE3DE", text: "#FFFFFF", pillBg: "#FFFFFF", pillText: "#D94436" },
    stampDiscount: { fill: "#3EA35C", stroke: "#2D7D45", dash: "#DCFCE7", text: "#FFFFFF", pillBg: "#FFFFFF", pillText: "#23733B" },
    stampFlat: { fill: "#E08E26", stroke: "#B86E14", dash: "#FEF3C7", text: "#FFFFFF", pillBg: "#FFFFFF", pillText: "#A6600C" },
  },

  tangerine: {
    prefix: "m2",
    label: "橘光",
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
        <circle cx="562" cy="130" r="140" fill="url(#m2_sun_glow)"/>
        <circle cx="448" cy="58" r="10" fill="#FFB35C" fill-opacity="0.35"/>
        <path class="vb-twinkle" d="M 656,52 L 660,40 L 664,52 L 676,56 L 664,60 L 660,72 L 656,60 L 644,56 Z" fill="#FFFFFF" fill-opacity="0.9"/>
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
      props: `
        <g transform="translate(0, -68)">
          <ellipse cx="0" cy="0" rx="16" ry="13.5" fill="#FF8C24" stroke="#662C0D" stroke-width="2.4"/>
          <path d="M 0,-13 C 4,-22 14,-20 12,-12 Z" fill="#63B848" stroke="#662C0D" stroke-width="1.8"/>
        </g>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#FFBA6B" stroke="#662C0D" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#FFBA6B" stroke="#662C0D" stroke-width="2.6"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#E58B4B", meterStrokeW: "2.4",
    segFill: "url(#m2_price_grad)", segEmpty: "#FDE8D4", meterText: "#C94A08",
    brandIcon: `
      <g transform="translate(34,26)">
        <circle cx="13" cy="13" r="10" fill="url(#m2_price_grad)"/>
        <circle cx="13" cy="13" r="14" fill="none" stroke="#FF8C38" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="13" cy="13" r="4" fill="#FFF7EB"/>
      </g>`,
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
        <circle cx="562" cy="132" r="126" fill="url(#m3_moon_aura)"/>
        <g class="vb-twinkle" fill="#FFE2B0">
          <circle cx="446" cy="54" r="2.2"/><circle cx="478" cy="36" r="1.8"/><circle cx="662" cy="48" r="2.4"/>
          <circle cx="684" cy="96" r="1.8"/><circle cx="438" cy="144" r="1.7"/>
        </g>
        <path d="M 464,46 A 18,18 0 1,0 464,80 A 13.5,13.5 0 1,1 464,46 Z" fill="#FFD28E" opacity="0.9"/>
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
      props: `<path class="vb-twinkle" d="M 52,-56 L 55,-64 L 58,-56 L 66,-53 L 58,-50 L 55,-42 L 52,-50 L 44,-53 Z" fill="#FFE09E"/>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#2A2F4A" stroke="#0A0C14" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#2A2F4A" stroke="#0A0C14" stroke-width="2.6"/>
      </g>`,
    meterBg: "#181B28", meterStroke: "#6B563E", meterStrokeW: "2.2",
    segFill: "url(#m3_gold_grad)", segEmpty: "#2A2F45", meterText: "#FFD28E",
    brandIcon: `
      <g transform="translate(34,26)">
        <circle cx="13" cy="13" r="12" fill="#23273A" stroke="#F2994A" stroke-width="1.5"/>
        <path d="M 16,6 A 7.5,7.5 0 1,0 16,20 A 5.8,5.8 0 1,1 16,6 Z" fill="#FFD28E"/>
      </g>`,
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
        <circle cx="562" cy="136" r="64" fill="#FFE49E" fill-opacity="0.9"/>
        <path d="M 432,58 Q 456,44 484,56 Q 502,50 516,62 Z" fill="#FFC4A8" fill-opacity="0.55"/>
        <path d="M 624,52 Q 648,40 672,50 Q 688,46 702,58 Z" fill="#F7A8B0" fill-opacity="0.5"/>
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
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#FFF9F4" stroke="#4A2033" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#FFF9F4" stroke="#4A2033" stroke-width="2.6"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#E38B82", meterStrokeW: "2.4",
    segFill: "url(#m4_price_grad)", segEmpty: "#FBE2DC", meterText: "#8C2E47",
    brandIcon: `
      <g transform="translate(34,26)">
        <circle cx="13" cy="13" r="11" fill="url(#m4_price_grad)"/>
        <rect x="2" y="15" width="22" height="2" rx="1" fill="#FFF7F4"/>
        <rect x="5" y="19" width="16" height="2" rx="1" fill="#FFF7F4"/>
      </g>`,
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
        <path d="M 412,118 C 472,22 552,138 624,42 C 660,-4 698,28 720,14 L 720,148 C 674,116 618,172 552,140 C 488,108 446,178 412,172 Z" fill="url(#m5_ribbon)"/>
        <g class="vb-twinkle" fill="#D8FFF9" opacity="0.88">
          <circle cx="446" cy="36" r="2"/><circle cx="492" cy="24" r="2.2"/><circle cx="648" cy="34" r="2.4"/>
          <circle cx="686" cy="84" r="1.8"/><circle cx="436" cy="116" r="1.6"/>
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
      props: `<path class="vb-twinkle" d="M 0,-76 L 4,-66 L 14,-62 L 4,-58 L 0,-48 L -4,-58 L -14,-62 L -4,-66 Z" fill="#7DF9EC" stroke="#163554" stroke-width="1.8" stroke-linejoin="round"/>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#F2FCFF" stroke="#163554" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#F2FCFF" stroke="#163554" stroke-width="2.6"/>
      </g>`,
    meterBg: "#0B1B2E", meterStroke: "#2C7B85", meterStrokeW: "2.2",
    segFill: "url(#m5_price_grad)", segEmpty: "#1A3552", meterText: "#7DF9EC",
    brandIcon: `
      <g transform="translate(34,26)">
        <path d="M 2,20 Q 9,4 16,13 T 26,6" fill="none" stroke="#3CE5D3" stroke-width="3" stroke-linecap="round"/>
        <path d="M 4,24 Q 11,10 18,18 T 27,12" fill="none" stroke="#818CF8" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      </g>`,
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
      <pattern id="m6_grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24,0 L 0,0 0,24" fill="none" stroke="#22C55E" stroke-width="0.6" stroke-opacity="0.16"/>
      </pattern>`,
    backdrop: `
      <g>
        <rect x="418" y="22" width="260" height="176" rx="10" fill="#060D08" stroke="#1E6B3A" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="430" y="42" font-family="monospace" font-size="10.5" fill="#22C55E" opacity="0.8">$ cat /proc/vps</text>
        <text x="668" y="42" text-anchor="end" font-family="monospace" font-size="10.5" fill="#4ADE80" opacity="0.8">[MEOW]</text>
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
        <path d="M 0,28 L -11,22 L -11,34 Z M 0,28 L 11,22 L 11,34 Z" fill="#22C55E"/>
        <circle cx="0" cy="28" r="3" fill="#86EFAC"/>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#0E1F15" stroke="#22C55E" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#0E1F15" stroke="#22C55E" stroke-width="2.6"/>
      </g>`,
    meterBg: "#0B1910", meterStroke: "#22C55E", meterStrokeW: "2",
    segFill: "#22C55E", segEmpty: "#153622", meterText: "#4ADE80",
    brandIcon: `
      <g transform="translate(34,26)">
        <rect x="0" y="2" width="26" height="22" rx="4" fill="#0E2417" stroke="#22C55E" stroke-width="1.6"/>
        <polyline points="6,9 11,13 6,17" fill="none" stroke="#4ADE80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="14" y1="17" x2="20" y2="17" stroke="#4ADE80" stroke-width="2" stroke-linecap="round"/>
      </g>`,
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
        <path d="M 454,78 C 460,64 474,64 478,74 C 468,82 458,84 454,78 Z" fill="#7D9E72"/>
        <path d="M 652,66 C 664,56 676,62 676,74 C 664,78 654,74 652,66 Z" fill="#89AD7B"/>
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
        <path d="M 0,-56 C -4,-74 -20,-74 -20,-62 C -10,-57 -4,-56 0,-56 Z" fill="#6D8C63" stroke="#2C3D28" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 0,-56 C 6,-74 20,-72 20,-60 C 10,-55 4,-56 0,-56 Z" fill="#8AB07D" stroke="#2C3D28" stroke-width="2" stroke-linejoin="round"/>
        <path d="M -36,30 Q 0,44 36,30" fill="none" stroke="#C84B31" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="0" cy="40" r="7.5" fill="#F5D061" stroke="#2C3D28" stroke-width="2"/>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#FFFDF7" stroke="#2C3D28" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#FFFDF7" stroke="#2C3D28" stroke-width="2.6"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#88A67D", meterStrokeW: "2.4",
    segFill: "#6D8C63", segEmpty: "#E5EDE0", meterText: "#3C5736",
    brandIcon: `
      <g transform="translate(34,26)">
        <path d="M 4,20 C 4,6 20,2 25,6 C 23,18 14,24 4,20 Z" fill="#6D8C63"/>
        <path d="M 5,19 Q 14,13 22,8" fill="none" stroke="#F6F8F1" stroke-width="1.6" stroke-linecap="round"/>
      </g>`,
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
        <circle cx="562" cy="130" r="118" fill="#BCE3FF" fill-opacity="0.5"/>
        <polygon points="424,254 484,126 534,254" fill="#CBEAFF" fill-opacity="0.7"/>
        <polygon points="598,254 662,118 718,254" fill="#A6DBFF" fill-opacity="0.65"/>
        <g class="vb-twinkle" stroke="#28A0F0" stroke-width="1.6" stroke-linecap="round" opacity="0.65">
          <g transform="translate(454,58)">
            <line x1="-10" y1="0" x2="10" y2="0"/><line x1="0" y1="-10" x2="0" y2="10"/>
            <line x1="-7" y1="-7" x2="7" y2="7"/><line x1="-7" y1="7" x2="7" y2="-7"/>
          </g>
          <g transform="translate(668,62) scale(0.85)">
            <line x1="-10" y1="0" x2="10" y2="0"/><line x1="0" y1="-10" x2="0" y2="10"/>
            <line x1="-7" y1="-7" x2="7" y2="7"/><line x1="-7" y1="7" x2="7" y2="-7"/>
          </g>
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
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#DCF0FF" stroke="#144270" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#DCF0FF" stroke="#144270" stroke-width="2.6"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#7CC5F7", meterStrokeW: "2.4",
    segFill: "url(#m8_price_grad)", segEmpty: "#DDF0FC", meterText: "#0F6AB8",
    brandIcon: `
      <g transform="translate(34,26)">
        <polygon points="13,1 24,13 13,25 2,13" fill="url(#m8_price_grad)"/>
        <polygon points="13,1 24,13 13,13" fill="#B5E3FF" fill-opacity="0.7"/>
      </g>`,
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
        <circle cx="562" cy="130" r="118" fill="url(#m9_blush)"/>
        <path d="M 720,38 C 674,52 632,74 596,82" fill="none" stroke="#8C4A5E" stroke-width="3.5" stroke-linecap="round"/>
        <path class="vb-twinkle" d="M 448,66 C 440,54 450,46 456,58 C 458,64 452,70 448,66 Z" fill="#F79BB9" opacity="0.88" transform="rotate(24 450 58)"/>
        <path class="vb-twinkle" d="M 672,118 C 664,106 674,98 680,110 C 682,116 676,122 672,118 Z" fill="#F285A8" opacity="0.85" transform="rotate(-26 674 110)"/>
        <path class="vb-twinkle" d="M 442,158 C 436,148 444,142 448,152 C 450,156 446,162 442,158 Z" fill="#FFB3CC" opacity="0.9" transform="rotate(38 444 152)"/>
        <path class="vb-twinkle" d="M 656,54 C 650,44 658,38 662,48 C 664,52 660,58 656,54 Z" fill="#F79BB9" opacity="0.85" transform="rotate(-14 658 48)"/>
      </g>`,
    mascot: renderMochiCat({
      clipId: "m9_cat_clip",
      tailFill: "#FFD6E5",
      bodyFill: "#FFF5F8",
      innerEarFill: "#FFA8C8",
      inkStroke: "#59223B",
      eyeStyle: "open",
      props: `
        <g transform="translate(0,-60) scale(0.68)">
          <g fill="#FFB8D0" stroke="#59223B" stroke-width="2">
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(0)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(72)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(144)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(216)"/>
            <path d="M 0,-4 C -10,-22 -4,-34 0,-28 C 4,-34 10,-22 0,-4 Z" transform="rotate(288)"/>
          </g>
          <circle cx="0" cy="0" r="5" fill="#F25C8A"/>
          <circle cx="0" cy="0" r="2.2" fill="#FFE082"/>
        </g>`,
    }),
    paws: `
      <g>
        <ellipse cx="504" cy="212" rx="13" ry="8.5" fill="#FFF5F8" stroke="#59223B" stroke-width="2.6"/>
        <ellipse cx="620" cy="212" rx="13" ry="8.5" fill="#FFF5F8" stroke="#59223B" stroke-width="2.6"/>
      </g>`,
    meterBg: "#FFFFFF", meterStroke: "#EE9AB6", meterStrokeW: "2.4",
    segFill: "url(#m9_price_grad)", segEmpty: "#FCE4EC", meterText: "#B83D6B",
    brandIcon: `
      <g transform="translate(47,39)">
        <g fill="#E87EA1">
          <ellipse cx="0" cy="-7" rx="4" ry="6.5" transform="rotate(0)"/>
          <ellipse cx="0" cy="-7" rx="4" ry="6.5" transform="rotate(72)"/>
          <ellipse cx="0" cy="-7" rx="4" ry="6.5" transform="rotate(144)"/>
          <ellipse cx="0" cy="-7" rx="4" ry="6.5" transform="rotate(216)"/>
          <ellipse cx="0" cy="-7" rx="4" ry="6.5" transform="rotate(288)"/>
        </g>
        <circle cx="0" cy="0" r="3" fill="#FFD166"/>
      </g>`,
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

function renderProgressSegments(spec, clampedRatio) {
  const filledUnits = clampedRatio * 10;
  let out = "";
  for (let i = 0; i < 10; i++) {
    const x = (430 + i * 13.7).toFixed(1);
    if (filledUnits >= i + 0.999) {
      out += `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segFill}"/>`;
    } else if (filledUnits > i + 0.02) {
      const partW = Math.max(2.6, Math.min(9.5, (filledUnits - i) * 9.5)).toFixed(1);
      out += `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segEmpty}"/>`;
      out += `<rect x="${x}" y="223" width="${partW}" height="20" rx="3.5" fill="${spec.segFill}"/>`;
    } else {
      out += `<rect x="${x}" y="223" width="9.5" height="20" rx="4" fill="${spec.segEmpty}"/>`;
    }
  }
  return out;
}

function renderStamp(spec, verdict, deltaStr) {
  if (verdict === "none") return "";
  const label = verdict === "profit" ? "溢价" : verdict === "discount" ? "折价" : "平价";
  const palette = verdict === "profit" ? spec.stampProfit : verdict === "discount" ? spec.stampDiscount : spec.stampFlat;
  const deltaSize = deltaStr.length > 9 ? "10" : deltaStr.length > 7 ? "11.2" : "12.5";

  if (spec.stampStyle === "terminal") {
    return `
    <g class="vb-stamp-pop" transform="rotate(-8 622 344)">
      <rect x="556" y="306" width="132" height="72" rx="6" fill="${palette.fill}" fill-opacity="0.16" stroke="${palette.stroke}" stroke-width="2" stroke-dasharray="5 3"/>
      <rect x="562" y="312" width="120" height="60" rx="4" fill="none" stroke="${palette.stroke}" stroke-width="1" stroke-opacity="0.7"/>
      <text x="622" y="336" text-anchor="middle" font-family="${spec.font}" font-size="16" font-weight="800" fill="${palette.text}">[ ${label} ]</text>
      <text x="622" y="360" text-anchor="middle" font-family="${spec.font}" font-size="${deltaStr.length > 9 ? "12" : "14"}" font-weight="700" fill="${palette.pillText}">${esc(deltaStr)}</text>
    </g>`;
  }

  if (spec.stampStyle === "matcha") {
    const pillW = deltaStr.length > 8 ? 76 : 68;
    const pillX = (624 - pillW / 2).toFixed(1);
    return `
    <g class="vb-stamp-pop" transform="rotate(-10 624 344)">
      <rect x="576" y="298" width="96" height="92" rx="14" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="2.5"/>
      <rect x="583" y="305" width="82" height="78" rx="9" fill="none" stroke="${palette.dash}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="624" y="340" text-anchor="middle" font-family="${spec.font}" font-size="23" font-weight="800" fill="${palette.text}">${label}</text>
      <rect x="${pillX}" y="351" width="${pillW}" height="22" rx="11" fill="${palette.pillBg}"/>
      <text x="624" y="366.5" text-anchor="middle" font-family="${spec.font}" font-size="${deltaSize}" font-weight="800" fill="${palette.pillText}">${esc(deltaStr)}</text>
    </g>`;
  }

  const pillW = deltaStr.length > 8 ? 80 : 72;
  const pillX = (622 - pillW / 2).toFixed(1);
  return `
    <g class="vb-stamp-pop" transform="rotate(-11 622 344)">
      <path d="${SCALLOPED_STAMP_PATH}" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.5"/>
      <circle cx="622" cy="344" r="42" fill="none" stroke="${palette.dash}" stroke-width="1.4" stroke-dasharray="3 3"/>
      <text x="622" y="321" text-anchor="middle" font-family="${spec.font}" font-size="9" fill="${palette.text}" opacity="0.9">★  ★  ★</text>
      <text x="622" y="348" text-anchor="middle" font-family="${spec.font}" font-size="22" font-weight="800" fill="${palette.text}">${label}</text>
      <rect x="${pillX}" y="356" width="${pillW}" height="21" rx="10.5" fill="${palette.pillBg}"/>
      <text x="622" y="370.5" text-anchor="middle" font-family="${spec.font}" font-size="${deltaSize}" font-weight="800" fill="${palette.pillText}">${esc(deltaStr)}</text>
    </g>`;
}

export function generateCardSVG(calc, state, options = {}) {
  const themeId = Object.hasOwn(THEME_SPECS, options.themeId) ? options.themeId : "squad";
  const spec = THEME_SPECS[themeId];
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
  let pillX = 34;
  const pillSVGs = [];
  for (const item of pillItems) {
    const w = Math.max(40, approxWidth(item.t, 12) + 18);
    if (pillX + w > 396) break;
    const bg = item.isTrait ? spec.traitBg : spec.pillBg;
    const st = item.isTrait ? spec.traitStroke : spec.pillStroke;
    const tx = item.isTrait ? spec.traitText : spec.pillText;
    pillSVGs.push(
      `<rect x="${pillX.toFixed(1)}" y="241" width="${w.toFixed(1)}" height="24" rx="12" fill="${bg}" stroke="${st}" stroke-width="1.2"/>` +
      `<text x="${(pillX + w / 2).toFixed(1)}" y="257" text-anchor="middle" font-family="${spec.font}" font-size="12" font-weight="700" fill="${tx}">${esc(item.t)}</text>`
    );
    pillX += w + 8;
  }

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
  const stampSVG = renderStamp(spec, calc.verdict, deltaStr);

  // Subtle animations omitted on staticExport so PNG rasterization always captures crisp settled state
  const motionCSS = staticExport ? "" : `
    @keyframes vb-bob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3.5px); } }
    @keyframes vb-twinkle { 0%, 100% { opacity: 0.92; } 50% { opacity: 0.45; } }
    @keyframes vb-pop { 0% { opacity: 0; transform: scale(1.22); } 55% { opacity: 1; transform: scale(0.95); } 100% { opacity: 1; transform: scale(1); } }
    .vb-cat-bob { animation: vb-bob 4.2s ease-in-out infinite; }
    .vb-twinkle { animation: vb-twinkle 2.8s ease-in-out infinite; }
    .vb-stamp-pop { transform-box: fill-box; transform-origin: center; animation: vb-pop 0.52s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both; }
    @media (prefers-reduced-motion: reduce) { .vb-cat-bob, .vb-twinkle, .vb-stamp-pop { animation: none !important; } }`;

  const priceStrokeAttr = spec.priceStroke
    ? `stroke="${spec.priceStroke}" stroke-width="${spec.priceStrokeW}" paint-order="stroke fill" stroke-linejoin="round"`
    : "";

  const footerLeft = note || "Vbalance · VPS 剩余价值计算器";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 420" width="720" height="420" role="img" aria-label="Vbalance 团子猫主题卡片 - ${spec.label}">
  <title>Vbalance · ${esc(rawTitle)} · ${esc(mainVal)}</title>
  <desc>${spec.label}。剩余价值占原价 ${calc.avgPercent.toFixed(2)}%，${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天，到期日期 ${esc(expStr)}。Vbalance · VPS 剩余价值计算器</desc>
  <defs>
    <clipPath id="${spec.prefix}_ticket_clip"><path d="${TICKET_PATH}"/></clipPath>
    ${spec.defs}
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
      ${renderProgressSegments(spec, clampedRatio)}
      <text x="664" y="239" text-anchor="end" font-family="${spec.font}" font-size="${meterFontSize}" font-weight="800" fill="${spec.meterText}">${esc(meterText)}</text>
    </g>
    ${spec.paws}

    <!-- Header: Brand + Badge -->
    <g>
      ${spec.brandIcon}
      <text x="68" y="47" font-family="${spec.font}" font-size="22" font-weight="800" fill="${spec.brandFill}">Vbalance</text>
      <rect x="192" y="25" width="96" height="28" rx="14" fill="${badgeBg}" stroke="${badgeStroke}" stroke-width="1.4"/>
      <circle cx="208" cy="39" r="4.2" fill="${badgeDot}"/>
      <text x="219" y="43.5" font-family="${spec.font}" font-size="12.5" font-weight="700" fill="${badgeTextColor}">${badgeLabel}</text>
    </g>

    <!-- VPS Plan Title & Value -->
    <text x="34" y="92" font-family="${spec.font}" font-size="${titleSize.toFixed(1)}" font-weight="800" fill="${spec.titleFill}">${esc(displayTitle)}</text>
    <text x="34" y="122" font-family="${spec.font}" font-size="13.5" font-weight="600" fill="${spec.mutedFill}">剩余价值（${esc(currName)}）</text>
    <text x="34" y="195" font-family="${spec.font}" font-size="${priceSize}" font-weight="900" letter-spacing="-1.5" fill="${spec.priceFill}" ${priceStrokeAttr}>${esc(mainVal)}</text>
    <text x="34" y="226" font-family="${spec.font}" font-size="14" font-weight="600" fill="${spec.mutedFill}">原价 <tspan font-weight="800" fill="${spec.strongFill}">${esc(origVal)}</tspan>  ·  日均 <tspan font-weight="800" fill="${spec.strongFill}">${esc(dailyVal)}</tspan></text>

    <!-- Spec & Trait Pills -->
    <g>${pillSVGs.join("")}</g>

    <!-- Ticket Perforation Line -->
    <line x1="16" y1="282" x2="704" y2="282" stroke="${spec.perfStroke}" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round"/>

    <!-- Bottom Metrics Row -->
    <g>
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

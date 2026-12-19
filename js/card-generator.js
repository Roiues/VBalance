// 9-Theme Dynamic SVG Trade Card Generator, PNG Exporter & Forum Post Builder
import { formatMoney, CURRENCIES } from "./rates.js";
import { formatDateISO } from "./calc.js";

export const CARD_THEMES = [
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
  {
    id: "poster", name: "大字报", dot: "#dc2626",
    bg1: "#f7e7c8", bg2: "#edd29d", panel: "#fdf3df", border: "#b93122",
    ink: "#1f120b", muted: "#6c4832", accent: "#c92a2a", accentSoft: "#f5d0c5",
    good: "#087f5b", bad: "#c92a2a",
  },
];

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function generateCardSVG(calc, state, options = {}) {
  const theme = CARD_THEMES.find((t) => t.id === options.themeId) || CARD_THEMES[0];
  const note = (options.note || "").trim();
  const showSpecs = options.showSpecs !== false;
  const liveMode = options.liveMode !== false;

  const first = calc.validItems[0];
  const title =
    calc.validItems.length > 1
      ? `${first.item.name || "VPS 打包单"} 等 ${calc.validItems.length} 台`
      : first.item.name || "VPS 剩余价值评估";

  const mainVal = formatMoney(calc.totalRemainingTarget, state.targetCurrency);
  const origVal = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  const dailyVal = `${formatMoney(calc.totalDailyTarget, state.targetCurrency)}/天`;
  const pct = calc.avgPercent.toFixed(2);
  const todayStr = formatDateISO(new Date()).replace(/-/g, ".");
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
      const w = Math.max(42, p.length * 10 + 18);
      const out = `<g transform="translate(${pillX}, 238)">
        <rect width="${w}" height="24" rx="12" fill="${theme.accentSoft}" stroke="${theme.border}" stroke-width="1"/>
        <text x="${w / 2}" y="16" text-anchor="middle" font-size="11.5" font-weight="600" fill="${theme.accent}">${esc(p)}</text>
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
      .card-ring { stroke-dasharray: ${circum.toFixed(2)}; stroke-dashoffset: ${circum.toFixed(2)}; animation: drawRing 0.9s cubic-bezier(.22,1,.36,1) 0.15s forwards; }
      @keyframes drawRing { to { stroke-dashoffset: ${dashOffset.toFixed(2)}; } }
      .card-stamp { transform-origin: 570px 294px; animation: cardSlam 0.6s cubic-bezier(.2,.8,.2,1) 0.3s both; }
      @keyframes cardSlam {
        0% { opacity: 0; transform: scale(1.9) rotate(-26deg); }
        45% { opacity: 1; transform: scale(0.92) rotate(-10deg); }
        100% { opacity: 0.94; transform: scale(1) rotate(-14deg); }
      }
      .card-rise { animation: cardRise 0.55s cubic-bezier(.2,.8,.2,1) both; }
      @keyframes cardRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    </style>
  </defs>

  <rect width="680" height="390" rx="22" fill="url(#cbg)"/>
  <rect width="680" height="390" rx="22" fill="url(#cgrid)"/>
  <rect x="1" y="1" width="678" height="388" rx="21" fill="none" stroke="${theme.border}" stroke-width="1.5"/>

  <!-- Top Header -->
  <g class="card-rise">
    <image x="34" y="26" width="32" height="32" href="data:image/png;base64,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" preserveAspectRatio="xMidYMid meet"/>
    <text x="74" y="47" font-size="16" font-weight="700" fill="${theme.ink}">${esc(title)}</text>
    <rect x="520" y="29" width="124" height="26" rx="13" fill="${theme.accentSoft}" stroke="${theme.border}"/>
    <circle cx="536" cy="42" r="4" fill="${liveMode ? theme.good : theme.muted}"/>
    <text x="548" y="46" font-size="11.5" font-weight="600" fill="${theme.ink}">${liveMode ? "实时估值卡片" : `快照 ${todayStr}`}</text>
  </g>

  <!-- Main Value Block -->
  <g class="card-rise" style="animation-delay:80ms">
    <text x="36" y="96" font-size="13" font-weight="600" fill="${theme.muted}">剩余价值（${esc(CURRENCIES[state.targetCurrency]?.name || state.targetCurrency)}）</text>
    <text x="36" y="160" font-family="ui-monospace, 'SF Mono', Menlo, monospace" font-size="60" font-weight="800" fill="${theme.ink}" letter-spacing="-2">${esc(mainVal)}</text>
    <text x="36" y="192" font-size="14" fill="${theme.muted}">占购买原价 ${pct}%  ·  原价 ${esc(origVal)}  ·  日均 ${esc(dailyVal)}</text>
  </g>

  <!-- Progress Ring -->
  <g transform="translate(596, 134) rotate(-90)">
    <circle r="30" fill="none" stroke="${theme.border}" stroke-width="7"/>
    <circle r="30" fill="none" stroke="${theme.accent}" stroke-width="7" stroke-linecap="round" class="card-ring"/>
  </g>
  <text x="596" y="137" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="${theme.ink}">${calc.avgRatio > 1.005 ? `${calc.avgRatio.toFixed(1)}×` : `${Math.round(calc.avgPercent)}%`}</text>
  <text x="596" y="152" text-anchor="middle" font-size="10" fill="${theme.muted}">${calc.avgRatio > 1.005 ? "多期" : "剩余"}</text>

  <!-- Progress Bar -->
  <rect x="36" y="210" width="608" height="8" rx="4" fill="${theme.panel}" stroke="${theme.border}" stroke-width="0.5"/>
  <rect x="36" y="210" width="${Math.max(12, 608 * clampedRatio).toFixed(1)}" height="8" rx="4" fill="${theme.accent}"/>

  <!-- Traits / Specs Pills -->
  ${pillSVG}

  <!-- Perforated Footer Divider -->
  <line x1="36" y1="280" x2="644" y2="280" stroke="${theme.border}" stroke-width="1.5" stroke-dasharray="6 6"/>

  <!-- Bottom Meta Grid -->
  <g class="card-rise" style="animation-delay:140ms">
    <text x="36" y="308" font-size="12" fill="${theme.muted}">到期日期</text>
    <text x="36" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.ink}">${esc(expStr)}</text>

    <text x="190" y="308" font-size="12" fill="${theme.muted}">剩余 / 总时长</text>
    <text x="190" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.ink}">${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天</text>

    ${calc.resalePrice !== null ? `
      <text x="358" y="308" font-size="12" fill="${theme.muted}">转让报价</text>
      <text x="358" y="330" font-family="monospace" font-size="16" font-weight="700" fill="${theme.accent}">${esc(formatMoney(calc.resalePrice, state.targetCurrency))}</text>
    ` : ""}

    <text x="36" y="366" font-size="12" fill="${theme.muted}">${note ? esc(note) : "Vbalance · VPS 剩余价值计算器 · 卖得明白，买得放心"}</text>
    <text x="644" y="366" text-anchor="end" font-family="monospace" font-size="11.5" fill="${theme.muted}">${todayStr}</text>
  </g>

  ${hasStamp ? `
    <g class="card-stamp">
      <circle cx="570" cy="294" r="44" fill="none" stroke="${stampColor}" stroke-width="3"/>
      <circle cx="570" cy="294" r="38" fill="none" stroke="${stampColor}" stroke-width="1.2" opacity="0.7"/>
      <text x="570" y="294" text-anchor="middle" font-family="'Kaiti SC','STKaiti',serif" font-size="23" font-weight="700" fill="${stampColor}">${stampLabel}</text>
      <rect x="541" y="302" width="58" height="16" rx="3" fill="${stampColor}"/>
      <text x="570" y="314" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#ffffff">${esc(deltaStr)}</text>
    </g>
  ` : ""}
</svg>`;
}

export function buildListingPost(calc, state, format = "markdown", note = "") {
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

  if (format === "bbcode") {
    return `[b]${title}[/b]

[list]
[*]配置规格：${specs}
[*]线路标签：${traits}
[*]购买原价：${orig}（${first.cycle.label}）
[*]到期时间：${formatDateISO(calc.primaryExpiry)}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）
[*]剩余价值：[b]${rem}[/b]（${calc.avgPercent.toFixed(2)}%）
[*]转让报价：[color=#e8862a][b]${resale}[/b][/color]（溢折价：${delta}）
[/list]${note ? `\n备注：${note}\n` : ""}
由 Vbalance 剩余价值计算器生成`;
  }

  if (format === "text") {
    return `${title}
——————————————
配置规格：${specs}
线路标签：${traits}
购买原价：${orig}（${first.cycle.label}）
到期时间：${formatDateISO(calc.primaryExpiry)}（剩 ${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天）
剩余价值：${rem}（${calc.avgPercent.toFixed(2)}%）
转让报价：${resale}（溢折价：${delta}）${note ? `\n备注：${note}` : ""}
——————————————
由 Vbalance 剩余价值计算器生成`;
  }

  return `### ${title}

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

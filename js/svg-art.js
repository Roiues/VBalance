import { kitten } from "./mochi.js";
// Vbalance — Original Tangerine Citrus SVG Artwork, Segment Gauge, Wax Seal & Juice Splash FX

export const FAQ_ITEMS = [
  {
    no: "No.01",
    q: "剩余价值是怎么算出来的？",
    a: "按剩余天数等比例折算：剩余价值 = 购买价格 ÷ 周期总天数 × 剩余天数，再按选定的参考汇率或自定义汇率换算为结算币种。",
  },
  {
    no: "No.02",
    q: "「精确到时分」什么时候用？",
    a: "对于月付或临近到期的短周期鸡，几小时误差会影响几块钱。开启后可输入具体到期时分，按毫秒级精确切分剩余时长。",
  },
  {
    no: "No.03",
    q: "猫爪进度条和估值章怎么玩？",
    a: "猫爪肉垫里的颜色表示剩余比例。点一下猫爪或估值章，就能看到弹跳动画！",
  },
  {
    no: "No.04",
    q: "多台 VPS 打包怎么算更合理？",
    a: "点击「+ 添加一台」即可打包多台机器。你可以选择「整单一口价」整体估溢价，或切换到「逐台定价」单独核对每台的折溢价。",
  },
  {
    no: "No.05",
    q: "我的机器参数会上传到服务器吗？",
    a: "不会。所有计算、分享链接编码和交易卡片导出都在浏览器本地完成；自建后端仅记录匿名访问量与交互计数，不保存原始 IP。",
  },
  {
    no: "No.06",
    q: "生成的交易卡片支持论坛发帖吗？",
    a: "支持。点击「生成交易卡片」可切换 9 套皮肤（含首发「暖阳猫」主题）、下载高清 PNG 或 SVG，并一键复制纯文本 / Markdown / BBCode 帖子。",
  },
];

export const GUIDES = [
  {
    id: "pricing",
    col: "left",
    title: "定价指南",
    time: "2 分钟",
    short: "从剩余价值出发，算出折价、溢价和手续费后的合理转让价。",
    iconKey: "pricing",
    sections: [
      { h: "基础公式", p: "合理转让价 = 剩余价值 ± 稀缺度溢价/折价。普通在售机型建议在剩余价值 85%–95% 区间出手。" },
      {
        h: "哪些机器容易溢价？",
        bullets: [
          "绝版低价传家宝（如早期特价年付款）",
          "三网直连优化线路（CN2 GIA / 9929 / CMIN2）",
          "带原生 IP、家宽属性或优质解锁能力的机器",
        ],
      },
      { h: "别忘计入转移成本", p: "部分厂商 Push 过户需要收取 $5–$10 手续费，报价时建议提前写明「包 Push」或「买家自付」。" },
    ],
  },
  {
    id: "premium",
    col: "left",
    title: "溢价计算",
    time: "1 分钟",
    short: "对比一口价与按百分比溢价，避免算错汇率或总价。",
    iconKey: "pricing",
    sections: [
      { h: "金额 vs 百分比", p: "剩余价值较低时（如 ¥50）看金额更直观；高价值年付机或打包单建议同时核对溢价百分比。" },
      { h: "汇率选择建议", p: "日常交易参考中间价即可；若用外币卡续费，可切到「购汇汇率」更贴近实际账单成本。" },
    ],
  },
  {
    id: "renew",
    col: "left",
    title: "续费机估值",
    time: "2 分钟",
    short: "低续费价格才是传家宝的核心护城河。",
    iconKey: "routes",
    sections: [
      { h: "区分活动首年与续费价", p: "如果首年特价但续费恢复高价，剩余价值按当前已付价格计算，但接盘方通常只会给出明显折价。" },
    ],
  },
  {
    id: "scam",
    col: "right",
    title: "防骗指南",
    time: "3 分钟",
    short: "交易前核对原邮、账单截图、Push 规则与中介流程。",
    iconKey: "scam",
    sections: [
      {
        h: "必查三要素",
        bullets: [
          "后台最新账单与续费价格截图（注意打码敏感令牌）",
          "是否包含原始邮箱（原邮）或支持官方 Push 过户",
          "IP 是否被墙、是否存在滥用投诉记录",
        ],
      },
      { h: "交易原则", p: "大额交易尽量走可信论坛中介；谨防私聊低价秒出、伪造转账回单与改价链接。" },
    ],
  },
  {
    id: "routes",
    col: "right",
    title: "线路科普",
    time: "3 分钟",
    short: "一图看懂 CN2 GIA、9929、4837 与普通直连的区别。",
    iconKey: "routes",
    sections: [
      {
        h: "常见优化线路对比",
        bullets: [
          "CN2 GIA：电信高端双程优化，晚高峰稳，价格较高",
          "AS9929：联通精品网，三网延迟均衡，性价比高",
          "AS4837：联通民用直连大带宽，日常够用",
        ],
      },
    ],
  },
  {
    id: "split-guide",
    col: "right",
    title: "拼车分摊",
    time: "2 分钟",
    short: "多人合租机器时，精准分摊到分。",
    iconKey: "split",
    sections: [
      {
        h: "如何避免扯皮",
        bullets: [
          "提前约定流量上限、是否允许跑满带宽",
          "使用顶部「拼车分摊」页签，直观查看每个人的分摊金额",
          "中途上车按当前剩余价值再除以人数计算最公平",
        ],
      },
    ],
  },
];

// Global tactile citrus mist droplet particle burst
export function spawnJuiceBurst(originX, originY, count = 10) {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#bb91ff", "#ff94b9", "#ffc76b", "#78d6c6", "#9aa5ff"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "juice-drop-particle";
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const dist = 34 + Math.random() * 48;
    const size = 5 + Math.random() * 6;
    el.style.left = `${originX}px`;
    el.style.top = `${originY}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.background = colors[i % colors.length];
    el.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
    el.style.setProperty("--dy", `${(Math.sin(angle) * dist - 14).toFixed(1)}px`);
    el.style.setProperty("--r", `${Math.round(Math.random() * 180)}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 760);
  }
}

// Helper to draw a plump rounded SVG pie wedge
function wedgePath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const rad = Math.PI / 180;
  const s = (startDeg - 90) * rad;
  const e = (endDeg - 90) * rad;
  const x1 = cx + rOuter * Math.cos(s);
  const y1 = cy + rOuter * Math.sin(s);
  const x2 = cx + rOuter * Math.cos(e);
  const y2 = cy + rOuter * Math.sin(e);
  const x3 = cx + rInner * Math.cos(e);
  const y3 = cy + rInner * Math.sin(e);
  const x4 = cx + rInner * Math.cos(s);
  const y4 = cy + rInner * Math.sin(s);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

// Four toes and a central pad filled to the remaining fraction.
export function renderPawGaugeSVG(ratio = 0.58, tier = "high") {
  const fraction = Math.max(0, Math.min(1, ratio));
  const multi = ratio > 1.005;
  const label = multi ? `${ratio.toFixed(1)}×` : `${Math.round(fraction * 100)}%`;
  const tint = { low: "#FF9888", mid: "#FFC279", high: "#F89BBE" }[tier] || "#F89BBE";
  const pad = "M18 62C25 55 27 38 50 38S75 55 82 62C100 84 80 99 61 92Q50 88 39 92C20 99 0 84 18 62Z";
  const toes = [[13,39,-24],[36,19,-10],[64,19,10],[87,39,24]];
  return `<svg viewBox="0 0 100 100" width="92" height="92" role="img" aria-label="剩余价值 ${label}">
    <defs><clipPath id="paw-pad"><path d="${pad}"/></clipPath></defs>
    <g fill="${tint}" stroke="#8D4B70" stroke-width="2.2">
      ${toes.map(([x,y,a],i) => `<g transform="translate(${x} ${y}) rotate(${a})">
        <g class="paw-toe" style="--toe:${i}">
          <ellipse rx="10" ry="14"/><ellipse cx="-3" cy="-6" rx="3" ry="4" fill="white" opacity=".62" stroke="none"/>
        </g></g>`).join("")}
    </g>
    <path d="${pad}" fill="#FFE9F1"/>
    <g clip-path="url(#paw-pad)">
      <rect class="paw-level" x="8" y="${94 - fraction * 56}" width="84" height="${fraction * 56}" fill="${tint}"/>
    </g>
    <path d="${pad}" fill="none" stroke="#8D4B70" stroke-width="2.6"/>
    <g text-anchor="middle" fill="#47203E" font-weight="800">
      <text x="50" y="67" font-family="var(--font-mono)" font-size="${Math.min(20,88/label.length)}">${label}</text>
      <text x="50" y="82" font-size="10">${multi ? "多期" : "剩余"}</text>
    </g>
  </svg>`;
}

// Live Tangerine Wedge Pie for Split Bill Calculator ("分摊")
export function renderSplitCitrusSVG(shares, colors) {
  const valid = shares.filter((s) => s.ratio > 0);
  if (!valid.length) return "";
  let cursor = 0;
  const wedges = valid
    .map((s, idx) => {
      const span = Math.max(2, (s.ratio / 100) * 360);
      const start = cursor + 2.2;
      const end = cursor + span - 2.2;
      cursor += span;
      const col = colors[idx % colors.length];
      return `<path d="${wedgePath(60, 60, 17, 46, start, Math.max(start + 1, end))}" fill="${col}" class="citrus-seg is-lit" style="--seg-i:${idx};">
        <title>${s.name}: ${s.ratio.toFixed(1)}%</title>
      </path>`;
    })
    .join("");

  return `
    <svg viewBox="0 0 120 120" width="118" height="118" style="display:block;flex-shrink:0;" aria-label="分摊比例图">
      <circle cx="60" cy="60" r="52" fill="none" stroke="var(--primary)" stroke-width="4.5" opacity="0.88"/>
      <circle cx="60" cy="60" r="48" fill="var(--card)"/>
      ${wedges}
      <circle cx="60" cy="60" r="16" fill="var(--card)"/>
      <text x="60" y="62" text-anchor="middle" font-size="11" font-weight="800" fill="var(--foreground)">${valid.length} 人</text>
    </svg>
  `;
}

function yarnBall() {
  return `<g class="yarn-spin">
    <circle r="23" fill="#FF8894" stroke="#783D40" stroke-width="3"/>
    <path d="M-20 10Q-2 5 9 -20 M-15 16Q6 8 15 -16 M-20 -9Q-9 -6 -5 1 M-14 -16L1 -6 M0 20L19 1 M10 18L20 9" fill="none" stroke="#FFD6C7" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function sparkle(x, y, delay) {
  return `<g transform="translate(${x} ${y})"><path class="es-twinkle" style="animation-delay:${delay}s" fill="#FFBB46" d="M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13"/></g>`;
}

export function renderEmptySceneSVG() {
  return `<svg class="mochi-scene" viewBox="0 0 280 126" width="260" height="118" aria-hidden="true" style="display:block;max-width:100%;margin:0 auto 10px">
    <ellipse cx="140" cy="110" rx="86" ry="7" fill="var(--border)" opacity=".6"/>
    ${sparkle(64,46,0)}${sparkle(202,31,-1)}
    ${kitten("empty-kitten", "translate(133 64) scale(.67)", "#FFBE77", "wink")}
    <g transform="translate(186 94) scale(.76)">${yarnBall()}</g>
  </svg>`;
}

export function renderHandoverSVG() {
  const paw = `<g class="bat-paw" stroke="#593328" stroke-width="3" stroke-linecap="round">
    <ellipse cx="69" cy="48" rx="21" ry="15" fill="#FFF2DF"/>
    <path d="M81 44l7 -1 M82 51h6" fill="none" stroke-width="2"/>
  </g>`;
  return `<svg class="mochi-scene" viewBox="0 0 720 164" aria-hidden="true">
    <ellipse cx="360" cy="139" rx="308" ry="11" fill="#EF9563" opacity=".14"/>
    <path d="M215 133 C266 147 304 123 287 111 S248 147 359 136 S440 109 428 116 S447 144 504 132" fill="none" stroke="#FF8894" stroke-width="3" stroke-linecap="round"/>
    ${sparkle(43,78,0)}${sparkle(242,42,-1)}${sparkle(485,60,-.4)}${sparkle(670,88,-1.7)}
    <g class="play-heart"><path d="M360 46C323 21 351 7 360 22C369 7 397 21 360 46" fill="#FF8291"/></g>
    ${[false,true].map(right => `<g class="${right ? "playmate" : "player"}">
      <g class="play-cat">${right
        ? kitten("right-kitten", "translate(573 80) scale(-.84 .84)", "#FFF0D6", "happy", paw)
        : kitten("left-kitten", "translate(147 80) scale(.84)", "#FFBB72", "open", paw)}</g>
      <g transform="translate(${right ? 492 : 228} 110)">
        <path class="paw-impact" d="M-9-17l-5-11M4-19l3-14M-7 16l-7 9M6 17l5 8" stroke="#FFB440" stroke-linecap="round" stroke-width="4"/>
      </g>
      <g transform="translate(${right ? 653 : 67} 53)">
        <path class="play-note" fill="#FA81A3" d="M0 10C-28-9-5-17 0-6C5-17 28-9 0 10"/>
      </g>
    </g>`).join("")}
    <g transform="translate(252 114)"><g class="yarn-roll">
      <ellipse class="yarn-shadow" cy="25" rx="24" ry="4" fill="#854158" opacity=".25"/>
      <g class="yarn-hop">${yarnBall()}</g>
    </g></g>
  </svg>`;
}

// Orchard Balance Scale (Tangerine vs. Coins Equilibrium)
export function renderBalanceScaleSVG() {
  return `
    <svg viewBox="0 0 240 94" width="210" height="82" aria-hidden="true">
      <rect x="114" y="38" width="12" height="42" rx="4" fill="var(--input)"/>
      <rect x="86" y="78" width="68" height="9" rx="4.5" fill="var(--border)"/>
      <path d="M120 7 L122 14 L129 16 L122 18 L120 25 L118 18 L111 16 L118 14 Z" fill="var(--primary)" class="bal-spark"/>
      <g class="bal-beam">
        <line x1="64" y1="38" x2="176" y2="38" stroke="var(--primary)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="38" r="6.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2.5"/>
        <!-- Left Pan: Fresh Tangerine -->
        <g class="bal-pan-left">
          <line x1="64" y1="38" x2="48" y2="62" stroke="var(--muted-foreground)" stroke-width="1.5"/>
          <line x1="64" y1="38" x2="80" y2="62" stroke="var(--muted-foreground)" stroke-width="1.5"/>
          <path d="M44 62 Q64 70 84 62 Z" fill="var(--secondary)" stroke="var(--input)" stroke-width="1.5"/>
          <g class="bal-orange-drop">
            ${kitten("scale-kitten", "translate(64 52) scale(.14)")}
          </g>
        </g>
        <!-- Right Pan: Coin Stack -->
        <g class="bal-pan-right">
          <line x1="176" y1="38" x2="160" y2="62" stroke="var(--muted-foreground)" stroke-width="1.5"/>
          <line x1="176" y1="38" x2="192" y2="62" stroke="var(--muted-foreground)" stroke-width="1.5"/>
          <path d="M156 62 Q176 70 196 62 Z" fill="var(--secondary)" stroke="var(--input)" stroke-width="1.5"/>
          <circle cx="169" cy="56" r="5" fill="#ffc43d" stroke="#d97706" stroke-width="1.2"/>
          <circle cx="182" cy="56" r="5" fill="#ffc43d" stroke="#d97706" stroke-width="1.2"/>
          <circle cx="176" cy="48" r="5" fill="#ff9800" stroke="#ea580c" stroke-width="1.2"/>
        </g>
      </g>
    </svg>
  `;
}

export function renderGuideIcon(key) {
  if (key === "pricing") {
    return `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <g class="ga-tag">
          <path d="M14 10 H28 L38 20 L24 34 L14 24 Z" fill="var(--accent)" stroke="var(--primary)" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="20" cy="17" r="2.2" fill="var(--primary)"/>
        </g>
        <circle cx="34" cy="36" r="6" fill="#ffb82e" stroke="#e06a00" stroke-width="1.6" class="ga-coin-hi"/>
        <circle cx="24" cy="40" r="5" fill="#ff8e1a" stroke="#e06a00" stroke-width="1.6" class="ga-coin-lo"/>
      </svg>`;
  }
  if (key === "scam") {
    return `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <circle cx="24" cy="24" r="18" fill="none" stroke="var(--citrus-leaf)" stroke-width="2" opacity="0" class="ga-ring"/>
        <path d="M24 7 L38 13 V23 C38 32 32 39 24 42 C16 39 10 32 10 23 V13 Z" fill="var(--profit-bg)" stroke="var(--citrus-leaf)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M17 24 L22 29 L31 19" fill="none" stroke="var(--citrus-leaf)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="ga-check-path"/>
      </svg>`;
  }
  if (key === "routes") {
    return `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <path d="M8 34 Q24 8 40 24" fill="none" stroke="var(--input)" stroke-width="2.4" stroke-dasharray="4 4"/>
        <circle cx="8" cy="34" r="4.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2"/>
        <circle cx="40" cy="24" r="4.5" fill="var(--card)" stroke="var(--citrus-leaf)" stroke-width="2"/>
        <circle r="3.8" fill="var(--primary)" class="ga-packet"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <path d="M8 22 A 16 16 0 0 1 24 8 L24 22 Z" fill="#ff7a14" class="ga-layer-top"/>
      <path d="M26 8 A 16 16 0 0 1 40 22 L26 22 Z" fill="#ffb82e"/>
      <path d="M8 25 A 16 16 0 0 0 40 25 Z" fill="var(--citrus-leaf)" opacity="0.82" class="ga-layer-bot"/>
    </svg>`;
}

// Tangerine Wax-Seal Scalloped Stamp
export function renderStampSVG(verdict, deltaText, dateStr) {
  const color =
    verdict === "profit" ? "var(--stamp-red)" :
    verdict === "discount" ? "var(--stamp-green)" :
    "var(--stamp-amber)";
  const label =
    verdict === "profit" ? "溢价" :
    verdict === "discount" ? "折价" :
    "平价";
  const uid = `st-${Math.random().toString(36).slice(2, 7)}`;

  // Generate wavy scalloped wax seal ring
  let d = "";
  const pts = 24;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r = i % 2 === 0 ? 52 : 47.5;
    const x = 56 + r * Math.cos(a);
    const y = 56 + r * Math.sin(a);
    d += (i === 0 ? "M" : "L") + ` ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  d += "Z";

  return `
    <svg viewBox="0 0 112 112" width="88" height="88" style="color:${color};overflow:visible;" aria-label="${label}估值章">
      <defs>
        <path id="${uid}-top" d="M 18,56 A 38,38 0 1,1 94,56"/>
        <path id="${uid}-bot" d="M 94,56 A 38,38 0 1,1 18,56"/>
      </defs>
      <path d="${d}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="56" cy="56" r="42" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.65" stroke-dasharray="3 2.5"/>
      <text font-size="7.3" font-weight="700" fill="currentColor" letter-spacing="0.8" opacity="0.9">
        <textPath href="#${uid}-top" startOffset="50%" text-anchor="middle">Vbalance · 估值章</textPath>
      </text>
      <text font-size="7.3" font-weight="600" fill="currentColor" letter-spacing="0.9" opacity="0.82" font-family="monospace">
        <textPath href="#${uid}-bot" startOffset="50%" text-anchor="middle">${dateStr}</textPath>
      </text>
      <text x="56" y="57" text-anchor="middle" font-family="var(--font-stamp)" font-size="25" font-weight="700" fill="currentColor">${label}</text>
      <rect x="27" y="64" width="58" height="15" rx="7.5" fill="currentColor"/>
      <text x="56" y="74.5" text-anchor="middle" font-family="monospace" font-size="8.8" font-weight="800" fill="#ffffff">${deltaText}</text>
    </svg>
  `;
}

export function renderSparkDots(color) {
  const angles = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
  const dots = angles
    .map((a, idx) => `<i style="--ang:${a}deg;--dist:${idx % 2 === 0 ? 68 : 56}px;"></i>`)
    .join("");
  return `<span class="sparks" style="color:${color};">${dots}</span>`;
}

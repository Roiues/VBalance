// Vbalance — Original Tangerine Citrus SVG Artwork, Segment Gauge, Wax Seal & Juice Splash FX

export const FAQ_ITEMS = [
  {
    no: "No.01",
    q: "剩余价值是怎么算出来的？",
    a: "按剩余天数等比例折算：剩余价值 = 购买价格 ÷ 周期总天数 × 剩余天数，再按选定的参考汇率或自定义汇率换算为结算币种——像切橘瓣一样清清楚楚。",
  },
  {
    no: "No.02",
    q: "「精确到时分」什么时候用？",
    a: "对于月付或临近到期的短周期鸡，几小时误差会影响几块钱。开启后可输入具体到期时分，按毫秒级精确切分剩余时长。",
  },
  {
    no: "No.03",
    q: "橘瓣切面环和果园鲜章怎么玩？",
    a: "右上角 8 瓣橘子切面环会随剩余比例逐瓣点亮；点击橘子环或下方「溢价 / 折价 / 平价」鲜章都可以触发 Q 弹捏橘动画与果汁水珠溅射！",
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
    a: "支持。点击「生成交易卡片」可切换 9 套皮肤（含首发「橘光」主题）、下载高清 PNG 或 SVG，并一键复制纯文本 / Markdown / BBCode 帖子。",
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
    title: "分橘拼车",
    time: "2 分钟",
    short: "多人合租机器时，像分橘瓣一样精准分摊到分。",
    iconKey: "split",
    sections: [
      {
        h: "如何避免扯皮",
        bullets: [
          "提前约定流量上限、是否允许跑满带宽",
          "使用顶部「拼车分摊」页签，直观查看每个人分到几瓣橘子",
          "中途上车按当前剩余价值再除以人数计算最公平",
        ],
      },
    ],
  },
];

// Global tactile citrus mist droplet particle burst
export function spawnJuiceBurst(originX, originY, count = 10) {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ff6e00", "#ff9800", "#ffc83d", "#22c55e", "#ff5630"];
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

// Signature 8-Segment Tangerine Cross-Section Gauge (replaces generic ring)
export function renderCitrusGaugeSVG(ratio = 0.58, tier = "high") {
  const segCount = 8;
  const clamped = Math.max(0, Math.min(1, ratio));
  const litExact = clamped * segCount;
  const litColor = tier === "low" ? "#ff5c38" : tier === "mid" ? "#ff9900" : "#ff8600";
  const rindColor = tier === "low" ? "#e03c1d" : "#ff6a00";

  let segments = "";
  for (let i = 0; i < segCount; i++) {
    const start = i * (360 / segCount) + 4.5;
    const end = (i + 1) * (360 / segCount) - 4.5;
    const fillAmount = Math.max(0, Math.min(1, litExact - i));
    const isLit = fillAmount > 0.05;
    const op = isLit ? (0.45 + 0.55 * fillAmount).toFixed(2) : "0.14";
    segments += `<path d="${wedgePath(48, 50, 16.5, 34, start, end)}" fill="${isLit ? litColor : "var(--border)"}" opacity="${op}" class="citrus-seg ${isLit ? "is-lit" : ""}" style="--seg-i:${i};" stroke="${isLit ? "#fff4e0" : "none"}" stroke-width="${isLit ? "0.6" : "0"}"/>`;
  }

  return `
    <svg viewBox="0 -4 96 104" width="94" height="94" aria-label="橘瓣剩余切面环">
      <!-- Outer Tangerine Rind -->
      <circle cx="48" cy="52" r="40" fill="none" stroke="${rindColor}" stroke-width="5" opacity="0.95"/>
      <!-- Pith Soft Ring -->
      <circle cx="48" cy="52" r="36.2" fill="var(--card)" opacity="0.96"/>
      <!-- 8 Plump Citrus Segments -->
      <g transform="translate(0,2)">${segments}</g>
      <!-- Center Pith Core -->
      <circle cx="48" cy="52" r="16.8" fill="var(--card)"/>
      <!-- Cute Fresh Leaf Sprout -->
      <g class="citrus-leaf-sway">
        <path d="M48 12 C49 2 62 -1 67 6 C61 13 51 14 48 12 Z" fill="#22c55e"/>
        <path d="M48 12 L60 6" stroke="#ecfdf5" stroke-width="1.2" opacity="0.75" stroke-linecap="round"/>
      </g>
      <text x="48" y="52.5" text-anchor="middle" font-family="var(--font-mono)" font-size="${ratio > 1.005 ? "9.8" : "11"}" font-weight="800" fill="var(--foreground)">${ratio > 1.005 ? `${ratio.toFixed(1)}×` : `${Math.round(clamped * 100)}%`}</text>
      <text x="48" y="62.5" text-anchor="middle" font-size="7.2" font-weight="600" fill="var(--muted-foreground)">${ratio > 1.005 ? "多期" : "余瓣"}</text>
    </svg>
  `;
}

// Live Tangerine Wedge Pie for Split Bill Calculator ("分橘子")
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
    <svg viewBox="0 0 120 120" width="118" height="118" style="display:block;flex-shrink:0;" aria-label="分橘子比例图">
      <circle cx="60" cy="60" r="52" fill="none" stroke="var(--primary)" stroke-width="4.5" opacity="0.88"/>
      <circle cx="60" cy="60" r="48" fill="var(--card)"/>
      ${wedges}
      <circle cx="60" cy="60" r="16" fill="var(--card)"/>
      <text x="60" y="62" text-anchor="middle" font-size="11" font-weight="800" fill="var(--foreground)">${valid.length} 瓣</text>
    </svg>
  `;
}

// Original Empty-State Illustration: Bouncing Ripe Tangerine + Orbiting Slice
export function renderEmptySceneSVG() {
  return `
    <svg viewBox="0 0 280 126" width="260" height="118" aria-hidden="true" style="display:block;margin:0 auto 10px;">
      <ellipse cx="140" cy="110" rx="84" ry="8" fill="var(--border)" opacity="0.55"/>
      <!-- Zest Sparkles -->
      <g class="es-twinkle" style="animation-delay:0s">
        <path d="M56 30 L59 38 L67 41 L59 44 L56 52 L53 44 L45 41 L53 38 Z" fill="var(--primary)" opacity="0.88"/>
      </g>
      <g class="es-twinkle" style="animation-delay:1.0s">
        <circle cx="222" cy="34" r="4" fill="var(--citrus-leaf)"/>
      </g>
      <g class="es-twinkle" style="animation-delay:1.7s">
        <path d="M232 62 L234 67 L239 69 L234 71 L232 76 L230 71 L225 69 L230 67 Z" fill="#ffb82e"/>
      </g>
      <!-- Orbiting Citrus Wedge -->
      <g class="es-orbit">
        <path d="M188 46 A 14 14 0 0 1 206 60 L195 62 Z" fill="#ff9600" stroke="#ff6e00" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <!-- Plump Bouncing Tangerine Hero -->
      <g class="es-drop">
        <g class="es-bob">
          <!-- Leaf -->
          <g class="citrus-leaf-sway">
            <path d="M140 31 C143 16 160 12 168 22 C158 32 145 33 140 31 Z" fill="var(--citrus-leaf)"/>
            <path d="M140 31 Q153 23 163 22" fill="none" stroke="#ecfdf5" stroke-width="1.3" opacity="0.65" stroke-linecap="round"/>
          </g>
          <!-- Body -->
          <circle cx="140" cy="66" r="34" fill="#ff7a14"/>
          <circle cx="132" cy="56" r="22" fill="#ffa31a" opacity="0.55"/>
          <!-- Specular Highlight -->
          <ellipse cx="123" cy="49" rx="9" ry="5" transform="rotate(-28 123 49)" fill="#fff8eb" opacity="0.58"/>
          <!-- Dimples -->
          <circle cx="155" cy="76" r="1.5" fill="#b84400" opacity="0.35"/>
          <circle cx="160" cy="66" r="1.4" fill="#b84400" opacity="0.3"/>
          <circle cx="149" cy="83" r="1.3" fill="#b84400" opacity="0.3"/>
          <!-- Friendly Minimal Eyes + Smile -->
          <circle cx="130" cy="67" r="2.6" fill="#2b1606"/>
          <circle cx="150" cy="67" r="2.6" fill="#2b1606"/>
          <path d="M135 75 Q140 80 145 75" fill="none" stroke="#2b1606" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Blush -->
          <ellipse cx="123" cy="73" rx="4" ry="2.2" fill="#ff4d2e" opacity="0.4"/>
          <ellipse cx="157" cy="73" rx="4" ry="2.2" fill="#ff4d2e" opacity="0.4"/>
        </g>
      </g>
    </svg>
  `;
}

// Original Full-Width 8s Tangerine Orchard Juicer Factory Diorama
export function renderHandoverSVG() {
  const rollers = [128, 224, 320, 416, 512, 608]
    .map(
      (cx) => `
      <g class="fac-gear">
        <circle cx="${cx}" cy="126" r="7.5" fill="var(--card)" stroke="var(--primary)" stroke-width="1.6"/>
        <line x1="${cx - 5}" y1="126" x2="${cx + 5}" y2="126" stroke="var(--primary)" stroke-width="1.3"/>
        <line x1="${cx}" y1="121" x2="${cx}" y2="131" stroke="var(--primary)" stroke-width="1.3"/>
        <circle cx="${cx}" cy="126" r="2" fill="var(--citrus-pulp)"/>
      </g>`
    )
    .join("");

  const lanterns = [176, 272, 368, 464, 560]
    .map(
      (cx, i) => `<circle cx="${cx}" cy="138" r="2.2" fill="var(--citrus-zest)" class="fac-lantern" style="animation-delay:${i * 0.25}s"/>`
    )
    .join("");

  return `
    <svg viewBox="0 0 880 162" aria-hidden="true" class="orchard-factory-svg">
      <defs>
        <radialGradient id="facGlow" cx="50%" cy="62%" r="45%">
          <stop offset="0%" stop-color="#ff8a1e" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#ff8a1e" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="facOrange" cx="34%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffd25a"/>
          <stop offset="48%" stop-color="#ff8614"/>
          <stop offset="100%" stop-color="#d44d00"/>
        </radialGradient>
        <linearGradient id="facJuice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffc33b"/>
          <stop offset="52%" stop-color="#ff8b0a"/>
          <stop offset="100%" stop-color="#eb5e00"/>
        </linearGradient>
        <linearGradient id="facBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0"/>
          <stop offset="50%" stop-color="#34d399" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#34d399" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="facCupClip">
          <rect x="668" y="48" width="60" height="76" rx="11"/>
        </clipPath>
      </defs>

      <!-- Layer 1: Warm Ambient Halo, Drifting Clouds, Sparkles & Rolling Hills -->
      <ellipse cx="470" cy="112" rx="340" ry="74" fill="url(#facGlow)"/>

      <g class="fac-cloud-a" opacity="0.55">
        <path d="M168 32 a9 9 0 0 1 17 -2 a11 11 0 0 1 20 5 a7 7 0 0 1 -1 14 h-36 a8 8 0 0 1 0 -17 z" fill="var(--secondary)"/>
      </g>
      <g class="fac-cloud-b" opacity="0.45">
        <path d="M582 24 a8 8 0 0 1 15 -2 a10 10 0 0 1 19 4 a6.5 6.5 0 0 1 -1 13 h-33 a7.5 7.5 0 0 1 0 -15 z" fill="var(--secondary)"/>
      </g>

      <path d="M235 28 L237 33 L242 35 L237 37 L235 42 L233 37 L228 35 L233 33 Z" fill="var(--citrus-zest)" class="es-twinkle"/>
      <circle cx="406" cy="24" r="2.8" fill="var(--citrus-leaf)" class="es-twinkle" style="animation-delay:.8s"/>
      <path d="M776 34 L778 39 L783 41 L778 43 L776 48 L774 43 L769 41 L774 39 Z" fill="var(--primary)" class="es-twinkle" style="animation-delay:1.4s"/>
      <circle cx="826" cy="56" r="2.4" fill="var(--citrus-pulp)" class="es-twinkle" style="animation-delay:2.1s"/>

      <!-- Rolling Orchard Hills -->
      <path d="M0 144 Q140 106 290 138 T620 134 T880 124 L880 162 L0 162 Z" fill="var(--secondary)" opacity="0.65"/>
      <path d="M0 148 Q220 126 440 144 T880 138 L880 162 L0 162 Z" fill="var(--accent)" opacity="0.5"/>

      <!-- Miniature Swaying Citrus Tree -->
      <g transform="translate(808, 138)">
        <g class="fac-tree">
          <rect x="-3" y="-32" width="6" height="32" rx="3" fill="#8b5a2b" opacity="0.72"/>
          <circle cx="0" cy="-42" r="20" fill="var(--citrus-leaf)" opacity="0.28"/>
          <circle cx="-11" cy="-35" r="14" fill="var(--citrus-leaf)" opacity="0.34"/>
          <circle cx="11" cy="-36" r="13" fill="var(--citrus-leaf)" opacity="0.3"/>
          <circle cx="-7" cy="-42" r="3.4" fill="#ff7a14"/>
          <circle cx="8" cy="-36" r="3.1" fill="#ffa214"/>
          <circle cx="2" cy="-50" r="2.8" fill="#ff6e00"/>
        </g>
      </g>

      <!-- Sky Return Arc Guide Trail -->
      <path d="M688 46 Q410 -12 106 54" fill="none" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="5 7" opacity="0.32"/>

      <!-- Layer 2: Conveyor Bridge & Gears -->
      <rect x="132" y="132" width="10" height="22" rx="3" fill="var(--border)"/>
      <rect x="315" y="132" width="10" height="22" rx="3" fill="var(--border)"/>
      <rect x="507" y="132" width="10" height="22" rx="3" fill="var(--border)"/>
      <rect x="614" y="132" width="10" height="22" rx="3" fill="var(--border)"/>

      <rect x="110" y="116" width="522" height="20" rx="10" fill="var(--card)" stroke="var(--input)" stroke-width="1.8"/>
      <line x1="128" y1="126" x2="612" y2="126" stroke="var(--primary)" stroke-width="2.4" class="orchard-belt" opacity="0.45"/>
      ${rollers}
      ${lanterns}

      <!-- Layer 3: Station A — VPS Orchard Server Crate (Left) -->
      <g class="fac-wallet-bounce">
        <!-- Rack Shadow -->
        <ellipse cx="72" cy="145" rx="44" ry="6" fill="var(--border)" opacity="0.5"/>
        <!-- Server Body -->
        <rect x="30" y="48" width="76" height="90" rx="12" fill="var(--card)" stroke="var(--input)" stroke-width="2"/>
        <rect x="30" y="48" width="76" height="16" rx="12" fill="var(--accent)"/>
        <rect x="30" y="57" width="76" height="7" fill="var(--accent)"/>
        <text x="68" y="60" text-anchor="middle" font-family="var(--font-mono)" font-size="8.2" font-weight="800" fill="var(--primary)">VPS CRATE</text>

        <!-- 3 Drive Bays -->
        <rect x="39" y="70" width="58" height="16" rx="4" fill="var(--secondary)"/>
        <circle cx="48" cy="78" r="3" fill="var(--citrus-leaf)" class="es-led"/>
        <line x1="56" y1="78" x2="88" y2="78" stroke="var(--input)" stroke-width="2.2" stroke-linecap="round"/>

        <rect x="39" y="91" width="58" height="16" rx="4" fill="var(--secondary)"/>
        <circle cx="48" cy="99" r="3" fill="var(--primary)" class="es-led" style="animation-delay:.5s"/>
        <line x1="56" y1="99" x2="88" y2="99" stroke="var(--input)" stroke-width="2.2" stroke-linecap="round"/>

        <rect x="39" y="112" width="58" height="16" rx="4" fill="var(--secondary)"/>
        <circle cx="48" cy="120" r="3" fill="var(--citrus-zest)" class="es-led" style="animation-delay:1s"/>
        <line x1="56" y1="120" x2="88" y2="120" stroke="var(--input)" stroke-width="2.2" stroke-linecap="round"/>

        <!-- Receiving Orange Wallet Pocket -->
        <rect x="86" y="98" width="32" height="26" rx="6" fill="var(--primary)" stroke="var(--card)" stroke-width="1.8"/>
        <circle cx="107" cy="111" r="2.6" fill="#fffaf2"/>
      </g>

      <!-- Layer 4: Rolling Glossy Tangerine Hero -->
      <g class="fac-orange-wrap">
        <g class="fac-orange-spin">
          <circle cx="148" cy="97" r="19" fill="url(#facOrange)"/>
          <!-- Peel Dimples & Specular -->
          <ellipse cx="140" cy="88" rx="6.5" ry="3.2" transform="rotate(-30 140 88)" fill="#fff8eb" opacity="0.55"/>
          <circle cx="157" cy="103" r="1.4" fill="#9a3412" opacity="0.35"/>
          <circle cx="153" cy="109" r="1.2" fill="#9a3412" opacity="0.3"/>
          <circle cx="160" cy="96" r="1.2" fill="#9a3412" opacity="0.3"/>
          <!-- Twin Leaf Sprout -->
          <path d="M148 79 C151 70 162 68 166 74 C159 80 152 81 148 79 Z" fill="var(--citrus-leaf)"/>
          <path d="M148 79 C143 72 136 72 135 76 C140 80 145 80 148 79 Z" fill="#16a34a"/>
          <!-- Mini Band Tag -->
          <rect x="135" y="93" width="26" height="9" rx="4.5" fill="rgba(255,250,242,0.88)"/>
          <text x="148" y="100" text-anchor="middle" font-family="var(--font-mono)" font-size="6.4" font-weight="800" fill="#d95000">VPS</text>
        </g>
      </g>

      <!-- Layer 5: Station B — Slice Scanner Arch -->
      <g>
        <!-- Back Pillar -->
        <rect x="292" y="40" width="12" height="78" rx="5" fill="var(--secondary)" stroke="var(--input)" stroke-width="1.6"/>
        <rect x="352" y="40" width="12" height="78" rx="5" fill="var(--secondary)" stroke="var(--input)" stroke-width="1.6"/>
        <!-- Top Readout Header -->
        <rect x="282" y="28" width="92" height="22" rx="11" fill="var(--card)" stroke="var(--citrus-leaf)" stroke-width="1.6"/>
        <circle cx="295" cy="39" r="3.4" fill="var(--citrus-leaf)" class="fac-scan-led"/>
        <text x="334" y="42.5" text-anchor="middle" font-family="var(--font-sans)" font-size="8.8" font-weight="700" fill="var(--foreground)">天数 · 汇率</text>
        <!-- Sweeping Laser Scan Curtain -->
        <rect x="304" y="50" width="48" height="22" fill="url(#facBeam)" class="fac-scan-beam"/>
      </g>

      <!-- Layer 6: Station C — Artisan Brass-and-Glass Juicer Press -->
      <g>
        <!-- Glass Press Chamber -->
        <rect x="466" y="46" width="76" height="70" rx="14" fill="var(--card)" fill-opacity="0.45" stroke="var(--primary)" stroke-width="1.8" stroke-opacity="0.55"/>
        <!-- Brass Support Rods -->
        <rect x="456" y="26" width="7" height="92" rx="3.5" fill="var(--input)"/>
        <rect x="545" y="26" width="7" height="92" rx="3.5" fill="var(--input)"/>
        <!-- Top Cap Beam -->
        <rect x="448" y="18" width="112" height="14" rx="7" fill="var(--primary)"/>
        <text x="504" y="28" text-anchor="middle" font-size="8.2" font-weight="800" fill="#fffaf2" letter-spacing="0.8">鲜榨估值机</text>

        <!-- Moving Piston Head -->
        <g class="fac-piston">
          <rect x="498" y="30" width="12" height="36" rx="4" fill="#d97706"/>
          <rect x="476" y="60" width="56" height="14" rx="7" fill="#ff9800" stroke="#fff3dc" stroke-width="1.5"/>
          <line x1="484" y1="67" x2="524" y2="67" stroke="#fff3dc" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
        </g>

        <!-- Press Juice Burst Splash Crown -->
        <g class="fac-splash-crown">
          <circle cx="484" cy="96" r="4" fill="#ff9800"/>
          <circle cx="524" cy="94" r="3.8" fill="#ffb82e"/>
          <circle cx="496" cy="84" r="3.2" fill="#ff6e00"/>
          <circle cx="514" cy="83" r="3.5" fill="#ffd166"/>
          <circle cx="476" cy="108" r="2.8" fill="#ff7a14"/>
          <circle cx="534" cy="107" r="3" fill="#ff9600"/>
        </g>

        <!-- Funnel Spout Leading to Cup -->
        <path d="M542 104 L608 104 Q628 104 634 86 L638 66 Q641 56 654 56 L666 56" fill="none" stroke="var(--input)" stroke-width="10" stroke-linecap="round"/>
        <path d="M542 104 L608 104 Q628 104 634 86 L638 66 Q641 56 654 56 L666 56" fill="none" stroke="#ff9600" stroke-width="4.5" stroke-linecap="round" class="fac-pipe-flow"/>
      </g>

      <!-- Layer 7: Station D — Graduated Glass Valuation Tumbler (Right) -->
      <g>
        <!-- Tumbler Shadow -->
        <ellipse cx="698" cy="136" rx="38" ry="6" fill="var(--border)" opacity="0.5"/>
        <!-- Fresh Leaf Straw -->
        <line x1="712" y1="62" x2="728" y2="14" stroke="var(--citrus-leaf)" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M726 18 C734 10 744 12 746 19 C738 24 729 22 726 18 Z" fill="#22c55e"/>
        <!-- Orange Wedge Perched on Rim -->
        <g transform="translate(730, 48) rotate(22)">
          <path d="M -18 0 A 18 18 0 0 1 18 0 Z" fill="#ff6e00"/>
          <path d="M -13 -1.5 A 13 13 0 0 1 13 -1.5 Z" fill="#ffaa22"/>
          <line x1="0" y1="0" x2="-6" y2="-11" stroke="#fff7eb" stroke-width="1.6"/>
          <line x1="0" y1="0" x2="6" y2="-11" stroke="#fff7eb" stroke-width="1.6"/>
        </g>

        <!-- Glass Tumbler Body -->
        <rect x="664" y="44" width="68" height="84" rx="14" fill="var(--card)" stroke="var(--input)" stroke-width="2.2"/>
        <!-- Rising Bubbly Juice Liquid -->
        <g clip-path="url(#facCupClip)">
          <g class="fac-cup-rise">
            <rect x="664" y="44" width="68" height="84" fill="url(#facJuice)"/>
            <ellipse cx="698" cy="46" rx="34" ry="5" fill="#ffd875" opacity="0.72"/>
            <circle cx="680" cy="86" r="2.8" fill="#fffaf2" opacity="0.58" class="fac-bubble"/>
            <circle cx="712" cy="74" r="2.2" fill="#fffaf2" opacity="0.5" class="fac-bubble b2"/>
            <circle cx="695" cy="100" r="2.6" fill="#fffaf2" opacity="0.45" class="fac-bubble b3"/>
          </g>
        </g>
        <!-- Glass Specular Streak -->
        <rect x="673" y="54" width="5" height="62" rx="2.5" fill="#ffffff" opacity="0.25"/>
        <!-- Measurement Ticks -->
        <line x1="720" y1="68" x2="727" y2="68" stroke="var(--muted-foreground)" stroke-width="1.5" opacity="0.6"/>
        <line x1="718" y1="86" x2="727" y2="86" stroke="var(--muted-foreground)" stroke-width="1.5" opacity="0.6"/>
        <line x1="720" y1="104" x2="727" y2="104" stroke="var(--muted-foreground)" stroke-width="1.5" opacity="0.6"/>

        <!-- Center Valuation Badge / Checkmark -->
        <circle cx="698" cy="88" r="15" class="fac-cup-badge"/>
        <text x="698" y="93" text-anchor="middle" font-family="var(--font-mono)" font-size="14" font-weight="900" fill="#ffffff" class="fac-cup-yen">¥</text>
        <path d="M690 88 L695.5 93.5 L706 82" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="fac-cup-check"/>
      </g>

      <!-- Layer 8: Parabolic Return Coins & Mini Receipt -->
      <g class="fac-ret-coin c1">
        <circle cx="0" cy="0" r="8" fill="#ffc43d" stroke="#d97706" stroke-width="1.6"/>
        <text x="0" y="3.2" text-anchor="middle" font-size="8.5" font-weight="900" fill="#78350f">¥</text>
      </g>
      <g class="fac-ret-coin c2">
        <circle cx="0" cy="0" r="7.5" fill="#ff9e24" stroke="#c2410c" stroke-width="1.6"/>
        <text x="0" y="3" text-anchor="middle" font-size="8" font-weight="900" fill="#fffaf2">¥</text>
      </g>
      <g class="fac-ret-receipt">
        <rect x="-10" y="-12" width="20" height="24" rx="4" fill="var(--card)" stroke="var(--primary)" stroke-width="1.6"/>
        <line x1="-6" y1="-5" x2="6" y2="-5" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="-6" y1="0" x2="3" y2="0" stroke="var(--input)" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="-6" y1="5" x2="5" y2="5" stroke="var(--citrus-leaf)" stroke-width="1.6" stroke-linecap="round"/>
      </g>
    </svg>
  `;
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
            <circle cx="64" cy="52" r="10.5" fill="#ff7a14"/>
            <path d="M64 41 C67 36 72 35 74 39 C70 42 66 42 64 41 Z" fill="var(--citrus-leaf)"/>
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
    <svg viewBox="0 0 112 112" width="88" height="88" style="color:${color};overflow:visible;" aria-label="${label}果园鲜章">
      <defs>
        <path id="${uid}-top" d="M 18,56 A 38,38 0 1,1 94,56"/>
        <path id="${uid}-bot" d="M 94,56 A 38,38 0 1,1 18,56"/>
      </defs>
      <path d="${d}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="56" cy="56" r="42" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.65" stroke-dasharray="3 2.5"/>
      <text font-size="7.3" font-weight="700" fill="currentColor" letter-spacing="0.8" opacity="0.9">
        <textPath href="#${uid}-top" startOffset="50%" text-anchor="middle">Vbalance · 鲜估章</textPath>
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

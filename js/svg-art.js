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
    segments += `<path d="${wedgePath(48, 50, 14, 34, start, end)}" fill="${isLit ? litColor : "var(--border)"}" opacity="${op}" class="citrus-seg ${isLit ? "is-lit" : ""}" style="--seg-i:${i};" stroke="${isLit ? "#fff4e0" : "none"}" stroke-width="${isLit ? "0.6" : "0"}"/>`;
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
      <circle cx="48" cy="52" r="14.5" fill="var(--card)"/>
      <!-- Cute Fresh Leaf Sprout -->
      <g class="citrus-leaf-sway">
        <path d="M48 12 C49 2 62 -1 67 6 C61 13 51 14 48 12 Z" fill="#22c55e"/>
        <path d="M48 12 L60 6" stroke="#ecfdf5" stroke-width="1.2" opacity="0.75" stroke-linecap="round"/>
      </g>
      <text x="48" y="53" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="800" fill="var(--foreground)">${Math.round(clamped * 100)}%</text>
      <text x="48" y="63" text-anchor="middle" font-size="7.5" font-weight="600" fill="var(--muted-foreground)">余瓣</text>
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

// Original 7s Story Banner: Tangerine Crate -> Juicer -> Value Cup -> Wedge Return
export function renderHandoverSVG() {
  return `
    <svg viewBox="0 0 460 112" aria-hidden="true">
      <!-- Track -->
      <rect x="34" y="76" width="290" height="14" rx="7" fill="var(--secondary)" stroke="var(--border)" stroke-width="1.5"/>
      <line x1="48" y1="83" x2="310" y2="83" stroke="var(--primary)" stroke-width="2" class="orchard-belt" opacity="0.55"/>

      <!-- Left: Orchard Crate Label -->
      <rect x="20" y="42" width="46" height="36" rx="8" fill="var(--accent)" stroke="var(--primary)" stroke-width="1.8"/>
      <text x="43" y="64" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="800" fill="var(--primary)">VPS</text>
      <circle cx="29" cy="50" r="2.2" fill="var(--citrus-leaf)" class="es-led"/>

      <!-- Rolling Tangerine -->
      <g class="orchard-orange-roll">
        <circle cx="88" cy="58" r="16" fill="#ff7a14"/>
        <circle cx="83" cy="52" r="9" fill="#ffaa2b" opacity="0.55"/>
        <path d="M88 42 C91 34 100 32 103 38 C98 43 91 44 88 42 Z" fill="var(--citrus-leaf)"/>
        <circle cx="88" cy="58" r="16" fill="none" stroke="#c95200" stroke-width="1.2" opacity="0.35"/>
      </g>

      <!-- Middle: Press Arch -->
      <path d="M250 28 H302 V46 H250 Z" rx="6" fill="var(--card)" stroke="var(--input)" stroke-width="1.8"/>
      <rect x="262" y="20" width="28" height="8" rx="4" fill="var(--primary)"/>
      <text x="276" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted-foreground)">榨取估值</text>

      <!-- Dripping Juice Drops -->
      <circle cx="276" cy="50" r="4" fill="#ff8c00" class="orchard-juice-drop"/>
      <circle cx="270" cy="52" r="3" fill="#ffb82e" class="orchard-juice-drop d2"/>
      <circle cx="282" cy="51" r="3.2" fill="#ff6e00" class="orchard-juice-drop d3"/>

      <!-- Right: Glass Value Cup -->
      <g transform="translate(362, 26)">
        <rect x="0" y="16" width="54" height="50" rx="10" fill="var(--card)" stroke="var(--input)" stroke-width="2"/>
        <clipPath id="cupClip"><rect x="3" y="19" width="48" height="44" rx="7"/></clipPath>
        <g clip-path="url(#cupClip)">
          <rect x="0" y="16" width="54" height="50" fill="#ff9400" class="orchard-cup-liquid"/>
          <circle cx="15" cy="48" r="2.2" fill="#fff8eb" opacity="0.55"/>
          <circle cx="38" cy="40" r="1.8" fill="#fff8eb" opacity="0.5"/>
        </g>
        <!-- Mint Leaf Straw -->
        <line x1="36" y1="22" x2="46" y2="2" stroke="var(--citrus-leaf)" stroke-width="3.2" stroke-linecap="round"/>
        <text x="27" y="46" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="800" fill="#ffffff">¥</text>
      </g>

      <!-- Returning Golden Wedge Arc -->
      <g class="orchard-wedge-arc" transform="translate(274, 52)">
        <path d="M -12 0 A 12 12 0 0 0 12 0 Z" fill="#ff9800" stroke="#ff6e00" stroke-width="1.8"/>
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

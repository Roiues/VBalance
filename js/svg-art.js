import { kitten } from "./mochi.js";
import { stationCat, stationMotion, starField, fallingStar, crescent } from "./starlight.js";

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
  return `<svg viewBox="-8 -5 116 118" width="100%" height="100%" role="img" aria-label="剩余价值 ${label}">
    <defs>
      <linearGradient id="bean-light" x2="0" y2="1">
        <stop stop-color="#FFF1E7"/><stop offset="1" stop-color="${tint}"/>
      </linearGradient>
      <clipPath id="paw-pad"><path d="${pad}"/></clipPath></defs>
    <path d="M17 57C-10 55-12 13 12 19L19 21C19-7 45-5 50 8C57-6 81-6 81 21C108 9 114 54 84 57C110 88 86 110 67 103Q50 98 33 103C9 110-8 85 17 57Z" fill="#FFF6E7" stroke="#996377" stroke-width="2.6"/>
    <g fill="url(#bean-light)" stroke="#B7667A" stroke-width="2">
      ${toes.map(([x,y,a],i) => `<g transform="translate(${x} ${y}) rotate(${a})">
        <g class="paw-toe" style="--toe:${i}">
          <ellipse rx="9" ry="12"/><ellipse cx="-3" cy="-6" rx="3" ry="4" fill="white" opacity=".62" stroke="none"/>
        </g></g>`).join("")}
    </g>
    <path d="${pad}" fill="#FFE5EB"/>
    <g clip-path="url(#paw-pad)">
      <rect class="paw-level" x="8" y="${94 - fraction * 56}" width="84" height="${fraction * 56}" fill="${tint}"/>
    </g>
    <path d="${pad}" fill="none" stroke="#B7667A" stroke-width="2"/>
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

export function renderEmptySceneSVG() {
  return `<svg class="station-welcome" viewBox="0 0 400 180" aria-hidden="true">
    <defs>
      <linearGradient id="welcome-sky" x2="0" y2="1">
        <stop stop-color="#292553"/><stop offset=".62" stop-color="#7767BB"/><stop offset="1" stop-color="#FFBAA9"/>
      </linearGradient>
    </defs>
    <style>${stationMotion}</style>
    <rect width="400" height="180" fill="url(#welcome-sky)"/>
    ${starField(400,135)}${crescent(310,44,.78)}${fallingStar(176,8)}
    <g class="star-drift" fill="#F7CEF1" opacity=".48">
      <path d="M-20 123Q7 91 40 104Q65 67 95 105Q130 91 153 123Z"/>
      <path d="M250 145Q262 101 305 116Q321 83 353 99Q400 60 446 98V166Z"/>
    </g>
    <path d="M0 128Q38 100 79 137Q108 126 145 146H264Q287 115 320 134Q347 100 400 115V180H0" fill="#E9DAFF"/>
    <g transform="translate(194 91) scale(.91)">${stationCat()}</g>
    <path fill="var(--card)" d="M0 135Q27 120 67 143Q95 124 120 154Q147 145 164 168Q196 158 219 169Q250 147 280 156Q305 124 342 145Q372 114 400 128V180H0Z"/>
  </svg>`;
}

// Repeat one skyline and one rail period so every layer loops without a seam.
function skylineLayer() {
  const towers = [39,54,23,46,74,58,32,45,21,66,33,57,38,51,75,27,64,43,35];
  return towers.map((h,i) => {
    const lights = Array.from({length:Math.floor(h/11)}, (_,j) =>
      `<path d="M${j%2 ? 5 : 10} ${7+j*10}h4m4 0h4" stroke="${(i+j)%3 ? "#B5A4E1" : "#FFD595"}" stroke-width="3"/>`).join("");
    return `<g transform="translate(${i*30} ${165-h})">
      <rect width="31" height="${h}" fill="${i%2 ? "#51457C" : "#433B72"}"/>
      ${i%4 === 1 ? '<path d="M6 0v-8h8v8m5 0v-17" fill="#433B72" stroke="#433B72" stroke-width="3"/>' : ""}
      ${lights}</g>`;
  }).join("");
}

function trainWheels(x, y, radius) {
  return `<g transform="translate(${x} ${y})"><g class="rail-wheel">
    <circle r="${radius}" fill="#774663" stroke="#271E46" stroke-width="4"/>
    <path d="M-${radius-2} 0H${radius-2}M0 -${radius-2}V${radius-2}" stroke="#F2B679" stroke-width="3"/>
    <circle r="4" fill="#FFF2CD"/>
  </g></g>`;
}

export function renderHandoverSVG() {
  const skyline = skylineLayer();
  const carriage = (x, fur) => `<g transform="translate(${x} 0)">
    <g class="rail-bob">
      <g transform="translate(49 101) scale(.54)">${stationCat(fur,false)}</g>
      <rect x="3" y="115" width="93" height="36" rx="8" fill="#B5A6FF"/>
      <rect x="0" y="112" width="99" height="9" rx="4" fill="#F5E1FF"/>
      <path d="M8 140H90" stroke="#7163AD" stroke-width="5"/>
      <ellipse cx="30" cy="114" rx="9" ry="6" fill="${fur}"/><ellipse cx="67" cy="114" rx="9" ry="6" fill="${fur}"/>
      <path d="M50 143C24 129 44 120 50 131C58 120 74 129 50 143" fill="#FF838D" stroke-width="2"/>
    </g>
    ${trainWheels(22,152,11)}${trainWheels(78,152,11)}
  </g>`;
  return `<svg viewBox="0 0 1140 204" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <clipPath id="rail-cab"><rect x="600" y="0" width="100" height="109"/></clipPath>
      <linearGradient id="rail-sky" x2="0" y2="1">
        <stop stop-color="#211F4E"/><stop offset=".5" stop-color="#7862B2"/>
        <stop offset=".8" stop-color="#FFAC9B"/>
      </linearGradient>
      <linearGradient id="rail-beam"><stop stop-color="#FFE997" stop-opacity=".85"/><stop offset="1" stop-color="#FFE997" stop-opacity="0"/></linearGradient>
      <pattern id="rail-ties" width="42" height="21" patternUnits="userSpaceOnUse"><path d="M8 0L0 21H13L21 0Z" fill="#564471"/></pattern>
    </defs>
    <style>${stationMotion}</style>
    <rect width="1140" height="204" fill="url(#rail-sky)"/>
    ${starField(1140,100)}${crescent(743,43,.86)}${fallingStar(572,2)}${fallingStar(1010,18)}
    <g class="rail-hills" fill="#9475BC">
      ${[0,570,1140].map(x=>`<path transform="translate(${x} 0)" d="M0 94Q54 129 142 84T304 95T453 81Q504 58 570 94V168H0Z"/>`).join("")}
    </g>
    <g class="rail-city">${skyline}<g transform="translate(570)">${skyline}</g><g transform="translate(1140)">${skyline}</g></g>
    <g class="rail-poles" stroke="#312854" stroke-width="5">
      ${[0,380,760,1140].map(x=>`<g transform="translate(${x} 0)"><path d="M0 165V50M-16 67H16M-12 57H12"/><path d="M0 57Q190 121 380 57M0 67Q190 112 380 67" stroke-width="1.5" fill="none"/></g>`).join("")}
    </g>
    <rect y="165" width="1140" height="40" fill="#241E44"/>
    <path d="M0 165H1140" stroke="#FFC481" stroke-width="4"/>
    <rect class="rail-ties" y="169" width="1182" height="13" fill="url(#rail-ties)"/>
    <g stroke="#31203E" stroke-width="3" stroke-linejoin="round">
      <path d="M423 144H702" stroke-width="8"/>
      ${carriage(389,"#FFBC7C")}${carriage(494,"#E1D2FF")}
      <g class="rail-bob">
        <g clip-path="url(#rail-cab)"><g transform="translate(647 85) scale(.76)">${stationCat()}</g></g>
        <rect x="603" y="109" width="88" height="42" rx="8" fill="#F67182"/>
        <rect x="600" y="105" width="94" height="10" rx="4" fill="#FFCE80"/>
        <ellipse cx="625" cy="106" rx="10" ry="6" fill="#FFF5DB"/><ellipse cx="669" cy="106" rx="10" ry="6" fill="#FFF5DB"/>
        <path d="M711 119L707 91H729L725 119" fill="#68497B"/>
        <rect x="702" y="86" width="32" height="10" rx="4" fill="#FFCB75"/>
        <rect x="681" y="111" width="71" height="38" rx="14" fill="#F9878C"/>
        <path d="M700 113V146M729 113V146" stroke="#FFD590" stroke-width="6"/>
        <path d="M601 148H754L766 159H732" fill="#FFB462"/>
        <path d="M752 124L871 90V159L752 136Z" stroke="none" fill="url(#rail-beam)"/>
        <ellipse cx="752" cy="130" rx="7" ry="10" fill="#FFF7C6"/>
        <path d="M643 118l4 6 8 1-6 6 2 7-8-4-7 4 1-7-6-6 8-1Z" fill="#FFF09E" stroke-width="2"/>
      </g>
      ${trainWheels(618,149,14)}${trainWheels(674,149,14)}${trainWheels(718,152,11)}
    </g>
    <g transform="translate(718 83)">
      ${[0,1,2,3].map(i=>`<path class="rail-steam" style="animation-delay:-${i*.6}s" fill="${i%2?"#FFDBE6":"#FFF5E7"}" d="M0 8C-21-5-7-14 0-5C7-14 21-5 0 8"/>`).join("")}
    </g>
    <g class="rail-burst" transform="translate(563 56)" opacity="0">
      ${Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36})"><path d="M0 21V36" stroke="#FFE79D" stroke-width="4" stroke-linecap="round"/></g>`).join("")}
    </g>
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

// Vbalance Main Application Controller
import { CURRENCIES, DEFAULT_RATES, FX_MODES, FX_PROVIDERS, fetchLiveRates, getRate, formatMoney } from "./rates.js";
import {
  CYCLES,
  PRESET_TRAITS,
  NAME_SUGGESTIONS,
  formatDateISO,
  addDays,
  parseExpiryDate,
  getRelativeDateLabel,
  calculateBundle,
  encodeStateToQuery,
  decodeStateFromQuery,
  buildSplitShares,
} from "./calc.js";
import { RollingNumber, splitMoneyParts } from "./roller.js";
import {
  FAQ_ITEMS,
  GUIDES,
  renderCitrusGaugeSVG,
  renderSplitCitrusSVG,
  spawnJuiceBurst,
  renderEmptySceneSVG,
  renderHandoverSVG,
  renderBalanceScaleSVG,
  renderGuideIcon,
  renderStampSVG,
  renderSparkDots,
} from "./svg-art.js";
import { CARD_THEMES, generateCardSVG, buildCardUrl, buildCardEmbeds, buildListingPost, svgToPngBlob } from "./card-generator.js";
import { enhanceGlassSelect, openGlassCalendar, closeGlassSelect, closeGlassCalendar } from "./glass-overlays.js";

const TIPS_EMPTY = [
  { t: "一键体验动画", d: "点击下方「填入示例看看」，感受滚动数字与盖章效果" },
  { t: "多台打包估值", d: "点击左上角「+ 添加一台」，同时计算多台机器总价" },
  { t: "支持精准时分", d: "开启「时分」开关，短周期月付机也能精确到小时" },
];

const TIPS_CALC = [
  { t: "点击印章重盖", d: "点一下右侧的「溢价 / 折价」印章，随时重播盖章与火花" },
  { t: "截图带上到期日", d: "交易时附带后台账单页截图，买家更放心" },
  { t: "核对原邮与 Push", d: "是否含原邮、能否官方 Push，都会影响合理溢价" },
  { t: "一键导出卡片", d: "点下方「生成交易卡片」，切换 9 套皮肤直接发论坛" },
];

const MEMBER_COLORS = ["#ff6e00", "#ffa214", "#22c55e", "#fb583c", "#38bdf8", "#f59e0b", "#ec4899", "#2dd4bf"];

let nextId = 1;
const makeItem = (overrides = {}) => ({
  id: `vps-${nextId++}`,
  name: "",
  cycle: "annual",
  price: "",
  currency: "USD",
  inputMode: "date",
  expiryDate: formatDateISO(addDays(new Date(), 212)),
  expiryTime: "23:59",
  useTime: false,
  remainingDays: "212",
  resalePrice: "",
  collapsed: false,
  specsOpen: false,
  specs: { cpu: "", ram: "", disk: "", bw: "", traffic: "" },
  traits: [],
  ...overrides,
});

const state = {
  items: [makeItem()],
  targetCurrency: "CNY",
  saleMode: "bundle",       // "bundle" | "each"
  priceInputMode: "total",  // "total" | "premium"
  resaleTotal: "",
  premiumInput: "",
  premiumUnit: "amt",       // "amt" | "pct"
  fxMode: "ref",            // "ref" | "sell" | "buy"
  fxProvider: "auto",
  useCustomRate: false,
  customRate: "",
  rates: { ...DEFAULT_RATES },
  rateSource: "内置基准汇率",
  rateLive: false,
  rateUpdatedAt: "参考值",
  activeTab: "calculator",
  tipIndex: 0,
  cardTheme: "squad",
  cardNote: "",
  cardLive: true,
  cardSpecs: true,
  postFormat: "markdown",
  calcCount: 1334,
  cardCount: 153,
  wasEmpty: true,
  lastVerdict: null,
  // Split Bill state
  splitTotal: "240",
  splitMode: "equal",
  members: [
    { id: 1, name: "车头（我）", share: 1 },
    { id: 2, name: "车友 A", share: 1 },
    { id: 3, name: "车友 B", share: 1 },
    { id: 4, name: "车友 C", share: 1 },
  ],
};

// Active Calendar Popover State
let openCalId = null;
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();
let heroRoller = null;
let splitRoller = null;
let tipTimer = null;

// --- Utility Helpers ---
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));


// Lightweight privacy-friendly event beacon (auto-disabled on static-only hosts)
let analyticsReady = null;
function initAnalyticsProbe() {
  if (analyticsReady !== null) return;
  if (!/^https?:$/i.test(window.location.protocol)) { analyticsReady = false; return; }
  fetch("/api/health", { method: "GET" })
    .then((r) => { analyticsReady = r.ok; })
    .catch(() => { analyticsReady = false; });
}
function trackEvent(type, meta = {}) {
  if (!analyticsReady) return;
  const payload = JSON.stringify({ type, meta });
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: "application/json" });
    navigator.sendBeacon("/api/analytics/event", blob);
  } else {
    fetch("/api/analytics/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
  }
}


function safeGetStorage(key) {
  try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch { return null; }
}
function safeSetStorage(key, val) {
  try { if (window.localStorage) window.localStorage.setItem(key, val); } catch {}
}

function showToast(msg, icon = "✓") {
  const stack = $("#toastStack");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<span style="color:var(--primary);font-weight:800;">${icon}</span><span>${msg}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add("is-leaving");
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function currencyOptionsHTML(selected) {
  return Object.values(CURRENCIES)
    .map((c) => `<option value="${c.code}" ${c.code === selected ? "selected" : ""}>${c.code} · ${c.name}</option>`)
    .join("");
}

function syncURL() {
  try {
    const hasData = state.items.some((i) => i.price);
    const q = hasData ? `?${encodeStateToQuery(state)}` : window.location.pathname;
    window.history.replaceState(null, "", q);
  } catch {
    // Ignore in restricted iframe/sandbox contexts
  }
}

// --- Theme Switch with View Transitions API Radial Reveal ---
function updateThemeIcon() {
  const dark = document.documentElement.classList.contains("dark");
  $("#themeIcon").innerHTML = dark
    ? `<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`
    : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
}

function toggleTheme(e) {
  const x = e.clientX ?? window.innerWidth - 40;
  const y = e.clientY ?? 30;
  const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const apply = () => {
    document.documentElement.classList.toggle("dark");
    updateThemeIcon();
    safeSetStorage("vb_theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
  };

  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }

  const transition = document.startViewTransition(apply);
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

// --- FX Popover & Live Header Pill ---
function updateFxUI() {
  const firstCurr = state.items[0]?.currency || "USD";
  const target = state.targetCurrency;
  const rate = getRate(firstCurr, target, state.rates, state.fxMode, state.useCustomRate ? state.customRate : null);
  const fSym = CURRENCIES[firstCurr]?.symbol || firstCurr;
  const tSym = CURRENCIES[target]?.symbol || target;
  const rateStr = rate >= 10 ? rate.toFixed(2) : rate.toFixed(4);
  $("#headerFxText").textContent = `1 ${firstCurr} = ${rateStr} ${target}`;
  const modeLabel = state.useCustomRate ? "自定义" : (FX_MODES[state.fxMode]?.label || "参考");
  $("#inlineFxReadout").textContent = `${modeLabel} ${fSym}1 = ${tSym}${rateStr}`;

  // Update inline hints on each VPS card without rebuilding inputs
  $$("[data-fx-hint]").forEach((el) => {
    const id = el.dataset.fxHint;
    const item = state.items.find((x) => x.id === id);
    if (!item) return;
    const r = getRate(item.currency, target, state.rates, state.fxMode, state.useCustomRate ? state.customRate : null);
    const fs = CURRENCIES[item.currency]?.symbol || "";
    const ts = CURRENCIES[target]?.symbol || "";
    el.textContent = item.currency === target ? "同币种 1:1" : `${fs}1 = ${ts}${r >= 10 ? r.toFixed(2) : r.toFixed(4)}`;
  });

  renderFxPopover();
}

function renderFxPopover() {
  const pop = $("#fxPopover");
  const modeBtns = Object.entries(FX_MODES)
    .map(
      ([k, v]) =>
        `<button class="seg-btn ${state.fxMode === k && !state.useCustomRate ? "is-active" : ""}" data-fxmode="${k}" style="font-size:12px;padding:5px 8px;">${v.label}</button>`
    )
    .join("");
  const provOpts = FX_PROVIDERS.map(
    (p) => `<option value="${p.id}" ${p.id === state.fxProvider ? "selected" : ""}>${p.label}</option>`
  ).join("");
  const samplePairs = ["USD", "EUR", "GBP", "HKD", "JPY", "SGD"]
    .map((c) => {
      const r = getRate(c, state.targetCurrency, state.rates, state.fxMode);
      return `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px dashed var(--border);">
        <span style="color:var(--muted-foreground);">${c} → ${state.targetCurrency}</span>
        <span class="mono" style="font-weight:600;">${r >= 10 ? r.toFixed(2) : r.toFixed(4)}</span>
      </div>`;
    })
    .join("");

  pop.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <strong style="font-size:13.5px;">实时汇率</strong>
      <button class="text-btn" id="refreshFxBtn" style="padding:2px 6px;">↻ 刷新</button>
    </div>
    <div class="seg-group" style="margin-bottom:10px;">${modeBtns}</div>
    <div class="field" style="margin-bottom:10px;">
      <select class="select-box" id="fxProviderSelect" style="width:100%;height:34px;font-size:12px;">${provOpts}</select>
    </div>
    <div style="margin-bottom:8px;">${samplePairs}</div>
    <div style="font-size:11px;color:var(--muted-foreground);display:flex;justify-content:space-between;">
      <span>${state.rateSource}</span>
      <span>${state.rateUpdatedAt}</span>
    </div>
  `;

  $$("[data-fxmode]", pop).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.fxMode = btn.dataset.fxmode;
      state.useCustomRate = false;
      $("#customFxRow").style.display = "none";
      updateFxUI();
      updateReceipt();
    });
  });

  const fxSel = $("#fxProviderSelect", pop);
  if (fxSel) enhanceGlassSelect(fxSel, { searchable: false, minWidth: 220 });
  fxSel?.addEventListener("change", (e) => {
    state.fxProvider = e.target.value;
    loadRates(true);
  });

  $("#refreshFxBtn", pop)?.addEventListener("click", (e) => {
    e.currentTarget.classList.add("spin-once");
    setTimeout(() => e.currentTarget?.classList.remove("spin-once"), 620);
    loadRates(true);
  });
}

async function loadRates(notify = false) {
  const res = await fetchLiveRates(state.fxProvider);
  state.rates = res.rates;
  state.rateSource = res.source;
  state.rateLive = res.live;
  state.rateUpdatedAt = res.updatedAt;
  updateFxUI();
  updateReceipt();
  if (notify) {
    showToast(res.live ? `已更新实时汇率（${res.source}）` : "无法连接外部接口，已使用内置基准汇率", res.live ? "✓" : "•");
  }
}

// --- Calendar Popover ---
function buildCalendarHTML(item) {
  const selected = parseExpiryDate(item.expiryDate);
  const firstDay = new Date(calYear, calMonth, 1);
  const startDow = firstDay.getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const prevMonthDays = new Date(calYear, calMonth, 0).getDate();
  const todayISO = formatDateISO(new Date());
  const dows = ["日", "一", "二", "三", "四", "五", "六"];

  let cells = dows.map((d) => `<div class="cal-dow">${d}</div>`).join("");
  for (let i = startDow - 1; i >= 0; i--) {
    cells += `<button type="button" class="cal-day is-out" data-calday="${calYear}-${calMonth}-${prevMonthDays - i}" disabled>${prevMonthDays - i}</button>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(calYear, calMonth, d);
    const iso = formatDateISO(dt);
    const cls = [
      "cal-day",
      iso === todayISO ? "is-today" : "",
      selected && formatDateISO(selected) === iso ? "is-sel" : "",
    ]
      .filter(Boolean)
      .join(" ");
    cells += `<button type="button" class="${cls}" data-pickdate="${iso}">${d}</button>`;
  }

  return `
    <div class="cal-head">
      <button type="button" class="icon-btn" style="width:28px;height:28px;" data-calnav="-1">‹</button>
      <span>${calYear} 年 ${calMonth + 1} 月</span>
      <button type="button" class="icon-btn" style="width:28px;height:28px;" data-calnav="1">›</button>
    </div>
    <div class="cal-grid">${cells}</div>
    <div style="display:flex;gap:6px;margin-top:10px;">
      <button type="button" class="chip" data-caljump="30">+1 月</button>
      <button type="button" class="chip" data-caljump="91">+1 季</button>
      <button type="button" class="chip" data-caljump="365">+1 年</button>
    </div>
  `;
}

// --- Render VPS Form Cards ---
function renderFormList() {
  const list = $("#vpsList");
  const multi = state.items.length > 1;
  $("#serverCountBadge").textContent = multi ? `${state.items.length} 台打包` : "1 台";
  $("#collapseAllBtn").style.display = multi ? "inline-flex" : "none";
  $("#saleModeWrap").style.display = multi ? "block" : "none";
  $("#resaleInputWrap").style.display = multi && state.saleMode === "each" ? "none" : "flex";
  $("#togglePriceInputMode").style.display = multi && state.saleMode === "each" ? "none" : "inline-flex";
  const pUnitAmtEl = $("#pUnitAmt");
  if (pUnitAmtEl) pUnitAmtEl.textContent = CURRENCIES[state.targetCurrency]?.symbol || "¥";
  const resaleWrapEl = $("#resaleInputWrap");
  if (resaleWrapEl) resaleWrapEl.classList.toggle("has-unit", state.priceInputMode === "premium" && !(multi && state.saleMode === "each"));
  $("#resaleLabel").textContent =
    state.priceInputMode === "premium" && !(multi && state.saleMode === "each")
      ? `溢价${state.premiumUnit === "pct" ? "比例 (%)" : `金额 (${CURRENCIES[state.targetCurrency]?.symbol || ""})`}`
      : multi
        ? "整单一口价"
        : "转卖售价";

  list.innerHTML = state.items
    .map((item, idx) => {
      const cycleObj = CYCLES.find((c) => c.id === item.cycle) || CYCLES[3];
      const extraCycle = !cycleObj.main;
      const expLabel = getRelativeDateLabel(parseExpiryDate(item.expiryDate, item.expiryTime, item.useTime));
      const summary = [
        item.name || `VPS #${idx + 1}`,
        cycleObj.label,
        item.price ? `${CURRENCIES[item.currency]?.symbol || ""}${item.price}` : "未填价格",
      ].join(" · ");

      const cycleBtns = CYCLES.filter((c) => c.main)
        .map(
          (c) =>
            `<button type="button" class="seg-btn ${item.cycle === c.id ? "is-active" : ""}" data-cycle="${c.id}" data-id="${item.id}">${c.label}</button>`
        )
        .join("");

      const moreOpts = CYCLES.filter((c) => !c.main)
        .map((c) => `<option value="${c.id}" ${item.cycle === c.id ? "selected" : ""}>${c.label}</option>`)
        .join("");

      const traitBtns = PRESET_TRAITS.map(
        (tr) =>
          `<button type="button" class="chip ${item.traits.includes(tr) ? "is-active" : ""}" data-trait="${tr}" data-id="${item.id}">${tr}</button>`
      ).join("");

      const customTraits = item.traits.filter((t) => !PRESET_TRAITS.includes(t));
      const customTraitChips = customTraits
        .map(
          (tr) =>
            `<button type="button" class="chip is-active" data-trait="${tr}" data-id="${item.id}">${tr} ×</button>`
        )
        .join("");

      const suggestionChips =
        idx === 0 && !item.name
          ? `<div class="preset-row" style="margin-top:4px;">${NAME_SUGGESTIONS.map((s) => `<button type="button" class="chip" data-suggest="${s}" data-id="${item.id}">${s}</button>`).join("")}</div>`
          : "";

      const eachPriceField =
        multi && state.saleMode === "each"
          ? `<div class="field">
              <label class="field-label">单台售价（${CURRENCIES[state.targetCurrency]?.code}）</label>
              <input type="number" step="any" class="input-box mono" data-field="resalePrice" data-id="${item.id}" value="${item.resalePrice}" placeholder="这台打算卖多少" />
            </div>`
          : "";

      return `
        <article class="vps-item ${item.collapsed ? "is-collapsed" : ""}" data-card-id="${item.id}">
          ${multi ? `
            <div class="vps-item-head" data-toggle-collapse="${item.id}">
              <div class="vps-item-title">
                <span class="vps-index">${idx + 1}</span>
                <span>${item.name || `VPS #${idx + 1}`}</span>
                <span class="vps-item-summary">${item.collapsed ? summary : cycleObj.label}</span>
              </div>
              <div class="vps-item-actions">
                <button type="button" class="text-btn muted" data-dup="${item.id}" title="复制这台">复制</button>
                <button type="button" class="text-btn danger" data-del="${item.id}" title="删除这台">删除</button>
                <svg class="chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </div>
          ` : ""}
          <div class="collapsible">
            <div class="collapsible-inner">
              <div class="vps-item-body">
                <!-- Name -->
                <div class="field">
                  <div class="field-label-row">
                    <label class="field-label" for="name-${item.id}">备注名 <span class="field-opt">可选</span></label>
                  </div>
                  <input id="name-${item.id}" type="text" class="input-box" data-field="name" data-id="${item.id}" value="${item.name}" placeholder="例如 搬瓦工 CN2 GIA" />
                  ${suggestionChips}
                </div>

                <!-- Billing Cycle -->
                <div class="field">
                  <span class="field-label">计费周期</span>
                  <div style="display:flex;gap:8px;align-items:center;">
                    <div class="seg-group" style="flex:1;">${cycleBtns}</div>
                    <select class="select-box" data-morecycle="${item.id}" aria-label="更多周期" style="height:38px;font-size:12.5px;border-color:${extraCycle ? "var(--primary)" : "var(--input)"};">
                      <option value="">更多</option>
                      ${moreOpts}
                    </select>
                  </div>
                </div>

                <!-- Price + Expiry Row -->
                <div class="field-row-2">
                  <div class="field">
                    <div class="field-label-row">
                      <label class="field-label" for="price-${item.id}">购买价格</label>
                      <span class="field-hint" data-fx-hint="${item.id}"></span>
                    </div>
                    <div class="input-group">
                      <input id="price-${item.id}" type="number" step="any" min="0" class="input-box mono" data-field="price" data-id="${item.id}" value="${item.price}" placeholder="例如 49.99" />
                      <select class="select-box" data-field="currency" data-id="${item.id}" style="width:118px;">
                        ${currencyOptionsHTML(item.currency)}
                      </select>
                    </div>
                  </div>

                  <div class="field date-anchor">
                    <div class="field-label-row">
                      <label class="field-label" for="exp-${item.id}">${item.inputMode === "days" ? "剩余天数" : "到期日期"}</label>
                      <div style="display:flex;align-items:center;gap:8px;">
                        ${item.inputMode === "date" ? `
                          <label class="mini-switch" title="精确到时分">
                            <input type="checkbox" data-usetime="${item.id}" ${item.useTime ? "checked" : ""}/>
                            <span class="switch-track"></span>
                            <span>时分</span>
                          </label>
                        ` : ""}
                        <button type="button" class="text-btn" style="padding:0 3px;font-size:11.5px;" data-inputmode="${item.id}">
                          ${item.inputMode === "days" ? "⇄ 按日期填" : "⇄ 按天数填"}
                        </button>
                      </div>
                    </div>
                    ${item.inputMode === "days" ? `
                      <input id="exp-${item.id}" type="number" min="0" step="1" class="input-box mono" data-field="remainingDays" data-id="${item.id}" value="${item.remainingDays}" placeholder="例如 212" />
                    ` : `
                      <div class="input-group">
                        <input id="exp-${item.id}" type="date" class="input-box mono" data-field="expiryDate" data-id="${item.id}" value="${item.expiryDate}" />
                        ${item.useTime ? `<input type="time" class="input-box mono" data-field="expiryTime" data-id="${item.id}" value="${item.expiryTime}" style="width:108px;" />` : ""}
                        <button type="button" class="icon-btn" style="width:40px;height:40px;flex-shrink:0;" data-opencal="${item.id}" aria-label="打开日历">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        </button>
                      </div>
                      <div class="cal-popover float-panel ${openCalId === item.id ? "is-open" : ""}" data-calpop="${item.id}">
                        ${openCalId === item.id ? buildCalendarHTML(item) : ""}
                      </div>
                    `}
                    <div class="field-hint" data-rel-hint="${item.id}">${item.inputMode === "date" ? expLabel : `约占 ${cycleObj.label} ${(Math.min(1, (parseFloat(item.remainingDays) || 0) / cycleObj.days) * 100).toFixed(1)}%`}</div>
                  </div>
                </div>

                ${eachPriceField}

                <!-- Specs Expandable Drawer -->
                <div class="${item.specsOpen ? "" : "is-collapsed"}">
                  <button type="button" class="specs-toggle" data-togglespecs="${item.id}">
                    <span>机器配置 <span class="field-opt">可选 · 用于交易帖和卡片 (${item.traits.length}/6 标签)</span></span>
                    <svg class="chevron" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div class="collapsible">
                    <div class="collapsible-inner">
                      <div class="specs-grid">
                        <div class="spec-field"><label>CPU</label><input class="input-box mono" data-spec="cpu" data-id="${item.id}" value="${item.specs.cpu}" placeholder="1 核"/></div>
                        <div class="spec-field"><label>内存</label><input class="input-box mono" data-spec="ram" data-id="${item.id}" value="${item.specs.ram}" placeholder="1GB"/></div>
                        <div class="spec-field"><label>硬盘</label><input class="input-box mono" data-spec="disk" data-id="${item.id}" value="${item.specs.disk}" placeholder="20GB"/></div>
                        <div class="spec-field"><label>带宽</label><input class="input-box mono" data-spec="bw" data-id="${item.id}" value="${item.specs.bw}" placeholder="2.5G"/></div>
                        <div class="spec-field"><label>流量</label><input class="input-box mono" data-spec="traffic" data-id="${item.id}" value="${item.specs.traffic}" placeholder="1TB"/></div>
                      </div>
                      <div class="trait-row">
                        ${traitBtns}
                        ${customTraitChips}
                        <button type="button" class="chip" data-addtrait="${item.id}">+ 自定义</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  bindFormEvents();
  $$('[data-field="currency"]', list).forEach((sel) => enhanceGlassSelect(sel, { searchable: true, hideName: true, minWidth: 214 }));
  $$('[data-morecycle]', list).forEach((sel) => enhanceGlassSelect(sel, { searchable: false, skipEmptyOption: true, minWidth: 120, compact: true }));
  updateFxUI();
}

function bindFormEvents() {
  const list = $("#vpsList");

  // Text/number inputs: update calculations WITHOUT re-rendering inputs (preserves focus!)
  $$("[data-field]", list).forEach((el) => {
    const evt = el.tagName === "SELECT" || el.type === "date" || el.type === "time" ? "change" : "input";
    el.addEventListener(evt, (e) => {
      const item = state.items.find((x) => x.id === el.dataset.id);
      if (!item) return;
      item[el.dataset.field] = e.target.value;
      if (el.dataset.field === "expiryDate" || el.dataset.field === "expiryTime" || el.dataset.field === "remainingDays") {
        const hint = $(`[data-rel-hint="${item.id}"]`, list);
        if (hint) {
          hint.textContent =
            item.inputMode === "date"
              ? getRelativeDateLabel(parseExpiryDate(item.expiryDate, item.expiryTime, item.useTime))
              : `按 ${item.remainingDays || 0} 天估算`;
        }
      }
      if (el.dataset.field === "currency") updateFxUI();
      updateReceipt();
      syncURL();
    });
  });

  $$("[data-spec]", list).forEach((el) => {
    el.addEventListener("input", (e) => {
      const item = state.items.find((x) => x.id === el.dataset.id);
      if (!item) return;
      item.specs[el.dataset.spec] = e.target.value;
      syncURL();
    });
  });

  $$("[data-suggest]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.id);
      if (!item) return;
      item.name = btn.dataset.suggest;
      renderFormList();
      updateReceipt();
      syncURL();
    });
  });

  $$("[data-cycle]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.id);
      if (!item) return;
      item.cycle = btn.dataset.cycle;
      renderFormList();
      updateReceipt();
      syncURL();
    });
  });

  $$("[data-morecycle]", list).forEach((sel) => {
    sel.addEventListener("change", () => {
      if (!sel.value) return;
      const item = state.items.find((x) => x.id === sel.dataset.morecycle);
      if (!item) return;
      item.cycle = sel.value;
      renderFormList();
      updateReceipt();
      syncURL();
    });
  });

  $$("[data-usetime]", list).forEach((chk) => {
    chk.addEventListener("change", () => {
      const item = state.items.find((x) => x.id === chk.dataset.usetime);
      if (!item) return;
      item.useTime = chk.checked;
      renderFormList();
      updateReceipt();
    });
  });

  $$("[data-inputmode]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.inputmode);
      if (!item) return;
      item.inputMode = item.inputMode === "date" ? "days" : "date";
      renderFormList();
      updateReceipt();
    });
  });

  $$("[data-togglespecs]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.togglespecs);
      if (!item) return;
      item.specsOpen = !item.specsOpen;
      renderFormList();
    });
  });

  $$("[data-trait]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.id);
      if (!item) return;
      const tr = btn.dataset.trait;
      if (item.traits.includes(tr)) {
        item.traits = item.traits.filter((t) => t !== tr);
      } else {
        if (item.traits.length >= 6) return showToast("最多选择 6 个配置标签", "!");
        item.traits.push(tr);
      }
      renderFormList();
      syncURL();
    });
  });

  $$("[data-addtrait]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.items.find((x) => x.id === btn.dataset.addtrait);
      if (!item) return;
      if (item.traits.length >= 6) return showToast("最多选择 6 个配置标签", "!");
      const val = window.prompt("输入自定义标签（如：家宽 IP、可改邮）");
      if (val && val.trim()) {
        item.traits.push(val.trim().slice(0, 12));
        renderFormList();
        syncURL();
      }
    });
  });

  $$("[data-toggle-collapse]", list).forEach((head) => {
    head.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const item = state.items.find((x) => x.id === head.dataset.toggleCollapse);
      if (!item) return;
      item.collapsed = !item.collapsed;
      renderFormList();
    });
  });

  $$("[data-dup]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = state.items.find((x) => x.id === btn.dataset.dup);
      if (!src) return;
      state.items.push({
        ...src,
        id: `vps-${nextId++}`,
        name: src.name ? `${src.name} (副本)` : "",
        specs: { ...src.specs },
        traits: [...src.traits],
        collapsed: false,
      });
      renderFormList();
      updateReceipt();
      showToast("已复制一台机器配置");
    });
  });

  $$("[data-del]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.items.length <= 1) return;
      state.items = state.items.filter((x) => x.id !== btn.dataset.del);
      renderFormList();
      updateReceipt();
      syncURL();
    });
  });

  // Frosted Glass Body-Portaled Calendar Trigger
  $$("[data-opencal]", list).forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.opencal;
      const item = state.items.find((x) => x.id === id);
      if (!item) return;
      openGlassCalendar(
        btn,
        item.expiryDate,
        (dt) => getRelativeDateLabel(dt),
        (pickedISO) => {
          item.expiryDate = pickedISO;
          renderFormList();
          updateReceipt();
          syncURL();
        }
      );
    });
  });
}

// --- Receipt Card Rendering (Empty & Calculated States) ---
function renderTipBox(tips) {
  const idx = state.tipIndex % tips.length;
  const tip = tips[idx];
  const dots = tips
    .map((_, i) => `<button type="button" class="tip-dot ${i === idx ? "is-active" : ""}" data-tipidx="${i}" aria-label="提示 ${i + 1}"></button>`)
    .join("");
  return `
    <div class="tip-box">
      <div class="tip-content">
        <span style="color:var(--primary);font-size:15px;">✦</span>
        <div><strong>${tip.t}</strong><span>${tip.d}</span></div>
      </div>
      <div class="tip-dots">${dots}</div>
    </div>
  `;
}


let isLayoutReady = false;
function transitionWorkspaceLayout(nextEmpty) {
  const grid = $("#workspaceGrid");
  const resale = $("#resaleSection");
  const receiptCol = $(".receipt-col");
  const banner = $("#storyBanner");
  if (!grid || !resale) return;
  const prevEmpty = grid.classList.contains("is-empty");
  if (!isLayoutReady) {
    grid.classList.toggle("is-empty", nextEmpty);
    return;
  }
  if (prevEmpty === nextEmpty) return;

  const skipAnim =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    window.innerWidth <= 960 ||
    typeof resale.animate !== "function";

  if (skipAnim) {
    grid.classList.toggle("is-empty", nextEmpty);
    return;
  }

  // Cancel any in-flight layout transitions
  resale.getAnimations().forEach((a) => a.cancel());
  banner?.getAnimations().forEach((a) => a.cancel());
  receiptCol?.getAnimations().forEach((a) => a.cancel());

  // FIRST
  const firstResale = resale.getBoundingClientRect();
  const firstBanner = banner?.getBoundingClientRect();

  // Toggle grid state -> LAST
  grid.classList.toggle("is-empty", nextEmpty);
  const lastResale = resale.getBoundingClientRect();
  const lastBanner = banner?.getBoundingClientRect();

  const dx = firstResale.left - lastResale.left;
  const dy = firstResale.top - lastResale.top;
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  const duration = 560;

  // PLAY: animate true width so typography inside 02 never distorts/squishes!
  resale.classList.add("is-morphing");
  const anim = resale.animate(
    [
      { width: `${firstResale.width}px`, transform: `translate(${dx}px, ${dy}px)` },
      { width: `${lastResale.width}px`, transform: "translate(0px, 0px)" },
    ],
    { duration, easing }
  );
  anim.onfinish = () => resale.classList.remove("is-morphing");
  anim.oncancel = () => resale.classList.remove("is-morphing");

  // Slide full-width factory banner smoothly if row height shifted
  if (banner && firstBanner && lastBanner) {
    const dyBanner = firstBanner.top - lastBanner.top;
    if (Math.abs(dyBanner) > 1) {
      banner.animate(
        [{ transform: `translateY(${dyBanner}px)` }, { transform: "translateY(0px)" }],
        { duration, easing }
      );
    }
  }
}

function updateReceipt() {
  const card = $("#receiptCard");
  const calc = calculateBundle(state, state.rates);

  // Update formula readout under resale input
  const formulaHint = $("#resaleFormulaHint");
  if (calc.empty) {
    formulaHint.textContent = "填入价格与到期日后自动计算溢折价";
  } else if (state.priceInputMode === "premium" && state.premiumInput !== "" && calc.resalePrice !== null) {
    const premAmt = calc.resalePrice - calc.totalRemainingTarget;
    formulaHint.textContent = `总价 ${formatMoney(calc.resalePrice, state.targetCurrency)} = 剩余 ${formatMoney(calc.totalRemainingTarget, state.targetCurrency)} ${premAmt >= 0 ? "+" : ""}${formatMoney(premAmt, state.targetCurrency)}`;
  } else if (calc.resalePrice !== null) {
    formulaHint.textContent = `较剩余价值 ${formatMoney(calc.premium, state.targetCurrency, true)} (${calc.premiumPct >= 0 ? "+" : ""}${calc.premiumPct.toFixed(2)}%)`;
  } else {
    formulaHint.textContent = "留空仅计算剩余价值";
  }

  transitionWorkspaceLayout(calc.empty);

  // Empty State Receipt
  if (calc.empty) {
    state.wasEmpty = true;
    state.lastVerdict = null;
    heroRoller = null;
    card.innerHTML = `
      <div class="receipt-header">
        <span class="receipt-label">实时估值</span>
        <span class="status-tag mid">等待输入</span>
      </div>
      ${renderEmptySceneSVG()}
      <div class="empty-paper">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div style="display:flex;flex-direction:column;gap:8px;width:62%;">
            <div class="skel-line" style="height:18px;width:85%;"></div>
            <div class="skel-line" style="width:60%;"></div>
          </div>
          <div class="ep-stamp-mini" style="width:46px;height:46px;border:2px solid var(--stamp-red);border-radius:50%;display:grid;place-items:center;color:var(--stamp-red);font-family:var(--font-stamp);font-size:13px;font-weight:700;">待盖章</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="skel-line" style="width:100%;height:7px;"></div>
          <div style="display:flex;gap:10px;">
            <div class="skel-line" style="flex:1;height:12px;"></div>
            <div class="skel-line" style="flex:1;height:12px;"></div>
          </div>
        </div>
      </div>
      <div style="margin-top:16px;">${renderTipBox(TIPS_EMPTY)}</div>
      <div class="action-row">
        <button class="btn-primary" id="fillDemoBtn">
          <span class="wand-icon">🍊</span>
          <span>填入示例看看</span>
        </button>
        <button class="btn-ghost" id="resetBtn">重置</button>
      </div>
    `;
    bindReceiptActions(card, calc);
    $("#citrusGaugeWrap", card)?.addEventListener("click", (ev) => {
      const g = ev.currentTarget;
      g.classList.remove("is-squeezed");
      void g.offsetWidth;
      g.classList.add("is-squeezed");
      spawnJuiceBurst(ev.clientX, ev.clientY, 10);
    });
    return;
  }

  // Transition Empty -> Calculated (Deal-In + Printing Edge!)
  const isFreshDeal = state.wasEmpty;
  state.wasEmpty = false;
  if (isFreshDeal) {
    state.calcCount += 1;
    $("#statCalcCount").textContent = state.calcCount.toLocaleString("en-US");
    trackEvent("calc");
  }

  const tierLabel = calc.isMultiCycle ? `跨 ${calc.avgRatio.toFixed(1)} 周期` : (calc.tier === "high" ? "剩余充足" : calc.tier === "mid" ? "剩余适中" : "即将到期");
  const tierColor = calc.tier === "high" ? "var(--tier-high)" : calc.tier === "mid" ? "var(--tier-mid)" : "var(--tier-low)";
  const circum = 2 * Math.PI * 32;
  const dashOffset = circum * (1 - Math.max(0, Math.min(1, calc.avgRatio)));
  const meta = CURRENCIES[state.targetCurrency] || CURRENCIES.CNY;
  const parts = splitMoneyParts(calc.totalRemainingTarget, meta.decimals);
  const verdictChanged = calc.verdict !== state.lastVerdict;
  state.lastVerdict = calc.verdict;

  // Build calculated DOM once if switching from empty or structural change
  const needsFullRebuild = !$("#heroRollerEl", card) || isFreshDeal;
  if (needsFullRebuild) {
    card.innerHTML = `
      <div class="receipt-edge ${isFreshDeal ? "printing" : ""}" id="receiptEdge"></div>
      <div class="receipt-header">
        <span class="receipt-label">实时估值</span>
        <span class="status-tag ${calc.tier}" id="tierTag">${tierLabel}</span>
      </div>
      <div class="receipt-hero">
        <div style="min-width:0;">
          <div class="hero-amount mono" id="heroRollerEl"></div>
          <div class="hero-sub" id="heroSubEl"></div>
        </div>
        <div class="citrus-gauge-wrap" id="citrusGaugeWrap" title="点一下捏一捏橘瓣">
          ${renderCitrusGaugeSVG(calc.avgRatio, calc.tier)}
        </div>
      </div>

      <div class="usage-bar-track">
        <div class="juice-bar-fill" id="usageBarEl" style="width:0%;"></div>
      </div>
      <div class="usage-meta">
        <span id="elapsedMetaEl"></span>
        <span id="remainMetaEl"></span>
      </div>

      <div class="breakdown-grid">
        <div class="breakdown-cell"><div class="k">购买原价</div><div class="v" id="bdOrig"></div></div>
        <div class="breakdown-cell"><div class="k">到期日期</div><div class="v" id="bdExp"></div></div>
        <div class="breakdown-cell"><div class="k">日均成本</div><div class="v" id="bdDaily"></div></div>
        <div class="breakdown-cell"><div class="k">剩余 / 总时长</div><div class="v" id="bdDays"></div></div>
      </div>

      <div class="receipt-vps-list" id="receiptVpsList" style="display:none;"></div>

      <div class="ticket-divider"></div>

      <div class="resale-block" id="resaleBlock"></div>

      <div id="missingPromptWrap"></div>
      <div id="tipBoxWrap"></div>

      <div class="action-row">
        <button class="btn-primary" id="openCardBtn">
          <span>🍊</span>
          <span id="openCardLabel">生成交易卡片</span>
        </button>
        <button class="btn-ghost" id="resetBtn">重置</button>
      </div>
    `;
    heroRoller = new RollingNumber($("#heroRollerEl", card), { prefix: `${parts.sign}${meta.symbol}`, decimals: meta.decimals });

    if (isFreshDeal) {
      card.removeAttribute("data-deal");
      void card.offsetWidth;
      card.setAttribute("data-deal", "1");
    }
    bindReceiptActions(card, calc);
    $("#citrusGaugeWrap", card)?.addEventListener("click", (ev) => {
      const g = ev.currentTarget;
      g.classList.remove("is-squeezed");
      void g.offsetWidth;
      g.classList.add("is-squeezed");
      spawnJuiceBurst(ev.clientX, ev.clientY, 10);
    });
  } else {
    // Subtle pulse feedback on value edits
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
  }

  // Update live rolling numbers & visuals smoothly
  heroRoller.set(parts.text, { prefix: `${parts.sign}${meta.symbol}`, animate: true });
  const first = calc.validItems[0];
  const origHint =
    calc.validItems.length === 1 && first.item.currency !== state.targetCurrency
      ? ` · 原币 ${formatMoney(first.remainingOriginal, first.item.currency)}`
      : "";
  $("#heroSubEl", card).textContent = `占总价 ${calc.avgPercent.toFixed(2)}%${origHint}`;
  const tag = $("#tierTag", card);
  tag.className = `status-tag ${calc.tier}`;
  tag.textContent = tierLabel;

  requestAnimationFrame(() => {
    const gaugeWrap = $("#citrusGaugeWrap", card);
    if (gaugeWrap) {
      gaugeWrap.innerHTML = renderCitrusGaugeSVG(calc.avgRatio, calc.tier);
    }
    const bar = $("#usageBarEl", card);
    if (bar) {
      bar.style.backgroundColor = tierColor;
      bar.style.width = `${Math.max(2, Math.min(100, calc.avgPercent)).toFixed(1)}%`;
    }
  });
  $("#elapsedMetaEl", card).textContent = calc.extraDaysSum > 0.5 ? `含超期 +${Math.round(calc.extraDaysSum)} 天` : `已用 ${Math.round(calc.elapsedDaysSum)} 天`;
  $("#remainMetaEl", card).textContent = `剩余 ${Math.round(calc.remainingDaysSum)} 天`;

  $("#bdOrig", card).textContent = formatMoney(calc.totalOriginalTarget, state.targetCurrency);
  $("#bdExp", card).textContent = formatDateISO(calc.primaryExpiry);
  $("#bdDaily", card).textContent = `${formatMoney(calc.totalDailyTarget, state.targetCurrency)} / 天`;
  $("#bdDays", card).textContent = `${Math.round(calc.remainingDaysSum)} / ${calc.totalDaysSum} 天`;

  // Multi-server rows inside receipt
  const vList = $("#receiptVpsList", card);
  if (calc.results.length > 1) {
    vList.style.display = "flex";
    vList.innerHTML = calc.results
      .map((r, i) =>
        r.valid
          ? `<div class="receipt-vps-row">
              <span>${r.item.name || `VPS #${i + 1}`} <small style="color:var(--muted-foreground);">剩 ${Math.round(r.remainingDays)}/${r.totalDays}天</small></span>
              <strong class="mono">${formatMoney(r.remainingTarget, state.targetCurrency)}</strong>
              <span class="receipt-vps-bar" style="width:${Math.min(100, r.percent).toFixed(1)}%;"></span>
            </div>`
          : `<div class="receipt-vps-row" style="opacity:0.65;">
              <span>${r.item.name || `VPS #${i + 1}`}</span>
              <span style="color:var(--flat);">待填${r.missing}</span>
            </div>`
      )
      .join("");
  } else {
    vList.style.display = "none";
  }

  // Resale & Dynamic Rubber Stamp
  const rb = $("#resaleBlock", card);
  if (calc.resalePrice !== null) {
    const deltaCls = calc.verdict === "profit" ? "is-profit" : calc.verdict === "discount" ? "is-discount" : "is-flat";
    const deltaWord = calc.verdict === "profit" ? "溢价" : calc.verdict === "discount" ? "折价" : "平价";
    const sparkColor = calc.verdict === "profit" ? "var(--stamp-red)" : calc.verdict === "discount" ? "var(--stamp-green)" : "var(--stamp-amber)";
    const todayDot = formatDateISO(new Date()).replace(/-/g, ".");
    const shouldSlam = isFreshDeal || verdictChanged;

    rb.innerHTML = `
      <div class="stamp-float stamp-wrap ${shouldSlam ? "stamp-in" : ""}" id="receiptStamp" title="点击重盖印章" style="transform:rotate(-14deg);">
        ${renderStampSVG(calc.verdict, formatMoney(calc.premium, state.targetCurrency, true), todayDot)}
        ${renderSparkDots(sparkColor)}
      </div>
      <div class="resale-row">
        <span class="label">${calc.results.length > 1 ? "整单售价" : "转卖售价"}</span>
        <span class="val">${formatMoney(calc.resalePrice, state.targetCurrency)}</span>
      </div>
      <div class="resale-row">
        <span class="label">剩余价值</span>
        <span class="val">${formatMoney(calc.totalRemainingTarget, state.targetCurrency)}</span>
      </div>
      <div class="resale-delta ${deltaCls}">
        <span style="font-size:13px;font-weight:700;">${deltaWord}</span>
        <span class="val">${formatMoney(calc.premium, state.targetCurrency, true)} <small style="font-size:12px;">${calc.premiumPct >= 0 ? "+" : ""}${calc.premiumPct.toFixed(2)}%</small></span>
      </div>
    `;
    const stampEl = $("#receiptStamp", rb);
    const burst = () => {
      stampEl.classList.remove("stamp-in");
      const sp = $(".sparks", stampEl);
      sp?.classList.remove("burst");
      void stampEl.offsetWidth;
      stampEl.classList.add("stamp-in");
      sp?.classList.add("burst");
      const r = stampEl.getBoundingClientRect();
      spawnJuiceBurst(r.left + r.width/2, r.top + r.height/2, 8);
    };
    if (shouldSlam) requestAnimationFrame(() => $(".sparks", stampEl)?.classList.add("burst"));
    stampEl.addEventListener("click", burst);
  } else {
    rb.innerHTML = `
      <div class="resale-row">
        <span class="label">转卖售价</span>
        <span style="font-size:12px;color:var(--muted-foreground);">在左侧填入售价即可盖章判定溢折价</span>
      </div>
      <div class="resale-row">
        <span class="label">参考溢价区间</span>
        <span class="val" style="color:var(--primary);">${formatMoney(calc.totalRemainingTarget * 0.9, state.targetCurrency)} – ${formatMoney(calc.totalRemainingTarget * 1.15, state.targetCurrency)}</span>
      </div>
    `;
  }

  // Missing prompt with jump & shake highlight
  const mw = $("#missingPromptWrap", card);
  if (calc.missingItems.length > 0) {
    const firstMiss = calc.missingItems[0];
    const missIdx = state.items.indexOf(firstMiss.item) + 1;
    mw.innerHTML = `
      <div class="missing-bar">
        <span>第 ${missIdx} 台还差${firstMiss.missing}</span>
        <button type="button" class="text-btn" data-jump-id="${firstMiss.item.id}" style="padding:0;font-size:12px;">去填写 →</button>
      </div>
    `;
    $("[data-jump-id]", mw).addEventListener("click", () => {
      const targetEl = $(`[data-card-id="${firstMiss.item.id}"]`);
      if (targetEl) {
        firstMiss.item.collapsed = false;
        renderFormList();
        const refreshed = $(`[data-card-id="${firstMiss.item.id}"]`);
        refreshed?.scrollIntoView({ behavior: "smooth", block: "center" });
        refreshed?.classList.add("shake-focus");
        setTimeout(() => refreshed?.classList.remove("shake-focus"), 980);
      }
    });
  } else {
    mw.innerHTML = "";
  }

  $("#openCardLabel", card).textContent = calc.validItems.length > 1 ? `生成 ${calc.validItems.length} 台卡片` : "生成交易卡片";
  $("#tipBoxWrap", card).innerHTML = renderTipBox(TIPS_CALC);
  $$("[data-tipidx]", card).forEach((d) => {
    d.addEventListener("click", () => {
      state.tipIndex = Number(d.dataset.tipidx);
      $("#tipBoxWrap", card).innerHTML = renderTipBox(TIPS_CALC);
    });
  });
}

function bindReceiptActions(card, calc) {
  $("#fillDemoBtn", card)?.addEventListener("click", (ev) => {
    spawnJuiceBurst(ev.clientX || window.innerWidth * 0.72, ev.clientY || 480, 12);
    state.items = [
      makeItem({
        name: "搬瓦工 CN2 GIA",
        cycle: "annual",
        price: "49.99",
        currency: "USD",
        expiryDate: formatDateISO(addDays(new Date(), 212)),
        specs: { cpu: "1", ram: "1GB", disk: "20GB", bw: "2.5G", traffic: "1TB" },
        traits: ["CN2 GIA", "三网优化", "传家宝"],
        specsOpen: false,
      }),
    ];
    state.priceInputMode = "total";
    state.resaleTotal = "349";
    $("#resaleValueInput").value = "349";
    renderFormList();
    updateReceipt();
    syncURL();
    showToast("已填入搬瓦工 CN2 GIA 示例");
  });

  $("#resetBtn", card)?.addEventListener("click", () => {
    state.items = [makeItem()];
    state.resaleTotal = "";
    state.premiumInput = "";
    $("#resaleValueInput").value = "";
    state.saleMode = "bundle";
    state.priceInputMode = "total";
    state.useCustomRate = false;
    $("#customFxRow").style.display = "none";
    renderFormList();
    updateReceipt();
    syncURL();
    showToast("已重置全部参数", "↺");
  });

  $("#openCardBtn", card)?.addEventListener("click", () => openCardModal());

  $$("[data-tipidx]", card).forEach((d) => {
    d.addEventListener("click", () => {
      state.tipIndex = Number(d.dataset.tipidx);
      updateReceipt();
    });
  });
}

// --- Trade Card Studio Modal ---
function getLiveCardUrl() {
  const origin = /^https?:$/i.test(window.location.protocol) && window.location.origin && window.location.origin !== "null"
    ? window.location.origin
    : "";
  return buildCardUrl(origin, state, {
    themeId: state.cardTheme,
    note: state.cardNote,
    liveMode: state.cardLive,
    showSpecs: state.cardSpecs,
  });
}

function renderCardPreview(opts = {}) {
  const calc = calculateBundle(state, state.rates);
  if (calc.empty) return "";
  const svg = generateCardSVG(calc, state, {
    themeId: state.cardTheme,
    note: state.cardNote,
    liveMode: state.cardLive,
    showSpecs: state.cardSpecs,
    staticExport: opts.staticExport === true,
  });
  if (!opts.staticExport) {
    const tilt = $("#cardTilt");
    tilt.innerHTML = svg;
    const hint = $("#cardLiveHint");
    if (hint) {
      hint.innerHTML = state.cardLive
        ? `使用 <code>/card.svg</code> 动态直链发帖，每天自动重算剩余天数与金额`
        : `已锁定今日日期（${formatDateISO(new Date())}）生成快照，数值不会随时间变动`;
    }
    const embedUrl = getLiveCardUrl();
    $("#postTextarea").value = buildListingPost(calc, state, state.postFormat, state.cardNote, embedUrl, state.cardLive);
  }
  return svg;
}

function openCardModal() {
  const calc = calculateBundle(state, state.rates);
  if (calc.empty) return showToast("请先填写价格与到期日期", "!");
  state.cardCount += 1;
  $("#statCardCount").textContent = state.cardCount.toLocaleString("en-US");
  trackEvent("card", { theme: state.cardTheme });
  $("#cardModal").classList.add("is-open");
  renderCardSwatches();
  renderCardPreview();
}

function renderCardSwatches() {
  const box = $("#themeSwatches");
  box.innerHTML = CARD_THEMES.map(
    (t) =>
      `<button type="button" class="theme-swatch ${state.cardTheme === t.id ? "is-active" : ""}" data-theme="${t.id}">
        <span class="swatch-dot" style="background:${t.dot};"></span>
        <span>${t.name}</span>
      </button>`
  ).join("");
  $$("[data-theme]", box).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cardTheme = btn.dataset.theme;
      renderCardSwatches();
      renderCardPreview();
    });
  });
}

// --- Split Bill Calculator ---
function renderSplitView() {
  const list = $("#memberList");
  list.innerHTML = state.members
    .map(
      (m, i) => `
      <div class="member-row">
        <input class="input-box" data-mname="${m.id}" value="${m.name}" placeholder="车友名称" />
        <input type="number" min="0" step="0.5" class="input-box mono" data-mshare="${m.id}" value="${m.share}" ${state.splitMode === "equal" ? "disabled style='opacity:0.45'" : ""} title="份额权重"/>
        <button class="icon-btn" data-mdel="${m.id}" aria-label="移除车友" style="color:var(--loss);">×</button>
      </div>`
    )
    .join("");

  $$("[data-mname]", list).forEach((inp) => {
    inp.addEventListener("input", () => {
      const m = state.members.find((x) => x.id === Number(inp.dataset.mname));
      if (m) m.name = inp.value;
      updateSplitResults();
    });
  });
  $$("[data-mshare]", list).forEach((inp) => {
    inp.addEventListener("input", () => {
      const m = state.members.find((x) => x.id === Number(inp.dataset.mshare));
      if (m) m.share = inp.value;
      updateSplitResults();
    });
  });
  $$("[data-mdel]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.members.length <= 2) return showToast("至少保留 2 位车友", "!");
      state.members = state.members.filter((x) => x.id !== Number(btn.dataset.mdel));
      renderSplitView();
      updateSplitResults();
    });
  });

  updateSplitResults();
}

function updateSplitResults() {
  const shares = buildSplitShares(state.splitTotal, state.splitMode, state.members);
  const meta = CURRENCIES[state.targetCurrency] || CURRENCIES.CNY;
  const firstAmt = shares[0]?.amount || 0;
  if (!splitRoller) {
    splitRoller = new RollingNumber($("#splitPerHead"), { prefix: meta.symbol, suffix: state.splitMode === "equal" ? "/ 人" : "首人" });
  }
  splitRoller.set(splitMoneyParts(firstAmt, 2).text, {
    prefix: meta.symbol,
    suffix: state.splitMode === "equal" ? "/ 人" : "起",
  });

  const pieEl = $("#splitCitrusPie");
  if (pieEl) pieEl.innerHTML = renderSplitCitrusSVG(shares, MEMBER_COLORS);
  $("#splitBar").innerHTML = shares
    .map(
      (s, i) =>
        `<div class="split-bar-seg" style="flex:${Math.max(0.05, s.ratio)};background:${MEMBER_COLORS[i % MEMBER_COLORS.length]};" title="${s.name}: ${s.ratio.toFixed(1)}%"></div>`
    )
    .join("");

  $("#splitResultList").innerHTML = shares
    .map(
      (s, i) =>
        `<div class="split-result-row">
          <span style="display:flex;align-items:center;gap:8px;">
            <span style="width:9px;height:9px;border-radius:50%;background:${MEMBER_COLORS[i % MEMBER_COLORS.length]};"></span>
            ${s.name}
            <small style="color:var(--muted-foreground);">${s.ratio.toFixed(1)}%</small>
          </span>
          <strong class="mono">${meta.symbol}${s.amount.toFixed(2)}</strong>
        </div>`
    )
    .join("");
}

// --- Static Lower Sections (Guides, Mega Dropdown, FAQ Tickets) ---
function initStaticSections() {
  $("#handoverArt").innerHTML = renderHandoverSVG();
  $("#storyBanner")?.addEventListener("click", (e) => spawnJuiceBurst(e.clientX, e.clientY, 12));
  $("#balanceArt").innerHTML = renderBalanceScaleSVG();

  // Guide Strip
  const mainFour = [
    GUIDES.find((g) => g.id === "pricing"),
    GUIDES.find((g) => g.id === "scam"),
    GUIDES.find((g) => g.id === "routes"),
    GUIDES.find((g) => g.id === "split-guide"),
  ];
  $("#guideGrid").innerHTML = mainFour
    .map(
      (g) => `
      <button type="button" class="guide-tile surface" data-guideid="${g.id}">
        ${renderGuideIcon(g.iconKey)}
        <h3>${g.title}</h3>
        <p>${g.short}</p>
      </button>`
    )
    .join("");
  $$("[data-guideid]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.guideid === "split-guide") {
        switchTab("split");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        openGuideDrawer(btn.dataset.guideid);
      }
    });
  });

  // Mega Dropdown Columns
  const renderMegaItem = (g) => `<button type="button" class="mega-link" data-megaguide="${g.id}">${g.title}</button>`;
  $("#megaColLeft").innerHTML = GUIDES.filter((g) => g.col === "left").map(renderMegaItem).join("");
  $("#megaColRight").innerHTML = GUIDES.filter((g) => g.col === "right").map(renderMegaItem).join("");

  const setMegaPreview = (g) => {
    $("#megaPreview").innerHTML = `
      ${renderGuideIcon(g.iconKey)}
      <h4>${g.title}</h4>
      <div class="mega-preview-meta">${g.time}阅读</div>
      <p>${g.short}</p>
    `;
  };
  setMegaPreview(GUIDES[0]);
  $$("[data-megaguide]").forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      const g = GUIDES.find((x) => x.id === btn.dataset.megaguide);
      if (g) setMegaPreview(g);
    });
    btn.addEventListener("click", () => {
      $("#megaMenu").classList.remove("is-open");
      if (btn.dataset.megaguide === "split-guide") switchTab("split");
      else openGuideDrawer(btn.dataset.megaguide);
    });
  });

  // 3D Flip FAQ Tickets
  $("#faqGrid").innerHTML = FAQ_ITEMS.map(
    (f, i) => `
    <div class="ticket-scene" data-faq="${i}" role="button" tabindex="0" aria-expanded="false">
      <div class="ticket-inner">
        <div class="ticket-face">
          <div>
            <div class="faq-no">${f.no}</div>
            <div class="faq-q">${f.q}</div>
          </div>
          <div class="faq-hint"><span>点击查看答案</span><span>↻</span></div>
        </div>
        <div class="ticket-face ticket-back">
          <div class="ticket-sheen"></div>
          <div class="ticket-back-text">${f.a}</div>
          <div class="ticket-back-foot">
            <span class="faq-no">${f.no} · 点击翻回</span>
            <span class="tk-seal">答</span>
          </div>
        </div>
      </div>
    </div>`
  ).join("");
  $$("[data-faq]").forEach((t) => {
    const flip = () => {
      const flipped = t.classList.toggle("is-flipped");
      t.setAttribute("aria-expanded", String(flipped));
    };
    t.addEventListener("click", flip);
    t.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });
  });
}

function openGuideDrawer(id) {
  const g = GUIDES.find((x) => x.id === id) || GUIDES[0];
  $("#guideDrawerBody").innerHTML = `
    <div style="margin-bottom:14px;">${renderGuideIcon(g.iconKey)}</div>
    <h2>${g.title}</h2>
    <p style="margin-bottom:16px;">${g.short} · 阅读约 ${g.time}</p>
    ${g.sections
      .map(
        (s) => `
      <h3>${s.h}</h3>
      ${s.p ? `<p>${s.p}</p>` : ""}
      ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}`
      )
      .join("")}
  `;
  $("#guideDrawer").classList.add("is-open");
}

function switchTab(tab) {
  state.activeTab = tab;
  $("#navCalc").classList.toggle("is-active", tab === "calculator");
  $("#navSplit").classList.toggle("is-active", tab === "split");
  $("#viewCalculator").classList.toggle("is-active", tab === "calculator");
  $("#viewSplit").classList.toggle("is-active", tab === "split");
  if (tab === "split") { renderSplitView(); trackEvent("split"); }
}

// --- Bootstrap & Global Event Wiring ---
function init() {
  // Restore theme
  const savedTheme = safeGetStorage("vb_theme");
  if (savedTheme === "light") document.documentElement.classList.remove("dark");
  updateThemeIcon();

  // Restore query state if shared URL
  let restored = null;
  try { restored = decodeStateFromQuery(window.location.search); } catch {}
  if (restored) {
    Object.assign(state, restored);
    if (restored.resaleTotal) $("#resaleValueInput").value = restored.resaleTotal;
    if (restored.premiumInput) $("#resaleValueInput").value = restored.premiumInput;
  }

  // Target currency dropdown
  $("#targetCurrencySelect").innerHTML = currencyOptionsHTML(state.targetCurrency);
  enhanceGlassSelect($("#targetCurrencySelect"), { searchable: true, minWidth: 220 });
  $("#targetCurrencySelect").addEventListener("change", (e) => {
    state.targetCurrency = e.target.value;
    updateFxUI();
    renderFormList();
    updateReceipt();
    syncURL();
  });

  // Header Controls
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#navCalc").addEventListener("click", () => switchTab("calculator"));
  $("#navSplit").addEventListener("click", () => switchTab("split"));
  $("#brandHome").addEventListener("click", (e) => {
    e.preventDefault();
    const img = $("#brandHome img");
    if (img) { img.classList.remove("is-squeezed"); void img.offsetWidth; img.classList.add("is-squeezed"); }
    spawnJuiceBurst(e.clientX || 48, e.clientY || 32, 9);
    switchTab("calculator");
  });
  $("#receiptCard")?.addEventListener("mousemove", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  });

  // Mega Menu toggle
  $("#navGuideBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    $("#megaMenu").classList.toggle("is-open");
    $("#fxPopover").classList.remove("is-open");
  });
  $("#openFirstGuide").addEventListener("click", () => {
    $("#megaMenu").classList.remove("is-open");
    openGuideDrawer("pricing");
  });

  // FX Popover toggle
  $("#fxPillBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    $("#fxPopover").classList.toggle("is-open");
    $("#megaMenu").classList.remove("is-open");
  });

  // Close popovers on outside click
  document.addEventListener("click", () => {
    $("#megaMenu").classList.remove("is-open");
    $("#fxPopover").classList.remove("is-open");
    closeGlassSelect();
    closeGlassCalendar();
  });
  $("#megaMenu").addEventListener("click", (e) => e.stopPropagation());
  $("#fxPopover").addEventListener("click", (e) => e.stopPropagation());

  // Multi-VPS Controls
  $("#addServerBtn").addEventListener("click", () => {
    state.items.push(makeItem({ name: `VPS #${state.items.length + 1}` }));
    renderFormList();
    updateReceipt();
    showToast(`已添加第 ${state.items.length} 台服务器`);
  });

  $("#collapseAllBtn").addEventListener("click", (e) => {
    const allCollapsed = state.items.every((i) => i.collapsed);
    state.items.forEach((i) => (i.collapsed = !allCollapsed));
    e.currentTarget.textContent = allCollapsed ? "全部收起" : "全部展开";
    renderFormList();
  });

  // Section 02 Controls
  $("#toggleCustomFxBtn").addEventListener("click", () => {
    const row = $("#customFxRow");
    const open = row.style.display === "none";
    row.style.display = open ? "block" : "none";
    state.useCustomRate = open && Boolean(state.customRate);
    updateFxUI();
    updateReceipt();
  });
  $("#customFxInput").addEventListener("input", (e) => {
    state.customRate = e.target.value;
    state.useCustomRate = Boolean(e.target.value);
    updateFxUI();
    updateReceipt();
    syncURL();
  });
  $("#clearCustomFxBtn").addEventListener("click", () => {
    state.customRate = "";
    state.useCustomRate = false;
    $("#customFxInput").value = "";
    $("#customFxRow").style.display = "none";
    updateFxUI();
    updateReceipt();
  });

  $$("[data-salemode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.saleMode = btn.dataset.salemode;
      $$("[data-salemode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderFormList();
      updateReceipt();
    });
  });

  $("#togglePriceInputMode").addEventListener("click", (e) => {
    state.priceInputMode = state.priceInputMode === "total" ? "premium" : "total";
    e.currentTarget.textContent = state.priceInputMode === "total" ? "⇄ 按溢价填" : "⇄ 按总价填";
    $("#premiumUnitWrap").style.display = state.priceInputMode === "premium" ? "flex" : "none";
    $("#resaleValueInput").value = state.priceInputMode === "total" ? state.resaleTotal : state.premiumInput;
    renderFormList();
    updateReceipt();
    syncURL();
  });

  $("#resaleValueInput").addEventListener("input", (e) => {
    if (state.priceInputMode === "total") state.resaleTotal = e.target.value;
    else state.premiumInput = e.target.value;
    updateReceipt();
    syncURL();
  });

  $$("[data-punit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.premiumUnit = btn.dataset.punit;
      $$("[data-punit]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderFormList();
      updateReceipt();
    });
  });

  // Trade Card Modal Controls
  $("#closeCardModal").addEventListener("click", () => $("#cardModal").classList.remove("is-open"));
  $("#cardModal").addEventListener("click", (e) => {
    if (e.target.id === "cardModal") $("#cardModal").classList.remove("is-open");
  });
  $$("[data-mTab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-mTab]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const isCard = btn.dataset.mtab === "card";
      $("#modalCardPane").style.display = isCard ? "grid" : "none";
      $("#modalPostPane").style.display = isCard ? "none" : "block";
      if (!isCard) renderCardPreview();
    });
  });
  $("#cardNoteInput").addEventListener("input", (e) => { state.cardNote = e.target.value; renderCardPreview(); });
  $("#cardLiveToggle").addEventListener("change", (e) => { state.cardLive = e.target.checked; renderCardPreview(); });
  $("#cardSpecsToggle").addEventListener("change", (e) => { state.cardSpecs = e.target.checked; renderCardPreview(); });
  $("#replayCardBtn").addEventListener("click", () => {
    $("#cardTilt").innerHTML = "";
    requestAnimationFrame(() => renderCardPreview());
  });

  // Subtle 3D Mouse Tilt on Card Preview Stage
  const stage = $("#cardStage");
  const tiltEl = $("#cardTilt");
  stage.addEventListener("mousemove", (e) => {
    const r = stage.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
    tiltEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.015)`;
  });
  stage.addEventListener("mouseleave", () => {
    tiltEl.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
  });

  $("#downloadSvgBtn").addEventListener("click", () => {
    const svg = renderCardPreview();
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vbalance-${state.cardTheme}.svg`;
    a.click();
    showToast("已下载 SVG 卡片");
  });

  $("#downloadPngBtn").addEventListener("click", async () => {
    try {
      const svg = renderCardPreview({ staticExport: true });
      const png = await svgToPngBlob(svg, 2);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(png);
      a.download = `vbalance-${state.cardTheme}.png`;
      a.click();
      showToast("已导出 2× 高清 PNG");
    } catch {
      showToast("PNG 导出失败，请改用下载 SVG", "!");
    }
  });

  $("#copyPngBtn").addEventListener("click", async () => {
    try {
      const svg = renderCardPreview({ staticExport: true });
      const png = await svgToPngBlob(svg, 2);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      showToast("已复制图片到剪贴板");
    } catch {
      showToast("当前浏览器限制复制图片，请点击下载 PNG", "!");
    }
  });

  async function copyEmbedText(text, okMsg) {
    if (!text) return showToast("请先填写有效价格与到期日期", "!");
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      window.prompt("请复制以下动态卡片链接：", text);
    }
  }

  $("#copyMdEmbedBtn")?.addEventListener("click", () => {
    const { markdown } = buildCardEmbeds(getLiveCardUrl(), state.cardLive);
    copyEmbedText(markdown, state.cardLive ? "已复制每日自动更新 Markdown 图片" : "已复制快照 Markdown 图片");
  });

  $("#copyBbEmbedBtn")?.addEventListener("click", () => {
    const { bbcode } = buildCardEmbeds(getLiveCardUrl(), state.cardLive);
    copyEmbedText(bbcode, state.cardLive ? "已复制每日自动更新 BBCode 图片" : "已复制快照 BBCode 图片");
  });

  $("#copyHtmlEmbedBtn")?.addEventListener("click", () => {
    const { html } = buildCardEmbeds(getLiveCardUrl(), state.cardLive);
    copyEmbedText(html, state.cardLive ? "已复制每日自动更新 HTML 图片" : "已复制快照 HTML 图片");
  });

  $("#copyCardUrlBtn")?.addEventListener("click", () => {
    const { url } = buildCardEmbeds(getLiveCardUrl(), state.cardLive);
    copyEmbedText(url, state.cardLive ? "已复制 /card.svg 动态直链" : "已复制 /card.svg 快照直链");
  });

  $("#copyShareUrlBtn").addEventListener("click", async () => {
    syncURL();
    const hasData = state.items.some((i) => i.price);
    const base = /^https?:$/i.test(window.location.protocol) && window.location.origin && window.location.origin !== "null"
      ? `${window.location.origin}${window.location.pathname}`
      : "";
    const shareUrl = hasData ? `${base}?${encodeStateToQuery(state)}` : (base || window.location.href);
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("已复制分享链接");
    } catch {
      showToast("链接已同步到地址栏");
    }
  });

  $$("[data-postfmt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.postFormat = btn.dataset.postfmt;
      $$("[data-postfmt]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCardPreview();
    });
  });
  $("#copyPostBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("#postTextarea").value);
      showToast("已复制交易帖文案");
    } catch {
      $("#postTextarea").select();
      showToast("请按 Ctrl+C 复制");
    }
  });

  // Guide Drawer
  $("#closeGuideDrawer").addEventListener("click", () => $("#guideDrawer").classList.remove("is-open"));
  $("#guideDrawer").addEventListener("click", (e) => {
    if (e.target.id === "guideDrawer") $("#guideDrawer").classList.remove("is-open");
  });

  // Split Calculator Controls
  $("#splitTotalInput").addEventListener("input", (e) => { state.splitTotal = e.target.value; updateSplitResults(); });
  $$("[data-splitmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.splitMode = btn.dataset.splitmode;
      $$("[data-splitmode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderSplitView();
    });
  });
  $("#addMemberBtn").addEventListener("click", () => {
    if (state.members.length >= 20) return showToast("最多支持 20 人拼车", "!");
    state.members.push({ id: Date.now(), name: `车友 ${state.members.length}`, share: 1 });
    renderSplitView();
  });
  $("#importFromCalcBtn").addEventListener("click", () => {
    const calc = calculateBundle(state, state.rates);
    if (calc.empty) return showToast("计算器当前还没有估值结果", "!");
    state.splitTotal = calc.totalRemainingTarget.toFixed(2);
    $("#splitTotalInput").value = state.splitTotal;
    updateSplitResults();
    showToast(`已带入当前剩余价值 ${formatMoney(calc.totalRemainingTarget, state.targetCurrency)}`);
  });
  $("#copySplitBtn").addEventListener("click", async () => {
    const shares = buildSplitShares(state.splitTotal, state.splitMode, state.members);
    const meta = CURRENCIES[state.targetCurrency] || CURRENCIES.CNY;
    const text = `【拼车分摊账单】总额 ${meta.symbol}${Number(state.splitTotal || 0).toFixed(2)}\n` +
      shares.map((s) => `- ${s.name}：${meta.symbol}${s.amount.toFixed(2)} (${s.ratio.toFixed(1)}%)`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("已复制分摊账单");
    } catch {
      showToast("账单已生成");
    }
  });

  // Offscreen SVG Animation Pause Optimization
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((ent) => {
        ent.target.toggleAttribute("data-offscreen", !ent.isIntersecting);
      });
    }, { threshold: 0.05 });
    $$("[data-observe-anim]").forEach((el) => io.observe(el));
  }

  // Keyboard Escape closes overlays
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $("#cardModal").classList.remove("is-open");
      $("#guideDrawer").classList.remove("is-open");
      $("#megaMenu").classList.remove("is-open");
      $("#fxPopover").classList.remove("is-open");
    }
  });

  // Delegated click handler for tip dots inside receiptCard
  $("#receiptCard").addEventListener("click", (e) => {
    const dot = e.target.closest("[data-tipidx]");
    if (!dot) return;
    state.tipIndex = Number(dot.dataset.tipidx);
    const calc = calculateBundle(state, state.rates);
    const tb = $(".tip-box", $("#receiptCard"));
    if (tb) tb.outerHTML = renderTipBox(calc.empty ? TIPS_EMPTY : TIPS_CALC);
  });

  // Auto-rotate tip carousel softly
  tipTimer = setInterval(() => {
    state.tipIndex += 1;
    const tb = $(".tip-box", $("#receiptCard"));
    if (tb && !$("#cardModal").classList.contains("is-open")) {
      const calc = calculateBundle(state, state.rates);
      tb.outerHTML = renderTipBox(calc.empty ? TIPS_EMPTY : TIPS_CALC);
    }
  }, 5200);

  // Initial Paint + remove intro attribute cleanly after choreography completes
  initStaticSections();
  renderFormList();
  updateReceipt();
  isLayoutReady = true;
  renderSplitView();
  loadRates(false);
  initAnalyticsProbe();
  setTimeout(() => document.documentElement.removeAttribute("data-intro"), 1100);
}

try {
  init();
} catch (err) {
  console.error("Vbalance init error:", err);
  const rc = document.getElementById("receiptCard");
  if (rc) rc.innerHTML = `<div style="padding:18px;color:var(--loss);font-size:13px;">页面初始化异常：${String(err && err.message || err)}</div>`;
}

// Core VPS remaining value math, date utilities, and URL query serialization
import { getRate } from "./rates.js";

export const CYCLES = [
  { id: "monthly", label: "月付", days: 30, months: 1, main: true },
  { id: "quarterly", label: "季付", days: 91, months: 3, main: true },
  { id: "semiannual", label: "半年", days: 182, months: 6, main: true },
  { id: "annual", label: "年付", days: 365, months: 12, main: true },
  { id: "biennial", label: "两年", days: 730, months: 24, main: false },
  { id: "triennial", label: "三年", days: 1095, months: 36, main: false },
  { id: "quadrennial", label: "四年", days: 1461, months: 48, main: false },
  { id: "quinquennial", label: "五年", days: 1826, months: 60, main: false },
];

export const PRESET_TRAITS = [
  "CN2 GIA",
  "9929",
  "4837",
  "原生 IP",
  "三网优化",
  "流媒体解锁",
  "IPv6",
  "传家宝",
  "绝版",
  "特价套餐",
];

export const NAME_SUGGESTIONS = [
  "搬瓦工 CN2 GIA",
  "DMIT Pro",
  "RackNerd 特价年付",
  "瓦工 MEGABOX",
  "Oracle ARM",
];

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function getCycleById(id) {
  return CYCLES.find((c) => c.id === id) || CYCLES[3];
}

export function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(date, days) {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addMonths(date, months) {
  const copy = new Date(date.getTime());
  copy.setMonth(copy.getMonth() + months);
  return copy;
}

export function subtractMonths(date, months) {
  const copy = new Date(date.getTime());
  copy.setMonth(copy.getMonth() - months);
  return copy;
}

export function parseExpiryDate(dateStr, timeStr = "", useTime = false) {
  if (!dateStr) return null;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  let hh = 23, mm = 59;
  if (useTime && timeStr && /^\d{1,2}:\d{2}$/.test(timeStr)) {
    [hh, mm] = timeStr.split(":").map(Number);
  }
  return new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 59, 0);
}

export function getRelativeDateLabel(expiryDate) {
  if (!expiryDate) return "";
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startTarget = new Date(expiryDate.getFullYear(), expiryDate.getMonth(), expiryDate.getDate());
  const diffDays = Math.round((startTarget - startToday) / 86400000);
  const wd = WEEKDAYS[expiryDate.getDay()];
  if (diffDays > 0) return `${wd} · ${diffDays} 天后`;
  if (diffDays === 0) return `${wd} · 今天到期`;
  return `${wd} · 已过期 ${Math.abs(diffDays)} 天`;
}

export function calculateItem(item, targetCurrency, rates, fxMode = "ref", customRate = null, refDateOverride = null) {
  const price = parseFloat(item.price);
  if (!Number.isFinite(price) || price <= 0) {
    return { valid: false, missing: "购买价格", item };
  }

  const cycle = getCycleById(item.cycle);
  const now = refDateOverride instanceof Date && !Number.isNaN(refDateOverride.getTime()) ? refDateOverride : new Date();
  let totalDays = cycle.days;
  let remainingDays = 0;
  let expiryDate = null;

  if (item.inputMode === "days") {
    const d = parseFloat(item.remainingDays);
    if (!Number.isFinite(d) || d < 0) {
      return { valid: false, missing: "剩余天数", item };
    }
    remainingDays = d;
    totalDays = cycle.days;
    expiryDate = addDays(now, Math.round(remainingDays));
  } else {
    expiryDate = parseExpiryDate(item.expiryDate, item.expiryTime, item.useTime);
    if (!expiryDate) {
      return { valid: false, missing: "到期日期", item };
    }
    // Calculate actual cycle span ending on expiryDate for accurate day counts
    const startDate = subtractMonths(expiryDate, cycle.months);
    const exactSpanDays = (expiryDate.getTime() - startDate.getTime()) / 86400000;
    totalDays = exactSpanDays > 0 ? Math.round(exactSpanDays) : cycle.days;
    const msLeft = expiryDate.getTime() - now.getTime();
    if (item.useTime) {
      remainingDays = Math.max(0, msLeft / 86400000);
    } else {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const targetStart = new Date(expiryDate.getFullYear(), expiryDate.getMonth(), expiryDate.getDate()).getTime();
      remainingDays = Math.max(0, (targetStart - todayStart) / 86400000);
    }
  }

  // Calculate ALL remaining time without capping at a single billing cycle
  const ratio = totalDays > 0 ? remainingDays / totalDays : 0;
  const elapsedDays = Math.max(0, totalDays - remainingDays);
  const extraDays = Math.max(0, remainingDays - totalDays);

  const fx = getRate(item.currency, targetCurrency, rates, fxMode, item.currency !== targetCurrency ? customRate : null);
  const originalTarget = price * fx;
  const remainingOriginal = price * ratio;
  const remainingTarget = originalTarget * ratio;
  const dailyCostTarget = totalDays > 0 ? originalTarget / totalDays : 0;

  return {
    valid: true,
    item,
    cycle,
    price,
    fx,
    ratio,
    percent: ratio * 100,
    totalDays,
    elapsedDays,
    extraDays,
    isMultiCycle: ratio > 1.005,
    remainingDays,
    rawRemainingDays: remainingDays,
    expiryDate,
    expiryISO: formatDateISO(expiryDate),
    originalTarget,
    remainingOriginal,
    remainingTarget,
    dailyCostTarget,
  };
}

export function calculateBundle(state, rates, refDateOverride = null) {
  const results = state.items.map((it) =>
    calculateItem(it, state.targetCurrency, rates, state.fxMode, state.useCustomRate ? state.customRate : null, refDateOverride)
  );
  const validItems = results.filter((r) => r.valid);
  const missingItems = results.filter((r) => !r.valid);

  if (validItems.length === 0) {
    return { empty: true, results, validItems, missingItems };
  }

  const totalOriginalTarget = validItems.reduce((s, r) => s + r.originalTarget, 0);
  const totalRemainingTarget = validItems.reduce((s, r) => s + r.remainingTarget, 0);
  const totalDailyTarget = validItems.reduce((s, r) => s + r.dailyCostTarget, 0);
  const avgRatio = totalOriginalTarget > 0 ? totalRemainingTarget / totalOriginalTarget : 0;
  const totalDaysSum = validItems.reduce((s, r) => s + r.totalDays, 0);
  const remainingDaysSum = validItems.reduce((s, r) => s + r.remainingDays, 0);

  // Earliest & latest expiry
  const sortedDates = validItems.map((r) => r.expiryDate).sort((a, b) => a - b);
  const primaryExpiry = sortedDates[sortedDates.length - 1];

  // Resale price / premium math
  let resalePrice = null;
  let premium = null;
  let premiumPct = null;

  if (state.saleMode === "each" && state.items.length > 1) {
    const perPrices = state.items.map((it) => parseFloat(it.resalePrice));
    if (perPrices.some((p) => Number.isFinite(p) && p >= 0)) {
      resalePrice = perPrices.reduce((s, p) => s + (Number.isFinite(p) ? p : 0), 0);
    }
  } else if (state.priceInputMode === "premium") {
    const pv = parseFloat(state.premiumInput);
    if (Number.isFinite(pv)) {
      if (state.premiumUnit === "pct") {
        resalePrice = totalRemainingTarget * (1 + pv / 100);
      } else {
        resalePrice = totalRemainingTarget + pv;
      }
    }
  } else {
    const rv = parseFloat(state.resaleTotal);
    if (Number.isFinite(rv) && rv >= 0) {
      resalePrice = rv;
    }
  }

  if (resalePrice !== null) {
    premium = resalePrice - totalRemainingTarget;
    premiumPct = totalRemainingTarget > 0 ? (premium / totalRemainingTarget) * 100 : 0;
  }

  let verdict = "none";
  if (premium !== null) {
    if (premium > 0.01) verdict = "profit";     // 溢价
    else if (premium < -0.01) verdict = "discount"; // 折价
    else verdict = "flat";                       // 平价
  }

  const tier = avgRatio >= 0.55 ? "high" : avgRatio >= 0.2 ? "mid" : "low";

  return {
    empty: false,
    results,
    validItems,
    missingItems,
    totalOriginalTarget,
    totalRemainingTarget,
    totalDailyTarget,
    avgRatio,
    avgPercent: avgRatio * 100,
    totalDaysSum,
    remainingDaysSum,
    elapsedDaysSum: Math.max(0, totalDaysSum - remainingDaysSum),
    extraDaysSum: Math.max(0, remainingDaysSum - totalDaysSum),
    isMultiCycle: avgRatio > 1.005,
    primaryExpiry,
    resalePrice,
    premium,
    premiumPct,
    verdict,
    tier,
  };
}

// RFC 3986 single-pass query encoder using encodeURIComponent so spaces always encode as %20 (never '+')
// and Markdown-sensitive delimiters like '(' / ')' stay safely escaped without double-encoding.
export function encodeQueryComponent(value) {
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, (ch) =>
    `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function serializeQueryParams(entries) {
  return entries
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeQueryComponent(key)}=${encodeQueryComponent(value)}`)
    .join("&");
}

// URL Query Serialization (zero-backend shareable links)
export function encodeStateToQuery(state) {
  const entries = [
    ["v", "1"],
    ["t", state.targetCurrency],
  ];
  state.items.forEach((it) => {
    const encoded = [
      it.price || "",
      it.currency,
      it.cycle,
      it.expiryDate || "",
      it.name || "",
      it.resalePrice || "",
      it.specs?.cpu || "",
      it.specs?.ram || "",
      it.specs?.disk || "",
      it.specs?.bw || "",
      it.specs?.traffic || "",
      (it.traits || []).join("|"),
    ].join(",");
    entries.push(["i", encoded]);
  });
  if (state.priceInputMode === "total" && state.resaleTotal !== "") {
    entries.push(["r", state.resaleTotal]);
  } else if (state.priceInputMode === "premium" && state.premiumInput !== "") {
    entries.push(["p", `${state.premiumInput}:${state.premiumUnit}`]);
  }
  if (state.useCustomRate && state.customRate) {
    entries.push(["fx", state.customRate]);
  }
  return serializeQueryParams(entries);
}

export function decodeStateFromQuery(search) {
  if (!search || !search.includes("v=1")) return null;
  try {
    const params = new URLSearchParams(search);
    const itemsRaw = params.getAll("i");
    if (!itemsRaw.length) return null;
    const items = itemsRaw.map((str, idx) => {
      const [price, currency, cycle, expiryDate, name, resalePrice, cpu, ram, disk, bw, traffic, traits] = str.split(",");
      return {
        id: `vps-${Date.now()}-${idx}`,
        name: name || "",
        cycle: cycle || "annual",
        price: price || "",
        currency: currency || "USD",
        inputMode: "date",
        expiryDate: expiryDate || "",
        expiryTime: "23:59",
        useTime: false,
        remainingDays: "",
        resalePrice: resalePrice || "",
        collapsed: false,
        specsOpen: false,
        specs: { cpu: cpu || "", ram: ram || "", disk: disk || "", bw: bw || "", traffic: traffic || "" },
        traits: traits ? traits.split("|").filter(Boolean) : [],
      };
    });
    const out = { items };
    const t = params.get("t");
    if (t) out.targetCurrency = t;
    const r = params.get("r");
    if (r !== null) {
      out.priceInputMode = "total";
      out.resaleTotal = r;
    }
    const p = params.get("p");
    if (p) {
      const [val, unit] = p.split(":");
      out.priceInputMode = "premium";
      out.premiumInput = val;
      out.premiumUnit = unit === "pct" ? "pct" : "amt";
    }
    const fx = params.get("fx");
    if (fx) {
      out.useCustomRate = true;
      out.customRate = fx;
    }
    return out;
  } catch {
    return null;
  }
}

export function buildSplitShares(total, mode, members) {
  const numTotal = parseFloat(total);
  if (!Number.isFinite(numTotal) || numTotal <= 0 || !members.length) {
    return members.map((m) => ({ ...m, amount: 0, ratio: 0 }));
  }
  const totalCents = Math.round(numTotal * 100);
  const weights = mode === "equal" ? members.map(() => 1) : members.map((m) => Math.max(0, parseFloat(m.share) || 0));
  const weightSum = weights.reduce((s, w) => s + w, 0) || members.length;

  // Largest remainder method for exact cent reconciliation
  const exacts = weights.map((w) => (totalCents * w) / weightSum);
  const floors = exacts.map((e) => Math.floor(e));
  let remainder = totalCents - floors.reduce((s, f) => s + f, 0);

  const order = exacts
    .map((e, i) => ({ i, frac: e - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder; k++) {
    floors[order[k % order.length].i] += 1;
  }

  return members.map((m, i) => ({
    ...m,
    amount: floors[i] / 100,
    ratio: (weights[i] / weightSum) * 100,
  }));
}

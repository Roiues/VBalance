// Currency metadata, fallback FX rates (base USD), and live rate fetching

export const CURRENCIES = {
  USD: { code: "USD", name: "美元", symbol: "$", decimals: 2 },
  CNY: { code: "CNY", name: "人民币", symbol: "¥", decimals: 2 },
  EUR: { code: "EUR", name: "欧元", symbol: "€", decimals: 2 },
  GBP: { code: "GBP", name: "英镑", symbol: "£", decimals: 2 },
  HKD: { code: "HKD", name: "港币", symbol: "HK$", decimals: 2 },
  TWD: { code: "TWD", name: "新台币", symbol: "NT$", decimals: 2 },
  JPY: { code: "JPY", name: "日元", symbol: "¥", decimals: 0 },
  SGD: { code: "SGD", name: "新元", symbol: "S$", decimals: 2 },
  KRW: { code: "KRW", name: "韩元", symbol: "₩", decimals: 0 },
  CAD: { code: "CAD", name: "加元", symbol: "C$", decimals: 2 },
  AUD: { code: "AUD", name: "澳元", symbol: "A$", decimals: 2 },
  RUB: { code: "RUB", name: "卢布", symbol: "₽", decimals: 2 },
};

// Reference baseline rates (1 USD -> X) used immediately and if offline
export const DEFAULT_RATES = {
  USD: 1,
  CNY: 6.7057,
  EUR: 0.9185,
  GBP: 0.7842,
  HKD: 7.7785,
  TWD: 31.85,
  JPY: 149.62,
  SGD: 1.3284,
  KRW: 1368.5,
  CAD: 1.384,
  AUD: 1.521,
  RUB: 92.4,
};

export const FX_PROVIDERS = [
  { id: "auto", label: "自动选择", url: null },
  { id: "erapi", label: "ExchangeRate-API", url: "https://open.er-api.com/v6/latest/USD" },
  { id: "jsdelivr", label: "jsDelivr Currency API", url: "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json" },
  { id: "frankfurter", label: "Frankfurter（欧洲央行）", url: "https://api.frankfurter.app/latest?from=USD" },
];

// Spread multipliers for reference vs BOC-like buy/sell modes
export const FX_MODES = {
  ref: { label: "参考汇率", desc: "中间价，适合估值参考", factor: 1.0 },
  sell: { label: "购汇汇率", desc: "偏高约 0.28%，贴近购汇成本", factor: 1.0028 },
  buy: { label: "结汇汇率", desc: "偏低约 0.28%，贴近结汇到手", factor: 0.9972 },
};

export async function fetchLiveRates(providerId = "auto") {
  const candidates =
    providerId === "auto"
      ? FX_PROVIDERS.filter((p) => p.url)
      : FX_PROVIDERS.filter((p) => p.id === providerId && p.url);

  for (const p of candidates) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const res = await fetch(p.url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      const merged = { ...DEFAULT_RATES, USD: 1 };

      if (p.id === "jsdelivr" && data.usd) {
        Object.keys(CURRENCIES).forEach((c) => {
          const val = data.usd[c.toLowerCase()];
          if (typeof val === "number" && val > 0) merged[c] = val;
        });
      } else if (data.rates) {
        Object.keys(CURRENCIES).forEach((c) => {
          const val = data.rates[c];
          if (typeof val === "number" && val > 0) merged[c] = val;
        });
      }
      return {
        rates: merged,
        source: p.label,
        live: true,
        updatedAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      };
    } catch {
      // Fall through to next provider or default baseline
    }
  }
  return {
    rates: { ...DEFAULT_RATES },
    source: "内置基准汇率（离线）",
    live: false,
    updatedAt: "内置参考",
  };
}

export function getRate(from, to, rates, mode = "ref", customRate = null) {
  if (from === to) return 1;
  if (customRate && Number(customRate) > 0) return Number(customRate);
  const f = rates[from] || DEFAULT_RATES[from] || 1;
  const t = rates[to] || DEFAULT_RATES[to] || 1;
  const base = t / f;
  const spread = (FX_MODES[mode] || FX_MODES.ref).factor;
  return base * spread;
}

export function formatMoney(amount, currency = "CNY", signed = false) {
  const meta = CURRENCIES[currency] || CURRENCIES.CNY;
  const num = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  const sign = num < -0.0001 ? "-" : signed && num > 0.0001 ? "+" : "";
  return `${sign}${meta.symbol}${formatted}`;
}

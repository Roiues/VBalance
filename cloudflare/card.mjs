import * as ratesMod from "../js/rates.js";
import * as calcMod from "../js/calc.js";
import * as cardMod from "../js/card-generator.js";

const TTL = 6 * 60 * 60 * 1000;
let cache = { rates: null, at: 0 };
let inFlight;
async function getRates() {
  if (cache.rates && Date.now() - cache.at < TTL) return cache.rates;
  if (!inFlight) inFlight = (async () => {
    try {
      const res = await ratesMod.fetchLiveRates("auto");
      if (res.live || !cache.rates) cache = { rates: res.rates, at: Date.now() };
      return cache.rates;
    } catch {
      return cache.rates || ratesMod.DEFAULT_RATES;
    } finally { inFlight = undefined; }
  })();
  return inFlight;
}

function snapshot(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str || "")) return null;
  const [y,m,d] = str.split("-").map(Number);
  const v = new Date(y,m-1,d,12,0,0);
  return calcMod.formatDateISO(v) === str ? v : null;
}
const safeCurrency = (s, fallback) => Object.hasOwn(ratesMod.CURRENCIES,s) ? s : fallback;
const plain = (status, body, method) => new Response(method === "HEAD" ? null : body, {
  status, headers: {"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}
});

export async function renderCard(request, ratesOverride) {
  const q = new URL(request.url).searchParams;
  const method = request.method;
  if (method !== "GET" && method !== "HEAD") return plain(405,"Method Not Allowed",method);
  if (request.url.length > 8192) return plain(414,"URL too long",method);
  const price = q.get("p") || "0";
  const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const todayDate = snapshot(today);
  const expiryDate = q.get("e") || calcMod.formatDateISO(calcMod.addDays(todayDate,30));
  if (!Number.isFinite(Number(price)) || Number(price) <= 0 || !snapshot(expiryDate)) return plain(400,"Missing valid price (p) or expiry date (e)",method);
  const d = q.get("d");
  const snapshotDate = snapshot(d);
  if (d && !snapshotDate) return plain(400,"Invalid snapshot date (d)",method);
  const liveMode = !snapshotDate;
  const specs = (q.get("specs") || "").split("|").slice(0,4).map(v=>v.slice(0,32));
  const pm = q.get("pm") || "";
  const fx = q.get("fx") || "";
  const state = {
    targetCurrency:safeCurrency((q.get("t") || "CNY").toUpperCase(),"CNY"),
    fxMode:"ref",useCustomRate:Boolean(fx && Number.isFinite(Number(fx)) && Number(fx)>0),
    customRate:fx,saleMode:"bundle",priceInputMode:pm?"premium":"total",
    resaleTotal:q.get("r") || "",premiumInput:pm.split(":")[0],premiumUnit:pm.split(":")[1]==="pct"?"pct":"amt",
    items:[{
      id:"card-item",name:(q.get("n") || "").slice(0,48),cycle:q.get("cy") || "annual",
      price,currency:safeCurrency((q.get("c") || "USD").toUpperCase(),"USD"),inputMode:"date",expiryDate,
      expiryTime:"23:59",useTime:false,remainingDays:"",
      specs:{cpu:(specs[0]||"").replace(/C$/i,""),ram:specs[1]||"",disk:specs[2]||"",bw:specs[3]||"",traffic:""},
      traits:(q.get("traits") || "").split("|").filter(Boolean).slice(0,6).map(v=>v.slice(0,32))
    }]
  };
  try {
    const calc = calcMod.calculateBundle(state,ratesOverride || await getRates(),snapshotDate || todayDate);
    if (calc.empty) return plain(400,"Missing valid price (p) or expiry date (e)",method);
    const svg = cardMod.generateCardSVG(calc,state,{
      themeId:q.get("theme") || "squad",note:(q.get("note")||"").slice(0,60),showSpecs:true,
      liveMode, staticExport:q.get("static")==="1",refDateISO:calcMod.formatDateISO(snapshotDate || todayDate)
    });
    return new Response(method==="HEAD"?null:svg,{
      headers:{
        "Content-Type":"image/svg+xml; charset=utf-8",
        "Cache-Control":liveMode?"public, max-age=300, must-revalidate":"public, max-age=86400",
        "CDN-Cache-Control":liveMode?"public, max-age=300":"public, max-age=86400",
        "Cross-Origin-Resource-Policy":"cross-origin","X-Content-Type-Options":"nosniff","Access-Control-Allow-Origin":"*",
        "Content-Security-Policy":"default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox"
      }
    });
  } catch(err) { console.error("Card render failed",err.message);return plain(500,"Card render failed",method); }
}

/**
 * Vbalance Zero-Dependency Backend Server & Admin API
 * - Serves static frontend assets cleanly (blocks dotfiles, server code & .git)
 * - Authenticated /admin console with one-click git pull update & deploy
 * - Real-time SSE log streaming + persistent history under .vbalance-data/
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, ".vbalance-data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");
const ENV_FILE = path.join(ROOT_DIR, ".env");

// Load .env manually (zero external dependencies)
function loadDotEnv() {
  if (!fs.existsSync(ENV_FILE)) return;
  const lines = fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "0.0.0.0";
const GIT_REMOTE = validateRefName(process.env.GIT_REMOTE || "origin", "origin");
const GIT_BRANCH = validateRefName(process.env.GIT_BRANCH || "", "");
const DEPLOY_SCRIPT = process.env.DEPLOY_SCRIPT || "deploy.sh";
const DEPLOY_WEBHOOK_URL = (process.env.DEPLOY_WEBHOOK_URL || "").trim();
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_HISTORY = 30;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const COOKIE_NAME = "vb_admin_session";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.ADMIN_TOKEN || "";

function validateRefName(value, fallback) {
  if (!value) return fallback;
  return /^[A-Za-z0-9._/-]+$/.test(value) && !value.includes("..") && !value.startsWith("-") ? value : fallback;
}

// MIME types for static serving
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

// Public allowlisted static paths (prevents leaking server.js, .env, .git, scripts)
const BLOCKED_ROOT_NAMES = new Set([
  "server.js",
  "build.js",
  "deploy.sh",
  "install.sh",
  "Dockerfile",
  "docker-compose.yml",
  "README.md",
]);

// Runtime state
const startedAt = Date.now();
const sessions = new Map();       // token -> { createdAt, expiresAt }
const loginAttempts = new Map();  // ip -> { count, lockedUntil }
let activeTask = null;            // { type, id, startedAt }

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readHistory() {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function appendHistory(entry) {
  try {
    ensureDataDir();
    const list = readHistory();
    list.unshift(entry);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(list.slice(0, MAX_HISTORY), null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write history:", err.message);
  }
}


// --- Live Daily Dynamic /card.svg Renderer (reuses frontend ES modules directly) ---
let cardModulesPromise = null;
let serverFxCache = { rates: null, fetchedAt: 0 };
const SERVER_FX_TTL_MS = 6 * 60 * 60 * 1000;

async function getCardModules() {
  if (!cardModulesPromise) {
    const pathToFileURL = require("url").pathToFileURL;
    cardModulesPromise = Promise.all([
      import(pathToFileURL(path.join(ROOT_DIR, "js/rates.js")).href),
      import(pathToFileURL(path.join(ROOT_DIR, "js/calc.js")).href),
      import(pathToFileURL(path.join(ROOT_DIR, "js/card-generator.js")).href),
    ]).then(([ratesMod, calcMod, cardMod]) => ({ ratesMod, calcMod, cardMod }));
  }
  return cardModulesPromise;
}

async function getServerRates(ratesMod) {
  if (serverFxCache.rates && Date.now() - serverFxCache.fetchedAt < SERVER_FX_TTL_MS) {
    return serverFxCache.rates;
  }
  try {
    const res = await ratesMod.fetchLiveRates("auto");
    serverFxCache = { rates: res.rates, fetchedAt: Date.now() };
    return res.rates;
  } catch {
    return serverFxCache.rates || ratesMod.DEFAULT_RATES;
  }
}

function parseSnapshotDate(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

// --- Privacy-Friendly Analytics Store (no raw IPs stored) ---
const ALLOWED_ANALYTICS_EVENTS = new Set(["calc", "card", "split"]);
const ALLOWED_CARD_THEMES = new Set([
  "squad", "tangerine", "obsidian", "sunset", "aurora", "terminal", "matcha", "glacier", "sakura", "minimal", "poster",
]);
const ANALYTICS_SALT = crypto.randomBytes(16).toString("hex");
let analyticsDirty = false;
let analyticsFlushTimer = null;

function loadAnalytics() {
  try {
    if (!fs.existsSync(ANALYTICS_FILE)) return { days: {} };
    const parsed = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf8"));
    return parsed && typeof parsed.days === "object" ? parsed : { days: {} };
  } catch {
    return { days: {} };
  }
}

const analyticsStore = loadAnalytics();

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDayBucket(key = todayKey()) {
  if (!analyticsStore.days[key]) {
    analyticsStore.days[key] = {
      pv: 0,
      uvHashes: [],
      calc: 0,
      card: 0,
      split: 0,
      hourly: new Array(24).fill(0),
      referrers: {},
      themes: {},
    };
  }
  const b = analyticsStore.days[key];
  if (!Array.isArray(b.uvHashes)) b.uvHashes = [];
  if (!Array.isArray(b.hourly) || b.hourly.length !== 24) b.hourly = new Array(24).fill(0);
  if (!b.referrers || typeof b.referrers !== "object") b.referrers = {};
  if (!b.themes || typeof b.themes !== "object") b.themes = {};
  return b;
}

function flushAnalytics() {
  if (!analyticsDirty) return;
  try {
    ensureDataDir();
    // Prune days older than 95 days
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 95);
    const cutKey = todayKey(cutoff);
    for (const k of Object.keys(analyticsStore.days)) {
      if (k < cutKey) delete analyticsStore.days[k];
    }
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(analyticsStore), "utf8");
    analyticsDirty = false;
  } catch (err) {
    console.error("Failed to flush analytics:", err.message);
  }
}

function scheduleAnalyticsFlush() {
  analyticsDirty = true;
  if (analyticsFlushTimer) return;
  analyticsFlushTimer = setTimeout(() => {
    analyticsFlushTimer = null;
    flushAnalytics();
  }, 1500);
}

function extractRefDomain(referer, host) {
  if (!referer) return "direct";
  try {
    const u = new URL(referer);
    if (!u.hostname || u.host === host) return "direct";
    return u.hostname.replace(/^www\./, "").toLowerCase().slice(0, 64);
  } catch {
    return "direct";
  }
}

function recordPageView(req) {
  const ua = String(req.headers["user-agent"] || "");
  if (/healthcheck|bot|spider|crawler/i.test(ua)) return;
  const now = new Date();
  const key = todayKey(now);
  const b = getDayBucket(key);
  b.pv += 1;
  b.hourly[now.getHours()] += 1;

  const ip = getClientIP(req);
  const uvHash = crypto
    .createHash("sha256")
    .update(`${ANALYTICS_SALT}:${key}:${ip}:${ua}`)
    .digest("hex")
    .slice(0, 16);
  if (!b.uvHashes.includes(uvHash) && b.uvHashes.length < 10000) {
    b.uvHashes.push(uvHash);
  }

  const refDom = extractRefDomain(req.headers.referer, req.headers.host);
  b.referrers[refDom] = (b.referrers[refDom] || 0) + 1;
  scheduleAnalyticsFlush();
}

function recordFeatureEvent(type, meta = {}) {
  if (!ALLOWED_ANALYTICS_EVENTS.has(type)) return false;
  const b = getDayBucket(todayKey());
  b[type] = (b[type] || 0) + 1;
  if (type === "card" && typeof meta.theme === "string" && ALLOWED_CARD_THEMES.has(meta.theme)) {
    b.themes[meta.theme] = (b.themes[meta.theme] || 0) + 1;
  }
  scheduleAnalyticsFlush();
  return true;
}

function buildAnalyticsReport(rangeDays = 7) {
  const days = [7, 30, 90].includes(rangeDays) ? rangeDays : 7;
  const series = [];
  const totals = { pv: 0, uv: 0, calc: 0, card: 0, split: 0 };
  const refAgg = {};
  const themeAgg = {};
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - i);
    const key = todayKey(dt);
    const b = analyticsStore.days[key];
    const pv = b?.pv || 0;
    const uv = b ? (Array.isArray(b.uvHashes) ? b.uvHashes.length : b.uv || 0) : 0;
    const calc = b?.calc || 0;
    const card = b?.card || 0;
    const split = b?.split || 0;
    series.push({ date: key, label: key.slice(5), pv, uv, calc, card, split });
    totals.pv += pv;
    totals.uv += uv;
    totals.calc += calc;
    totals.card += card;
    totals.split += split;
    if (b?.referrers) {
      for (const [k, v] of Object.entries(b.referrers)) refAgg[k] = (refAgg[k] || 0) + v;
    }
    if (b?.themes) {
      for (const [k, v] of Object.entries(b.themes)) themeAgg[k] = (themeAgg[k] || 0) + v;
    }
  }

  const todayBucket = analyticsStore.days[todayKey(now)];
  const today = {
    pv: todayBucket?.pv || 0,
    uv: todayBucket ? (Array.isArray(todayBucket.uvHashes) ? todayBucket.uvHashes.length : 0) : 0,
    calc: todayBucket?.calc || 0,
    card: todayBucket?.card || 0,
    split: todayBucket?.split || 0,
  };
  const hourly = todayBucket?.hourly ? [...todayBucket.hourly] : new Array(24).fill(0);

  const topReferrers = Object.entries(refAgg)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([domain, count]) => ({ domain, count }));

  const topThemes = Object.entries(themeAgg)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 9)
    .map(([theme, count]) => ({ theme, count }));

  return { days, today, totals, series, hourly, topReferrers, topThemes };
}

process.on("SIGTERM", () => { flushAnalytics(); process.exit(0); });
process.on("SIGINT", () => { flushAnalytics(); process.exit(0); });

// Security helpers
function hashSecret(str) {
  return crypto.createHash("sha256").update(String(str)).digest();
}

function verifyPassword(input) {
  if (!ADMIN_PASSWORD || typeof input !== "string" || !input.length) return false;
  return crypto.timingSafeEqual(hashSecret(input), hashSecret(ADMIN_PASSWORD));
}

function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    out[k] = v;
  }
  return out;
}

function getSession(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  const sess = sessions.get(token);
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, ...sess };
}

function getClientIP(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) return xff.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Direct CLI/non-browser requests (still cookie-auth protected)
  if (req.headers["sec-fetch-site"] === "same-origin") return true;
  if (origin === "null") { console.warn("[CSRF] Rejected null origin"); return false; }
  try {
    const originHost = new URL(origin).host;
    const host = req.headers.host;
    const fwdHost = typeof req.headers["x-forwarded-host"] === "string"
      ? req.headers["x-forwarded-host"].split(",")[0].trim()
      : "";
    const ok = originHost === host || (fwdHost && originHost === fwdHost);
    if (!ok) {
      console.warn(`[CSRF] Rejected origin=${origin} host=${host} fwd=${fwdHost} sfs=${req.headers["sec-fetch-site"] || ""}`);
    }
    return ok;
  } catch {
    return false;
  }
}

function isSecureRequest(req) {
  return Boolean(req.socket.encrypted || req.headers["x-forwarded-proto"] === "https");
}

function sendJSON(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("Request body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

// Run command safely via spawn (no shell interpolation)
function runCmd(cmd, args, options = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    let stdout = "";
    let stderr = "";
    const child = spawn(cmd, args, {
      cwd: options.cwd || ROOT_DIR,
      shell: false,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", ...(options.env || {}) },
    });

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      stderr += "\n[timeout] Command timed out";
    }, options.timeoutMs || 120000);

    child.stdout.on("data", (buf) => {
      const text = buf.toString("utf8");
      stdout += text;
      if (options.onData) options.onData("stdout", text);
    });
    child.stderr.on("data", (buf) => {
      const text = buf.toString("utf8");
      stderr += text;
      if (options.onData) options.onData("stderr", text);
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      stderr += err.message;
      if (options.onData) options.onData("stderr", `${err.message}\n`);
      resolve({ code: -1, stdout, stderr, durationMs: Date.now() - start });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr, durationMs: Date.now() - start });
    });
  });
}

async function getGitStatus({ doFetch = false } = {}) {
  const inside = await runCmd("git", ["rev-parse", "--is-inside-work-tree"], { timeoutMs: 8000 });
  if (inside.code !== 0 || inside.stdout.trim() !== "true") {
    return { isRepo: false, error: "当前目录不是 Git 仓库" };
  }

  const branchRes = await runCmd("git", ["rev-parse", "--abbrev-ref", "HEAD"], { timeoutMs: 8000 });
  let rawBranch = branchRes.code === 0 ? branchRes.stdout.trim() : "";
  if (!rawBranch || rawBranch === "HEAD") {
    const sym = await runCmd("git", ["symbolic-ref", "--short", "HEAD"], { timeoutMs: 8000 });
    if (sym.code === 0 && sym.stdout.trim()) rawBranch = sym.stdout.trim();
  }
  const currentBranch = validateRefName(rawBranch, "main");
  const targetBranch = GIT_BRANCH || currentBranch;

  const headRes = await runCmd("git", ["log", "-n", "1", "--format=%h|%H|%s|%cI|%an"], { timeoutMs: 8000 });
  const [shortHash = "—", fullHash = "", subject = "暂无提交", commitDate = "", author = ""] =
    headRes.code === 0 ? headRes.stdout.trim().split("|") : [];

  const dirtyRes = await runCmd("git", ["status", "--porcelain"], { timeoutMs: 8000 });
  const dirtyFiles = dirtyRes.code === 0 ? dirtyRes.stdout.trim().split("\n").filter(Boolean) : [];

  const remoteUrlRes = await runCmd("git", ["remote", "get-url", GIT_REMOTE], { timeoutMs: 8000 });
  const hasRemote = remoteUrlRes.code === 0 && Boolean(remoteUrlRes.stdout.trim());

  let fetchError = null;
  if (doFetch && hasRemote) {
    const f = await runCmd("git", ["fetch", "--quiet", GIT_REMOTE, targetBranch], { timeoutMs: 25000 });
    if (f.code !== 0) {
      fetchError = (f.stderr || f.stdout || "git fetch 失败").trim().slice(0, 300);
    }
  }

  let behind = 0;
  let ahead = 0;
  let pendingCommits = [];
  if (hasRemote) {
    const remoteRef = `${GIT_REMOTE}/${targetBranch}`;
    const checkRef = await runCmd("git", ["rev-parse", "--verify", remoteRef], { timeoutMs: 8000 });
    if (checkRef.code === 0) {
      const counts = await runCmd("git", ["rev-list", "--left-right", "--count", `HEAD...${remoteRef}`], { timeoutMs: 8000 });
      if (counts.code === 0) {
        const [a, b] = counts.stdout.trim().split(/\s+/).map(Number);
        ahead = Number.isFinite(a) ? a : 0;
        behind = Number.isFinite(b) ? b : 0;
      }
      if (behind > 0) {
        const logRes = await runCmd("git", ["log", `HEAD..${remoteRef}`, "-n", "10", "--format=%h|%s|%cI|%an"], { timeoutMs: 8000 });
        if (logRes.code === 0 && logRes.stdout.trim()) {
          pendingCommits = logRes.stdout
            .trim()
            .split("\n")
            .map((line) => {
              const [hash, msg, date, who] = line.split("|");
              return { hash, message: msg, date, author: who };
            });
        }
      }
    }
  }

  return {
    isRepo: true,
    branch: currentBranch,
    targetBranch,
    remote: GIT_REMOTE,
    hasRemote,
    remoteUrl: hasRemote ? remoteUrlRes.stdout.trim().replace(/\/\/[^@]+@/, "//***@") : "",
    shortHash,
    fullHash,
    subject,
    commitDate,
    author,
    dirtyCount: dirtyFiles.length,
    dirtyFiles: dirtyFiles.slice(0, 20),
    ahead,
    behind,
    pendingCommits,
    fetchError,
  };
}

// SSE helper
function openSSE(res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };
  return send;
}

function resolveDeployScriptPath() {
  const candidate = path.resolve(ROOT_DIR, DEPLOY_SCRIPT);
  if (!candidate.startsWith(ROOT_DIR + path.sep)) return null;
  if (!fs.existsSync(candidate)) return null;
  return candidate;
}

async function handlePullStream(res) {
  const send = openSSE(res);
  const taskId = `pull-${Date.now()}`;
  const start = Date.now();
  activeTask = { type: "pull", id: taskId, startedAt: start };

  const emitLog = (stream, text) => {
    for (const line of text.split(/\r?\n/)) {
      if (line.length) send("log", { stream, line, ts: new Date().toISOString() });
    }
  };

  let ok = false;
  let beforeHash = "—";
  let afterHash = "—";
  let collected = [];
  const logWrap = (stream, text) => {
    collected.push(text);
    emitLog(stream, text);
  };

  try {
    send("step", { step: 0, label: "检查本地工作区与远端" });
    const status = await getGitStatus({ doFetch: false });
    if (!status.isRepo) throw new Error("当前目录不是 Git 仓库，无法拉取更新");
    if (!status.hasRemote) throw new Error(`未配置远端仓库 "${GIT_REMOTE}"`);
    beforeHash = status.shortHash;
    logWrap("info", `当前分支：${status.branch} (${beforeHash})`);
    if (status.dirtyCount > 0) {
      logWrap("stderr", `检测到 ${status.dirtyCount} 个未提交本地改动；将使用 --ff-only 安全拉取以避免覆盖。`);
    }

    send("step", { step: 1, label: `拉取 ${GIT_REMOTE}/${status.targetBranch}` });
    const fetchRes = await runCmd("git", ["fetch", "--prune", GIT_REMOTE, status.targetBranch], {
      onData: logWrap,
      timeoutMs: 45000,
    });
    if (fetchRes.code !== 0) throw new Error("git fetch 失败，请检查网络或仓库凭据");

    const pullRes = await runCmd("git", ["pull", "--ff-only", GIT_REMOTE, status.targetBranch], {
      onData: logWrap,
      timeoutMs: 60000,
    });
    if (pullRes.code !== 0) throw new Error("git pull 失败（可能存在本地冲突，请先在服务器排查）");

    send("step", { step: 2, label: "校验前端 JS 语法" });
    const jsDir = path.join(ROOT_DIR, "js");
    if (fs.existsSync(jsDir)) {
      const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
      for (const f of files) {
        const chk = await runCmd(process.execPath, ["--check", path.join(jsDir, f)], { timeoutMs: 10000 });
        if (chk.code !== 0) {
          logWrap("stderr", `语法校验失败：js/${f}\n${chk.stderr}`);
          throw new Error(`js/${f} 语法校验未通过`);
        }
      }
      logWrap("info", `已通过 ${files.length} 个 JS 模块语法校验`);
    }

    const after = await getGitStatus({ doFetch: false });
    afterHash = after.shortHash;
    ok = true;
    send("step", { step: 3, label: beforeHash === afterHash ? "已是最新版本" : `更新完成 ${beforeHash} → ${afterHash}` });
    send("done", {
      ok: true,
      type: "pull",
      beforeHash,
      afterHash,
      updated: beforeHash !== afterHash,
      durationMs: Date.now() - start,
      status: after,
    });
  } catch (err) {
    logWrap("stderr", `✖ ${err.message}`);
    send("done", { ok: false, type: "pull", error: err.message, durationMs: Date.now() - start });
  } finally {
    appendHistory({
      id: taskId,
      type: "pull",
      ok,
      beforeHash,
      afterHash,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString(),
      summary: ok ? (beforeHash === afterHash ? `已是最新 (${afterHash})` : `拉取更新 ${beforeHash} → ${afterHash}`) : "拉取更新失败",
      logTail: collected.join("").slice(-3000),
    });
    activeTask = null;
    res.end();
  }
}

async function handleDeployStream(res) {
  const send = openSSE(res);
  const taskId = `deploy-${Date.now()}`;
  const start = Date.now();
  activeTask = { type: "deploy", id: taskId, startedAt: start };

  let collected = [];
  const logWrap = (stream, text) => {
    collected.push(text);
    for (const line of text.split(/\r?\n/)) {
      if (line.length) send("log", { stream, line, ts: new Date().toISOString() });
    }
  };

  let ok = false;
  let commitHash = "—";
  try {
    send("step", { step: 0, label: "环境与脚本检查" });
    const gitSt = await getGitStatus({ doFetch: false });
    commitHash = gitSt.isRepo ? gitSt.shortHash : "—";
    const scriptPath = resolveDeployScriptPath();
    if (!scriptPath) throw new Error(`部署脚本不存在或路径越界：${DEPLOY_SCRIPT}`);
    logWrap("info", `准备执行部署脚本：${path.basename(scriptPath)} (当前版本 ${commitHash})`);

    send("step", { step: 1, label: "执行构建与部署脚本" });
    const runRes = await runCmd("bash", [scriptPath], {
      onData: logWrap,
      timeoutMs: 180000,
      env: {
        VB_COMMIT_HASH: commitHash,
        VB_BRANCH: gitSt.branch || "",
        VB_PORT: String(PORT),
      },
    });
    if (runRes.code !== 0) throw new Error(`部署脚本退出码异常：${runRes.code}`);

    send("step", { step: 2, label: "触发外部 Webhook（如已配置）" });
    if (DEPLOY_WEBHOOK_URL && /^https?:\/\//i.test(DEPLOY_WEBHOOK_URL)) {
      logWrap("info", "正在触发 DEPLOY_WEBHOOK_URL ...");
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 10000);
        const wr = await fetch(DEPLOY_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "deploy", commit: commitHash, source: "vbalance-admin" }),
          signal: ctrl.signal,
        });
        clearTimeout(t);
        logWrap(wr.ok ? "info" : "stderr", `Webhook 响应状态：HTTP ${wr.status}`);
        if (!wr.ok) throw new Error(`Webhook 返回 HTTP ${wr.status}`);
      } catch (e) {
        throw new Error(`Webhook 调用失败：${e.message}`);
      }
    } else {
      logWrap("info", "未配置外部 Webhook，跳过此步。");
    }

    send("step", { step: 3, label: "健康检查与完成" });
    const versionFile = path.join(ROOT_DIR, "version.json");
    if (fs.existsSync(versionFile)) {
      logWrap("info", `已生成版本清单 version.json`);
    }
    let serverModified = false;
    try {
      serverModified = fs.statSync(path.join(ROOT_DIR, "server.js")).mtimeMs > startedAt + 1000;
    } catch {}
    const shouldAutoRestart = process.env.AUTO_RESTART === "1";
    if (serverModified && shouldAutoRestart) {
      logWrap("info", "↻ 检测到 server.js 已更新，将在 600ms 后自动重启进程以加载新路由。");
    } else if (serverModified) {
      logWrap("info", "⚠ 检测到 server.js 已更新，请重启进程/容器（如 docker restart vbalance）以加载新增路由（如 /card.svg）。");
    } else {
      logWrap("info", "✓ 部署流程完成，服务运行正常。");
    }
    ok = true;
    send("done", { ok: true, type: "deploy", commitHash, restartRequired: serverModified && !shouldAutoRestart, durationMs: Date.now() - start });
    if (serverModified && shouldAutoRestart) {
      setTimeout(() => process.exit(0), 600);
    }
  } catch (err) {
    logWrap("stderr", `✖ ${err.message}`);
    send("done", { ok: false, type: "deploy", commitHash, error: err.message, durationMs: Date.now() - start });
  } finally {
    appendHistory({
      id: taskId,
      type: "deploy",
      ok,
      beforeHash: commitHash,
      afterHash: commitHash,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString(),
      summary: ok ? `部署成功 (${commitHash})` : `部署失败 (${commitHash})`,
      logTail: collected.join("").slice(-3000),
    });
    activeTask = null;
    res.end();
  }
}

function serveStaticFile(req, res, pathname) {
  let cleanPath = pathname;
  if (cleanPath === "/") cleanPath = "/index.html";
  if (cleanPath === "/admin" || cleanPath === "/admin/") cleanPath = "/admin.html";

  // Block dotfiles, hidden dirs, and backend/script files
  const decoded = decodeURIComponent(cleanPath);
  const segments = decoded.split("/").filter(Boolean);
  if (segments.some((s) => s.startsWith("."))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (segments.length === 1 && BLOCKED_ROOT_NAMES.has(segments[0])) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  const filePath = path.resolve(ROOT_DIR, "." + decoded);
  if (!filePath.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
      return;
    }
    if (req.method === "GET" && (cleanPath === "/index.html") && !req.headers.purpose) {
      recordPageView(req);
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": [".html", ".css", ".js", ".mjs", ".json"].includes(ext) ? "no-cache, must-revalidate" : "public, max-age=3600",
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  // Live daily-updating SVG trade card endpoint (embeddable in Markdown / BBCode)
  if (pathname === "/card.svg" && (req.method === "GET" || req.method === "HEAD")) {
    try {
      const { ratesMod, calcMod, cardMod } = await getCardModules();
      const rates = await getServerRates(ratesMod);
      const q = url.searchParams;
      const price = q.get("p") || "0";
      const currency = (q.get("c") || "USD").toUpperCase();
      const cycle = q.get("cy") || "annual";
      const expiryDate = q.get("e") || calcMod.formatDateISO(calcMod.addDays(new Date(), 30));
      const targetCurrency = (q.get("t") || "CNY").toUpperCase();
      const name = (q.get("n") || "").slice(0, 48);
      const themeId = q.get("theme") || "squad";
      const note = (q.get("note") || "").slice(0, 60);
      const snapshotStr = q.get("d") || "";
      const snapshotDate = parseSnapshotDate(snapshotStr);
      const liveMode = !snapshotDate;
      const staticExport = q.get("static") === "1";

      const specParts = (q.get("specs") || "").split("|").filter(Boolean);
      const traits = (q.get("traits") || "").split("|").filter(Boolean).slice(0, 6);
      const specs = {
        cpu: (specParts[0] || "").replace(/C$/i, ""),
        ram: specParts[1] || "",
        disk: specParts[2] || "",
        bw: specParts[3] || "",
        traffic: "",
      };

      const fxCustom = q.get("fx") || "";
      const pmRaw = q.get("pm") || "";
      const resaleRaw = q.get("r") || "";

      const mockState = {
        targetCurrency: ratesMod.CURRENCIES[targetCurrency] ? targetCurrency : "CNY",
        fxMode: "ref",
        useCustomRate: Boolean(fxCustom && Number(fxCustom) > 0),
        customRate: fxCustom,
        saleMode: "bundle",
        priceInputMode: pmRaw ? "premium" : "total",
        resaleTotal: resaleRaw,
        premiumInput: pmRaw ? pmRaw.split(":")[0] : "",
        premiumUnit: pmRaw && pmRaw.split(":")[1] === "pct" ? "pct" : "amt",
        items: [{
          id: "card-item",
          name,
          cycle,
          price,
          currency: ratesMod.CURRENCIES[currency] ? currency : "USD",
          inputMode: "date",
          expiryDate,
          expiryTime: "23:59",
          useTime: false,
          remainingDays: "",
          specs,
          traits,
        }],
      };

      const calc = calcMod.calculateBundle(mockState, rates, snapshotDate);
      if (calc.empty) {
        res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Missing valid price (p) or expiry date (e)");
        return;
      }

      const refDateISO = snapshotDate ? calcMod.formatDateISO(snapshotDate) : calcMod.formatDateISO(new Date());
      const svg = cardMod.generateCardSVG(calc, mockState, {
        themeId,
        note,
        showSpecs: true,
        liveMode,
        staticExport,
        refDateISO,
      });

      res.writeHead(200, {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": liveMode ? "public, max-age=300, must-revalidate" : "public, max-age=86400",
        "CDN-Cache-Control": liveMode ? "public, max-age=300" : "public, max-age=86400",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "X-Content-Type-Options": "nosniff",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(req.method === "HEAD" ? undefined : svg);
      return;
    } catch (err) {
      console.error("Failed to render /card.svg:", err);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Card render failed");
      return;
    }
  }

  // Favicon alias for standalone SVG tabs
  if (pathname === "/favicon.ico" && (req.method === "GET" || req.method === "HEAD")) {
    const fav = path.join(ROOT_DIR, "assets/favicon.png");
    if (fs.existsSync(fav)) {
      res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" });
      if (req.method === "HEAD") res.end();
      else fs.createReadStream(fav).pipe(res);
      return;
    }
  }

  // Health check
  if (pathname === "/api/health" && req.method === "GET") {
    let version = null;
    try {
      const vf = path.join(ROOT_DIR, "version.json");
      if (fs.existsSync(vf)) version = JSON.parse(fs.readFileSync(vf, "utf8"));
    } catch {}
    return sendJSON(res, 200, { ok: true, uptimeSec: Math.floor((Date.now() - startedAt) / 1000), version });
  }

  // Auth status probe
  if (pathname === "/api/admin/auth-state" && req.method === "GET") {
    return sendJSON(res, 200, {
      configured: Boolean(ADMIN_PASSWORD),
      authenticated: Boolean(getSession(req)),
    });
  }

  // Login
  if (pathname === "/api/admin/login" && req.method === "POST") {
    if (!isSameOrigin(req)) return sendJSON(res, 403, { error: "非法来源请求" });
    if (!ADMIN_PASSWORD) {
      return sendJSON(res, 503, { error: "尚未设置 ADMIN_PASSWORD 环境变量，请先在 .env 中配置后重启服务" });
    }
    const ip = getClientIP(req);
    const rec = loginAttempts.get(ip) || { count: 0, lockedUntil: 0 };
    if (Date.now() < rec.lockedUntil) {
      const mins = Math.ceil((rec.lockedUntil - Date.now()) / 60000);
      return sendJSON(res, 429, { error: `尝试次数过多，请 ${mins} 分钟后再试` });
    }

    let body = {};
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJSON(res, 400, { error: "请求格式无效" });
    }

    if (!verifyPassword(body.password || "")) {
      rec.count += 1;
      if (rec.count >= MAX_LOGIN_FAILURES) {
        rec.lockedUntil = Date.now() + LOGIN_LOCK_MS;
        rec.count = 0;
      }
      loginAttempts.set(ip, rec);
      return sendJSON(res, 401, { error: "管理密码不正确" });
    }

    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, { createdAt: Date.now(), expiresAt: Date.now() + SESSION_TTL_MS });
    const secureFlag = isSecureRequest(req) ? "; Secure" : "";
    return sendJSON(
      res,
      200,
      { ok: true },
      { "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_MS / 1000}${secureFlag}` }
    );
  }

  // Logout
  if (pathname === "/api/admin/logout" && req.method === "POST") {
    if (!isSameOrigin(req)) return sendJSON(res, 403, { error: "非法来源请求" });
    const sess = getSession(req);
    if (sess) sessions.delete(sess.token);
    return sendJSON(res, 200, { ok: true }, { "Set-Cookie": `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0` });
  }

  // Public lightweight feature event beacon (calc, card, split)
  if (pathname === "/api/analytics/event" && req.method === "POST") {
    let body = {};
    try {
      body = await readJsonBody(req, 2048);
    } catch {
      return sendJSON(res, 400, { ok: false });
    }
    const ok = recordFeatureEvent(body.type, body.meta || {});
    return sendJSON(res, ok ? 200 : 400, { ok });
  }

  // Protected Admin Endpoints
  if (pathname.startsWith("/api/admin/")) {
    const sess = getSession(req);
    if (!sess) return sendJSON(res, 401, { error: "未登录或会话已过期" });

    if (pathname === "/api/admin/analytics" && req.method === "GET") {
      const daysParam = Number(url.searchParams.get("days")) || 7;
      return sendJSON(res, 200, buildAnalyticsReport(daysParam));
    }

    if (pathname === "/api/admin/status" && req.method === "GET") {
      const doFetch = url.searchParams.get("fetch") === "1";
      const git = await getGitStatus({ doFetch });
      const history = readHistory();
      let version = null;
      try {
        const vf = path.join(ROOT_DIR, "version.json");
        if (fs.existsSync(vf)) version = JSON.parse(fs.readFileSync(vf, "utf8"));
      } catch {}
      return sendJSON(res, 200, {
        uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
        nodeVersion: process.version,
        activeTask,
        git,
        version,
        history,
        config: {
          port: PORT,
          remote: GIT_REMOTE,
          branch: GIT_BRANCH || git.branch || "auto",
          deployScript: path.basename(DEPLOY_SCRIPT),
          hasWebhook: Boolean(DEPLOY_WEBHOOK_URL),
          deployMode: process.env.DEPLOY_MODE || "static-local",
        },
      });
    }

    if (pathname === "/api/admin/pull" && req.method === "POST") {
      if (!isSameOrigin(req)) return sendJSON(res, 403, { error: "非法来源请求" });
      if (activeTask) return sendJSON(res, 409, { error: `当前正在执行 ${activeTask.type} 任务，请稍候` });
      return handlePullStream(res);
    }

    if (pathname === "/api/admin/deploy" && req.method === "POST") {
      if (!isSameOrigin(req)) return sendJSON(res, 403, { error: "非法来源请求" });
      if (activeTask) return sendJSON(res, 409, { error: `当前正在执行 ${activeTask.type} 任务，请稍候` });
      return handleDeployStream(res);
    }

    return sendJSON(res, 404, { error: "接口不存在" });
  }

  // Static Frontend Serving
  if (req.method === "GET" || req.method === "HEAD") {
    return serveStaticFile(req, res, pathname);
  }

  res.writeHead(405);
  res.end("Method Not Allowed");
});

server.listen(PORT, HOST, () => {
  console.log(`Vbalance running on http://${HOST}:${PORT}`);
  console.log(`Admin console: http://${HOST}:${PORT}/admin`);
  if (!ADMIN_PASSWORD) {
    console.warn("[WARN] ADMIN_PASSWORD is not set. Admin login will return 503 until configured in .env");
  }
});

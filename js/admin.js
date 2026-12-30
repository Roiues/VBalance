// Vbalance Admin Console Controller (SSE Streaming + Rubber Stamp Feedback)
import { renderStampSVG, renderSparkDots } from "./svg-art.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let uptimeSec = 0;
let uptimeTimer = null;
let isRunning = false;
let currentLogs = [];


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
  }, 2600);
}

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatUptime(sec) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return `已运行 ${d}天 ${h}小时`;
  if (h > 0) return `已运行 ${h}小时 ${m}分`;
  if (m > 0) return `已运行 ${m}分 ${s}秒`;
  return `已运行 ${s}秒`;
}

function formatRelTime(iso) {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

// Theme toggle (View Transitions circular reveal)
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
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
      { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

// Pipeline Stepper
function resetPipeline(labels = ["准备检查", "拉取/构建", "校验/钩子", "完成生效"]) {
  $$(".pipe-step").forEach((el, i) => {
    el.className = "pipe-step";
    $(".pipe-dot", el).textContent = String(i + 1);
    $("span", el).textContent = labels[i] || "";
  });
}

function setPipelineStep(activeIdx, isError = false, allDone = false) {
  $$(".pipe-step").forEach((el, i) => {
    el.classList.remove("is-active", "is-done", "is-error");
    const dot = $(".pipe-dot", el);
    if (allDone || i < activeIdx) {
      el.classList.add("is-done");
      dot.textContent = "✓";
    } else if (i === activeIdx) {
      if (isError) {
        el.classList.add("is-error");
        dot.textContent = "×";
      } else {
        el.classList.add("is-active");
        dot.textContent = String(i + 1);
      }
    } else {
      dot.textContent = String(i + 1);
    }
  });
}

// Terminal Logging
function appendLog(line, type = "stdout", ts = null) {
  const body = $("#terminalBody");
  const cur = $(".term-cursor", body);
  if (cur) cur.remove();
  const timeStr = ts
    ? new Date(ts).toLocaleTimeString("zh-CN", { hour12: false })
    : new Date().toLocaleTimeString("zh-CN", { hour12: false });
  const div = document.createElement("div");
  div.className = `term-line is-${type}`;
  div.innerHTML = `<span class="ts">[${timeStr}]</span>${esc(line)}`;
  body.appendChild(div);
  if (isRunning) {
    const c = document.createElement("span");
    c.className = "term-cursor";
    div.appendChild(c);
  }
  currentLogs.push(`[${timeStr}] ${line}`);
  body.scrollTop = body.scrollHeight;
}

function setBusy(busy, title = "idle") {
  isRunning = busy;
  $("#checkUpdateBtn").disabled = busy;
  $("#pullBtn").disabled = busy;
  $("#deployBtn").disabled = busy;
  $("#taskStatusBadge").textContent = busy ? "执行中..." : "空闲";
  $("#termTitle").textContent = `vbalance-ops · ${title}`;
}

function slamStamp(ok, label, sub) {
  const slot = $("#adminStampSlot");
  const color = ok ? "var(--stamp-green)" : "var(--stamp-red)";
  const todayDot = new Date().toISOString().slice(0, 10).replace(/-/g, ".");
  slot.innerHTML = `
    <div class="stamp-wrap stamp-in" style="transform:rotate(-14deg);">
      ${renderStampSVG(ok ? "discount" : "profit", sub, todayDot).replace(/>折价<|>溢价</, `>${label}<`)}
      ${renderSparkDots(color)}
    </div>
  `;
  requestAnimationFrame(() => $(".sparks", slot)?.classList.add("burst"));
  setTimeout(() => {
    slot.style.transition = "opacity 0.5s ease";
    slot.style.opacity = "0";
    setTimeout(() => {
      slot.innerHTML = "";
      slot.style.opacity = "1";
    }, 520);
  }, 3600);
}

// SSE Stream Runner for POST /api/admin/pull & /api/admin/deploy
async function runStreamAction(endpoint, typeLabel, stepLabels) {
  if (isRunning) return;
  resetPipeline(stepLabels);
  setBusy(true, endpoint.includes("pull") ? "git-pull" : "deploy");
  $("#terminalBody").innerHTML = "";
  currentLogs = [];
  appendLog(`开始执行：${typeLabel}`, "step");

  try {
    const res = await fetch(endpoint, { method: "POST", credentials: "same-origin" });
    if (res.status === 401) {
      showLogin(true);
      showToast("登录已过期，请重新验证", "!");
      setBusy(false, "idle");
      return;
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      appendLog(`✖ ${err.error || "请求失败"}`, "stderr");
      setPipelineStep(0, true);
      showToast(err.error || "执行失败", "×");
      setBusy(false, "error");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let currentStep = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        let evName = "message";
        let dataRaw = "";
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) evName = line.slice(6).trim();
          else if (line.startsWith("data:")) dataRaw += line.slice(5).trim();
        }
        if (!dataRaw) continue;
        let payload = {};
        try { payload = JSON.parse(dataRaw); } catch { continue; }

        if (evName === "step") {
          currentStep = payload.step ?? 0;
          setPipelineStep(currentStep);
          appendLog(`▸ ${payload.label}`, "step");
        } else if (evName === "log") {
          appendLog(payload.line, payload.stream || "stdout", payload.ts);
        } else if (evName === "done") {
          setBusy(false, payload.ok ? "done" : "failed");
          if (payload.ok) {
            setPipelineStep(3, false, true);
            const dur = ((payload.durationMs || 0) / 1000).toFixed(1) + "s";
            if (payload.type === "pull") {
              slamStamp(true, payload.updated ? "已更新" : "最新", dur);
              showToast(payload.updated ? `拉取成功：${payload.beforeHash} → ${payload.afterHash}` : "当前已是最新版本");
            } else {
              slamStamp(true, "已部署", dur);
              showToast(`部署完成（耗时 ${dur}）`);
            }
          } else {
            setPipelineStep(currentStep, true);
            slamStamp(false, "失败", "请查日志");
            showToast(payload.error || "操作失败", "×");
          }
        }
      }
    }
  } catch (err) {
    appendLog(`✖ 网络或连接中断：${err.message}`, "stderr");
    setBusy(false, "error");
    setPipelineStep(0, true);
    showToast("连接中断", "×");
  }

  await loadStatus(false);
}

// Fetch & Render Dashboard Status
async function loadStatus(doFetch = false) {
  if (doFetch) {
    $("#checkIcon").classList.add("spin-once");
    setTimeout(() => $("#checkIcon").classList.remove("spin-once"), 620);
  }
  const res = await fetch(`/api/admin/status${doFetch ? "?fetch=1" : ""}`, { credentials: "same-origin" });
  if (res.status === 401) {
    showLogin(true);
    return;
  }
  const data = await res.json();
  uptimeSec = data.uptimeSec || 0;
  $("#uptimeText").textContent = formatUptime(uptimeSec);

  const g = data.git || {};
  $("#branchBadge").textContent = g.isRepo ? g.branch : "非Git";
  $("#commitHashText").textContent = g.isRepo ? g.shortHash : "—";
  $("#commitMsgText").textContent = g.isRepo ? `${g.subject}${g.dirtyCount ? ` · ${g.dirtyCount}处改动` : ""}` : (g.error || "未检测到仓库");

  const uLed = $("#updateLed");
  const pill = $("#pendingCountPill");
  const pendWrap = $("#pendingCommitsWrap");
  if (!g.isRepo) {
    uLed.className = "led-dot led-amber";
    $("#updateStateText").textContent = "未关联仓库";
    $("#updateSubText").textContent = "请确保以 Git 克隆运行";
    pill.style.display = "none";
    pendWrap.style.display = "none";
  } else if (!g.hasRemote) {
    uLed.className = "led-dot led-amber";
    $("#updateStateText").textContent = "无远端";
    $("#updateSubText").textContent = `未找到 remote: ${g.remote}`;
    pill.style.display = "none";
    pendWrap.style.display = "none";
  } else if (g.fetchError) {
    uLed.className = "led-dot led-amber";
    $("#updateStateText").textContent = "检查受限";
    $("#updateSubText").textContent = g.fetchError;
    pill.style.display = "none";
    pendWrap.style.display = "none";
  } else if (g.behind > 0) {
    uLed.className = "led-dot led-amber";
    $("#updateStateText").textContent = `发现 ${g.behind} 个更新`;
    $("#updateSubText").textContent = `${g.remote}/${g.targetBranch} 有新提交可拉取`;
    pill.textContent = String(g.behind);
    pill.style.display = "inline-block";
    pendWrap.style.display = "flex";
    pendWrap.innerHTML = g.pendingCommits
      .slice(0, 5)
      .map(
        (c) => `<div class="commit-item"><span><strong class="mono" style="color:var(--primary);margin-right:6px;">${esc(c.hash)}</strong>${esc(c.message)}</span><small style="color:var(--muted-foreground);white-space:nowrap;">${esc(c.author)}</small></div>`
      )
      .join("");
  } else {
    uLed.className = "led-dot";
    $("#updateStateText").textContent = "已是最新";
    $("#updateSubText").textContent = g.ahead > 0 ? `领先远端 ${g.ahead} 个提交` : `${g.remote}/${g.targetBranch} 同步`;
    pill.style.display = "none";
    pendWrap.style.display = "none";
  }

  // Last Deploy Card
  const lastDeploy = (data.history || []).find((h) => h.type === "deploy");
  if (lastDeploy) {
    const tag = $("#lastDeployTag");
    tag.className = `status-tag ${lastDeploy.ok ? "high" : "low"}`;
    tag.textContent = lastDeploy.ok ? "成功" : "失败";
    $("#lastDeployHash").textContent = lastDeploy.afterHash || "—";
    $("#lastDeployTime").textContent = formatRelTime(lastDeploy.timestamp);
  } else if (data.version?.deployedAt) {
    $("#lastDeployTag").className = "status-tag high";
    $("#lastDeployTag").textContent = "已构建";
    $("#lastDeployHash").textContent = data.version.commit || "—";
    $("#lastDeployTime").textContent = formatRelTime(data.version.deployedAt);
  }

  // Config list
  const cfg = data.config || {};
  $("#configList").innerHTML = [
    ["Node.js", data.nodeVersion || "—"],
    ["监听端口", cfg.port],
    ["Git 远端", `${cfg.remote} / ${cfg.branch}`],
    ["部署脚本", cfg.deployScript],
    ["部署 Webhook", cfg.hasWebhook ? "已配置" : "未配置"],
  ]
    .map(([k, v]) => `<div class="config-kv"><span>${esc(k)}</span><strong class="mono">${esc(v)}</strong></div>`)
    .join("");

  // History timeline
  const hist = data.history || [];
  $("#historyCountHint").textContent = `${hist.length} 条`;
  const hBox = $("#historyList");
  if (!hist.length) {
    hBox.innerHTML = `<div style="font-size:12.5px;color:var(--muted-foreground);">暂无记录</div>`;
  } else {
    hBox.innerHTML = hist
      .map(
        (h) => `
      <div class="history-item" data-hid="${esc(h.id)}">
        <div class="history-head">
          <span>${h.type === "pull" ? "↓ 拉取" : "⚡ 部署"} · ${esc(h.summary)}</span>
          <span class="status-tag ${h.ok ? "high" : "low"}">${h.ok ? "成功" : "失败"}</span>
        </div>
        <div class="history-meta">${formatRelTime(h.timestamp)} · ${((h.durationMs || 0) / 1000).toFixed(1)}s</div>
        <pre class="history-log">${esc((h.logTail || "无日志输出").trim())}</pre>
      </div>`
      )
      .join("");
    $$(".history-item", hBox).forEach((item) => {
      item.addEventListener("click", () => item.classList.toggle("is-open"));
    });
  }

  if (doFetch) {
    showToast(g.behind > 0 ? `检测到 ${g.behind} 个新提交` : g.fetchError ? "检查更新失败，详见卡片提示" : "当前已是最新版本", g.fetchError ? "!" : "✓");
  }
}

function showLogin(configured = true) {
  $("#loginView").style.display = "flex";
  $("#dashView").style.display = "none";
  $("#logoutBtn").style.display = "none";
  $("#setupNotice").style.display = configured ? "none" : "block";
  if (uptimeTimer) clearInterval(uptimeTimer);
}

// --- Traffic Analytics (PV/UV Trend SVG, 24h Bars, Breakdowns) ---
const THEME_META = {
  squad: { name: "团子猫小队", dot: "#ff9d25" },
  tangerine: { name: "暖阳猫", dot: "#ff7a14" },
  obsidian: { name: "墨夜", dot: "#f0923a" },
  sunset: { name: "落日", dot: "#ff7e5f" },
  aurora: { name: "极光", dot: "#2dd4bf" },
  terminal: { name: "终端", dot: "#22c55e" },
  matcha: { name: "抹茶", dot: "#6b8f5e" },
  glacier: { name: "冰川", dot: "#0ea5e9" },
  sakura: { name: "樱花", dot: "#e87ea1" },
  minimal: { name: "简约", dot: "#e8862a" },
  poster: { name: "大字报", dot: "#dc2626" },
};

let analyticsRange = 7;

function animateCount(el, target) {
  const start = Number(el.textContent.replace(/,/g, "")) || 0;
  const end = Number(target) || 0;
  if (start === end) { el.textContent = end.toLocaleString("en-US"); return; }
  const t0 = performance.now();
  const dur = 520;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(start + (end - start) * eased).toLocaleString("en-US");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderTrendChart(series) {
  const wrap = $("#trendChartWrap");
  const W = 640, H = 220;
  const padL = 38, padR = 14, padT = 16, padB = 28;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const maxVal = Math.max(4, ...series.map((d) => Math.max(d.pv, d.uv)));
  const niceMax = Math.ceil(maxVal * 1.15);

  const xOf = (i) => padL + (series.length <= 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
  const yOf = (v) => padT + innerH - (v / niceMax) * innerH;

  const pvPts = series.map((d, i) => `${xOf(i).toFixed(1)},${yOf(d.pv).toFixed(1)}`);
  const uvPts = series.map((d, i) => `${xOf(i).toFixed(1)},${yOf(d.uv).toFixed(1)}`);
  const pvLine = `M ${pvPts.join(" L ")}`;
  const uvLine = `M ${uvPts.join(" L ")}`;
  const areaPath = `${pvLine} L ${xOf(series.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L ${padL},${(padT + innerH).toFixed(1)} Z`;

  // Grid ticks
  const gridTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((r) => {
      const y = (padT + innerH - r * innerH).toFixed(1);
      const val = Math.round(niceMax * r);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="${r === 0 ? "none" : "4 4"}" stroke-width="1"/>
        <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" font-family="monospace" fill="var(--muted-foreground)">${val}</text>`;
    })
    .join("");

  const labelEvery = series.length > 35 ? 12 : series.length > 14 ? 5 : 1;
  const xLabels = series
    .map((d, i) =>
      i % labelEvery === 0 || i === series.length - 1
        ? `<text x="${xOf(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" font-family="monospace" fill="var(--muted-foreground)">${d.label}</text>`
        : ""
    )
    .join("");

  const dots = series
    .map(
      (d, i) =>
        `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(d.pv).toFixed(1)}" r="${series.length <= 14 ? 3.5 : 2}" fill="var(--primary)" opacity="${d.pv > 0 || series.length <= 14 ? 1 : 0.35}"/>`
    )
    .join("");

  const colW = innerW / Math.max(1, series.length);
  const hitRects = series
    .map(
      (d, i) =>
        `<rect x="${(xOf(i) - colW / 2).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${innerH}" fill="transparent" data-ptidx="${i}" style="cursor:crosshair;"/>`
    )
    .join("");

  wrap.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="浏览量趋势图">
      <defs>
        <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridTicks}
      ${xLabels}
      <path d="${areaPath}" fill="url(#pvGrad)" class="trend-area"/>
      <path d="${uvLine}" fill="none" stroke="var(--tier-high)" stroke-width="2" class="trend-line-uv"/>
      <path d="${pvLine}" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" class="trend-line-pv"/>
      ${dots}
      <line id="crossLine" x1="0" y1="${padT}" x2="0" y2="${padT + innerH}" stroke="var(--primary)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>
      ${hitRects}
    </svg>
    <div class="chart-tooltip" id="trendTooltip"></div>
  `;

  const tip = $("#trendTooltip", wrap);
  const cross = $("#crossLine", wrap);
  $$("[data-ptidx]", wrap).forEach((rect) => {
    rect.addEventListener("mouseenter", () => {
      const i = Number(rect.dataset.ptidx);
      const d = series[i];
      const pxPct = (xOf(i) / W) * 100;
      cross.setAttribute("x1", xOf(i).toFixed(1));
      cross.setAttribute("x2", xOf(i).toFixed(1));
      cross.setAttribute("opacity", "0.75");
      tip.innerHTML = `<strong class="mono">${d.date}</strong><br/><span style="color:var(--primary);">PV ${d.pv}</span> · <span style="color:var(--tier-high);">UV ${d.uv}</span><br/><span style="color:var(--muted-foreground);">计算 ${d.calc} · 卡片 ${d.card}</span>`;
      tip.style.left = `${Math.min(88, Math.max(12, pxPct))}%`;
      tip.style.top = `${Math.max(22, (yOf(d.pv) / H) * 100 - 4)}%`;
      tip.classList.add("is-show");
    });
  });
  wrap.addEventListener("mouseleave", () => {
    tip.classList.remove("is-show");
    cross.setAttribute("opacity", "0");
  });
}

function renderHourlyBars(hourly) {
  const box = $("#hourlyBars");
  const maxH = Math.max(1, ...hourly);
  box.innerHTML = hourly
    .map((v, h) => {
      const pct = Math.max(3, (v / maxH) * 100);
      const lbl = h % 6 === 0 || h === 23 ? String(h).padStart(2, "0") : "";
      return `<div class="h-bar-col" data-hour="${h}" data-cnt="${v}">
        <div class="h-bar" style="height:${v === 0 ? 4 : pct.toFixed(1)}%;animation-delay:${h * 18}ms;opacity:${v === 0 ? 0.2 : 0.85};"></div>
        <span class="h-bar-lbl">${lbl}</span>
      </div>`;
    })
    .join("");
  $$(".h-bar-col", box).forEach((col) => {
    col.addEventListener("mouseenter", () => {
      $("#hourlyHoverHint").textContent = `${String(col.dataset.hour).padStart(2, "0")}:00 · ${col.dataset.cnt} 次浏览`;
    });
  });
  box.addEventListener("mouseleave", () => {
    $("#hourlyHoverHint").textContent = "悬停查看时段";
  });
}

function renderRankList(container, items, total, renderLabel, colorFn) {
  if (!items.length) {
    container.innerHTML = `<div style="font-size:12.5px;color:var(--muted-foreground);padding:12px 0;">暂无统计数据</div>`;
    return;
  }
  const max = Math.max(1, ...items.map((x) => x.count));
  container.innerHTML = items
    .map((x) => {
      const pct = (x.count / max) * 100;
      const share = total > 0 ? ((x.count / total) * 100).toFixed(1) : "0.0";
      return `<div class="rank-row">
        <div class="rank-top">
          <span>${renderLabel(x)}</span>
          <span class="mono" style="color:var(--muted-foreground);"><strong style="color:var(--foreground);">${x.count}</strong> (${share}%)</span>
        </div>
        <div class="rank-track"><div class="rank-fill" style="width:0%;background:${colorFn(x)};" data-w="${pct.toFixed(1)}%"></div></div>
      </div>`;
    })
    .join("");
  requestAnimationFrame(() => {
    $$(".rank-fill", container).forEach((f) => { f.style.width = f.dataset.w; });
  });
}

async function loadAnalytics(days = analyticsRange, notify = false) {
  analyticsRange = days;
  const res = await fetch(`/api/admin/analytics?days=${days}`, { credentials: "same-origin" });
  if (res.status === 401) return showLogin(true);
  if (!res.ok) return;
  const data = await res.json();

  $("#todayPvPill").textContent = `今日 ${data.today.pv}`;
  $("#kpiRangeLabel").textContent = `近 ${data.days} 天累计 PV`;
  animateCount($("#kpiTodayPv"), data.today.pv);
  $("#kpiTodayUvSub").textContent = `独立访客 UV ${data.today.uv}`;
  animateCount($("#kpiTotalPv"), data.totals.pv);
  $("#kpiTotalUvSub").textContent = `累计 UV ${data.totals.uv}`;
  animateCount($("#kpiCalcTotal"), data.totals.calc);
  const conv = data.totals.pv > 0 ? Math.min(100, (data.totals.calc / data.totals.pv) * 100).toFixed(1) : "0.0";
  $("#kpiCalcRateSub").textContent = `计算互动率 ${conv}%`;
  animateCount($("#kpiCardTotal"), data.totals.card);
  $("#kpiSplitSub").textContent = `拼车分摊 ${data.totals.split} 次`;

  renderTrendChart(data.series || []);
  renderHourlyBars(data.hourly || new Array(24).fill(0));

  const refTotal = (data.topReferrers || []).reduce((s, x) => s + x.count, 0);
  renderRankList(
    $("#referrerList"),
    data.topReferrers || [],
    refTotal,
    (x) => (x.domain === "direct" ? "直接访问 / 书签" : esc(x.domain)),
    () => "var(--primary)"
  );

  const thTotal = (data.topThemes || []).reduce((s, x) => s + x.count, 0);
  renderRankList(
    $("#themeRankList"),
    data.topThemes || [],
    thTotal,
    (x) => {
      const m = THEME_META[x.theme] || { name: x.theme, dot: "var(--primary)" };
      return `<span style="display:inline-flex;align-items:center;gap:7px;"><i style="width:9px;height:9px;border-radius:50%;background:${m.dot};display:inline-block;"></i>${esc(m.name)}</span>`;
    },
    (x) => (THEME_META[x.theme]?.dot || "var(--tier-high)")
  );

  if (notify) showToast("浏览量数据已刷新");
}

function switchAdminTab(tab) {
  const isOps = tab === "ops";
  $("#tabOps").classList.toggle("is-active", isOps);
  $("#tabAnalytics").classList.toggle("is-active", !isOps);
  $("#paneOps").style.display = isOps ? "block" : "none";
  $("#paneAnalytics").style.display = isOps ? "none" : "block";
  if (!isOps) loadAnalytics(analyticsRange, false);
}

function showDashboard() {
  $("#loginView").style.display = "none";
  $("#dashView").style.display = "block";
  $("#logoutBtn").style.display = "inline-flex";
  if (uptimeTimer) clearInterval(uptimeTimer);
  uptimeTimer = setInterval(() => {
    uptimeSec += 1;
    $("#uptimeText").textContent = formatUptime(uptimeSec);
  }, 1000);
  loadStatus(false);
  loadAnalytics(analyticsRange, false);
}

async function init() {
  if (safeGetStorage("vb_theme") === "light") document.documentElement.classList.remove("dark");
  updateThemeIcon();
  $("#themeToggle").addEventListener("click", toggleTheme);

  $$("[data-admintab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.admintab));
  });
  $$("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-range]").forEach((b) => b.classList.toggle("is-active", b === btn));
      loadAnalytics(Number(btn.dataset.range), false);
    });
  });
  $("#refreshAnalyticsBtn").addEventListener("click", () => loadAnalytics(analyticsRange, true));

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginSubmitBtn");
    const errEl = $("#loginError");
    btn.disabled = true;
    errEl.textContent = "";
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: $("#passwordInput").value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        errEl.textContent = data.error || `验证失败 (HTTP ${res.status})`;
        const card = $("#loginCard");
        card.classList.remove("shake-focus");
        void card.offsetWidth;
        card.classList.add("shake-focus");
      } else {
        $("#passwordInput").value = "";
        showToast("欢迎回来，已进入管理后台");
        showDashboard();
      }
    } catch {
      errEl.textContent = "无法连接后端服务";
    } finally {
      btn.disabled = false;
    }
  });

  $("#logoutBtn").addEventListener("click", async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    showLogin(true);
    showToast("已安全退出", "↺");
  });

  $("#checkUpdateBtn").addEventListener("click", () => loadStatus(true));
  $("#pullBtn").addEventListener("click", () =>
    runStreamAction("/api/admin/pull", "Git 拉取更新", ["检查工作区", "拉取远端", "校验 JS 语法", "完成更新"])
  );
  $("#deployBtn").addEventListener("click", () =>
    runStreamAction("/api/admin/deploy", "执行部署脚本", ["环境检查", "执行部署脚本", "Webhook 钩子", "健康生效"])
  );

  $("#copyLogBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentLogs.join("\n"));
      showToast("已复制执行日志");
    } catch {
      showToast("复制失败", "!");
    }
  });
  $("#clearLogBtn").addEventListener("click", () => {
    currentLogs = [];
    $("#terminalBody").innerHTML = `<div class="term-line is-info">日志已清空。</div>`;
  });

  // Check auth state on load
  try {
    const res = await fetch("/api/admin/auth-state", { credentials: "same-origin" });
    const st = await res.json();
    if (st.authenticated) showDashboard();
    else showLogin(st.configured);
  } catch {
    showLogin(false);
    $("#setupNotice").innerHTML = `<strong>当前为纯静态模式</strong><br />请运行 <code>node server.js</code> 启动后端以启用一键拉取与部署功能。`;
  }

  setTimeout(() => document.documentElement.removeAttribute("data-intro"), 1100);
}

init();

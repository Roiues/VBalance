// Vbalance — Frosted Glass Body-Portaled Calendar & Custom Select Overlays
// Guaranteed zero clipping inside overflow:hidden containers, with spring motion & month slides

let activeSelectCleanup = null;
let activeCalCleanup = null;
let globalBound = false;

function ensureGlobalListeners() {
  if (globalBound) return;
  globalBound = true;
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".gselect-wrap") && !e.target.closest(".gselect-portal")) {
      closeGlassSelect();
    }
    if (!e.target.closest("[data-opencal]") && !e.target.closest(".gcal-portal")) {
      closeGlassCalendar();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeGlassSelect();
      closeGlassCalendar();
    }
  });
  window.addEventListener("resize", () => {
    closeGlassSelect();
    closeGlassCalendar();
  });
  window.addEventListener("scroll", (e) => {
    if (e.target && e.target.closest && (e.target.closest(".gselect-portal") || e.target.closest(".gcal-portal"))) return;
    closeGlassSelect();
    closeGlassCalendar();
  }, true);
}

export function closeGlassSelect() {
  if (activeSelectCleanup) {
    activeSelectCleanup();
    activeSelectCleanup = null;
  }
}

export function closeGlassCalendar() {
  if (activeCalCleanup) {
    activeCalCleanup();
    activeCalCleanup = null;
  }
}

function positionPortal(portal, anchorRect, preferredW, estimatedH) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 10;
  const w = Math.min(preferredW, vw - margin * 2);
  let left = anchorRect.right - w;
  if (left < margin) left = anchorRect.left;
  if (left + w > vw - margin) left = vw - w - margin;
  if (left < margin) left = margin;

  const spaceBelow = vh - anchorRect.bottom - margin;
  const spaceAbove = anchorRect.top - margin;
  const openUp = spaceBelow < estimatedH && spaceAbove > spaceBelow;
  const top = openUp
    ? Math.max(margin, anchorRect.top - estimatedH - 8)
    : Math.min(vh - margin - 60, anchorRect.bottom + 8);

  portal.style.width = `${w}px`;
  portal.style.left = `${left}px`;
  portal.style.top = `${top}px`;
  portal.classList.toggle("is-up", openUp);
}

// Parse "USD · 美元" into structured badge + code + name
function splitOptionText(text, value) {
  if (text.includes("·")) {
    const [left, right] = text.split("·").map((s) => s.trim());
    const symMap = {
      USD: "$", CNY: "¥", EUR: "€", GBP: "£", HKD: "HK$", TWD: "NT$",
      JPY: "¥", SGD: "S$", KRW: "₩", CAD: "C$", AUD: "A$", RUB: "₽",
    };
    return { badge: symMap[left] || left.slice(0, 2), code: left, name: right };
  }
  return { badge: null, code: text, name: "" };
}

export function enhanceGlassSelect(selectEl, opts = {}) {
  if (!selectEl) return null;
  // Remove previous wrapper cleanly if re-enhancing
  const prevWrap = selectEl.previousElementSibling;
  if (selectEl.dataset.gselectReady === "1" && prevWrap?.classList.contains("gselect-wrap")) {
    prevWrap.remove();
  }
  ensureGlobalListeners();
  selectEl.dataset.gselectReady = "1";
  selectEl.classList.add("cselect-native");

  const wrap = document.createElement("div");
  wrap.className = "gselect-wrap";
  if (selectEl.style.width === "100%") wrap.style.width = "100%";
  else if (opts.compact) wrap.classList.add("is-compact");
  else if (selectEl.style.width) wrap.style.width = selectEl.style.width;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "gselect-btn";
  if (selectEl.style.height) btn.style.height = selectEl.style.height;
  if (selectEl.style.borderColor) btn.style.borderColor = selectEl.style.borderColor;
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");

  const renderBtnLabel = () => {
    const opt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
    const parsed = splitOptionText(opt ? opt.textContent : "", opt ? opt.value : "");
    btn.innerHTML = `
      <span class="gselect-val">
        ${parsed.badge ? `<span class="gselect-badge">${parsed.badge}</span>` : ""}
        <span class="gselect-code">${parsed.code}</span>
        ${parsed.name && !opts.hideName ? `<span class="gselect-name">${parsed.name}</span>` : ""}
      </span>
      <svg class="gselect-caret" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    `;
  };
  renderBtnLabel();
  wrap.appendChild(btn);
  selectEl.parentNode.insertBefore(wrap, selectEl);

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isAlreadyOpen = wrap.classList.contains("is-open");
    closeGlassCalendar();
    closeGlassSelect();
    if (isAlreadyOpen) return;

    const options = Array.from(selectEl.options).filter((o) => !(o.value === "" && opts.skipEmptyOption));
    const searchable = opts.searchable ?? options.length >= 7;
    const portal = document.createElement("div");
    portal.className = "gselect-portal glass-surface";
    portal.setAttribute("role", "listbox");

    portal.innerHTML = `
      ${searchable ? `<div class="gselect-search-wrap"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg><input type="text" class="gselect-search" placeholder="搜索币种或名称..." /></div>` : ""}
      <div class="gselect-list"></div>
    `;

    const listEl = portal.querySelector(".gselect-list");
    const renderItems = (filter = "") => {
      const q = filter.trim().toLowerCase();
      const filtered = options.filter((o) => !q || o.textContent.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
      if (!filtered.length) {
        listEl.innerHTML = `<div class="gselect-empty">没有匹配项</div>`;
        return;
      }
      listEl.innerHTML = filtered
        .map((o, idx) => {
          const parsed = splitOptionText(o.textContent, o.value);
          const isSel = o.value === selectEl.value;
          return `<button type="button" role="option" aria-selected="${isSel}" class="gselect-opt ${isSel ? "is-selected" : ""}" data-val="${o.value}" style="animation-delay:${Math.min(idx, 10) * 18}ms;">
            <span class="gselect-val">
              ${parsed.badge ? `<span class="gselect-badge">${parsed.badge}</span>` : ""}
              <span class="gselect-code">${parsed.code}</span>
              ${parsed.name ? `<span class="gselect-name">${parsed.name}</span>` : ""}
            </span>
            <span class="gselect-check">✓</span>
          </button>`;
        })
        .join("");

      listEl.querySelectorAll(".gselect-opt").forEach((itemBtn) => {
        itemBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          selectEl.value = itemBtn.dataset.val;
          renderBtnLabel();
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          closeGlassSelect();
        });
      });
    };

    renderItems();
    document.body.appendChild(portal);

    const rect = btn.getBoundingClientRect();
    const estH = Math.min(310, (searchable ? 46 : 0) + options.length * 38 + 18);
    const prefW = Math.max(rect.width, opts.minWidth || (searchable ? 216 : 148));
    positionPortal(portal, rect, prefW, estH);

    requestAnimationFrame(() => {
      wrap.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      portal.classList.add("is-open");
    });

    const searchInp = portal.querySelector(".gselect-search");
    if (searchInp) {
      searchInp.addEventListener("click", (ev) => ev.stopPropagation());
      searchInp.addEventListener("input", () => renderItems(searchInp.value));
      setTimeout(() => searchInp.focus(), 60);
    }

    activeSelectCleanup = () => {
      wrap.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      portal.classList.remove("is-open");
      portal.classList.add("is-closing");
      setTimeout(() => portal.remove(), 170);
    };
  });

  // Keep button label synced if select value changes programmatically
  selectEl.addEventListener("change", renderBtnLabel);
  return wrap;
}

// Body-Portaled Frosted Glass Calendar Popover
const MONTH_NAMES = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月", "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"];
const DOW_NAMES = ["日", "一", "二", "三", "四", "五", "六"];

function fmtISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function openGlassCalendar(anchorEl, initialISO, getRelLabel, onPick) {
  ensureGlobalListeners();
  closeGlassSelect();
  const prevSame = activeCalCleanup && activeCalCleanup._anchor === anchorEl;
  closeGlassCalendar();
  if (prevSame) return;

  const parsedInit = initialISO && /^\d{4}-\d{2}-\d{2}$/.test(initialISO)
    ? new Date(Number(initialISO.slice(0, 4)), Number(initialISO.slice(5, 7)) - 1, Number(initialISO.slice(8, 10)))
    : new Date();
  let viewY = parsedInit.getFullYear();
  let viewM = parsedInit.getMonth();
  let selectedISO = initialISO || fmtISO(parsedInit);
  const todayISO = fmtISO(new Date());

  const portal = document.createElement("div");
  portal.className = "gcal-portal glass-surface";
  portal.setAttribute("role", "dialog");
  portal.setAttribute("aria-label", "选择到期日期");
  portal.addEventListener("click", (e) => e.stopPropagation());

  const renderMonth = (dir = 0) => {
    const firstDow = new Date(viewY, viewM, 1).getDay();
    const daysInMonth = new Date(viewY, viewM + 1, 0).getDate();
    const prevDays = new Date(viewY, viewM, 0).getDate();

    let cells = DOW_NAMES.map((d) => `<span class="gcal-dow">${d}</span>`).join("");
    // Leading prev-month days
    for (let i = firstDow - 1; i >= 0; i--) {
      const dt = new Date(viewY, viewM - 1, prevDays - i);
      cells += `<button type="button" class="gcal-day is-out" data-iso="${fmtISO(dt)}">${prevDays - i}</button>`;
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewY, viewM, d);
      const iso = fmtISO(dt);
      const cls = ["gcal-day", iso === todayISO ? "is-today" : "", iso === selectedISO ? "is-sel" : ""].filter(Boolean).join(" ");
      cells += `<button type="button" class="${cls}" data-iso="${iso}">${d}</button>`;
    }
    // Trailing next-month days to always form a sleek 42-cell symmetric grid
    const totalShown = firstDow + daysInMonth;
    const rem = totalShown <= 35 ? 35 - totalShown : 42 - totalShown;
    for (let d = 1; d <= rem; d++) {
      const dt = new Date(viewY, viewM + 1, d);
      cells += `<button type="button" class="gcal-day is-out" data-iso="${fmtISO(dt)}">${d}</button>`;
    }

    const selDate = /^\d{4}-\d{2}-\d{2}$/.test(selectedISO)
      ? new Date(Number(selectedISO.slice(0, 4)), Number(selectedISO.slice(5, 7)) - 1, Number(selectedISO.slice(8, 10)))
      : new Date();
    const relText = getRelLabel ? getRelLabel(selDate) : "";
    const animCls = dir > 0 ? "is-slide-next" : dir < 0 ? "is-slide-prev" : "";

    portal.innerHTML = `
      <div class="gcal-head">
        <button type="button" class="gcal-nav" data-nav="-1" aria-label="上个月">‹</button>
        <div class="gcal-title-pill">
          <span class="mono">${viewY}</span> 年 <strong>${MONTH_NAMES[viewM]}</strong>
        </div>
        <button type="button" class="gcal-nav" data-nav="1" aria-label="下个月">›</button>
      </div>
      <div class="gcal-grid ${animCls}">${cells}</div>
      <div class="gcal-jumps">
        <button type="button" class="gcal-chip" data-jump="30">+1 月</button>
        <button type="button" class="gcal-chip" data-jump="91">+1 季</button>
        <button type="button" class="gcal-chip" data-jump="182">+半年</button>
        <button type="button" class="gcal-chip" data-jump="365">+1 年</button>
      </div>
      <div class="gcal-foot">
        <span class="mono">${selectedISO}</span>
        <span class="gcal-rel">${relText}</span>
      </div>
    `;

    portal.querySelectorAll("[data-nav]").forEach((b) => {
      b.addEventListener("click", () => {
        const delta = Number(b.dataset.nav);
        viewM += delta;
        if (viewM < 0) { viewM = 11; viewY--; }
        if (viewM > 11) { viewM = 0; viewY++; }
        renderMonth(delta);
      });
    });

    portal.querySelectorAll(".gcal-day").forEach((b) => {
      b.addEventListener("click", () => {
        selectedISO = b.dataset.iso;
        b.classList.add("is-sel", "is-pop");
        setTimeout(() => {
          onPick(selectedISO);
          closeGlassCalendar();
        }, 140);
      });
    });

    portal.querySelectorAll("[data-jump]").forEach((b) => {
      b.addEventListener("click", () => {
        const dt = new Date();
        dt.setDate(dt.getDate() + Number(b.dataset.jump));
        onPick(fmtISO(dt));
        closeGlassCalendar();
      });
    });
  };

  renderMonth(0);
  document.body.appendChild(portal);
  positionPortal(portal, anchorEl.getBoundingClientRect(), 304, 378);

  requestAnimationFrame(() => portal.classList.add("is-open"));

  const cleanup = () => {
    portal.classList.remove("is-open");
    portal.classList.add("is-closing");
    setTimeout(() => portal.remove(), 180);
  };
  cleanup._anchor = anchorEl;
  activeCalCleanup = cleanup;
}

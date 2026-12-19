// Custom NumberFlow-inspired Rolling Odometer Digit Component (zero dependencies)

export class RollingNumber {
  constructor(el, options = {}) {
    this.el = el;
    this.el.classList.add("roller");
    this.decimals = options.decimals ?? 2;
    this.prefix = options.prefix ?? "";
    this.suffix = options.suffix ?? "";
    this.signed = options.signed ?? false;
    this.currentStr = "";
    this.slotEls = [];
  }

  set(text, { prefix, suffix, animate = true } = {}) {
    if (prefix !== undefined) this.prefix = prefix;
    if (suffix !== undefined) this.suffix = suffix;

    const fullStr = String(text);
    const decIndex = fullStr.indexOf(".");

    // Rebuild DOM only if structure (count/positions of digits vs symbols) changes
    const prevPattern = this.currentStr.replace(/\d/g, "#");
    const nextPattern = fullStr.replace(/\d/g, "#");

    if (prevPattern !== nextPattern || !this.el.childElementCount) {
      this.el.innerHTML = "";
      this.slotEls = [];

      if (this.prefix) {
        const p = document.createElement("span");
        p.className = "roller-prefix";
        p.textContent = this.prefix;
        this.el.appendChild(p);
      }

      for (let i = 0; i < fullStr.length; i++) {
        const ch = fullStr[i];
        const isDec = decIndex >= 0 && i >= decIndex;
        if (/\d/.test(ch)) {
          const slot = document.createElement("span");
          slot.className = `roller-slot${isDec ? " is-dec" : ""}`;
          slot.style.width = "0.62em";

          const reel = document.createElement("span");
          reel.className = "roller-reel";
          for (let d = 0; d <= 9; d++) {
            const cell = document.createElement("span");
            cell.textContent = String(d);
            reel.appendChild(cell);
          }
          slot.appendChild(reel);
          this.el.appendChild(slot);

          const startDigit = animate && this.currentStr === "" ? 0 : parseInt(ch, 10);
          reel.style.transition = "none";
          reel.style.transform = `translateY(${-startDigit * 1.16}em)`;
          this.slotEls.push({ type: "digit", index: i, reel, value: startDigit });

          if (animate && this.currentStr === "") {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                reel.style.transition = `transform ${0.46 + i * 0.04}s cubic-bezier(0.22, 1.08, 0.36, 1)`;
                reel.style.transform = `translateY(${-parseInt(ch, 10) * 1.16}em)`;
              });
            });
          }
        } else {
          const sym = document.createElement("span");
          sym.className = `roller-char${isDec ? " is-dec" : ""}`;
          sym.textContent = ch;
          this.el.appendChild(sym);
          this.slotEls.push({ type: "char", index: i, el: sym });
        }
      }

      if (this.suffix) {
        const s = document.createElement("span");
        s.className = "roller-suffix";
        s.textContent = this.suffix;
        this.el.appendChild(s);
      }
    } else {
      // Smoothly roll existing reels to new digits
      let dOrder = 0;
      for (const slot of this.slotEls) {
        const ch = fullStr[slot.index];
        if (slot.type === "digit") {
          const target = parseInt(ch, 10);
          if (target !== slot.value) {
            slot.reel.style.transition = animate
              ? `transform ${0.42 + dOrder * 0.035}s cubic-bezier(0.22, 1.08, 0.36, 1)`
              : "none";
            slot.reel.style.transform = `translateY(${-target * 1.16}em)`;
            slot.value = target;
          }
          dOrder++;
        } else {
          slot.el.textContent = ch;
        }
      }
      const pEl = this.el.querySelector(".roller-prefix");
      if (pEl) pEl.textContent = this.prefix;
      const sEl = this.el.querySelector(".roller-suffix");
      if (sEl) sEl.textContent = this.suffix;
    }

    this.currentStr = fullStr;
  }
}

export function splitMoneyParts(amount, decimals = 2) {
  const num = Number.isFinite(amount) ? amount : 0;
  const formatted = Math.abs(num).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return {
    sign: num < -0.0001 ? "-" : "",
    text: formatted,
  };
}

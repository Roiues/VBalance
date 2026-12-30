// SVG fragments shared by the calculator, train and standalone trade card.
// Inline the motion rules so an exported SVG needs no scripts or external styles.
export const stationMotion = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes star-breathe { 50% { transform:translateY(-3px) scale(1.015,1.025) } }
  @keyframes star-blink { 0%,38%,44%,78%,84%,100% { transform:scaleY(1) } 41%,81% { transform:scaleY(.08) } }
  @keyframes star-tail { 50% { transform:rotate(18deg) } }
  @keyframes star-tilt { 0%,55%,100% { transform:rotate(-3deg) } 68%,84% { transform:rotate(8deg) } }
  @keyframes star-pulse { 50% { transform:scale(1.14); opacity:.64 } }
  @keyframes star-flash { 50% { transform:scale(.44) rotate(45deg); opacity:.42 } }
  @keyframes star-meteor {
    0%,14%,34%,100% { opacity:0 }
    14% { transform:none }
    18%,28% { opacity:1 }
    34%,100% { transform:translate(-175px,83px) }
  }
  @keyframes star-drift { to { transform:translateX(-22px) } }
  .star-breathe { transform-origin:0 74px;animation:star-breathe 3s ease-in-out infinite }
  .star-blink { transform-origin:0 2px;animation:star-blink 4.7s ease-in-out infinite }
  .star-tail { transform-origin:48px 57px;animation:star-tail 2.5s ease-in-out infinite }
  .star-tilt { transform-origin:0 28px;animation:star-tilt 6s ease-in-out infinite }
  .star-pulse { animation:star-pulse 2s ease-in-out infinite }
  .star-flash { animation:star-flash 2.5s ease-in-out infinite }
  .star-meteor { animation:star-meteor 6s linear infinite }
  .star-drift { animation:star-drift 9s ease-in-out infinite alternate }
}`;

export function starField(width, height, staticExport = false) {
  return Array.from({length: Math.ceil(width/12)}, (_,i) => {
    const x = (19 + i*137) % width;
    const y = 9 + (i*37 + i*i*7) % (height-18);
    return i%4 ? `<circle cx="${x}" cy="${y}" r="${i%3 === 0 ? 1.7 : 1}" fill="#FFF1DE" opacity=".72"/>`
      : `<g transform="translate(${x} ${y})"><path class="star-flash"${staticExport ? "" : ` style="animation-delay:-${i%7*.35}s"`} d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8" fill="#FFE5A1"/></g>`;
  }).join("");
}

export function fallingStar(x,y) {
  return `<g transform="translate(${x} ${y})"><g class="star-meteor" fill="#FFF4CA" opacity="0">
    <path d="M-1-1L70-33 1 2Z"/><circle r="3"/>
  </g></g>`;
}

export function crescent(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <circle r="44" fill="#FFDC97" opacity=".09"/><circle r="34" fill="#FFF3AD" opacity=".13"/>
    <path d="M6-25A26 26 0 1 0 25 7A22 22 0 0 1 6-25" fill="#FFE7A0"/>
  </g>`;
}

export function stationCat(fur = "#FFF5DB", conductor = true) {
  const edge = "#392745";
  return `<g stroke="${edge}" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
    <g class="star-tail">
      <path d="M31 49Q77 62 72 26C66 10 92 5 94 27Q97 77 40 71" fill="#FFA865"/>
      <path d="M74 32l18 1m-21 11 17 7" stroke="#C86B42" stroke-width="6"/>
    </g>
    <g class="star-breathe">
      <path d="M-48 38Q-64 77-30 78H35Q64 76 48 36Q10-14-48 38Z" fill="${fur}"/>
      <path d="M-45 30L-71 49l16 1-3 12 30-23" fill="#F9717D"/>
      <path d="M-48 28Q0 51 48 28L42 45Q0 61-42 45Z" fill="#F9717D"/>
      <g class="star-tilt">
        <path d="M-60-9Q-62-61-51-57Q-40-56-23-37Q0-43 23-37Q42-57 51-57Q62-58 60-9C83 54-81 54-60-9Z" fill="${fur}"/>
        <path d="M-59-10Q-60-58-51-55Q-38-51-25-36Q-33-12-59-10" fill="#FFAA61" stroke="none"/>
        <path d="M24-36Q48-59 53-55Q59-49 58-10Q29-8 24-36" fill="#695572" stroke="none"/>
        <path d="M-51-23L-50-45L-35-32ZM51-23L50-45L35-32Z" fill="#FE998F" stroke="none"/>
        <g class="star-blink" stroke="none" fill="${edge}">
          <ellipse cx="-25" cy="1" rx="6.8" ry="8.6"/><ellipse cx="25" cy="1" rx="6.8" ry="8.6"/>
          <circle cx="-27" cy="-2" r="2.8" fill="white"/><circle cx="23" cy="-2" r="2.8" fill="white"/>
        </g>
        <path d="M-9 9Q-4 16 0 9Q4 16 9 9M-2 5H2L0 7Z" stroke-width="2.8" fill="none"/>
        <path d="M-49 6l-19-3m20 10-17 5m114-12 19-3m-20 10 17 5" stroke-width="2"/>
        <path d="M-41 10h8m66 0h8" stroke="#FE9E9F" stroke-width="7"/>
        ${conductor ? `<g transform="rotate(-9 0 -43)">
          <path d="M-31-40L-41-62Q-48-76 0-82Q46-78 41-62L31-40Z" fill="#53528C"/>
          <path d="M-34-49Q0-55 34-49L32-41H-32Z" fill="#FFC359" stroke-width="2"/>
          <path d="M-34-40Q0-46 34-40Q5-20-34-40Z" fill="#30274E"/>
          <path d="M0-75L4-68L13-67L7-61L8-53L0-57L-8-53L-7-61L-13-67L-4-68Z" fill="#FFDB77" stroke-width="2"/>
        </g>` : ""}
      </g>
      <g transform="translate(0 56)">
        <circle class="star-pulse" r="35" fill="#FFCF55" stroke="none" opacity=".18"/>
        <path d="M-6-21Q0-34 6-21L11-11L24-9Q35-7 26 2L17 10L19 22Q20 32 10 27L0 21L-10 27Q-20 32-19 22L-17 10L-26 2Q-35-7-24-9L-11-11Z" fill="#FFCD55" stroke="#944F36" stroke-width="2.7"/>
        <path d="M-6-11L-1-20" stroke="#FFF4BC" stroke-width="4"/>
        <path d="M-6 1v2m12-2v2" stroke-width="3"/>
      </g>
      <path d="M-44 49C-26 35-11 45-18 59C-27 73-49 68-44 49ZM44 49C26 35 11 45 18 59C27 73 49 68 44 49Z" fill="${fur}"/>
    </g>
  </g>`;
}

export const CAT_SILHOUETTE = "M -64,68 C -76,40 -74,-10 -56,-34 C -60,-62 -52,-76 -38,-72 C -28,-69 -20,-58 -14,-54 C -5,-56 5,-56 14,-54 C 20,-58 28,-69 38,-72 C 52,-76 60,-62 56,-34 C 74,-10 76,40 64,68 Z";

export function renderMochiCat({
  clipId,
  position = "translate(562, 148)",
  tailFill,
  bodyFill,
  innerEarFill,
  inkStroke,
  eyeStyle = "open", // "open" | "happy" | "wink"
  eyeColor,
  blushFill = "#FF9EB5",
  mouthStroke,
  furMarkings = "",
  props = "",
}) {
  const eyeFill = eyeColor || inkStroke;
  const mouthCol = mouthStroke || inkStroke;
  let eyesSVG = "";
  if (eyeStyle === "happy") {
    eyesSVG = `
      <g transform="translate(0, -4)">
        <g class="vb-happy-eye">
          <path d="M -36,2 Q -28,-8 -20,2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 20,2 Q 28,-8 36,2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      </g>`;
  } else if (eyeStyle === "wink") {
    eyesSVG = `
      <g transform="translate(0, -4)">
        <g class="vb-blink">
          <ellipse cx="-28" cy="0" rx="5.8" ry="7" fill="${eyeFill}"/>
          <circle cx="-30" cy="-2.5" r="2.2" fill="#FFFFFF"/>
        </g>
        <g class="vb-happy-eye">
          <path d="M 20,2 Q 28,-7 36,2" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      </g>`;
  } else {
    eyesSVG = `
      <g transform="translate(0, -4)">
        <g class="vb-blink">
          <ellipse cx="-28" cy="0" rx="5.8" ry="7" fill="${eyeFill}"/>
          <circle cx="-30" cy="-2.5" r="2.2" fill="#FFFFFF"/>
          <ellipse cx="28" cy="0" rx="5.8" ry="7" fill="${eyeFill}"/>
          <circle cx="26" cy="-2.5" r="2.2" fill="#FFFFFF"/>
        </g>
      </g>`;
  }

  return `
    <g transform="${position}">
      <g class="vb-cat-breathe">
        <g transform="translate(56, 45)">
          <g class="vb-tail-wag">
            <path d="M 0,7 C 36,3 48,-29 34,-49 C 26,-59 14,-53 18,-41 C 22,-29 18,-11 0,-7 Z" fill="${tailFill}" stroke="${inkStroke}" stroke-width="2.8" stroke-linejoin="round"/>
          </g>
        </g>
        <g clip-path="url(#${clipId})">
          <path d="${CAT_SILHOUETTE}" fill="${bodyFill}"/>
          <path d="M -48,-40 C -50,-56 -44,-63 -36,-60 C -30,-58 -24,-50 -22,-46 Z" fill="${innerEarFill}"/>
          <path d="M 48,-40 C 50,-56 44,-63 36,-60 C 30,-58 24,-50 22,-46 Z" fill="${innerEarFill}"/>
          <ellipse cx="0" cy="48" rx="40" ry="26" fill="#FFFFFF" fill-opacity="0.35"/>
          ${furMarkings}
        </g>
        <path d="${CAT_SILHOUETTE}" fill="none" stroke="${inkStroke}" stroke-width="3" stroke-linejoin="round"/>
        ${eyesSVG}
        <ellipse cx="-43" cy="6" rx="9" ry="4.8" fill="${blushFill}" fill-opacity="0.52"/>
        <ellipse cx="43" cy="6" rx="9" ry="4.8" fill="${blushFill}" fill-opacity="0.52"/>
        <path d="M -9,4 Q -4.5,11 0,5.5 Q 4.5,11 9,4" fill="none" stroke="${mouthCol}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <g stroke="${inkStroke}" stroke-width="1.8" stroke-linecap="round" opacity="0.6">
          <g transform="translate(-58, 2)"><g class="vb-whisker-l"><line x1="0" y1="-4" x2="-11" y2="-6"/><line x1="-1" y1="4" x2="-12" y2="5"/></g></g>
          <g transform="translate(58, 2)"><g class="vb-whisker-r"><line x1="0" y1="-4" x2="11" y2="-6"/><line x1="1" y1="4" x2="12" y2="5"/></g></g>
        </g>
        ${props}
      </g>
    </g>`;
}

export function kitten(id, position, color = "#FFBB72", eyeStyle = "open", props = "") {
  return `<defs><clipPath id="${id}"><path d="${CAT_SILHOUETTE}"/></clipPath></defs>` +
    renderMochiCat({
      clipId: id, position, eyeStyle, props,
      tailFill: color, bodyFill: color, innerEarFill: "#FFAFAB", inkStroke: "#593328",
      furMarkings: `<path d="M-14 -55v12 M0 -56v18 M14 -55v12" fill="none" stroke="#9D4626" stroke-opacity=".33" stroke-width="6" stroke-linecap="round"/>`,
    });
}

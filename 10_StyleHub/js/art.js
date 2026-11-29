/* =========================================================
   StyleHub — product illustrations (SVG) & UI icons
   ========================================================= */

function shade(hex, amt) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const n = parseInt(c, 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function isLight(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 170;
}

const ART_SHAPES = {
  tshirt: (c, d) => `
    <path d="M70 42 L46 52 L24 82 L46 98 L60 86 L60 166 Q100 172 140 166 L140 86 L154 98 L176 82 L154 52 L130 42 Q100 64 70 42Z" fill="${c}"/>
    <path d="M70 42 Q100 64 130 42" fill="none" stroke="${d}" stroke-width="4"/>
    <path d="M60 86 L60 96 M140 86 L140 96" stroke="${d}" stroke-width="2" opacity=".5"/>`,
  shirt: (c, d) => `
    <path d="M72 38 L48 48 L30 128 L48 132 L62 84 L62 170 L138 170 L138 84 L152 132 L170 128 L152 48 L128 38 L100 58Z" fill="${c}"/>
    <path d="M72 38 L86 66 L100 58 L114 66 L128 38 L112 34 L100 46 L88 34Z" fill="${d}" opacity=".55"/>
    <line x1="100" y1="58" x2="100" y2="170" stroke="${d}" stroke-width="2" opacity=".6"/>
    ${[78, 98, 118, 138, 158].map(y => `<circle cx="106" cy="${y}" r="2.6" fill="${d}"/>`).join('')}
    <path d="M30 128 L48 132" stroke="${d}" stroke-width="5"/><path d="M152 132 L170 128" stroke="${d}" stroke-width="5"/>`,
  kurta: (c, d) => `
    <path d="M74 32 L52 42 L36 120 L52 124 L64 80 L58 182 L142 182 L136 80 L148 124 L164 120 L148 42 L126 32 L100 50Z" fill="${c}"/>
    <path d="M100 50 L100 96" stroke="${d}" stroke-width="3"/>
    <path d="M86 40 Q100 56 114 40" fill="none" stroke="${d}" stroke-width="3"/>
    <g fill="${d}" opacity=".7">${[70, 84, 98, 112, 126].map(x => `<circle cx="${x}" cy="172" r="3"/>`).join('')}
    ${[110, 126, 142].map(y => `<path d="M100 ${y} l5 5 l-5 5 l-5 -5z"/>`).join('')}</g>`,
  dress: (c, d) => `
    <path d="M84 30 L84 52 M116 30 L116 52" stroke="${d}" stroke-width="4"/>
    <path d="M80 52 L120 52 L124 84 Q150 130 166 176 Q100 186 34 176 Q50 130 76 84Z" fill="${c}"/>
    <path d="M76 84 Q100 92 124 84" fill="none" stroke="${d}" stroke-width="5"/>
    <path d="M70 120 Q76 150 66 178 M100 96 L100 182 M130 120 Q124 150 134 178" fill="none" stroke="${d}" stroke-width="2" opacity=".35"/>`,
  skirt: (c, d) => `
    <rect x="66" y="46" width="68" height="14" rx="3" fill="${d}"/>
    <path d="M66 60 L134 60 L166 160 Q100 172 34 160Z" fill="${c}"/>
    ${[52, 72, 92, 108, 128, 148].map((x, i) => `<path d="M${76 + i * 9.5} 60 L${x} 164" stroke="${d}" stroke-width="2" opacity=".4"/>`).join('')}`,
  jeans: (c, d) => `
    <path d="M64 30 L136 30 L144 176 L108 176 L100 82 L92 176 L56 176Z" fill="${c}"/>
    <rect x="64" y="30" width="72" height="12" fill="${d}"/>
    <path d="M100 42 L100 82" stroke="${d}" stroke-width="2"/>
    <path d="M70 42 Q72 60 88 60 M130 42 Q128 60 112 60" fill="none" stroke="${d}" stroke-width="2" opacity=".7"/>
    <path d="M60 172 L92 172 M108 172 L140 172" stroke="${d}" stroke-width="3" opacity=".6"/>`,
  blazer: (c, d) => `
    <path d="M70 36 L44 48 L28 140 L46 144 L58 90 L58 172 L142 172 L142 90 L154 144 L172 140 L156 48 L130 36 L100 52Z" fill="${c}"/>
    <path d="M70 36 L84 92 L100 120 L80 74 L92 62Z M130 36 L116 92 L100 120 L120 74 L108 62Z" fill="${d}"/>
    <path d="M86 40 L100 52 L114 40 L100 122Z" fill="#f4efe6"/>
    <circle cx="104" cy="136" r="3" fill="${d}"/><circle cx="104" cy="152" r="3" fill="${d}"/>
    <path d="M66 140 L86 140 M122 108 L136 108" stroke="${d}" stroke-width="3"/>`,
  coat: (c, d) => `
    <path d="M72 30 L46 42 L30 150 L48 154 L58 92 L54 186 L146 186 L142 92 L152 154 L170 150 L154 42 L128 30 L100 50Z" fill="${c}"/>
    <path d="M72 30 L86 86 L100 108 L82 70 L92 56Z M128 30 L114 86 L100 108 L118 70 L108 56Z" fill="${d}"/>
    <line x1="100" y1="108" x2="100" y2="186" stroke="${d}" stroke-width="2"/>
    <path d="M58 116 L142 116" stroke="${d}" stroke-width="7" opacity=".8"/>
    <circle cx="90" cy="134" r="3" fill="${d}"/><circle cx="110" cy="134" r="3" fill="${d}"/>`,
  jacket: (c, d) => `
    <path d="M72 38 L46 50 L30 138 L50 142 L60 92 L60 168 L140 168 L140 92 L150 142 L170 138 L154 50 L128 38 Q100 50 72 38Z" fill="${c}"/>
    ${[66, 86, 106, 126, 146].map(y => `<path d="M60 ${y} L140 ${y}" stroke="${d}" stroke-width="2" opacity=".45"/>`).join('')}
    <path d="M38 80 L54 82 M162 80 L146 82 M34 104 L52 106 M166 104 L148 106" stroke="${d}" stroke-width="2" opacity=".45"/>
    <path d="M78 34 Q100 26 122 34 L122 46 Q100 54 78 46Z" fill="${d}"/>
    <line x1="100" y1="50" x2="100" y2="168" stroke="${d}" stroke-width="3"/>`,
  hoodie: (c, d) => `
    <path d="M74 44 Q70 18 100 16 Q130 18 126 44" fill="${d}"/>
    <path d="M72 42 L46 54 L30 140 L50 144 L60 96 L60 170 L140 170 L140 96 L150 144 L170 140 L154 54 L128 42 Q100 70 72 42Z" fill="${c}"/>
    <path d="M78 130 L122 130 L128 156 L72 156Z" fill="${d}" opacity=".45"/>
    <path d="M92 58 L90 92 M108 58 L110 92" stroke="#f4efe6" stroke-width="2.5"/>
    <path d="M60 164 L140 164 M30 140 L50 144 M150 144 L170 140" stroke="${d}" stroke-width="5"/>`,
  sneaker: (c, d) => `
    <path d="M24 128 Q22 96 48 96 L78 96 Q92 70 116 80 L160 110 Q182 118 178 140 L24 140Z" fill="${c}"/>
    <path d="M22 140 L180 140 Q182 156 166 156 L34 156 Q20 156 22 140Z" fill="${isLight(c) ? '#3a3a3a' : '#f4efe6'}"/>
    <path d="M86 98 L100 120 M96 92 L110 114 M106 88 L120 108" stroke="${d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 128 Q90 118 130 132" fill="none" stroke="${d}" stroke-width="5" opacity=".7"/>
    <circle cx="48" cy="112" r="4" fill="${d}"/>`,
  shoe: (c, d) => `
    <path d="M26 132 Q26 104 50 104 L90 104 Q106 92 126 102 L164 118 Q182 126 178 142 L26 142Z" fill="${c}"/>
    <path d="M24 142 L180 142 L178 150 L26 150Z" fill="${d}"/>
    <path d="M88 104 Q100 120 126 102" fill="none" stroke="${d}" stroke-width="3"/>
    <path d="M96 106 L112 104 M98 112 L114 110" stroke="#f4efe6" stroke-width="2"/>
    <path d="M30 128 Q50 118 74 120" fill="none" stroke="${d}" stroke-width="2" opacity=".5"/>`,
  heel: (c, d) => `
    <path d="M36 92 Q42 80 60 86 L132 124 Q170 132 172 146 L150 146 Q120 132 96 132 L58 132 Q36 126 36 92Z" fill="${c}"/>
    <path d="M36 92 L46 168 L60 168 L58 132" fill="${d}"/>
    <path d="M150 146 L174 146 L172 152 L148 152Z" fill="${d}"/>
    <path d="M62 98 Q92 112 120 122" fill="none" stroke="${shade(c, .35)}" stroke-width="3" opacity=".6"/>`,
  boot: (c, d) => `
    <path d="M62 30 L116 30 L118 112 Q140 116 164 124 Q182 132 178 148 L62 148Z" fill="${c}"/>
    <path d="M62 148 L180 148 L178 160 L62 160Z" fill="${d}"/>
    <path d="M92 60 Q100 92 92 124 Q84 92 92 60Z" fill="${d}" opacity=".55"/>
    <rect x="104" y="20" width="10" height="20" rx="3" fill="${d}"/>`,
  bag: (c, d) => `
    <path d="M70 80 Q70 34 100 34 Q130 34 130 80" fill="none" stroke="${d}" stroke-width="8"/>
    <path d="M40 78 L160 78 L170 170 L30 170Z" fill="${c}"/>
    <path d="M40 78 L160 78 L162 98 L38 98Z" fill="${d}" opacity=".4"/>
    <rect x="92" y="92" width="16" height="12" rx="2" fill="#d9b25c"/>
    <path d="M44 160 L156 160" stroke="${d}" stroke-width="2" opacity=".5" stroke-dasharray="4 4"/>`,
  watch: (c, d) => `
    <rect x="80" y="18" width="40" height="164" rx="10" fill="${d}"/>
    <path d="M80 40 L120 40 M80 60 L120 60 M80 140 L120 140 M80 160 L120 160" stroke="${shade(d, .3)}" stroke-width="2"/>
    <circle cx="100" cy="100" r="40" fill="${c}"/>
    <circle cx="100" cy="100" r="32" fill="#f7f4ee"/>
    ${[0, 90, 180, 270].map(a => `<rect x="99" y="72" width="2" height="7" fill="#333" transform="rotate(${a} 100 100)"/>`).join('')}
    <path d="M100 100 L100 78 M100 100 L114 108" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="138" y="94" width="8" height="12" rx="2" fill="${c}"/>`,
  sunglasses: (c, d) => `
    <path d="M24 84 L176 84" stroke="${c}" stroke-width="5"/>
    <path d="M30 86 Q28 136 62 136 Q92 136 90 92Z" fill="#2c2c34" stroke="${c}" stroke-width="5"/>
    <path d="M170 86 Q172 136 138 136 Q108 136 110 92Z" fill="#2c2c34" stroke="${c}" stroke-width="5"/>
    <path d="M90 92 Q100 82 110 92" fill="none" stroke="${c}" stroke-width="5"/>
    <path d="M42 98 Q50 92 60 96 M122 98 Q130 92 140 96" stroke="#ffffff" stroke-width="3" opacity=".35"/>`,
  cap: (c, d) => `
    <path d="M44 124 Q44 58 100 56 Q156 58 156 124Z" fill="${c}"/>
    <path d="M100 56 L100 124 M72 64 Q80 92 74 124 M128 64 Q120 92 126 124" stroke="${d}" stroke-width="2" opacity=".6" fill="none"/>
    <path d="M40 124 L156 124 Q186 126 184 140 Q150 146 40 134Z" fill="${d}"/>
    <circle cx="100" cy="56" r="5" fill="${d}"/>`,
  belt: (c, d) => `
    <path d="M16 100 Q100 70 184 100 L184 122 Q100 92 16 122Z" fill="${c}"/>
    <rect x="76" y="78" width="40" height="40" rx="6" fill="none" stroke="#c7c7c7" stroke-width="6" transform="rotate(-4 96 98)"/>
    <path d="M96 84 L96 114" stroke="#c7c7c7" stroke-width="4"/>
    ${[136, 150, 164].map(x => `<circle cx="${x}" cy="${102 + (x - 136) * .25}" r="3" fill="${d}"/>`).join('')}
    <path d="M24 108 Q100 80 176 108" fill="none" stroke="${d}" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>`
};

/* Returns an SVG illustration of a product. bg = soft tinted backdrop */
function productArt(art, color, opts = {}) {
  const c = color || '#999';
  const d = shade(c, isLight(c) ? -0.35 : -0.4);
  const bg1 = shade(c, .86), bg2 = shade(c, .74);
  const gid = 'g' + Math.random().toString(36).slice(2, 8);
  const shape = (ART_SHAPES[art] || ART_SHAPES.tshirt)(c, d);
  return `<svg viewBox="0 0 200 200" class="art-svg" role="img" aria-label="${opts.label || art}" preserveAspectRatio="xMidYMid meet">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
    ${opts.noBg ? '' : `<rect x="-200" y="-200" width="600" height="600" fill="${shade(c, .8)}"/><rect x="-20" y="-60" width="240" height="320" fill="url(#${gid})"/>`}
    <ellipse cx="100" cy="186" rx="62" ry="6" fill="#000" opacity=".07"/>
    <g transform="translate(${opts.zoom ? '-20 -20) scale(1.2' : '0 0'})">${shape}</g>
  </svg>`;
}

/* ---------- UI icons (stroke style) ---------- */
const I = (p, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
const ICONS = {
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  heart: I('<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z"/>'),
  heartFill: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z"/></svg>',
  bag: I('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  menu: I('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  close: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  star: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z"/></svg>',
  truck: I('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  shield: I('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>'),
  refresh: I('<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>'),
  chat: I('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  edit: I('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>'),
  chevR: I('<path d="m9 6 6 6-6 6"/>'),
  chevL: I('<path d="m15 6-6 6 6 6"/>'),
  chevD: I('<path d="m6 9 6 6 6-6"/>'),
  filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  check: I('<path d="m5 12 5 5 9-10"/>'),
  ruler: I('<path d="M3 17 17 3l4 4L7 21l-4-4Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>'),
  pin: I('<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>'),
  box: I('<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
  logout: I('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>'),
  door: I('<path d="M4 21h16M6 21V4h12v17"/><circle cx="14.5" cy="12.5" r=".8" fill="currentColor"/>'),
  grid: I('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'),
  tag: I('<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
  card: I('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>'),
  bolt: I('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  sparkle: I('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'),
  moon: I('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>'),
  eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  print: I('<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>'),
  lock: I('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  upi: I('<path d="M7 4 4 20M13 4l-3 16M14 8l6 4-6 4"/>'),
  cash: I('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>'),
  bank: I('<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
  home: I('<path d="M3 11 12 4l9 7M5 10v10h14V10"/>'),
  arrowR: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>')
};

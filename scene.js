/* The view behind each day: a river valley like the Potomac along the C&O.
   The sky tells you the kind of day. The hills are different every day (seeded by its place in the plan). */
const Scene = (function () {
  "use strict";
  const NIGHT = "#0b1020";
  // sky: top to horizon. sun: the light. near: tint of the closest hills.
  const SKY = {
    easy: { sky: [NIGHT, "#12343f", "#25847f", "#f6cf9b"], sun: "#fff0cf", hill: "#1c6a6b" },
    hard: { sky: [NIGHT, "#43152f", "#c23b3f", "#ffb46e"], sun: "#ffe3b0", hill: "#8c2a3c" },
    race: { sky: [NIGHT, "#4a2c0e", "#d98a16", "#ffe8a0"], sun: "#fffbe6", hill: "#8a5310" },
    lift: { sky: [NIGHT, "#2a1d57", "#7b57c9", "#ffb9cf"], sun: "#ffe6ee", hill: "#513a94" },
    rest: { sky: [NIGHT, "#17233f", "#36507c", "#93abd0"], sun: "#eef3ff", hill: "#2d4469", moon: 1 },
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  const f = (n) => n.toFixed(1);

  function svg(kind, seed) {
    const c = SKY[kind], id = "s" + kind + seed;
    const screen = document.documentElement.clientWidth;
    const wide = screen >= 700, z = wide ? 1.7 : 1; // same width as in styles.css. On a wide screen the sun, hills and trees are drawn larger
    const W = wide ? screen : Math.max(390, Math.min(520, screen)); // wider screens see more valley, not a bigger one
    const cut = Math.max(0, 390 - screen) * 0.3; // narrow screens lose a little of each side, which keeps the sun clear of the words
    const r = (n) => { const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    // A ridge line that stands higher on the left, so the light sits in the valley on the right. Wide screens see the far side rise too.
    const ridge = (n, base, left, amp) => {
      const p = r(n) * 6.28, q = r(n + 1) * 6.28, pts = [];
      for (let x = -10; x <= W + 10; x += 8) {
        const k = 1 - Math.max(0, Math.min(1, x / W)), rise = wide ? 0.6 * Math.pow(Math.max(0, 0.24 - k) / 0.24, 1.5) : 0, u = x / z;
        pts.push([x, base - left * (Math.pow(k, 1.25) + rise) - amp * z * (Math.sin(u / 47 + p) + 0.5 * Math.sin(u / 21 + q) + 0.22 * Math.sin(u / 9 + p))]);
      }
      return pts;
    };
    const path = (pts) => "M-10 310L" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L") + `L${W + 10} 310Z`;
    const far = ridge(1, 202, 34, 6), mid = ridge(4, 226, 62, 6), near = ridge(7, 292, 92, 4);
    const pines = (pts, n, lo, hi) => {
      let out = "";
      for (let i = 0; i < n; i++) {
        const [x, y] = pts[Math.floor(r(20 + i * 3) * (pts.length - 2)) + 1], h = (lo + r(21 + i * 3) * (hi - lo)) * Math.sqrt(z), w = h * 0.24;
        out += `M${f(x - w)} ${f(y + 4)}L${f(x)} ${f(y - h)}L${f(x + w)} ${f(y + 4)}Z`;
      }
      return out;
    };
    const sx = wide ? W * (W < 1000 ? 0.77 : 0.7) + r(9) * (W < 1000 ? 40 : 60) : W - 98 + r(9) * 34, sy = c.moon ? 166 : 178, many = wide ? W / 460 : 1;
    const words = Math.max(40, W / 2 - (screen >= 900 ? 530 : 310)) + 60; // where the words sit on a wide screen
    // Hills and water are brightest under the sun and dim toward the words on the left.
    const dim = (n, stops) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="${f(sx - (wide ? 420 : 112))}" y1="0" x2="${f(sx - 8)}" y2="0">${stops}</linearGradient>`;
    let stars = "";
    for (let i = 0; i < (kind === "rest" || kind === "lift" ? 18 : 8) * many; i++) stars += `<circle cx="${f((wide ? W * 0.42 : 165) + r(40 + i) * (wide ? W * 0.58 : W - 170))}" cy="${f((wide ? 8 : 26) + r(70 + i) * (wide ? 38 : 42))}" r="${f(0.6 + r(90 + i) * 0.8)}" style="animation-delay:${f(-r(50 + i) * 5)}s"/>`;
    let glints = "";
    for (let i = 0; i < 6; i++) { const w = (34 - i * 2 + r(30 + i) * 14) * z; glints += `<rect x="${f(sx - w / 2 + (r(60 + i) - 0.5) * 10)}" y="${f(233 + i * 7)}" width="${f(w)}" height="2.4" rx="1.2" style="animation-delay:${f(-i * 0.7)}s"/>`; }
    // The 110 above zero is plain night, so a taller header (iPhone status bar) shows more sky, not a bigger picture.
    return `<svg class="scene" viewBox="${f(cut)} -110 ${f(W - 2 * cut)} 410" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0.2" stop-color="${c.sky[0]}"/><stop offset="0.42" stop-color="${c.sky[1]}"/><stop offset="0.58" stop-color="${c.sky[2]}"/><stop offset="0.72" stop-color="${c.sky[3]}"/></linearGradient>
        <radialGradient id="${id}b"><stop offset="0" stop-color="${c.sun}" stop-opacity="0.75"/><stop offset="0.35" stop-color="${c.sky[3]}" stop-opacity="0.32"/><stop offset="1" stop-color="${c.sky[3]}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c.sky[3], c.hill, 0.25)}"/><stop offset="1" stop-color="${mix(c.hill, NIGHT, 0.35)}"/></linearGradient>
        <radialGradient id="${id}d" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="${wide ? `translate(${f(words)} 212) scale(${f(Math.min(720, sx - words - 50))} 190)` : "translate(30 258) scale(300 140)"}"><stop offset="0.35" stop-color="${NIGHT}" stop-opacity="0.86"/><stop offset="0.72" stop-color="${NIGHT}" stop-opacity="0.5"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NIGHT}" stop-opacity="0"/><stop offset="0.45" stop-color="${NIGHT}" stop-opacity="0.72"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0.94"/></linearGradient>
        ${dim("f", `<stop offset="0.2" stop-color="${mix(c.hill, NIGHT, 0.3)}"/><stop offset="1" stop-color="${mix(c.sky[3], c.hill, 0.52)}"/>`)}
        ${dim("g", `<stop offset="0.3" stop-color="${NIGHT}" stop-opacity="0.72"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/>`)}
      </defs>
      <rect width="${W}" height="300" fill="url(#${id}a)"/>
      <g class="stars">${stars}</g>
      <g class="sun"><circle cx="${f(sx)}" cy="${sy}" r="${96 * z}" fill="url(#${id}b)"/><circle cx="${f(sx)}" cy="${sy}" r="${(kind === "race" ? 27 : c.moon ? 17 : 21) * (wide ? 1.4 : 1)}" fill="${c.sun}"/>${c.moon ? `<circle cx="${f(sx - 5)}" cy="${sy - 4}" r="3.4" fill="#cdd8ee"/><circle cx="${f(sx + 6)}" cy="${sy + 5}" r="2.4" fill="#cdd8ee"/>` : ""}</g>
      <path class="r1" d="${path(far)}" fill="url(#${id}f)"/>
      <path class="r2" d="${path(mid)}${pines(mid, 14 * many, 4, 8)}" fill="${mix(c.hill, NIGHT, 0.2)}"/>
      <rect class="water" x="-10" y="229" width="${W + 20}" height="80" fill="url(#${id}c)"/><rect x="-10" y="229" width="${W + 20}" height="80" fill="url(#${id}g)"/>
      <g class="glints" fill="${c.sun}">${glints}</g>
      <path class="r3" d="${path(near)}${pines(near, 26 * many, 9, 24)}" fill="${mix(c.hill, NIGHT, 0.78)}"/>
      <rect width="${W}" height="300" fill="url(#${id}d)"/>
      <rect y="228" width="${W}" height="72" fill="url(#${id}e)"/>
    </svg>`;
  }
  return { svg };
})();

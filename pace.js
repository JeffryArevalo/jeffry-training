/* Race paces from one 5K, using Daniels' running formula (the source of the 3:50 and 4:00 columns in the spreadsheet).
   Pace.plan(seconds, eased) = Shamrock goal in minutes, plus seconds per mile for MP, MP-10, HMP and 10K. */
const Pace = (function () {
  "use strict";
  const MILE = 1609.344, MARATHON = 42195;
  // The spreadsheet's two columns, used exactly as written: [MP, HMP, 10K] in seconds per mile.
  const SHEET = { 230: [526, 508, 483], 240: [549, 530, 505] };
  const vo2 = (v) => -4.6 + 0.182258 * v + 0.000104 * v * v; // v in meters per minute
  const share = (t) => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); // of max, for t minutes
  const vdot = (m, t) => vo2(m / t) / share(t);
  function minutesFor(m, score) { // time for a distance at the same fitness
    let lo = m / 500, hi = m / 50;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (vdot(m, mid) > score) lo = mid; else hi = mid; }
    return hi;
  }
  const perMile = (m, min) => Math.floor((min * 60) / (m / MILE) + 1e-6);

  // The plan's own cutoffs for 3:50 (5K of 24:10) and 4:00 (25:20). Slower than that, the predicted time rounded up to 5 minutes.
  function goalMinutes(sec) {
    if (sec <= 1450) return 230;
    if (sec <= 1520) return 240;
    return Math.max(245, Math.ceil(minutesFor(MARATHON, vdot(5000, sec / 60)) / 5) * 5);
  }
  function plan(sec, eased) {
    const goal = goalMinutes(sec) + (eased ? 10 : 0), score = vdot(MARATHON, goal);
    const [mp, hmp, tenK] = SHEET[goal] || [perMile(MARATHON, goal), perMile(MARATHON / 2, minutesFor(MARATHON / 2, score)), perMile(10000, minutesFor(10000, score))];
    return { goal, MP: mp, "MP-10": mp - 10, HMP: hmp, "10K": tenK };
  }
  const clock = (s) => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  const lap = (s) => clock(Math.round((s * 400) / MILE)); // one 400 m lap at that pace
  return { plan, goalMinutes, clock, lap };
})();
if (typeof module !== "undefined") module.exports = Pace;

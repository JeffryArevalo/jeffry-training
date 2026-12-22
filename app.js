/* Road to C&O 100: what to run and lift each day.
   Routes: #/  #/d/2026-12-25  #/run  #/run/w3  #/lift  #/lift/A  #/lift/A/0  #/lift/A/done
   Saved on this phone only: the weight per exercise, which exercises are done today, and the 5K time that sets the race goal. */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const tabbar = document.getElementById("tabbar");
  const WEIGHTS_KEY = "jeffry-weights";
  const DONE_KEY = "jeffry-done";
  const GOAL_KEY = "jeffry-goal";
  const CLIP_CACHE = "jeffry-clips-v2"; // same name in sw.js
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  const isCalm = () => !!(calm && calm.matches);

  /* ---------- Icons ---------- */
  const svg = (p, sw) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    back: svg('<path d="M15 18l-6-6 6-6"/>', 2.4),
    chev: svg('<path d="M9 18l6-6-6-6"/>', 2.4),
    dumbbell: svg('<path d="M6.5 6v12M17.5 6v12M3 9v6M21 9v6M6.5 12h11"/>', 2.4),
    today: svg('<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'),
    plan: svg('<path d="M3 19h18M6 19v-5M10 19V9M14 19v-7M18 19V5"/>', 2.4),
    check: svg('<path class="tick" pathLength="1" d="M20 6 9 17l-5-5"/>', 3),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.52.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>',
    out: svg('<path d="M8 16 17 7M9 7h8v8"/>', 2.4),
  };

  const EFFORT = { easy: "Easy", hard: "Hard", race: "Race", rest: "Rest", lift: "Strength" };
  const DOW = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  /* ---------- Helpers ---------- */
  // Also keeps ranges, hyphenated words, and numbers with their units together on one line.
  function esc(s) {
    return String(s == null ? "" : s).replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2").replace(/([a-z])-([a-z])/gi, "$1-\u2060$2").replace(/(\d) (lb|mi|sec|min|m|AM|PM|seconds?|days|hour|exercises|easy|steady|slow|cap|g\/hr)\b/g, "$1\u00a0$2").replace(/(\d) \+ (?=\d+\.)/g, "$1\u00a0+\u00a0").replace(/@ /g, "@\u00a0").replace(/(\d) × (?=\d)/g, "$1\u00a0×\u00a0").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function pd(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function today() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function md(d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function fmt(n) { return String(Math.round(n * 100) / 100); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  const START = pd(PLAN.start);
  const LAST = addDays(START, WEEKS.length * 7 - 1);

  function dayDate(wi, di) { return addDays(START, wi * 7 + di); }
  function planDay(date) {
    const off = daysBetween(START, date);
    if (off < 0 || off >= WEEKS.length * 7) return null;
    const wi = Math.floor(off / 7), di = off % 7;
    return { wi, di, day: WEEKS[wi].days[di], date };
  }
  function clampDate(d) { return d < START ? START : d > LAST ? LAST : d; }
  function relDay(date) {
    const n = daysBetween(today(), date);
    return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : null;
  }
  function stDay(st) { return /Strength A/.test(st || "") ? "A" : /Strength B/.test(st || "") ? "B" : null; }
  function stNote(st) { return (st || "").replace(/^Strength [AB]\s*·?\s*/, ""); }
  // What the day is mainly about. A rest day with a gym session is a strength day.
  function kindOf(d) { return d.e === "rest" && stDay(d.st) ? "lift" : d.e; }

  // The races, read from the plan itself.
  const RACES = WEEKS.flatMap((w, wi) => w.days.map((d, di) => ({ d, wi, di })))
    .filter((x) => x.d.e === "race")
    .map((x) => ({ name: x.d.s, short: x.d.s.split(" ")[0], mi: x.d.mi, wi: x.wi, date: dayDate(x.wi, x.di) }));

  /* ---------- Saved on this phone ---------- */
  function load(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }

  // Entry: { w: weight, date, prev, h: [[date, weight], ...] } (h = recent sessions, newest last)
  function getWeight(ex) { return load(WEIGHTS_KEY)[ex.id] || null; }
  function setWeight(ex, value) {
    const all = load(WEIGHTS_KEY), cur = all[ex.id], t = iso(today());
    if (cur && cur.w === value && cur.date === t) return true;
    // Same-day edits correct today's number. On a new day the old number becomes "prev".
    const prev = cur ? (cur.date === t ? cur.prev : cur.w) : null;
    const h = (cur ? cur.h || [[cur.date, cur.w]] : []).filter((x) => x[0] !== t);
    h.push([t, value]);
    all[ex.id] = { w: value, date: t, prev, h: h.slice(-12) };
    return save(WEIGHTS_KEY, all);
  }
  function doneToday(id) {
    const d = load(DONE_KEY);
    return new Set(d.date === iso(today()) && d[id] ? d[id] : []);
  }
  function setDone(id, exId, on) {
    let d = load(DONE_KEY);
    if (d.date !== iso(today())) d = { date: iso(today()) };
    const set = new Set(d[id] || []);
    if (on) set.add(exId); else set.delete(exId);
    d[id] = [...set];
    save(DONE_KEY, d);
  }

  function unitOf(ex) { return ex.each ? "lb each" : "lb"; }
  function weightMeta(entry, ex) {
    if (!entry) return ex.optional ? "Leave blank for body weight" : "Type your weight once. It's here next time.";
    if (ex.max && entry.w > ex.max) return `<b>Your home dumbbells stop at ${ex.max} lb.</b> Type what you lift today.`;
    if (ex.max && entry.w === ex.max) return "<b>Your heaviest dumbbell.</b> Lower for 4&nbsp;seconds, then add reps.";
    const h = (entry.h || []).filter((x) => x[0] !== iso(today()));
    if (h.length) {
      const last = h[h.length - 1], diff = entry.w - last[1];
      const s = `${fmt(last[1])} lb on ${esc(md(pd(last[0])))}`;
      return entry.date === iso(today()) && diff !== 0
        ? `<b class="${diff > 0 ? "up" : ""}">${diff > 0 ? "Up" : "Down"} ${fmt(Math.abs(diff))} lb</b> from ${s}` : `Last time: ${s}`;
    }
    return entry.date === iso(today()) ? "Saved. It's here next time." : `Last time: ${fmt(entry.w)} lb on ${esc(md(pd(entry.date)))}`;
  }
  function historyBars(entry) {
    const h = entry && entry.h;
    if (!h || h.length < 3) return "";
    const hi = Math.max(...h.map((x) => x[1])) || 1;
    return `<div class="hist" role="img" aria-label="Recent sessions: ${h.map((x) => fmt(x[1])).join(", ")} pounds">
      ${h.slice(-8).map((x) => `<span><b>${fmt(x[1])}</b><i style="height:${Math.max(6, (x[1] / hi) * 36)}px"></i><small>${pd(x[0]).getMonth() + 1}/${pd(x[0]).getDate()}</small></span>`).join("")}
    </div>`;
  }

  /* ---------- Shamrock goal: one 5K time sets every pace ---------- */
  function goal() { const g = load(GOAL_KEY); return g.k5 ? Object.assign(Pace.plan(g.k5, g.eased), { k5: g.k5, eased: !!g.eased }) : null; }
  const hm = (min) => Math.floor(min / 60) + ":" + String(min % 60).padStart(2, "0");
  const PACES = { MP: "Marathon pace", "MP-10": "Marathon pace minus 10 sec", HMP: "Half marathon pace", "10K": "10K pace" };
  const CHECK1 = WEEKS.flatMap((w, wi) => w.days.map((d, di) => ({ d, date: dayDate(wi, di) }))).find((x) => x.d.check === 1).date;

  function paceRows(g, keys) {
    return `<dl class="paces">${keys.map((k) => `<div><dt>${esc(PACES[k])}</dt><dd><b>${Pace.clock(g[k])}</b> a mile<span>${Pace.lap(g[k])} a lap</span></dd></div>`).join("")}</dl>`;
  }
  function k5Result(g) {
    return g ? `<p class="k5-goal">Shamrock goal <b>${hm(g.goal)}</b></p>${paceRows(g, ["HMP", "10K", "MP"])}` : "<p>Type it in after the run. It sets your Shamrock goal and your track paces.</p>";
  }
  function paceBox(d) {
    const g = goal();
    if (d.check === 1) return `<div class="k5"><label for="k5">Your 5K time</label><input id="k5" type="text" inputmode="numeric" autocomplete="off" placeholder="mm:ss" maxlength="5" value="${g ? Pace.clock(g.k5) : ""}"><div id="k5-out" aria-live="polite">${k5Result(g)}</div></div>`;
    if (/^Shamrock/.test(d.s)) return g ? `<dl class="paces"><div><dt>Your goal</dt><dd><b>${hm(g.goal)}</b></dd></div><div><dt>Even pace</dt><dd><b>${Pace.clock(g.MP)}</b> a mile</dd></div><div><dt>Halfway</dt><dd><b>${hm(Math.floor(g.goal / 2))}${g.goal % 2 ? ":30" : ""}</b></dd></div></dl>` : askK5("goal");
    const keys = [...new Set([...`${d.s} ${d.d || ""}`.matchAll(/@ (HMP|10K|MP-10|MP)\b/g)].map((m) => m[1]))];
    if (!keys.length) return "";
    if (!g) return askK5("pace");
    return paceRows(g, keys) + (d.check === 2 ? `<div class="ease"><h2>How did it feel?</h2><div role="group" aria-label="Shamrock goal">
        <button data-ease="0" aria-pressed="${!g.eased}"><b>In control</b><small>Keep ${hm(g.goal - (g.eased ? 10 : 0))}</small></button>
        <button data-ease="1" aria-pressed="${g.eased}"><b>Fighting it</b><small>Ease to ${hm(g.goal + (g.eased ? 0 : 10))}</small></button></div></div>` : "");
  }
  function askK5(what) { return `<button class="ask" data-go="#/d/${iso(CHECK1)}"><span>Add your 5K time to see your ${what}</span>${I.chev}</button>`; }
  const linkOut = ([label, url], cls) => `<a class="act ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}${I.out}</a>`;
  function raceFacts(d) {
    const r = RACE_INFO[d.s];
    return r ? `<h2 class="sec">Race day</h2><dl class="facts card">${r.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${[].concat(b).map((x) => `<span>${esc(x)}</span>`).join("")}</dd></div>`).join("")}</dl>${linkOut(r.link, "quiet")}` : "";
  }

  /* ---------- Shared pieces ---------- */
  function tile(d) {
    const k = kindOf(d);
    const inner = k === "lift" ? stDay(d.st) : d.mi > 0 ? fmt(d.mi) : "–";
    return `<span class="tile k-${k}${inner.length > 3 ? " long" : ""}">${inner}</span>`;
  }
  function dayTitle(d) { return kindOf(d) === "lift" ? d.st.split(" · ")[0] : d.s; }

  function dayRow(wi, di, opts) {
    const o = opts || {}, d = WEEKS[wi].days[di], k = kindOf(d), date = dayDate(wi, di), isToday = iso(date) === iso(today());
    const id = stDay(d.st);
    const bits = [];
    if (k === "lift") bits.push(esc([STRENGTH[id].title, stNote(d.st)].filter(Boolean).join(", ")));
    else {
      if (d.d) bits.push(esc(d.d));
      if (d.st) bits.push(`<b class="t-lift">+ ${esc(d.st)}</b>`);
    }
    if (d.tag) bits.push(`<b>${esc(d.tag)}</b>`);
    return `
      <button class="row${isToday ? " is-today" : ""}${date < today() ? " past" : ""}" data-go="#/d/${iso(date)}">
        ${tile(d)}
        <span class="row-main">
          <span class="row-title">${esc(dayTitle(d))}</span>
          ${bits.map((b) => `<span class="row-sub">${b}</span>`).join("")}
        </span>
        <span class="row-side"><b>${o.when || (isToday ? "Today" : DOW[di].slice(0, 3) + " " + date.getDate())}</b><small class="t-${k}">${EFFORT[k]}</small></span>
      </button>`;
  }

  // The whole season: one bar per week, split by easy, hard and race miles. Heights are true to scale.
  // Tap a bar to open that week. The arrows on the Running tab do the same with bigger targets, and for screen readers.
  const PEAK = Math.max(...WEEKS.map((w) => w.total));
  function season(sel) {
    const now = planDay(today());
    const cols = WEEKS.map((w, i) => {
      const sum = (e) => w.days.filter((d) => d.e === e).reduce((a, d) => a + d.mi, 0);
      const seg = (e) => { const m = sum(e); return m ? `<i class="k-${e}" style="height:${((m / PEAK) * 100).toFixed(2)}%"></i>` : ""; };
      const race = RACES.find((r) => r.wi === i);
      return `<div class="wk${i === sel ? " sel" : ""}${now && i < now.wi ? " past" : ""}${now && i === now.wi ? " now" : ""}" data-go="#/run/w${w.n}">
        ${race ? `<em class="${i === WEEKS.length - 1 ? "end" : ""}">${esc(race.short)}</em>` : ""}
        <span>${seg("race")}${seg("hard")}${seg("easy")}</span><small>${w.n}</small></div>`;
    }).join("");
    const build = WEEKS.filter((w) => !w.days.some((d) => d.e === "race")).reduce((a, w) => (w.total > a.total ? w : a));
    return `<div class="season" role="img" aria-label="Bar chart of miles per week for ${WEEKS.length} weeks. Biggest training week: week ${build.n}, ${fmt(build.total)} miles.">${cols}</div>
      <div class="key" aria-hidden="true"><span><i class="k-easy"></i>Easy</span><span><i class="k-hard"></i>Hard</span><span><i class="k-race"></i>Race</span><span>Miles per week</span></div>`;
  }

  /* ---------- Today: any day of the plan ---------- */
  function dayView(date) {
    const p = planDay(date), d = p.day, w = WEEKS[p.wi], k = kindOf(d), t = today(), tk = iso(t);
    const id = stDay(d.st), rel = relDay(date);
    const ribbon = w.days.map((x, di) => {
      const dt = dayDate(p.wi, di), xk = kindOf(x);
      const val = xk === "lift" ? I.dumbbell : x.mi > 0 ? fmt(x.mi) : "–";
      return `<button class="rb${di === p.di ? " on" : ""}${iso(dt) === tk ? " now" : ""}" data-day="${iso(dt)}" aria-label="${DOW[di]}, ${esc(dayTitle(x))}${x.mi ? ", " + fmt(x.mi) + " miles" : ""}"${di === p.di ? ' aria-current="date"' : ""}>
        <small aria-hidden="true">${DOW[di][0]}</small><b aria-hidden="true" class="${val.length > 3 && xk !== "lift" ? "long" : ""}">${val}</b></button>`;
    }).join("");

    const isToday = iso(date) === tk;
    const m = d.mi > 0 ? fmt(d.mi) : "";
    let sub, action = "";
    if (k === "lift") sub = `${STRENGTH[id].title}. ${STRENGTH[id].exercises.length} exercises, ${STRENGTH[id].duration}.`;
    else {
      sub = d.d || (d.e === "easy" ? "Heart rate 145 or lower" : "");
      if (sub && !/[.!?]$/.test(sub)) sub += ".";
    }
    if (d.st) {
      const go = id || "B", n = STRENGTH[go].exercises.length, done = isToday ? doneToday(go).size : 0;
      const label = done >= n ? "All done. Open workout" : done ? `Continue, ${done} of ${n} done` : k === "lift" ? "Open workout" : id ? "Then " + d.st : d.st;
      action = `<button class="act k-lift" data-go="#/lift/${go}">${I.dumbbell}<span>${esc(label)}</span>${I.chev}</button>`;
    }
    const flags = [k === "lift" && stNote(d.st) ? stNote(d.st).replace(/^./, (c) => c.toUpperCase()) : "", d.tag].filter(Boolean);

    const nextP = planDay(addDays(date, 1));
    const finished = t > RACES[RACES.length - 1].date, g = goal();
    const road = [
      ...KEY_DATES.map((x) => ({ name: x.name, date: pd(x.date), sub: x.sub })),
      ...RACES.map((r) => {
        const until = (RACE_INFO[r.name] || {}).until, bits = [`${r.date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${fmt(r.mi)} miles`];
        if (until && tk <= until[0]) bits.push(until[1]);
        if (g && /^Shamrock/.test(r.name)) bits.push("Goal " + hm(g.goal));
        return { name: r.name, date: r.date, sub: bits.join(". "), race: true };
      }),
    ].filter((x) => (finished ? x.race : x.date >= t)).sort((a, b) => a.date - b.date);

    return `
      <section class="view">
        <header class="hero" id="hero">
          ${Scene.svg(k, p.wi * 7 + p.di + 3)}
          <div class="hero-top">
            <span><b>${rel ? rel + ", " : DOW[p.di].slice(0, 3) + ", "}${md(date)}</b></span>
            ${rel === "Today" ? `<span class="pill k-${k}">${EFFORT[k]}</span>` : t >= START && t <= LAST ? `<button class="chip" data-day="${tk}">Back to today</button>` : t < START ? `<span class="chip">Starts ${md(START)}</span>` : ""}
          </div>
          <nav class="ribbon" aria-label="Days of week ${w.n}">${ribbon}</nav>
          <div class="hero-body">
            ${m ? `<div class="miles"><b>${m}</b><span>${m === "1" ? "mile" : "miles"}</span></div>` : ""}
            <h1 class="${m ? "" : "big-word"}">${esc(dayTitle(d))}</h1>
          </div>
        </header>
        <div class="main">
        ${sub || flags.length || action ? `<div class="detail">
          ${sub ? `<p>${esc(sub)}</p>` : ""}
          ${flags.map((x) => `<p class="flag">${esc(x)}</p>`).join("")}
          ${paceBox(d)}${d.link ? linkOut(d.link, "k-race") : ""}${action}</div>` : ""}
        ${raceFacts(d)}

        ${nextP ? `<h2 class="sec">${rel === "Today" ? "Tomorrow" : "Next day"}</h2><div class="card">${dayRow(nextP.wi, nextP.di, { when: DOW[nextP.di].slice(0, 3) + " " + nextP.date.getDate() })}</div>` : ""}

        ${w.note && !finished ? `<h2 class="sec">Week ${w.n}, ${esc(w.label)}</h2><p class="note">${esc(w.note)}</p>` : ""}
        </div>
        <div class="side">
        <h2 class="sec">${finished ? "You did it" : "Road to the 100"}</h2>
        ${season(p.wi)}
        <div class="races card">
          ${road.map((r) => {
            const n = daysBetween(t, r.date);
            return `<button data-go="#/d/${iso(r.date)}"><span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span><strong>${n < 0 ? I.check : n === 0 ? "Today" : `${n}<small> ${n === 1 ? "day" : "days"}</small>`}</strong></button>`;
          }).join("")}
        </div>
        </div>
      </section>`;
  }

  // On a tablet or laptop the valley also runs behind the shorter headers of Running and Workout.
  const strip = (kind, seed) => (matchMedia("(min-width: 700px)").matches ? Scene.svg(kind, seed) : "");

  /* ---------- Running: week by week ---------- */
  function weekView(wi) {
    const w = WEEKS[wi];
    return `
      <section class="view">
        <header class="head">${strip(RACES.some((r) => r.wi === wi) ? "race" : "easy", 200 + wi)}
          <div class="wk-nav">
            <button data-week="${wi - 1}" ${wi === 0 ? "disabled" : ""} aria-label="Previous week">${I.back}</button>
            <div><h1>Week ${w.n}</h1><p>${esc(w.dates)}</p></div>
            <button data-week="${wi + 1}" ${wi === WEEKS.length - 1 ? "disabled" : ""} aria-label="Next week">${I.chev}</button>
          </div>
        </header>
        <div class="side">
          <div class="on-head">${season(wi)}</div>
          <div class="wk-sum"><h2>${esc(w.label)}</h2><strong>${fmt(w.total)}<small> miles</small></strong></div>
          ${w.note ? `<p class="note">${esc(w.note)}</p>` : ""}
        </div>
        <div class="main"><div class="rows card">${w.days.map((_, di) => dayRow(wi, di)).join("")}</div></div>
      </section>`;
  }

  /* ---------- Workout ---------- */
  function currentWeek() { const p = planDay(today()); return p ? WEEKS[p.wi] : null; }
  function nextFor(id) {
    for (let n = 0, from = clampDate(today()); n < 60; n++) {
      const p = planDay(addDays(from, n));
      if (!p) return null;
      if (stDay(p.day.st) === id) return p;
    }
    return null;
  }
  function loadNote() { const w = currentWeek(); return w && w.loadNote ? `<p class="note flag">${esc(w.loadNote)}</p>` : ""; }

  function liftHomeView() {
    const list = ["A", "B"].map((id) => ({ id, s: STRENGTH[id], n: nextFor(id) }));
    return `
      <section class="view">
        <header class="head">${strip("lift", 5)}<h1>Workout</h1><p>At home, Mondays and Thursdays</p></header>
        <div class="covers">${loadNote()}
        ${list.map(({ id, s, n }) => `
          <button class="cover" data-go="#/lift/${id}">
            <img src="clips/cover-${id}.jpg" alt="" width="1200" height="750">
            <span class="cover-text">
              <span class="tile k-lift">${id}</span>
              <span><span class="cover-when">Strength ${id}${n ? ", " + esc(relDay(n.date) ? relDay(n.date).toLowerCase() : DOW[n.di].slice(0, 3) + " " + md(n.date)) : ""}</span><b>${esc(s.title)}</b><small>${s.exercises.length} exercises, ${esc(s.duration)}</small></span>
            </span>
          </button>`).join("")}</div>
      </section>`;
  }

  function liftDayView(id) {
    const s = STRENGTH[id], weights = load(WEIGHTS_KEY), done = doneToday(id);
    const nextIdx = s.exercises.findIndex((e) => !done.has(e.id));
    const rows = s.exercises.map((ex, i) => {
      const saved = ex.kind === "load" ? weights[ex.id] : null, ok = done.has(ex.id);
      return `
        <button class="row ex${ok ? " done" : ""}" data-go="#/lift/${id}/${i}">
          <span class="thumb"><img src="clips/thumbs/${ex.id}.jpg" alt="" width="240" height="180">${ok ? `<i>${I.check}</i>` : ""}</span>
          <span class="row-main"><span class="row-title">${esc(shortName(ex))}</span><span class="row-sub">${esc(ex.target)}</span></span>
          <span class="row-side">${saved ? `<b class="lb">${fmt(saved.w)}</b><small>${unitOf(ex)}</small>` : ""}</span>
        </button>`;
    }).join("");
    return `
      <section class="view has-bar">
        <header class="head">${strip("lift", id === "A" ? 12 : 31)}
          <button class="head-back" data-go="#/lift">${I.back}Workout</button>
          <h1>${esc(s.title).replace(" body + ", "&nbsp;body +&nbsp;")}</h1>
          <p>Strength ${id}, ${s.day}, ${esc(s.duration)}</p>
          <p>${esc(s.need)}</p>
          <div class="ticks" role="img" aria-label="${done.size} of ${s.exercises.length} done">${s.exercises.map((e) => `<i class="${done.has(e.id) ? "on" : ""}"></i>`).join("")}</div>
        </header>
        <div class="side">${loadNote()}<h2 class="sec">Warm-up</h2><p class="note">${esc(s.warmup)}</p></div>
        <div class="main"><h2 class="sec">Exercises</h2><div class="rows card">${rows}</div></div>
        <div class="side two"><h2 class="sec">How hard</h2><p class="note">${esc(EFFORT_NOTE)}</p></div>
      </section>
      <div class="actionbar">${nextIdx === -1
        ? `<button class="act k-easy" data-go="#/">${I.check}<span>Workout done</span></button>`
        : `<button class="act k-lift" data-go="#/lift/${id}/${nextIdx}"><span>${done.size ? "Continue: " + esc(shortName(s.exercises[nextIdx])) : "Start workout"}</span>${I.chev}</button>`}</div>`;
  }
  function shortName(ex) { return ex.name.replace("Romanian deadlift", "RDL").replace(/dumbbell /i, "").replace(/^./, (c) => c.toUpperCase()); }

  let current = null;

  function exerciseView(id, idx) {
    const s = STRENGTH[id], ex = s.exercises[idx], done = doneToday(id), last = idx === s.exercises.length - 1;
    current = { ex, id, idx };
    const entry = ex.kind === "load" ? getWeight(ex) : null;
    const nx = s.exercises[idx + 1];
    return `
      <section class="view has-bar demo">
        <header class="exbar">
          <button class="head-back" data-go="#/lift/${id}">${I.back}Strength ${id}</button>
          <span>${idx + 1} of ${s.exercises.length}</span>
        </header>
        <div class="stage" id="stage" data-view="a">
          ${["a", "b"].map((v, i) => `<img class="v-${v}" src="clips/${ex.id}-${v}.jpg" alt="${esc(ex.name)}, ${ex.views[i].toLowerCase()} view" width="960" height="720"${i ? ' loading="lazy"' : ""}><video class="v-${v}" muted playsinline loop preload="auto" disableremoteplayback tabindex="-1" aria-hidden="true"></video>`).join("")}
          <button class="play" data-play aria-label="Pause the demo">${I.play}</button>
          <div class="swap" role="group" aria-label="Camera angle">${ex.views.map((v, i) => `<button data-view="${"ab"[i]}" aria-pressed="${!i}">${v}</button>`).join("")}</div>
        </div>
        <div class="info">
        <h1 class="ex-name">${esc(ex.name)}</h1>
        <p class="ex-target">${esc(ex.target)}</p>
        ${ex.kind === "load" ? `
        <div class="weight">
          <button type="button" class="step" data-step="-5" aria-label="5 pounds less">&minus;</button>
          <label class="field"><input id="w-input" type="text" inputmode="decimal" autocomplete="off" placeholder="${ex.optional ? "BW" : "0"}" value="${entry ? fmt(entry.w) : ""}" aria-label="Weight in pounds"><span>${unitOf(ex)}</span></label>
          <button type="button" class="step" data-step="5" aria-label="5 pounds more">+</button>
        </div>
        <p class="w-meta" id="w-meta" aria-live="polite">${weightMeta(entry, ex)}</p>
        ${historyBars(entry)}` : `<p class="w-meta bw">${esc(ex.gear || "Body weight")}</p>`}
        <h2 class="sec">How to do it</h2>
        <ol class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
        <h2 class="sec">Why it's here</h2>
        <p class="note">${esc(ex.why)}</p>
        ${done.has(ex.id) ? `<button class="undo" data-undo="${ex.id}">Marked done today. Undo</button>` : ""}
        </div>
      </section>
      <div class="actionbar">
        <button class="act k-lift" data-done="1">${I.check}<span class="two"><b>Done</b><small>${last ? "Finish workout" : "Next: " + esc(shortName(nx))}</small></span></button>
      </div>`;
  }

  /* ---------- Demo clips: two camera angles that stay in step ---------- */
  let player = null;
  function stopPlayer() {
    if (!player) return;
    player.urls.forEach((u) => URL.revokeObjectURL(u));
    player = null;
    if (awake) setTimeout(() => { if (!player && awake) awake.release(); }, 500); // the next exercise keeps it
  }
  function startPlayer(id) {
    const box = document.getElementById("stage"), q = (v) => box.querySelector("video.v-" + v);
    const p = player = { id, box, v: { a: q("a"), b: q("b") }, urls: [], on: null };
    // Stopped by something else, such as a call: pick it up again, or offer the play button.
    for (const k of ["a", "b"]) p.v[k].addEventListener("pause", () => setTimeout(() => {
      if (player === p && p.on === k && p.v[k].paused && !box.classList.contains("paused") && document.visibilityState === "visible") showView(p, k, true);
    }, 200));
    if (isCalm()) setPlaying(player, false); else showView(player, "a", true);
    keepAwake();
  }
  function setPlaying(p, yes) {
    p.box.classList.toggle("paused", !yes);
    p.box.querySelector(".play").setAttribute("aria-label", yes ? "Pause the demo" : "Play the demo");
  }
  // Clips are read whole and played from memory, so they start fast and loop without signal.
  async function loadClip(p, k) {
    const res = await fetch(`clips/${p.id}-${k}.mp4`);
    if (!res.ok) throw new Error("clip " + res.status);
    const url = URL.createObjectURL(await res.blob());
    if (player !== p) return URL.revokeObjectURL(url);
    p.urls.push(url); p.v[k].src = url;
  }
  const heard = (v, ms, ...names) => new Promise((ok) => { names.forEach((n) => v.addEventListener(n, ok, { once: true })); setTimeout(ok, ms); });
  async function showView(p, k, run) {
    p.want = k;
    p.box.dataset.view = k; // the still for this angle covers any wait
    const v = p.v[k], from = p.on && p.on !== k ? p.v[p.on] : null;
    try {
      if (!v.src) await loadClip(p, k);
      if ((from || !run) && !v.readyState && !v.error) await heard(v, 1500, "loadedmetadata", "error");
      if (v.error) throw v.error;
      if (from) v.currentTime = from.currentTime;
      if (player !== p || p.want !== k) return;
      if (run) await v.play();
      if (from && v.seeking) await heard(v, 500, "seeked"); // or the first frame flashes by
      if (player !== p || p.want !== k) return v.pause();
      p.on = k; v.classList.add("on");
      if (run) setPlaying(p, !v.paused);
      if (from) { from.pause(); from.classList.remove("on"); }
    } catch (e) {
      if (player !== p) return;
      if (v.error && !v.dataset.link) { // this browser can't play from memory: use the plain link instead
        v.dataset.link = "1"; v.src = `clips/${p.id}-${k}.mp4`;
        if (p.want === k) showView(p, k, run);
        return;
      }
      if (v.error) { delete v.dataset.link; v.removeAttribute("src"); v.load(); } // start fresh on the next tap
      if (p.want === k) setPlaying(p, false); // Low Power Mode or no signal: offer a play button
    }
  }
  // Keep the screen on while an exercise is open, and pick the clip up again after a trip to another app.
  let awake = null;
  async function keepAwake() {
    if (!player || awake || !navigator.wakeLock) return;
    try {
      awake = await navigator.wakeLock.request("screen");
      awake.addEventListener("release", () => { awake = null; });
      if (!player) awake.release();
    } catch (e) { awake = null; } // not allowed, for example in Low Power Mode
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !player) return;
    keepAwake();
    if (player.on && !player.box.classList.contains("paused")) showView(player, player.want, true);
  });
  function togglePlay() {
    const p = player, v = p.v[p.want || "a"];
    if (p.on && !v.paused) { v.pause(); setPlaying(p, false); } else showView(p, p.want || "a", true);
  }

  // After the last exercise: what you did today, and what got heavier.
  function finishView(id) {
    const s = STRENGTH[id], t = iso(today()), done = doneToday(id);
    const loads = s.exercises.filter((e) => e.kind === "load" && done.has(e.id)).map((e) => ({ e, w: getWeight(e) })).filter((x) => x.w && x.w.date === t);
    const up = loads.filter((x) => x.w.prev !== null && x.w.w > x.w.prev);
    const nx = planDay(addDays(today(), 1));
    return `
      <section class="view finish">
        <header class="hero">
          ${Scene.svg("race", id === "A" ? 12 : 31)}
          <div class="hero-body"><span class="medal">${I.check}</span><h1 class="big-word">Strength&nbsp;${id} done</h1></div>
        </header>
        <div class="main"><div class="detail"><p>${done.size} of ${s.exercises.length} exercises.${up.length ? ` You went up on ${up.length}.` : ""}</p></div>
        ${up.length ? `<h2 class="sec">Heavier than last time</h2><div class="card ups">${up.map((x) => `<div><span>${esc(shortName(x.e))}</span><b>${fmt(x.w.prev)} to ${fmt(x.w.w)} lb</b></div>`).join("")}</div>` : ""}</div>
        ${nx ? `<div class="side"><h2 class="sec">Tomorrow</h2><div class="card">${dayRow(nx.wi, nx.di, { when: DOW[nx.di].slice(0, 3) + " " + nx.date.getDate() })}</div></div>` : ""}
      </section>
      <div class="actionbar"><button class="act k-race" data-go="#/"><span>Back to today</span></button></div>`;
  }

  function onWeightInput(raw) {
    if (!current) return;
    const text = String(raw).trim().replace(",", ".");
    if (text === "") return; // clearing the box to retype never erases the saved weight
    const v = Number(text);
    if (!isFinite(v) || v < 0) return;
    const ok = setWeight(current.ex, Math.round(v * 10) / 10);
    const meta = document.getElementById("w-meta");
    if (meta) meta.innerHTML = ok ? weightMeta(getWeight(current.ex), current.ex) : "Couldn't save on this phone. Turn off private browsing.";
  }

  // Typing 2435 reads as 24:35.
  function onK5Input(el) {
    const n = el.value.replace(/\D/g, "").slice(0, 4);
    el.value = n.length > 2 ? n.slice(0, -2) + ":" + n.slice(-2) : n;
    const sec = +n.slice(0, -2) * 60 + +n.slice(-2), ok = n.length === 4 && +n.slice(-2) < 60 && sec >= 840 && sec <= 3000;
    if (ok) save(GOAL_KEY, { k5: sec, eased: false }); else if (!n) save(GOAL_KEY, {});
    document.getElementById("k5-out").innerHTML = n.length === 4 && !ok ? "<p>Check the time. It should look like 25:10.</p>" : k5Result(ok ? goal() : null);
  }

  function markDone() {
    const { ex, id, idx } = current, s = STRENGTH[id];
    const e = ex.kind === "load" ? getWeight(ex) : null;
    if (e) setWeight(ex, e.w); // same weight again still counts as today's session
    setDone(id, ex.id, true);
    if (navigator.vibrate) navigator.vibrate(12);
    const left = s.exercises.filter((x) => !doneToday(id).has(x.id));
    if (!left.length) return location.replace(`#/lift/${id}/done`);
    location.replace(idx < s.exercises.length - 1 ? `#/lift/${id}/${idx + 1}` : `#/lift/${id}`);
  }

  /* ---------- Frame ---------- */
  function renderTabbar(active, hidden) {
    const tabs = [["home", "#/", I.today, "Today"], ["run", "#/run", I.plan, "Running"], ["lift", "#/lift", I.dumbbell, "Workout"]];
    tabbar.hidden = hidden;
    tabbar.innerHTML = tabs.map(([k, h, ic, l]) =>
      `<button data-go="${h}"${active === k ? ' aria-current="page"' : ""}>${ic}<span>${l}</span></button>`).join("");
  }

  const scrollPos = {};
  let lastHash = null, shownDate = null;

  function paint() {
    const hash = location.hash || "#/";
    const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    let html, tab = "home", bare = false;
    current = null; shownDate = null; stopPlayer();
    if (parts[0] === "run") {
      tab = "run";
      const m = /^w(\d+)$/.exec(parts[1] || "");
      const wi = m && WEEKS[m[1] - 1] ? m[1] - 1 : planDay(clampDate(today())).wi;
      html = weekView(wi);
    } else if (parts[0] === "lift") {
      tab = "lift";
      const s = STRENGTH[parts[1]];
      if (!s) html = liftHomeView();
      else { bare = true; html = parts[2] === "done" ? finishView(parts[1]) : parts[2] !== undefined && s.exercises[+parts[2]] ? exerciseView(parts[1], +parts[2]) : liftDayView(parts[1]); }
    } else {
      const asked = parts[0] === "d" && /^\d{4}-\d\d-\d\d$/.test(parts[1] || "") ? pd(parts[1]) : today();
      shownDate = clampDate(asked);
      html = dayView(shownDate);
    }
    const y = window.scrollY, from = lastHash;
    if (from) scrollPos[from] = y;
    // Switching day or week keeps your place. Going back up restores it. Anything else starts at the top.
    const same = from !== null && group(from) === group(hash);
    app.classList.toggle("enter", !same); // charts grow in only when you arrive, not on every swipe
    app.innerHTML = html;
    app.classList.toggle("bare", bare);
    renderTabbar(tab, bare);
    const goingUp = from && from !== hash && from.startsWith(hash + "/") && hash !== "#/";
    window.scrollTo(0, from === null ? 0 : same ? y : goingUp ? scrollPos[hash] || 0 : 0);
    lastHash = hash;
    if (current) startPlayer(current.ex.id);
    const title = app.querySelector("h1");
    document.title = title.textContent + " | Road to C&O 100";
    if (from !== null && !same) { title.tabIndex = -1; title.focus({ preventScroll: true }); } // screen readers start at the new screen's title
  }

  const group = (h) => (/^#\/($|d\/)/.test(h) ? "day" : /^#\/run/.test(h) ? "week" : h);
  // Which way the new screen comes from: later days and deeper screens slide in from the right.
  function direction(a, b) {
    const val = (h) => {
      const x = h.replace(/^#\/?/, "").split("/").filter(Boolean);
      if (!x.length || x[0] === "d") return +(x[1] ? pd(x[1]) : today());
      return x[0] === "run" ? +(x[1] || "w0").slice(1) : x.length * 100 + (x[2] === "done" ? 99 : +x[2] || 0);
    };
    if (group(a) !== group(b) && a.split("/")[1] !== b.split("/")[1]) return "none";
    return val(b) > val(a) ? "next" : val(b) < val(a) ? "prev" : "none";
  }

  // Swiping back from the edge of an iPhone already slides the last screen in, so don't slide it twice.
  let swiped = false;
  window.addEventListener("popstate", (e) => { swiped = !!e.hasUAVisualTransition; });
  function render() {
    if (lastHash !== null && document.startViewTransition && !isCalm() && !swiped) {
      document.documentElement.dataset.dir = direction(lastHash, location.hash || "#/");
      const vt = document.startViewTransition(paint);
      [vt.ready, vt.finished].forEach((x) => x.catch(() => { /* a faster tap replaced this one */ }));
    } else paint();
  }

  function showDay(date) {
    const t = iso(today()), k = iso(clampDate(date));
    location.replace(k === t ? "#/" : "#/d/" + k);
  }

  function onClick(e) {
    const q = (sel) => e.target.closest(sel);
    let el;
    if ((el = q("[data-day]"))) return showDay(pd(el.dataset.day));
    if ((el = q("[data-week]"))) return location.replace("#/run/w" + (+el.dataset.week + 1));
    if (q("[data-done]")) return markDone();
    if ((el = q(".swap [data-view]"))) {
      app.querySelectorAll(".swap button").forEach((b) => b.setAttribute("aria-pressed", String(b === el)));
      return showView(player, el.dataset.view, !player.box.classList.contains("paused"));
    }
    if (q("[data-play]")) return togglePlay();
    if ((el = q("[data-ease]"))) { save(GOAL_KEY, Object.assign(load(GOAL_KEY), { eased: el.dataset.ease === "1" })); return paint(); }
    if ((el = q("[data-undo]"))) { setDone(current.id, el.dataset.undo, false); return render(); }
    if ((el = q("[data-go]"))) {
      const h = el.dataset.go;
      if ((location.hash || "#/") === h) window.scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" });
      else if (/^#\/run\/w/.test(h) && /^#\/run/.test(location.hash)) location.replace(h);
      else location.hash = h;
      return;
    }
    if ((el = q("[data-step]"))) {
      const input = document.getElementById("w-input");
      const base = Number(String(input.value).replace(",", ".")) || 0;
      const next = Math.max(0, base + Number(el.dataset.step)), max = current.ex.max;
      input.value = fmt(max && base <= max ? Math.min(max, next) : next);
      onWeightInput(input.value);
      const f = input.closest(".field"); f.classList.remove("bump"); void f.offsetWidth; f.classList.add("bump");
    }
  }
  app.addEventListener("click", onClick);
  tabbar.addEventListener("click", onClick);
  app.addEventListener("input", (e) => { if (e.target.id === "w-input") onWeightInput(e.target.value); else if (e.target.id === "k5") onK5Input(e.target); });
  app.addEventListener("focusin", (e) => { if (e.target.id === "w-input") e.target.select(); });

  // One step on: the next day on Today, the next week on Running.
  function move(step) {
    if (shownDate) return showDay(addDays(shownDate, step));
    const b = app.querySelector(`.wk-nav button:${step > 0 ? "last" : "first"}-child`);
    if (b && !b.disabled) b.click();
  }
  document.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.tagName !== "INPUT") move(step);
  });

  // Swipe the colored panel to move a day, or the week page to move a week.
  let sx = null, sy = null;
  app.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  app.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, edge = sx < 24;
    sx = null;
    if (edge || Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (!shownDate || e.target.closest("#hero")) move(dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener("hashchange", render);
  ["(min-width: 700px)", "(min-width: 900px)"].forEach((q) => matchMedia(q).addEventListener("change", paint)); // a rotated tablet or resized window: the landscape is drawn to fit
  let lastDay = iso(today());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || iso(today()) === lastDay) return;
    lastDay = iso(today());
    if (location.hash.startsWith("#/d/")) showDay(today()); else render();
  });
  paint();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // When a new version installs, reload once so it shows right away.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => { /* offline support is optional */ });
    // Save the demo clips in the background, one at a time, so workouts open without signal. Picks up where it left off.
    const saveClips = async () => {
      if (!window.caches || (navigator.connection && navigator.connection.saveData)) return;
      const c = await caches.open(CLIP_CACHE), have = new Set((await c.keys()).map((r) => new URL(r.url).pathname.split("/").pop()));
      for (const s of Object.values(STRENGTH)) for (const ex of s.exercises) for (const f of ["a.jpg", "a.mp4", "b.jpg", "b.mp4"]) {
        if (!have.has(`${ex.id}-${f}`)) await c.add(`clips/${ex.id}-${f}`).catch(() => {});
      }
    };
    setTimeout(() => saveClips().catch(() => { /* storage is full or blocked */ }), 4000);
  }
})();

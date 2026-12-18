// Jeffry's winter plan: Dec 21, 2026 to the C&O Canal 100 (Apr 24, 2027),
// with Seneca 50K (Mar 6) and Shamrock Marathon (Mar 21) on the way.
// Source: "Winter Training Plan 2026-27 Jeffry.xlsx", MY PLAN tab. Edit this file to change the plan.
//
// Each week: label = phase, total = planned miles, note = the week's note (optional),
// loadNote = strength reminder shown on the Workout tab (optional).
// Each day: s = session, d = extra detail (optional), mi = miles,
// e = effort: "easy" | "hard" | "race" | "rest", st = strength that day (optional), tag = reminder (optional).
// Days run Monday to Sunday.

const PLAN = {
  start: "2026-12-21", // Monday of Week 1
  race: { name: "C&O Canal 100", date: "2027-04-24", time: "7:00 AM", place: "Knoxville, MD" },
};

const A = "Strength A", B = "Strength B";
const REST = { s: "Rest", mi: 0, e: "rest" };
const rest = (s, d) => ({ s: s, d: d, mi: 0, e: "rest" });
const easy = (mi, s, d) => ({ s: s || "Easy", d: d, mi: mi, e: "easy" });
const hard = (mi, s, d) => ({ s: s, d: d, mi: mi, e: "hard" });
const race = (mi, s, d) => ({ s: s, d: d, mi: mi, e: "race" });
const withSt = (day, st) => Object.assign({}, day, { st: st });
const tagged = (day, tag) => Object.assign({}, day, { tag: tag });
const SC = "Easy with Scarlett";
const strides = (n) => `${SC} + ${n} × 20 sec strides`;
const TRAIL = "Solo trail. Heart rate 145 cap, hike the steep climbs";

const WEEKS = [
  { n: 1, dates: "Dec 21–27", label: "Base", total: 37,
    note: "Back-to-back weekends start small: short Saturday, easy Sunday.",
    days: [withSt(REST, A), easy(4, SC), hard(6, "Group: Temple hills", "3 loops, steady effort"), withSt(REST, B),
      tagged(easy(6, SC), "Christmas Day: move or skip"), easy(6, "Trail, easy", TRAIL), easy(15, "Group long run", "Candy Cane City to the Zoo, easy")] },
  { n: 2, dates: "Dec 28–Jan 3", label: "Base", total: 29,
    note: "C&O registration opens at 12:00 AM ET on Jan 1 (midnight Thursday night). Have your UltraSignup login and card ready.",
    days: [withSt(easy(5), A), easy(5, SC), hard(6, "Group: Temple hills", "3 loops, steady effort"), tagged(REST, "C&O registration opens at midnight"),
      tagged(REST, "New Year's Day"), REST, easy(13, "Group long run", "Ken Gar heading north, easy. Legs heavy? Cut to 10")] },
  { n: 3, dates: "Jan 4–10", label: "Build 1 + Checkpoint 1", total: 40.6,
    note: "Your 5K time sets the Shamrock goal: 24:10 or faster = 3:50, 24:11–25:20 = 4:00. From now on, 60 g/hr carbs on every Sunday long run.",
    days: [withSt(REST, A), easy(6, strides(6)), hard(5.6, "Checkpoint 1: 5K time trial", "On the track, all-out. 1.5 mi warm-up, 1 mi cool-down"), withSt(REST, B),
      easy(7, SC, "Easy or a hilly route"), easy(8, "Trail", "Solo. Heart rate 145 cap"), easy(14, "Group long run", "Lake Needwood. Gel every 30 min")] },
  { n: 4, dates: "Jan 11–17", label: "Build 1", total: 47,
    days: [withSt(REST, A), easy(7, strides(8)), hard(8, "Group track: 4 × 1600 @ HMP", "2 easy, 400 m jog between, 1 easy"), withSt(REST, B),
      easy(6, SC), easy(10, "Trail", "Solo. Heart rate 145 cap"), easy(16, "Group long run", "Bethesda to Trolley Trail Loop. Gels")] },
  { n: 5, dates: "Jan 18–24", label: "Build 1", total: 47,
    note: "Eat breakfast before 18+ milers: it rehearses Shamrock morning.",
    days: [withSt(REST, A), easy(6, strides(8)), hard(8, "Group track: 4 × 1600 @ 10K pace", "2 easy, 400 m jog between, 1 easy"), withSt(REST, B),
      hard(7, "Hill pushes: 6 × 0.25 mi", "1 mi warm-up, jog down between, 2 mi cool-down"), easy(8, "Trail", "Solo. Heart rate 145 cap. Shorter: Sunday is 18"),
      easy(18, "Group long run", "CCT to the MLK statue. Eat breakfast first")] },
  { n: 6, dates: "Jan 25–31", label: "Build 1 peak", total: 52.75,
    note: "First 20-miler. Back-to-back weekend: 32 mi.",
    days: [withSt(REST, A), easy(7, strides(8)), hard(7.75, "Group track: ladder", "400–1600 @ HMP, then 1200–400 @ 10K pace, 400 m jog between"), withSt(REST, B),
      easy(6, SC), easy(12, "Trail, ultra fueling", "Race vest + real food"), easy(20, "Group long run", "Big Loop: Candy Cane, CCT, RCT. Gels")] },
  { n: 7, dates: "Feb 1–7", label: "Cutback", total: 45,
    note: "Absorb January. Body Battery under 30? Drop a run, not the Saturday trail.",
    days: [withSt(REST, A), easy(6, strides(4)), hard(8, "Group track: 8 × 800 @ HMP", "1 easy, 400 m jog between, 1 easy"), withSt(REST, B),
      easy(7, SC), easy(8, "Trail, easy"), easy(16, "Group long run", "Bethesda to Trolley Trail Loop")] },
  { n: 8, dates: "Feb 8–14", label: "Build 2 peak", total: 56,
    note: "Biggest weekend before Seneca: 34 mi.",
    days: [withSt(REST, A), easy(7, strides(5)), hard(8, "Group track: 4 × 1600 @ 10K pace", "2 easy, 400 m jog between, 1 easy"), withSt(REST, B),
      easy(7, SC), easy(14, "Seneca recon", "State Park toward Rt 28 in your race vest. Carry enough for 7–8 mi between refills"),
      easy(20, "Group long run", "CCT to the Washington Monument. Gels")] },
  { n: 9, dates: "Feb 15–21", label: "Build 2 + Checkpoint 2", total: 53.5,
    note: "Checkpoint 2 confirms the Shamrock goal: last rep controlled and HR settling in the jog = keep 3:50. Fighting to hold pace = switch to 4:00.",
    days: [withSt(REST, A), easy(7, strides(8)), hard(7.5, "Checkpoint 2: 2 × 3200 @ MP-10", "2 easy, 400 m jog between, 1 easy. Target 8:36/mi with control"), withSt(REST, B),
      easy(7, SC, "Skip the MP option this week"), easy(14, "Seneca recon", "Rt 28 to Riffle Ford. Full race-day fueling rehearsal"),
      easy(18, "Group long run", "Candy Cane to Zoo loop + extra")] },
  { n: 10, dates: "Feb 22–28", label: "Seneca taper", total: 22, loadNote: "Last heavy leg day before Seneca. No strength Thursday.",
    note: "The taper starts early. The last long weekend was Feb 20–21.",
    days: [withSt(REST, A + " · last heavy legs"), easy(6, strides(6)), hard(8, "Group track: 4 × 1600 @ MP-10", "2 easy, 400 m jog between, 1 easy"),
      easy(8, "Easy 8, no strength", "Heart rate 145 cap"), REST, REST, REST] },
  { n: 11, dates: "Mar 1–7", label: "Seneca race week", total: 46.4, loadNote: "Race week: no strength. Light upper body Thursday is optional.",
    note: "Seneca is a long training run, not a race. Finish feeling like you could keep going.",
    days: [REST, easy(7, "Easy + 6 × 20 sec strides"), hard(4.5, "Group track, shortened", "1 easy, 2 × 1600 @ MP-10, 1 easy"),
      withSt(REST, "Light upper body (optional)"), easy(3, "Shakeout 3", "Pack the drop bag for Berryville Rd (mile 15)"),
      race(31.9, "Seneca 50K", "7:30 AM, Nuthatch Pavilion. Training run: HR 145 cap, hike climbs, 60 g/hr carbs. Carry 1–1.5 L"),
      rest("Rest or 30–45 min walk", "Skip the club 16")] },
  { n: 12, dates: "Mar 8–14", label: "Recover + Shamrock taper", total: 24, loadNote: "Light Strength B on Thursday only.",
    note: "Seneca recovery and Shamrock taper in one week. No hard trail.",
    days: [REST, easy(4, SC), hard(6, "Group track: 2 × 3200 @ MP", "Only if your legs are back. Otherwise easy 5"), withSt(REST, B + " · light"),
      easy(4), rest("Rest", "No trail this week"), easy(10, "Group long run", "Capital Crescent Trail, easy")] },
  { n: 13, dates: "Mar 15–21", label: "Shamrock race week", total: 35.2, loadNote: "Race week: no weights.",
    note: "Even pacing: first 10K no faster than goal pace.",
    days: [REST, rest("Cross-train 20–30 min easy", "No weights"), hard(6, "Group: 2 easy + 3 @ MP + 1 easy"), rest("Cross-train easy or rest", "No weights"),
      easy(3, "Shakeout 3"), tagged(REST, "Travel to Virginia Beach"), race(26.2, "Shamrock Marathon", "Goal pace from the checkpoints. Gel every 30 min")] },
  { n: 14, dates: "Mar 22–28", label: "Recover", total: 16, loadNote: "Recovery week: no strength.",
    note: "The club says a full week off. You get 4 days: the 100 needs the rest of the time.",
    days: [rest("Rest, walk"), rest("No running", "Walk or easy bike 30 min"), rest("No running", "Skip track"), REST,
      easy(3, "Easy 3", "Only if there's no soreness"), easy(5, "Easy, flat"), easy(8, "Easy", "Heart rate 145 cap")] },
  { n: 15, dates: "Mar 29–Apr 4", label: "100 build", total: 50, loadNote: "Strength A lighter: 2 sets.",
    note: "From here, Saturdays move to the flat towpath to match the race.",
    days: [withSt(REST, A + " · lighter, 2 sets"), easy(6, SC), hard(7, "Group track, steady effort", "The speed goal is done"), withSt(REST, B),
      easy(5, SC), easy(18, "C&O towpath long run", "Race vest, real food every 45 min + gels, Liquid I.V. hourly"),
      easy(14, "Easy long on tired legs", "Informal group run")] },
  { n: 16, dates: "Apr 5–11", label: "100 peak", total: 48, loadNote: "Last leg session on Monday.",
    note: "Last big effort, 2 weeks out. Night practice: headlamp, layers, food in the dark.",
    days: [withSt(REST, A + " · last leg session"), easy(4, SC), hard(6, "Group track, steady effort"), withSt(REST, B),
      easy(4, SC), easy(24, "C&O towpath 24", "Start around 2 PM, finish after dark with a headlamp. Race gear"), easy(10)] },
  { n: 17, dates: "Apr 12–18", label: "100 taper", total: 33, loadNote: "No weights this week. Mobility on Monday.",
    note: "Nothing new from here. Sleep 9 hours.",
    days: [rest("Rest + mobility"), easy(5, strides(4)), hard(6, "Group: 2 easy + 3 steady + 1 easy"), rest("Cross-train easy", "No weights"),
      easy(4, SC), easy(10, "Towpath, easy", "Test your final shoes and drop bags"), easy(8)] },
  { n: 18, dates: "Apr 19–25", label: "C&O race week", total: 110, loadNote: "Race week: no weights.",
    note: "Run/walk from mile 1. Eat every 30–45 min all day.",
    days: [REST, easy(4, SC), easy(4, "Easy 4 with the group", "Skip track"), REST, tagged(easy(2, "Shakeout 2"), "Pack drop bags, early bed"),
      race(100, "C&O Canal 100", "7:00 AM, Camp Manidokan, Knoxville MD. Run/walk from mile 1, eat every 30–45 min"),
      rest("Recovery: walk, eat, sleep")] },
];

// kind: "load" shows a weight box. "bw" = bodyweight or timed, no weight box.
// each: true = weight per dumbbell. optional: true = blank means bodyweight.
// Photos load from images/<id>.jpg when the id is in PHOTOS.
const STRENGTH = {
  A: {
    id: "A", name: "Day A", day: "Monday", title: "Lower body + core", duration: "30–35 min",
    warmup: "5 min bike, leg swings. Keep every load at 25 lb or less.",
    exercises: [
      { id: "bstance-rdl", name: "B-stance Romanian deadlift (dumbbells)", target: "3 × 8 each leg", kind: "load", each: true, purpose: "Hamstrings and glutes, one leg at a time",
        cues: ["Front foot flat, back toes on the floor beside the front heel like a kickstand", "About 80% of your weight on the front leg. Push the hips back, flat back", "Squeeze the front glute to stand. Switch legs"] },
      { id: "sl-hip-thrust", name: "Single-leg hip thrust", target: "3 × 10 each leg", kind: "load", optional: true, purpose: "Glute strength for the left hip",
        cues: ["Upper back on the bench, one foot flat, the other knee pulled up", "Drive through the heel to full hip extension, hips level", "Pause 1 second at the top. Add a dumbbell on the hip when 10 reps feel easy"] },
      { id: "copenhagen", name: "Copenhagen plank", target: "3 × 20 sec each side", kind: "bw", purpose: "Adductors, groin strain history",
        cues: ["Top leg on the bench, forearm under the shoulder", "Lift the hips into a straight line", "Start with the knee on the bench if needed"] },
      { id: "band-walk", name: "Lateral band walk", target: "2 × 20 each direction", kind: "bw", purpose: "Glute medius",
        cues: ["Band above the knees or at the ankles", "Half squat, chest up", "Step wide and slow, keep tension on the band"] },
      { id: "calf-raise", name: "Single-leg calf raise", target: "3 × 12 each leg", kind: "bw", purpose: "Achilles and calf durability",
        cues: ["Ball of the foot on a step, heel hanging", "Full stretch at the bottom, pause at the top", "Half the reps straight-knee, half bent-knee"] },
    ],
  },
  B: {
    id: "B", name: "Day B", day: "Thursday", title: "Upper body + core", duration: "45–55 min",
    warmup: "5 min bike or row. Light glute activation: 15 glute bridges and 10 band walks each way. No heavy legs: Friday to Sunday are running days.",
    exercises: [
      { id: "lat-pulldown", name: "Lat pulldown or assisted pull-up", target: "3 × 10–12", kind: "load", purpose: "Back width",
        cues: ["Grip a bit wider than the shoulders", "Pull the bar to the upper chest, elbows down", "Control the bar all the way up"] },
      { id: "db-bench", name: "Dumbbell bench press", target: "3 × 10–12", kind: "load", each: true, purpose: "Chest",
        cues: ["Feet planted, shoulder blades pinched", "Lower to chest level, elbows at about 45 degrees", "Press up and slightly in"] },
      { id: "cable-row", name: "Seated cable row", target: "3 × 10–12", kind: "load", purpose: "Upper back, posture",
        cues: ["Sit tall, slight knee bend", "Pull to the belly button, squeeze the shoulder blades", "Return slowly without rounding"] },
      { id: "db-shoulder-press", name: "Dumbbell shoulder press", target: "3 × 10–12", kind: "load", each: true, purpose: "Shoulders",
        cues: ["Seated, back against the pad", "Press from ear height to lockout", "Ribs down, no arching"] },
      { id: "lateral-raise", name: "Lateral raise", target: "3 × 12–15", kind: "load", each: true, purpose: "Delts",
        cues: ["Lead with the elbows", "Raise to shoulder height only", "Slow 3-second lower"] },
      { id: "pushdown", name: "Cable tricep pushdown", target: "3 × 12–15", kind: "load", purpose: "Arms",
        cues: ["Elbows pinned to the sides", "Push down to full extension", "Let the handle rise slowly"] },
      { id: "db-curl", name: "Dumbbell curl", target: "3 × 12–15", kind: "load", each: true, purpose: "Arms",
        cues: ["Elbows by the sides", "Curl up without swinging", "Lower under control"] },
      { id: "face-pull", name: "Cable face pull", target: "3 × 15", kind: "load", purpose: "Shoulder health",
        cues: ["Rope at face height", "Pull to the face, elbows high and wide", "Squeeze the rear delts"] },
      { id: "knee-raise", name: "Hanging knee raise", target: "3 × 10–12", kind: "bw", purpose: "Core",
        cues: ["Hang with the shoulders engaged", "Curl the knees up toward the chest", "Lower slowly, no swinging"] },
      { id: "side-plank", name: "Side plank", target: "3 × 30 sec each side", kind: "bw", purpose: "Lateral core, hip stability",
        cues: ["Elbow under the shoulder", "Hips up, body in a straight line", "Breathe, don't let the hips sag"] },
    ],
  },
};

// Exercises with a photo in images/ (full size) and images/thumbs/ (list thumbnail).
const PHOTOS = ["band-walk", "cable-row", "calf-raise", "copenhagen", "db-bench", "db-curl", "db-shoulder-press", "face-pull", "knee-raise", "lat-pulldown", "lateral-raise", "pushdown", "side-plank"];

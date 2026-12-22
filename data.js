// Jeffry's winter plan: Dec 21, 2026 to the C&O Canal 100 (Apr 24, 2027),
// with Seneca 50K (Mar 6) and Shamrock Marathon (Mar 21) on the way.
// Source: "Winter Training Plan 2026-27 Jeffry.xlsx", MY PLAN tab. Edit this file to change the plan.
//
// Each week: label = phase, total = planned miles, note = the week's note (optional),
// loadNote = strength reminder shown on the Workout tab (optional).
// Each day: s = session, d = extra detail (optional), mi = miles,
// e = effort: "easy" | "hard" | "race" | "rest", st = strength that day (optional), tag = reminder (optional),
// check = 1 shows the 5K time box, 2 asks how Checkpoint 2 felt (optional), link = [label, url] button (optional).
// Days run Monday to Sunday. "@ HMP", "@ 10K pace", "@ MP" and "@ MP-10" in a session show his own pace under it (pace.js).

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
const more = (day, x) => Object.assign({}, day, x);
const SC = "Easy with Scarlett";
const strides = (n) => `${SC} + ${n} × 20 sec strides`;
const TRAIL = "Solo trail. Heart rate 145 cap, hike the steep climbs";

const WEEKS = [
  { n: 1, dates: "Dec 21–27", label: "Base", total: 37,
    note: "Back-to-back weekends start small: short Saturday, easy Sunday.",
    days: [withSt(REST, A), easy(4, SC), hard(6, "Group: Temple hills", "3 loops, steady effort"), withSt(REST, B),
      tagged(easy(6, SC), "Christmas Day: move or skip"), easy(6, "Trail, easy", TRAIL), easy(15, "Group long run", "Candy Cane City to the Zoo, easy")] },
  { n: 2, dates: "Dec 28–Jan 3", label: "Base", total: 29,
    note: "C&O registration: Friday, Jan 1 at 10:00 AM ET. Entry is $285 and there are 250 spots. Log in to UltraSignup early with your card ready.",
    days: [withSt(easy(5), A), easy(5, SC), hard(6, "Group: Temple hills", "3 loops, steady effort"), REST,
      more(rest("Rest", "New Year's Day"), { tag: "C&O registration opens at 10:00 AM ET", link: ["Open UltraSignup", "https://ultrasignup.com/register.aspx?did=139046"] }), REST, easy(13, "Group long run", "Ken Gar heading north, easy. Legs heavy? Cut to 10")] },
  { n: 3, dates: "Jan 4–10", label: "Build 1 + Checkpoint 1", total: 40.6,
    note: "Wednesday's 5K sets your Shamrock goal and your track paces. From now on, 60 g/hr carbs on every Sunday long run.",
    days: [withSt(REST, A), easy(6, strides(6)), more(hard(5.6, "Checkpoint 1: 5K time trial", "On the track, all-out. 1.5 mi warm-up, 1 mi cool-down"), { check: 1 }), withSt(REST, B),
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
    note: "Checkpoint 2 confirms your Shamrock goal. Last rep controlled and heart rate settling in the jog? Keep it. Fighting to hold pace? Ease it by 10 minutes.",
    days: [withSt(REST, A), easy(7, strides(8)), more(hard(7.5, "Checkpoint 2: 2 × 3200 @ MP-10", "2 easy, 400 m jog between, 1 easy. Hold the pace with control"), { check: 2 }), withSt(REST, B),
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
      race(31.9, "Seneca 50K", "Training run: heart rate 145 cap, hike the climbs, 60 g/hr carbs. Carry 1–1.5 L"),
      rest("Rest or 30–45 min walk", "Skip the club 16")] },
  { n: 12, dates: "Mar 8–14", label: "Recover + Shamrock taper", total: 24, loadNote: "Light Strength B on Thursday only.",
    note: "Seneca recovery and Shamrock taper in one week. No hard trail.",
    days: [REST, easy(4, SC), hard(6, "Group track: 2 × 3200 @ MP", "Only if your legs are back. Otherwise easy 5"), withSt(REST, B + " · light"),
      easy(4), rest("Rest", "No trail this week"), easy(10, "Group long run", "Capital Crescent Trail, easy")] },
  { n: 13, dates: "Mar 15–21", label: "Shamrock race week", total: 35.2, loadNote: "Race week: no weights.",
    note: "Trust the taper. No extra miles this week.",
    days: [REST, rest("Cross-train 20–30 min easy", "No weights"), hard(6, "Group: 2 easy + 3 @ MP + 1 easy"), rest("Cross-train easy or rest", "No weights"),
      easy(3, "Shakeout 3"), tagged(REST, "Travel to Virginia Beach"), race(26.2, "Shamrock Marathon", "Even pace, and the first 10K no faster than goal pace. Gel every 30 min")] },
  { n: 14, dates: "Mar 22–28", label: "Recover", total: 16, loadNote: "Recovery week: no strength.",
    note: "The club says a full week off. You get 4 days: the 100 needs the rest of the time.",
    days: [rest("Rest, walk"), rest("No running", "Walk or easy bike 30 min"), rest("No running", "Skip track"), REST,
      easy(3, "Easy 3", "Only if there's no soreness"), easy(5, "Easy, flat"), easy(8, "Easy", "Heart rate 145 cap")] },
  { n: 15, dates: "Mar 29–Apr 4", label: "100 build", total: 50, loadNote: "Strength A lighter: 2 sets.",
    note: "Saturdays move to the flat towpath to match the race. Legs still sore from Shamrock? Cut the weekend to 14 + 8. Option: the race's own 30-mile training run on the course is Sunday, Apr 4. It can replace both weekend runs.",
    days: [withSt(REST, A + " · lighter, 2 sets"), easy(6, SC), hard(7, "Group track, steady effort", "The speed goal is done"), withSt(REST, B),
      easy(5, SC), easy(18, "C&O towpath long run", "Practice run 10 min, walk 2. Race vest, real food every 45 min + gels, Liquid I.V. hourly"),
      easy(14, "Easy long on tired legs", "Informal group run")] },
  { n: 16, dates: "Apr 5–11", label: "100 peak", total: 48, loadNote: "Last leg session on Monday.",
    note: "Last big effort, 2 weeks out. Test everything you'll wear and carry: race socks, anti-chafe balm, rain jacket, headlamp and backup light.",
    days: [withSt(REST, A + " · last leg session"), easy(4, SC), hard(6, "Group track, steady effort"), withSt(REST, B),
      easy(4, SC), easy(24, "C&O towpath 24", "Start around 2 PM and finish after dark with a headlamp. Run 10 min, walk 2. Eat in the dark too"), easy(10)] },
  { n: 17, dates: "Apr 12–18", label: "100 taper", total: 33, loadNote: "No weights this week. Mobility on Monday.",
    note: "Nothing new from here. Sleep 9 hours.",
    days: [rest("Rest + mobility"), easy(5, strides(4)), hard(6, "Group: 2 easy + 3 steady + 1 easy"), rest("Cross-train easy", "No weights"),
      easy(4, SC), easy(10, "Towpath, easy", "Final shoes and socks. Pack your drop bags after"), easy(8)] },
  { n: 18, dates: "Apr 19–25", label: "C&O race week", total: 110, loadNote: "Race week: no weights.",
    note: "Sleep, eat and stay off your feet. Nothing new on race day, and start slower than feels right.",
    days: [REST, easy(4, SC), easy(4, "Easy 4 with the group", "Skip track"), REST, tagged(easy(2, "Shakeout 2"), "Pack drop bags, early bed"),
      race(100, "C&O Canal 100", "Run 10 min, walk 2 from mile 1. Eat every 30–45 min. Fix hot spots early, before they blister"),
      rest("Recovery: walk, eat, sleep")] },
];

// Race-day facts, from each race's own website (checked Dec 22, 2026). Shown on that day.
const RACE_INFO = {
  "Seneca 50K": {
    link: ["Race website", "https://www.senecacreekgreenwayrace.com/Race/MD/Gaithersburg/MCRRCSenecaCreekGreenwayTrailMarathon50K"],
    until: ["2026-12-31", "Price goes up after Dec 31"],
    facts: [
      ["Start", ["7:30 AM, Nuthatch Pavilion", "Packet pickup from 6:30 AM"]],
      ["Cutoffs", ["Mile 15 by 12:45 PM", "Mile 19.5 by 2:45 PM", "Mile 27 by 3:30 PM", "Finish by 5:15 PM"]],
      ["Aid", ["Miles 7.3, 15, 19.5 and 26.8", "None in the last 5 miles"]],
      ["Drop bag", "Mile 15, Berryville Rd"],
    ],
  },
  "Shamrock Marathon": {
    link: ["Race website", "https://www.shamrockmarathon.com/marathon/"],
    facts: [
      ["Start", "7:30 AM, 42nd St and Atlantic Ave"],
      ["Water", "About every 1.5 miles"],
      ["Gels", ["On the course at miles 5.5 and 19", "Carry the rest"]],
    ],
  },
  "C&O Canal 100": {
    link: ["Course and aid stations", "https://cocanal100.com/course-information.php"],
    facts: [
      ["Start", ["7:00 AM Saturday, Camp Manidokan, Knoxville MD", "Bib pickup Friday, 1:00–5:30 PM"]],
      ["Aim for", ["Mile 38.4 around 4 PM", "Mile 69.2 around 1 AM", "Typical for past 27–29 hour finishers"]], // UltraSignup splits: 2019, 2024, 2025 (133 runners)
      ["Cutoffs", ["Leave mile 69.2 by 3:45 AM", "Leave mile 80.4 by 6:45 AM", "Leave mile 90.4 by 9:45 AM", "Finish by 1:00 PM Sunday"]],
      ["Drop bags", ["Miles 28.8, 59.6 and 90.4 (Brunswick)", "Miles 38.4 and 69.2 (Manidokan)"]],
      ["Crew", ["Only at those two spots", "A pacer can join you at mile 59.6"]],
      ["Night", ["Over 10 hours of dark, lows in the 40s", "Headlamp, backup light, warm layer, rain jacket"]],
    ],
  },
};
// Dates to act on that are not races. They sit in the countdown list until they pass.
const KEY_DATES = [{ date: "2027-01-01", name: "C&O registration opens", sub: "Fri, Jan 1, 10:00 AM ET. 250 spots" }];

// Strength is done at home: dumbbells up to 25 lb, bench, loop bands, ab wheel, and the bottom stair.
// kind: "load" shows a weight box. "bw" = no weight box; gear says what to use (default: body weight).
// each: true = weight per dumbbell. optional: true = blank means body weight.
// max: heaviest dumbbell at home, in lb. why: reason shown on the exercise screen.
// views: camera angles of the two clips, clips/<id>-a.mp4 and clips/<id>-b.mp4 (stills: same names, .jpg; list thumbnail: clips/thumbs/<id>.jpg).
const STRENGTH = {
  A: {
    id: "A", day: "Monday", title: "Lower body + core", duration: "45–50 min",
    need: "Dumbbells, bench, loop band, bottom stair",
    warmup: "5 minutes: march in place, 10 leg swings each way, 10 slow body-weight squats.",
    exercises: [
      { id: "band-walk", name: "Lateral band walk", target: "2 × 20 each direction", kind: "bw", gear: "Loop band", views: ["Front", "Side"], why: "Wakes up the side glutes that keep your hips level, before the harder work.",
        cues: ["Band around your ankles. Too hard? Move it above your knees", "Half squat, chest up", "Step wide and slow, and keep the band tight"] },
      { id: "pogo", name: "Pogo hops", target: "2 × 20 quick hops", kind: "bw", views: ["Front", "Side"],
        why: "Hops can help you use less energy at paces slower than about 8:00 a mile. That covers your marathon and the 100.",
        cues: ["Hop on the balls of your feet with your legs almost straight", "Stay low and quick, like a stiff spring", "Do 3 sets from Week 4. Skip these if your calf, Achilles, groin or hip is sore"] },
      { id: "bstance-rdl", name: "B-stance Romanian deadlift", target: "3 × 8–15 each leg", kind: "load", each: true, max: 25, views: ["Side", "Front"], why: "One leg at a time shows up a weaker left side, and builds the hamstrings and glutes that push you forward.",
        cues: ["Front foot flat, back toes beside the front heel like a kickstand. Keep about 80% of your weight on the front leg", "Push your hips back for 3 seconds with a flat back, dumbbells close to your legs", "Squeeze the front glute to stand. Finish the set, then switch legs"] },
      { id: "step-down", name: "Slow step-down", target: "3 × 8–12 each leg", kind: "load", each: true, optional: true, max: 25, views: ["Front", "Side"],
        why: "Lowering slowly trains your quads to brake. That's what gets sore on Seneca's descents.",
        cues: ["Stand on your bottom stair on one leg, facing down. No stairs? Use a sturdy low step", "Take 3 seconds to lower until the other heel taps the floor", "Keep your hips level and your knee over your toes, then push back up. Hold dumbbells once 12 feels easy"] },
      { id: "sl-hip-thrust", name: "Single-leg hip thrust", target: "3 × 10–15 each leg", kind: "load", optional: true, max: 25, views: ["Side", "Front"], why: "Direct glute work for your left hip. In a study of new runners, a hip and core program led to 39% fewer overuse injuries.",
        cues: ["Upper back on the bench, one foot flat, the other knee pulled up", "Drive through your heel until your body is flat from shoulders to knee", "Pause 1 second at the top. Add a dumbbell on your hip once 15 feels easy"] },
      { id: "calf-raise", name: "Single-leg calf raise", target: "3 × 12–15 each leg", kind: "load", optional: true, max: 25, views: ["Side", "Back"], why: "Your Achilles handles several times your body weight on every step. Bent-knee reps reach the deeper calf muscle.",
        cues: ["Ball of your foot on the bottom stair, heel hanging. Hold the rail. No stairs? Do them flat on the floor", "Rise, pause at the top, then lower slowly to a full stretch", "Half the reps with a straight knee, half with a bent knee. Hold a dumbbell once 15 feels easy"] },
      { id: "copenhagen", name: "Copenhagen plank", target: "3 × 20 sec each side", kind: "bw", gear: "Body weight, with a bench", views: ["Front", "Above"], why: "You have a groin strain history. In footballers, this exercise cut groin problems by 41%.",
        cues: ["Top foot on the bench, forearm under your shoulder", "Lift your hips into a straight line and hold", "Too hard? Rest your top knee on the bench instead of your foot"] },
    ],
  },
  B: {
    id: "B", day: "Thursday", title: "Upper body + core", duration: "45–55 min",
    need: "Dumbbells, bench, ab wheel",
    warmup: "5 minutes: arm circles, 15 glute bridges, 10 slow push-ups. No heavy legs today: Friday to Sunday are running days.",
    exercises: [
      { id: "db-row", name: "One-arm dumbbell row", target: "3 × 12–20 each side", kind: "load", max: 25, views: ["Side", "Front"], why: "Builds a wider back, and helps you hold your posture under a race vest.",
        cues: ["One knee and one hand on the bench, back flat", "Pull the dumbbell to your hip, elbow close to your body", "Lower for 3 seconds until your arm is straight"] },
      { id: "db-bench", name: "Dumbbell bench press", target: "3 × 12–20", kind: "load", each: true, max: 25, views: ["Front", "Side"], why: "Main chest builder. Dumbbells make each side do its own work.",
        cues: ["Feet planted, shoulder blades pinched together", "Lower for 3 seconds to chest level, elbows at about 45 degrees", "Press up and slightly in"] },
      { id: "bent-row", name: "Bent-over dumbbell row", target: "3 × 12–20", kind: "load", each: true, max: 25, views: ["Side", "Front"], why: "Keeps your upper back from rounding forward late in long runs.",
        cues: ["Push your hips back, knees soft, back flat", "Pull both dumbbells to your waist and squeeze your shoulder blades", "Lower for 3 seconds without rounding"] },
      { id: "db-shoulder-press", name: "Dumbbell shoulder press", target: "3 × 10–15", kind: "load", each: true, max: 25, views: ["Front", "Side"], why: "Main shoulder builder. Sitting keeps your legs fresh for Friday.",
        cues: ["Sit tall at the end of the bench, feet flat", "Press from ear height until your arms are straight", "Keep your ribs down so your back doesn't arch"] },
      { id: "lateral-raise", name: "Lateral raise", target: "3 × 12–15", kind: "load", each: true, max: 25, views: ["Front", "Side"], why: "Builds the side of the shoulder, which presses mostly miss.",
        cues: ["Lead with your elbows", "Raise to shoulder height only", "Lower for 3 seconds"] },
      { id: "triceps-ext", name: "Lying triceps extension", target: "3 × 12–15", kind: "load", each: true, max: 25, views: ["Side", "Front"], why: "Direct triceps work that's easy to recover from.",
        cues: ["Lie on the bench, arms straight up, palms facing each other", "Bend only your elbows. Take 3 seconds to bring the dumbbells beside your ears", "Straighten your arms without moving your upper arms"] },
      { id: "db-curl", name: "Dumbbell curl", target: "3 × 12–15", kind: "load", each: true, max: 25, views: ["Front", "Side"], why: "Direct biceps work that's easy to recover from.",
        cues: ["Elbows by your sides", "Curl up without swinging", "Lower for 3 seconds"] },
      { id: "rear-delt", name: "Rear shoulder raise", target: "3 × 15", kind: "load", each: true, max: 25, views: ["Front", "Side"], why: "Works the back of the shoulders, to balance all the pressing.",
        cues: ["Hips back, back flat, arms hanging with soft elbows", "Raise your arms out wide to shoulder height", "Go light, and lower for 3 seconds"] },
      { id: "ab-wheel", name: "Ab wheel rollout", target: "3 × 6–10", kind: "bw", gear: "Ab wheel", views: ["Side", "Front"], why: "Trains your abs to keep your back from sagging when you're tired.",
        cues: ["Kneel on something soft, wheel under your shoulders", "Tighten your abs and roll out slowly. Don't let your back sag", "Go only as far as you can control, then pull back"] },
      { id: "side-plank", name: "Side plank", target: "3 × 30 sec each side", kind: "bw", views: ["Front", "Above"], why: "Keeps your hips level when you're tired. It matters most for your left side.",
        cues: ["Elbow under your shoulder", "Hips up, body in a straight line", "Breathe, and don't let your hips sag"] },
    ],
  },
};
// How hard to push, shown under both exercise lists.
const EFFORT_NOTE = "Stop each set with about 2 good reps left. Once 25 lb feels easy, lower for 4 seconds, then add reps.";

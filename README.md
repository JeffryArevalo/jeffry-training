# Road to C&O 100

Jeffry's 18-week winter plan from Dec 21, 2026 to the C&O Canal 100 on Apr 24, 2027 (with Seneca 50K and the Shamrock Marathon on the way): what to run each day and what to lift at home. Source: `Winter Training Plan 2026-27 Jeffry.xlsx`, MY PLAN tab.

- Hosted on GitHub Pages. Open it in Safari on iPhone, tap Share, then "Add to Home Screen".
- **Today** shows any day of the plan: tap the week strip or swipe the landscape. The sky and color are the kind of day: teal easy, coral hard, grey-blue rest, violet strength, gold race. The landscape is drawn in `scene.js`.
- **Paces:** the 5K time typed in on Jan 6 sets the Shamrock goal, and each track day shows its own pace per mile and per lap (`pace.js`, Daniels' formula).
- **Race days** show start, cutoffs, aid, drop bags and crew spots from each race's website (`RACE_INFO` in `data.js`).
- **Running** is a read-only weekly view under a chart of all 18 weeks.
- **Workout** has a demo clip from two angles, one weight box per exercise, and a Done button that keeps your place.
- Weights (last 12 sessions), today's done list and the 5K time are saved on the phone only.
- Tablets and laptops get a wide layout from 700 px, with two columns from 900 px (the end of `styles.css`, and `wide` in `scene.js`). There the valley also runs behind the Running and Workout headers. The arrow keys change the day or week.

## Changing it

- The plan, both workouts and the race facts live in `data.js`.
- Where it differs from the spreadsheet: strength is done at home, Strength A adds pogo hops and slow step-downs, C&O registration opens at 10:00 AM ET, and slower 5K times get their own goal.
- Each exercise id needs `clips/<id>-a.mp4` and `-b.mp4` (two angles), stills with the same names (`.jpg`), and `clips/thumbs/<id>.jpg`. They are rendered in `../clip-studio`. So is `share.jpg`, the picture shown when someone texts the link (`share.js`).
- After changing core files, bump `CACHE` in `sw.js`. After changing clips, bump `CLIPS` in `sw.js` and `CLIP_CACHE` in `app.js`.

## Credits

The athlete in the demo clips is from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), © Microsoft, MIT License. Font: National Park, SIL Open Font License.

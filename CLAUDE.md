# Typing Journey — notes for Claude

A touch-typing + GK (Kerala PSC / SSC) learning app for one learner. It is a static site on GitHub Pages
(https://jithinxavier30-alt.github.io/annie-typing/) with Firebase (Google sign-in + Firestore) for sync.
The owner (Jithin) does not write code: always explain in plain, simple English. For changes to the app
itself, explain the reason and suggestions first and wait for his OK before building.

## Layout
- `index.html` — shell + all CSS. `js/core.js` (data, time, keyboard, avatars), `js/learn.js` (lessons, typing engine,
  speed tools, games, buddy plan), `js/gk.js` (packs, spaced repetition, quizzes, stories, mock tests, photos),
  `js/cloud.js` (Firebase sync, merge, supporter view, ideas), `js/screens.js` (screens + startup). `js/content.js` = built-in GK.
- `packs/` — content packs downloaded by the app automatically. `packs/index.json` lists them.
- `tools/validate_pack.js` — run `node tools/validate_pack.js packs/<file>.json` before every commit of a pack. Never commit a pack that fails.
- `sw.js` — service worker. Bump `V` in sw.js when app files (not packs) change.

## Content pack format (`packs/<id>.json`)
```json
{"id":"daily-2026-12-01","title":"Daily 10 · 1 Dec 2026","date":"2026-12-01","kind":"daily",
 "questions":[{"id":"d261201_01","t":"kerala","lv":1,"q":"…","o":["A","B","C","D"],"a":2,
   "ex":["why A is wrong","why B is wrong","why C is right","why D is wrong"],"tip":"memory trick","img":"Wikipedia article title or null","rep":0}],
 "series":[{"id":"keralayatra","chapters":[{"id":"ky4","level":2,"title":"…","photo":"Wikipedia title","pages":["…"],"card":{"title":"…","facts":["…"]},"qs":["…"]}]}],
 "lines":["One-line GK fact for typing."],"words":["lowercaseword"],"repeats":{"question-id":3}}
```
Then add `{"id":…,"title":…,"date":…,"file":"<id>.json","kind":…}` to `packs/index.json` → `packs`.

Topics: history, kerala, polity, science, geography, culture, economy, misc (new topics may be added in a pack's `topics`).

## Content rules (important)
- Learner: a graduate who cleared SSC; preparing for Kerala PSC (all levels) and SSC. **English only.**
  Write in very simple words (like teaching a 5th-standard child) but at **exam level**. Skip facts any SSC-cleared person already knows.
- Every MCQ: exactly 4 options and an explanation for **each** option (why right / why wrong, each teaching a separate fact), plus a memory trick.
- **Verify every fact against two reliable sources** (official sites, Kerala PSC answer keys, NCERT, PIB, Britannica, Wikipedia + a second source). If unsure, drop the question.
  Prefer question types that repeat in Kerala PSC / SSC papers; set `rep` = how often a fact appeared in papers you checked.
- `img` / `photo`: an English Wikipedia article title for a **place, thing, animal, plant, monument or map**. **Never a person.** Use null if none fits.
- Story chapter `pages` and `lines` are typed by the learner: only letters, digits, space and `. , ' ?` (no hyphens, colons, quotes, brackets, !, %).
  Stories continue the existing series (Meera and Kannan; The Time Bus, Kerala Yatra, The Talking Parliament, Lab of Wonders, The Map Kite), 4 pages of 60–90 words, end on a small cliffhanger, 3 quiz questions per chapter.
- Current affairs: only events from the last 1–2 months, double-checked; no opinions, neutral wording.
- Do not copy whole papers from coaching sites; use them to learn patterns and write our own questions.
- Never write anything about the learner's personal life, job or feelings into content.

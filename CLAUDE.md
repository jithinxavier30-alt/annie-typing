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

Topics (GK section): courts, newlaws, cyber, history, kerala, polity, science, geography, culture, economy, misc, currentaffairs.
English section topics: en_grammar, en_legal, en_vocab, en_rare, en_idiom, en_oneword, en_spell, en_usage, en_sentence.
Maths & Reasoning topics: ma_arith, ma_reason. (New topics may be added in a pack's `topics`, with `sec` = en / gk / ma.)

## High Court mode (default since v3.1, 1 Dec 2026)
- The learner now prepares mainly for **Kerala High Court Assistant** (Rec. 16/2026, 59 posts; exam date not announced).
  Paper: 100 questions, 75 min, GK 40 + English 50 + Maths & Reasoning 10, minus 1/4 per wrong answer, shortlist line 40%.
  Then a 60-min descriptive test (précis to 1/3 length, comprehension of a legal/social passage with 10 short answers, 2 of 3 short essays of 150 words).
- Daily practice is rounds of 20 (9 English, 8 GK, 3 Maths). Daily packs must add **50 English, 50 GK, 15 Maths/Reasoning** questions.
- Every question gets `src`: "HC style", "SSC style" or "PSC style" (or "HC 2024 Q12" for real past-paper questions).
- English mix to follow (from the 2016-2024 HC papers): about 40% grammar rules (voice, narration, conditionals, gerunds, clauses, punctuation, kinds of sentences, articles, prepositions, tags),
  20% legal & Latin words (bona fide, sub judice, caveat emptor, due diligence, abettor ...), 15% rare words/phobias/manias/-cide words, 10% idioms & phrasal verbs,
  plus one-word substitutes, spellings, collective nouns, feminine forms, homophones, polite replies, error spotting, sentence order. Also use SSC (CGL/CHSL/MTS) and Kerala PSC degree-level English patterns.
- GK mix: courts & judges (Kerala HC facts, landmark cases, judges' books), new laws (BNS/BNSS/BSA, DPDP, recent Acts), Constitution, Kerala history & renaissance, cyber & IT, current affairs (last 6-12 months), science, geography, history.
- Maths: averages, percentages, profit and loss, SI/CI, time and work, pipes, ratio, number system/remainders, series, coding-decoding, blood relations, directions, seating, syllogisms.
- Time-bound facts (a record, an office-holder, "as of 2024") must say the date in the question; past-paper questions whose answer has changed get `"paperOnly": true`.
- Writing practice (v3.2): one pack per week, `packs/write-<Saturday date>.json`, kind "writing", no questions, with
  `"writing":{"date":"YYYY-MM-DD (Saturday)","title":"…","mins":60,"precis":{"passage":"250-320 words","target":<one-third of the word count>,"title":"…","model":"model précis near target","points":["4-6 main points"]},
  "comp":{"passage":"280-350 words on a legal or social-justice topic","questions":[10 × {"q":"…","points":["key point of a good 1-3 sentence answer"]}]},"essays":[3 × {"topic":"…","points":["3-5 idea points"]}]}`.
  Write every passage yourself (never copy a newspaper or book). Essay topics: one on courts/law, one current or social issue, one personal ("My experience of …").
  The app opens it on its date; photos go to Firestore `writingPhotos` and the supporter view. The supporter can paste marked feedback (Firestore `writingFeedback/{submission id}`), which she sees under Learn > Writing.
- Past papers live in `packs/paper-hc-<year>.json` with a `paper` block {title, year, mins, neg, order, note}.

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

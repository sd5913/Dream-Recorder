# Weekly process

Each week: goal, done, evidence, tutor feedback, blockers, next goal with owners.

## 4 Dec 2026 · Creation layout follow-up

- **Goal:** let people write a dream while seeing a larger live picture on desktop.
- **Done:** moved the mood and sample controls into the form and arranged the creation page as a left editor and right canvas on roomy screens. Narrow and short screens retain the stacked layout. Save, archive and sharing actions keep their existing behaviour.
- **Evidence:** checked 1440×900 and 390×844 in headless Chrome. A saved dream remained on the canvas, the input cleared, the confirmation appeared and the archive count increased. `node tests/run.js` passed all six test scripts.
- **Next:** team review of the layout and, separately, decide whether the existing dream-reading action should also be reachable from the save confirmation.

### Saved dream reading entry

- **Done:** added a direct reading action to the saved-dream confirmation for signed-in users, while keeping the archive detail entry. The existing dialog, consent step, request limit and interpretation flow are reused. Guests see no unavailable AI action.
- **Evidence:** checked desktop and 390×844 layouts in headless Chrome. The saved action opens the dialog without changing route; consent starts unchecked, no analysis request occurs before consent, and a mocked analysis request runs only after consent. The mobile controls stay inside the viewport.

## 5 Nov 2026 · First working interaction

- **Goal:** one working interaction.
- **Done:** web prototype. Dream text becomes a scene made of words; touch pushes words away and they spring back; 6 emotions change colour and motion; local archive.
- **Evidence:** screenshots of sunflower/sea/moon, sea/flight, stars/stairs/door scenes; tested at 390×844 in Chromium.
- **Tutor feedback:** _fill in after meeting_
- **Blockers / questions:** _fill in_
- **Next goal (12 Nov, integrated core experience):** _owners to fill in_

## 12 Nov 2026 · Integrated core experience

Early work (started 5 Nov, branch `feat/lexicon`): many dream elements were not recognised.
- **Plan:** (1) move keywords to a lexicon file and expand them, with a measurable test; (2) never fall back to a plain swirl: choose default scenes from the emotion, show unmatched words as drifting dust, show what was recognised, and log misses during playtests.
- **Done:** `js/lexicon.js` (about 3x more words, Chinese and English), strongest-match scene selection, emotion fallback, dust words, "识别到" line and a "少了什么？" button that stores missed dreams locally, `tests/coverage.js` with 80 sample dreams.
- **Evidence** (80 sample dreams written by us, with the scenes a person would expect; `dev` and `holdout` were seen while expanding, `fresh` was written afterwards and not tuned on):

| Set | No-match dreams before | after | Recall before | after | Precision before | after |
| --- | --- | --- | --- | --- | --- | --- |
| dev (40) | 2 | 0 | 73% | 96% | 77% | 81% |
| holdout (20) | 2 | 0 | 76% | 89% | 90% | 84% |
| fresh (20) | 5 | 3 | 64% | 82% | 85% | 90% |

  The 3 remaining no-match dreams now get an emotion-based picture instead of a swirl. Recall = wanted scenes that were drawn; precision = drawn scenes that were wanted.
- **Known gaps:** single common words still cause wrong scenes (e.g. 水蓝 draws the sea); the sample set is small and written by the team, so playtest dreams are the real test.

Round 2 (5 Nov, after the tutor's example "white elephant" was not recognised):
- **Problem:** a bigger lexicon alone cannot cover every dream object.
- **Done:** 23 new scenes (elephant, horse, tiger, lion, deer, rabbit, bear, dog/wolf, generic beast; heart, clock, key, boat, bridge, tower, candle, umbrella, feather, crown, skull, hourglass), lexicon roughly doubled again, abstract symbols for unknown nouns (8 shape families chosen from the word itself, shown as "词（象征）"), colour words tint the picture (white elephant is drawn in white), and the composition now uses the free screen area (pictures were too small; every order of sky/hero/ground and row split is tried).
- **Evidence:** `node tests/coverage.js` on 104 sample dreams (expectations updated for the new scenes): recall 91%, precision 88%, 2 dreams with no match (they now get emotion defaults or symbols). Round-2 dreams (24) were written by us using the new vocabulary, so they only show the new scenes work, not how well the lexicon generalises; playtest dreams are the real test. Frame rate stayed at 60 fps in headless Chrome with up to about 1000 particles.
- **Known gaps:** noun finding for unknown words is a heuristic (looks after 的, 一只, a/the), animals and icons are simple outlines, and three large scenes in one picture get crowded.
- **Next:** playtest with other people (19 Nov), read the miss log, add words, re-run `node tests/coverage.js` and record the numbers.

Round 3 (12 Nov, feedback: the abstract symbols felt arbitrary and real life has endless products):
- **Problem:** symbol shapes came from a hash of the word, so "手机" and "孤独" got random shapes with no reason behind them.
- **Done:** (1) 39 everyday-object archetypes (cup, bottle, bowl, pot, box, bag, phone, laptop, TV, camera, chair, table, sofa, clothes, dress, hat, shoe, knife, hammer, scissors, car, bicycle, ball, egg, coin, cake, bread, picture, piano, guitar, music, hand, tooth, mouth, foot, gear...). (2) Head-word rule: the last part of a compound names the object (保温杯 → cup, `paper bag` → bag). (3) A documented concept table for abstract ideas (memory → ripple, loneliness → orbit, secret → knot...). (4) Only words with no evidence get a hash shape, labelled "（未归类）" and sent to the miss log. (5) The caption shows the reason.
- **Evidence:** `node tests/classify.js`: 88 words, 100% after tuning; the unseen batch of 32 was 30/32 on its first run (行李箱 and 月饼 were wrong and then fixed), so honest accuracy is about 94%. `node tests/coverage.js` on 104 dreams: recall 90%, precision 89% (expectations extended with the legitimate new objects, e.g. 手机, 牙齿). Visual grids of all 40 drawings checked at 390×844; no JS errors across the 104 dreams.
- **Known gaps:** objects are generic (every bottle looks alike); concept symbols only appear when the dream has room for a third picture; the concept table is our own convention and playtesters may disagree.

Round 3b (12 Nov, idea from the team: combine existing images like tarot cards):
- **Done:** `COMBO` table: 27 abstract words drawn as two existing pictures (time = hourglass + moon, wedding = dress + heart, betrayal = knife + heart...). Order of evidence is now lexicon, object head word, combo card, concept shape, unclassified. The caption says "（组合：…）". Written up in `docs/mapping-logic.md`.
- **Evidence:** `node tests/classify.js` 96 words; the combo words were written together with the table, so that part only proves the rules run. No JS errors across 104 dreams in Chromium.
- **Known gaps:** small pictures such as the hourglass get lost among dust words; the table is hand-written.

Round 4 (16 Nov, English version of the program):
- **Done:** `js/i18n.js` with a Chinese and an English text table; a language button (`EN` / `中`) switches the whole interface live: buttons, placeholder, sample dreams, mood names, scene names, the evidence line under the picture, archive texts and toasts. It starts in the browser language and remembers the choice in localStorage. The caption is now rebuilt by `renderCaption()` so it can change language without redrawing the dream.
- **Evidence:** Chromium at 390×844 and 1440×900: switching to English translates the controls, samples, caption and archive, then switching back restores Chinese; no page errors. Classification and coverage checks still pass.
- **Known gaps:** only the interface is translated (the Chinese and English keyword lists were already both in the lexicon); the app text on the pitch slides and the Chinese docs are not translated.

Round 5 (18 Nov, member A picture and motion):
- **Done:** unified colour palette per dream, staged scene composition with depth, word transitions between dreams, a living background, mood-specific synthesized sound, live preview while typing, preservation of a pending archive save when another dream starts, and local PNG export.
- **Evidence:** Chromium at 390×844 and 1440×900 generated dreams without page errors; live preview updated after typing, a quick second submission retained the first archive entry, and a settled dream exported as a visible PNG. Syntax checks and the existing classification and coverage scripts passed.
- **Next:** group review of this branch, then integrate the next member's changes in the agreed order.

Round 6 (18 Nov, member C / Wei Ying / WINN06, abstract deck):
- **Done:** integrated the supplied C files after A's PR #7 was merged. Added 31 abstract cards with drawing paths, layer, energy and mood affinities; moved symbol drawing into `js/tarot.js`. Dreams without a concrete scene or combo now receive a sky/centre/ground spread based on mood and motion words. Concept mappings are retained, while unknown nouns can label the selected card. Mood words and common English verbs are filtered out of symbol candidates.
- **Evidence:** JavaScript syntax and `git diff --check` passed. `node tests/classify.js`: 96/96. `node tests/coverage.js`: 104 dreams, recall 90%, precision 89%. `node tests/tarot.js`: all 31 cards drew without errors; all 18 sample spreads had distinct cards in the correct layers and repeatable selection; 18/18 centre cards ranked among the five most compatible with the chosen mood. These are automated checks on team-written examples, not user playtest results.
- **Blocker:** browser visual and interaction checks are pending because the available browser could not access the local test page.
- **Next:** C and a teammate review the fallback picture on phone and desktop, try different moods and a recognised-object dream, then merge C before B begins.


## 18 November 2026 — Archive and sky follow-up, ready for teammate review

Status: local handoff; not committed, pushed, merged or deployed. Based on main `7e624e78e48bec075aab1a929ecbce89bb219639`. GitHub review on this date confirmed PRs #1, #2, #4, #5, #6, #7 and #8 were merged. Earlier “pending” notes above describe their historical state.

### Goal and changes
- Fix archive saves/deletions that silently fail. Validate stored data, retry without thumbnails on quota pressure, commit memory only after storage succeeds, and flush pending saves before opening the archive.
- Restore the missing sky behaviour behind the existing archive controls: perspective-projected 3D positions, camera-facing dream silhouettes, local particle depth, graduated star glow, soft gas, orbit/zoom/focus/re-entry, keyboard selection and list fallback.
- Apply soft centre-to-edge colour gradients and independent gentle phrase drift in the shared renderer. Both reopened old records and all newly generated dreams use these rules. Keep named colour cues and touch/spring interaction.
- In the browser's reduced-motion environment, keep a smaller/slower idle drift and suppress larger entry effects/trembling.
- Add portable storage, sky and appearance regression tests and a single Node test runner; refresh README/credits and retain earlier history.

### Review evidence
- Previous browser runs at 1440×900 / 390×844 exercised save, immediate archive flush, list, reload, storage denial and legacy entries.
- Sky browser runs at 1280×800 / 390×844 checked actual pointer drag, focus, re-entry and camera-facing geometry at 12 rotations.
- Colour checks at 1920×920 / 390×844 switched all six moods without page errors.
- Shared-effect checks reopened six synthetic legacy records (door, house/cat, sea/flying, falling, abstract and white elephant), then submitted a fresh dream through the real form. All sampled phrases moved, shared fading colours remained present, and there were no page errors. The mobile run checked two legacy records plus a fresh submission, under reduced-motion media.
- A final Node run and archived output are included with this handoff. Browser reports and selected generated screenshots/recordings are evidence, not a substitute for external-person playtesting.

### Ownership and next steps
- Earlier work remains credited to the PR authors in README; this follow-up package is separate from those merged contributions.
- Receiving teammate: apply the reviewed patch to the named base (or reconcile newer changes), run `node tests/run.js`, perform the browser checklist, then open a reviewable PR.
- Team: verify real names/student IDs for submission, record a real person's playtest and any tutor feedback, and confirm the hosted version after a later deployment. Do not mark these as completed from automated checks.

## 19 Nov 2026 — Restore archive sky script entry

- Reproduced a missing-function error when opening the archive after the typical-dream merge: index.html omitted js/sky.js although the sky implementation remained in the repository.
- Restored js/sky.js after archive.js and js/demo.js after main.js; both entries were removed in the typical-dream merge. Retained js/scenes/typical.js and all newer dream content.
- The user's screenshot confirmed the six-nebula example at ?demo. Restored that existing preset initialization without changing archive keys, deleting records, or populating real-user archives.
- Added an entry-point regression check to tests/sky.js. It fails against the broken HTML and passes with the restored script.
- All six Node suites and the scene registry check passed. Desktop (1280x800) and phone (390x844) browser runs reproduced the error before the fix, then checked three legacy nebulae, focus/re-entry and list switching without page errors. New classroom/elevator/ghost scene definitions were retained.
- This update was requested for direct GitHub integration. The fix PR records the merge and deployment verification outcome.

## 19 Nov 2026 — Make example sky visible from the public homepage

- Follow-up inspection of the public root page showed an Archive 0 view. Unlike the earlier screenshot at ?demo, the normal route intentionally does not seed demo records; no visible example-sky route made this distinction confusing.
- Added explicit bilingual Example sky / My archive links on the normal sample row and archive header. Six preset dreams remain separate from real archives; no existing records are reset or migrated.
- Restored non-blocking online font loading, which had also been reverted by the typical-scenes merge.
- Added static regressions for the visible entry and font-loading mode; preserved sky/demo script guards and typical dream scenes. This follow-up is tracked in its PR and deployment checks.

## 19 Nov 2026 — Optional account archive

- Added a Cloudflare Worker with GitHub OAuth, signed sessions and D1 storage keyed by immutable GitHub user ID. The current static site remains usable with browser-local records.
- Signed-in accounts have separate local caches. Importing old signed-out records requires an explicit click, avoiding silent transfer between people using one browser.
- Node tests cover two-account isolation, unsigned writes, invalid OAuth state and cross-origin writes. Existing scene and archive suites still pass.
- Real GitHub sign-in, remote D1 and cross-device recovery require the team's OAuth App and Cloudflare configuration; they have not been tested in a deployed environment.

## 19 Nov 2026 — Correct unified archive behaviour

- User clarified that the six original examples belong inside the normal archive, not behind another option. Removed the extra links and their layout/text changes from the preceding update.
- The normal archive now combines the six built-in examples with saved personal entries and older demo-key entries. A saved copy of an example suppresses its built-in duplicate. Both existing stores are read without startup writes, resets or migrations; new saves use the existing personal key.
- Build example geometry synchronously without committing a temporary dream or changing the visible picture. Sky and list use the same entries. Old ?demo links open this same archive for compatibility.
- Tests cover six defaults with no writes, preservation of two personal plus six old examples, no duplicate presets and a future save appearing in the unified archive. All six suites and the scene registry checks pass. Browser and deployment results are tracked in the follow-up PR.

<<<<<<< feat/mood-image-every-dream
## 23 Nov 2026 — Add a mood image to every recognised dream

- Keep up to three recognised keyword or concept scenes, then add one abstract deck image selected for the current mood. A scene with no recognised object still uses the existing three-card mood spread.
- Put the extra image in the sky layer when three hero objects are already present, so all four elements remain visible in the stage composition.
- Extend the tarot checks to cover one and three recognised scenes, retention of concrete elements, and repeatable mood-card selection.
- Follow-up: every generated composition now has at least three image elements. A single recognised scene such as “小女孩睡觉” receives two distinct mood images; the original three-card fallback and three-scene-plus-mood compositions remain intact.
=======
## 23 Nov 2026 — Week 11 account archive deployment path

- Added a GitHub Actions workflow following the course template: check eight repository secrets, run existing and cloud tests, build, migrate remote D1 and deploy the Worker.
- Deployment script validates the HTTPS Worker origin and config, creates temporary Wrangler settings and runtime secrets, and removes both after the run. No secret values are committed.
- The workflow skips automatic deployment until the team configures its GitHub OAuth App and Cloudflare account. A manual run reports missing secret names.
- Live login and two-account recovery still require a deployed acceptance check; local test success does not establish that result.

## 23 Nov 2026 — Cloudflare resource setup

- Created the `dream-recorder` D1 database in the team's Cloudflare account and applied `0001_archives.sql` remotely.
- Deployed the Worker at https://dream-recorder.final-work.workers.dev/. The homepage and `/api/me` respond; the signed-out `/api/archive` route rejects requests with 401.
- Configured five GitHub Actions secrets: account ID, D1 ID, Worker name, Worker URL and session secret. The OAuth App client ID and secret plus a Cloudflare CI API token are still pending.
- Live GitHub login and cross-device retrieval have not yet been verified.
>>>>>>> main




## 24 Nov 2026 · Recorder entry screen

- Added a bilingual welcome screen with GitHub sign-in and guest entry. The screen reuses the canvas background and drifting words.
- Guest mode uses the current browser archive. GitHub Pages sends sign-in to the Cloudflare Worker, where a verified session opens the account archive.
- If authorization is cancelled, the Worker returns to the entry screen with a retry message.

<<<<<<< feat/community-api
## 25 Nov 2026 · Community feature

- Prepared four local change sets for the community API, publishing, feed, and interactive details.
- Verified the combined flow against a local Worker and D1 database, including guest reads and owner-only withdrawal.
=======
## 25 Nov 2026 · GitHub account selection

- GitHub sign-in opens GitHub’s account picker so returning users can choose which account to use.
- Added an account menu with the signed-in GitHub username, ID, profile link and sign-out action.
- Added a separate bilingual sign-in screen with the existing star field and dream words between the entry options and GitHub authorization. Guest entry stays direct.
>>>>>>> main


## 30 Nov 2026 · Responsive interaction preview

- Added a separate preview page with three persistent destinations, private dream detail, archive list and sky views, and a full-page community gallery.
- Reused the typography engine for live creation, public previews, card covers and touch interaction. Public artwork is regenerated from words entered in the publication form.
- Connected local publishing, withdrawal, likes, comments and dream replies. Preview data stays in its own browser storage.
- Moved dream replies into the public detail's comment form. Verified that the original application files match upstream and that preview artwork and sky presentation stay in the separate preview entry.
- Condensed mobile composition into one input area with dictation and save. Added a guest settings menu with the original GitHub sign-in entry and a browser-local archive view preference.
- Put the canvas above the composer across screen orientations and made all preview examples available in the composer. Added a keyboard-only classroom mode with simulated archive entries and posts in separate session storage.
- Checked the full guest flow in Chrome at 390 × 844 and 1440 × 900. Voice input depends on browser support and microphone permissions.

## 30 Nov 2026 · Main application integration

- Integrated the three main destinations, single-column studio, private dream detail and bilingual settings into index.html.
- Kept the original dream recognition, word physics, PNG export, archive storage and 3D sky. Open from the sky now goes through a dream detail.
- Added D1-backed likes and comments, a separate public cover generated from the approved words, and an in-memory classroom mode.
- Reduced audio levels and repeat work, bounded polyphony, and stopped and disconnected both oscillators in each old chord voice.

## 30 Nov 2026 · Approved layout, community discovery and touch-only sound

- Matched the approved studio layout with a bordered canvas, separate caption and compact composer underneath. The original renderer now draws within that canvas area.
- Matched archive and community cards and the two-column detail structure, with single-column layouts on phones. Added search, mood filtering, sorting and a seven-day element ranking.
- Made the sound switch explicit in settings. Removed the continuous bed and generation sounds. Touching words in the studio or either detail plays a short mood-scale note.
- Moved the ranking and filters into the search field’s expandable panel, and switched the community feed to one post per row.
- Anchored the studio composer to the bottom and let the existing canvas fill the space above it.
- Made ranked elements clickable using the same matched post IDs that produce the counts. Refined the feed’s bylines and image-first reading order, and aligned archive details and actions with the shared cards and controls.
- Kept touch-only sound and gave each mood a plucked-string voice with a short harmonic envelope.
- Added an archive detail editor with private title, text and mood, a live picture preview, and the recognised words and elements next to the artwork.
- Added quiet mood-chord phrases with an independent ambience level and automatic pause outside artwork views.
- Made the community cards more compact in two columns, enlarged the responsive canvas surfaces, and updated the sky drawer with the shared controls and a seeded star-field background.
- Replaced separated ambience phrases with overlapping notes scheduled by the audio clock. Touch notes and the independent ambience level remain available.
- Removed the enclosing sky frame. The background reaches the viewport edges and keyboard focus is indicated in the details strip.
- Made archive captions independent of cover sizing so mobile browsers keep each title, saved date and mood visible.
- Explained the handoff to the Cloudflare community on the static GitHub Pages demo.
- Set “A door at night” as the studio’s initial canvas in both languages.
- Enabled anonymous guest publishing and withdrawal from the same browser on the Worker.
- Restored the simulated community on GitHub Pages when the classroom shortcut is active.
- Fit archive thumbnails from the settled artwork and put edit and publish actions on list cards and the selected sky entry.
- Split the public description and keyword visibility controls and made the anonymous and nickname choices explicit.
- Added immediate post-save links to the archive detail and its shared publishing form, with a private detail actions panel.
- Added a public note, mood control and live artwork preview to the publishing form.
- Grouped post reactions with comments and added signed-in and classroom liked and commented lists.
- Enabled anonymous guest likes, comments and dream replies, with activity lists tied to the guest browser.
- Moved My posts into the archive filters and reused the archive card grid for public links and withdrawal.

- Made the studio artwork edge-to-edge with a centered bottom composer, and added procedural star depth to the studio and dream-detail canvases.
- Reduced the studio composer to one resting row, with a growing input and a menu for mood and examples.
- Replaced the mood-tinted light band with a neutral dark sky, scattered star clusters and foreground parallax.
- Added neutral procedural nebula texture and a touch-triggered highlight that travels through dream words.
- Added swipe highlights and slow idle shimmer to dream typography and consolidated the merged PRs by contributor in the README.
- Added distinct slow motion to the sky, subject, and ground layers of the dream, while preserving the drawn shapes and reduced-motion behavior.
- Slowed the idle drift and halved its travel after visual feedback.
- Capped the idle scene-layer displacement after a second visual review, keeping the artwork steady at rest.

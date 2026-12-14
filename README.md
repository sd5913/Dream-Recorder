# Dream Recorder

- [Dream Recorder online](https://dream-recorder.final-work.workers.dev/) · Cloudflare app with anonymous guest posting, GitHub sign-in and a shared community.
- [GitHub Pages demo](https://sd5913.github.io/Dream-Recorder/) · Static version for creating dreams and keeping a browser-local archive. Published from `main`.

Dream Recorder turns a dream into a picture made from its own words. The words follow the outlines of objects and scenes, drift gently, and spring back after touch or drag. Saved dreams can be explored as camera-facing nebulae in a perspective-projected 3D archive.

Course: Designing Multimedia Entertainment · Group project 2026 · Repository: [sd5913/Dream-Recorder](https://github.com/sd5913/Dream-Recorder)

## Audience and interaction

For people who want to keep the feeling of a dream as well as its events. Type a dream in Chinese or English, or use optional browser voice input. Keyword and concept rules choose scenes; the dream's words form the picture. Every recognised dream also draws images from the abstract deck chosen for its mood until the composition has at least three elements; dreams without recognised scenes keep the three-card mood spread. Seven moods, including anger, change the palette and motion. Local mood detection recognises common Chinese and English expressions, ignores negated cues, and gives later explicit feelings priority after a change such as “but” or “后来”; the user can always choose a mood manually. The interface can be switched between Chinese and English.

- All scene drawings and all seven moods use a softer colour palette with brighter centres and fading edges.
- Every phrase has independent, small drifting movement and slight rotation while the overall picture remains anchored.
- These are shared rendering rules for both reopened archive entries and future generated dreams.
- Text typed into the input previews live. Press **Draw / 生成** to save; samples and live previews alone do not create archive entries.
- Sound is synthesised with WebAudio and starts off. PNG export saves the current picture locally.

## Run

Use a modern browser. The app is a static HTML/CSS/JavaScript project with Canvas 2D: no build, package installation, backend or API key is required.

1. Open `index.html`, or serve this folder with `python -m http.server 8000` and open [localhost:8000](http://localhost:8000).
2. The normal archive includes the six original example dreams alongside saved entries.
3. Choose **Continue as guest** to use the browser-local archive. Old `index.html?demo` links open the archive after you enter.



## Archive

Saving a dream stores its settled composition immediately and offers links to the private detail and the community publishing form. Records stay in the same browser and origin: new entries use `dream-recorder-v1`. Existing records from the earlier `dream-recorder-demo-v1` key remain visible in the same archive without rewriting either store. Up to 24 new personal entries are retained, alongside existing legacy entries and the original examples.

When signed in, the save confirmation also opens the existing optional dream reading directly, without first navigating to the archive detail. The reading still asks for consent before sending the dream to AI. Guests retain the archive and sharing actions without an unavailable reading button.

- **Sky:** drag to orbit, use the wheel to move nearer/farther, select a nebula to fly to it, then select it again or press **Open / 打开**.
- The scene uses 3D positions, particle depth and camera perspective, rendered through Canvas 2D. Each dream silhouette faces the viewer while its position changes with the camera.
- **Keyboard:** focus the sky canvas, use left/right to select and Enter to open. A list view is also available.
- Existing records without shape snapshots are reconstructed using the scene rules.
- Storage failures display an error. A quota retry removes thumbnails before retrying; failed writes/deletions do not replace the current in-memory records.

## Testing

Node.js 18 or newer is recommended **for tests only**. From this source folder run:

```text
node tests/run.js
```

This checks JavaScript syntax and script references, then runs:
- `classify.js`: 96 classification cases.
- `coverage.js`: 104 team-written dreams; measures recall and precision.
- `tarot.js`: the 31 abstract cards and repeatable mood/energy spreads.
- `archive.js`: invalid data, successful saves, quota fallback, blocked saves and deletions.
- `sky.js`: 12 camera-facing rotation cases, near/far perspective, dolly and clipping.
- `appearance.js`: all seven moods and six source hues, fading edges, bounded independent drift, named white colour, and both motion-preference modes.

Automated browser checks, the manual review checklist and limitations are documented in [docs/archive-sky-handoff.md](docs/archive-sky-handoff.md). Automated examples do not replace another person's playtest.

## Structure

```text
index.html             page and ordered classic scripts
css/style.css          responsive layout
js/                    shared rendering, words, physics, archive, sky, UI, audio, export
js/scenes/             scene drawing rules
js/demo.js             the six original examples in the normal archive
tests/                 portable Node test scripts and sample dreams
docs/                  assignment brief, mapping docs and handoff checks
PROCESS.md            retained project history and latest integration notes
```

## Team contributions and review

**Fang Shuhan** built the initial framework for the entire Dream Recorder website before PR #1. She later led design direction and iterative review for the responsive studio, full-width canvas, bottom composer, layered night sky, archive views, and touch-responsive typography. She defined and tested workflows for editing saved dreams, previewing and publishing public versions, anonymous guest participation, and finding published, liked or commented-on posts. She also reported layout, navigation and canvas visibility issues during testing. [Pre-PR source tree](https://github.com/sd5913/Dream-Recorder/tree/0ba5d6dde26c5d7637a8ba3df7be91bc90e1e74b) · [Early README](https://github.com/sd5913/Dream-Recorder/blob/0ba5d6dde26c5d7637a8ba3df7be91bc90e1e74b/README.md) · [Archive workflows (#24)](https://github.com/sd5913/Dream-Recorder/pull/24) · [Published archive view (#25)](https://github.com/sd5913/Dream-Recorder/pull/25) · [Studio design in review (#37)](https://github.com/sd5913/Dream-Recorder/pull/37).

The original README credits **Wei Ying** with concept and prototype work. The merged-PR record below groups work by the GitHub account that submitted each PR, as recorded on 14 December 2026.

| GitHub account | Contributions |
| --- | --- |
| **JingyiChen888** | Scene composition, render hooks, bilingual UI, picture transitions, sound and PNG export ([#1](https://github.com/sd5913/Dream-Recorder/pull/1), [#6](https://github.com/sd5913/Dream-Recorder/pull/6), [#7](https://github.com/sd5913/Dream-Recorder/pull/7)). Account archive and deployment, mood imagery, guest and GitHub entry, account details, and the community API and D1 schema ([#14](https://github.com/sd5913/Dream-Recorder/pull/14), [#15](https://github.com/sd5913/Dream-Recorder/pull/15), [#16](https://github.com/sd5913/Dream-Recorder/pull/16), [#17](https://github.com/sd5913/Dream-Recorder/pull/17), [#18](https://github.com/sd5913/Dream-Recorder/pull/18)). Dream reading and fortune slips, streamlined creation, anger recognition, desktop layout and reading directly after save ([#32](https://github.com/sd5913/Dream-Recorder/pull/32), [#33](https://github.com/sd5913/Dream-Recorder/pull/33), [#34](https://github.com/sd5913/Dream-Recorder/pull/34), [#35](https://github.com/sd5913/Dream-Recorder/pull/35), [#36](https://github.com/sd5913/Dream-Recorder/pull/36)). |
| **Yawnz2Zn** | Shared lexicon and scene mappings, browser storage and camera-facing archive sky ([#4](https://github.com/sd5913/Dream-Recorder/pull/4), [#9](https://github.com/sd5913/Dream-Recorder/pull/9)). Public dream detail, responsive recorder layout, classroom demo, archive editing and publishing, community activity and the published-post grid ([#21](https://github.com/sd5913/Dream-Recorder/pull/21), [#22](https://github.com/sd5913/Dream-Recorder/pull/22), [#23](https://github.com/sd5913/Dream-Recorder/pull/23), [#24](https://github.com/sd5913/Dream-Recorder/pull/24), [#25](https://github.com/sd5913/Dream-Recorder/pull/25)). Dream analysis dialog and fortune-slip integration ([#31](https://github.com/sd5913/Dream-Recorder/pull/31)). |
| **WINN06 (Wei Ying)** | Expanded the scene library with animals, icons and everyday objects, and added 31 abstract cards and mood-based spreads ([#2](https://github.com/sd5913/Dream-Recorder/pull/2), [#8](https://github.com/sd5913/Dream-Recorder/pull/8)). Restored the sky and made the six sample dreams accessible in the archive ([#11](https://github.com/sd5913/Dream-Recorder/pull/11), [#12](https://github.com/sd5913/Dream-Recorder/pull/12), [#13](https://github.com/sd5913/Dream-Recorder/pull/13)). Added the community feed and two-step dream reflection ([#20](https://github.com/sd5913/Dream-Recorder/pull/20), [#28](https://github.com/sd5913/Dream-Recorder/pull/28)). |
| **LiZihui-Lucy** | Dream recognition, abstract symbols, dust words and recognition tests, and additional everyday dream scenes and vocabulary ([#5](https://github.com/sd5913/Dream-Recorder/pull/5), [#10](https://github.com/sd5913/Dream-Recorder/pull/10)). Community publishing interface, archive tools and groundwork for dream analysis ([#19](https://github.com/sd5913/Dream-Recorder/pull/19), [#26](https://github.com/sd5913/Dream-Recorder/pull/26)). |

**venetanji** provided formative feedback on scene integration, archive reliability, and playtesting in [issue #3](https://github.com/sd5913/Dream-Recorder/issues/3). Earlier reflection proposals are recorded in [#27](https://github.com/sd5913/Dream-Recorder/pull/27), [#29](https://github.com/sd5913/Dream-Recorder/pull/29), and [#30](https://github.com/sd5913/Dream-Recorder/pull/30). See [PROCESS.md](PROCESS.md) for planning and testing.

## Platforms and limitations

- Designed for phones and desktops. Voice input depends on browser SpeechRecognition support and microphone access.
- Recognition is rule-based, not an AI interpretation of a dream. The 31 abstract-card meanings are team design conventions, not psychological diagnoses.
- Storage is browser-local, capped at 24 entries, and not synced across devices. Private mode, clearing site data or storage restrictions can affect retention.
- The archive displays a fitted still of the settled artwork. Older entries with cropped thumbnails are redrawn when their cards come into view.
- Reduced-motion mode uses smaller, slower idle drift while suppressing larger entry effects and trembling.
- Visual restoration was reconstructed from a reference and user feedback. It is not a recovered original implementation or a pixel-identical certification.
- Actual external-person playtest feedback and final publication are still to be recorded.

## Optional account archive

The entry screen offers **Sign in with GitHub** and **Continue as guest**.
The GitHub option opens a dedicated sign-in screen. From there, **Continue
to GitHub** starts GitHub authorization through the team’s Cloudflare Worker. Guests stay on the
current site and save dreams in that browser. Standalone copies without an
account service can continue as guests. The Cloudflare Worker
uses the Week 11 pattern: GitHub OAuth verifies identity, a signed session
cookie identifies the account, and D1 stores its archive under the immutable
numeric GitHub ID. GitHub itself does not hold the dreams.

The team's Worker is at [dream-recorder.final-work.workers.dev](https://dream-recorder.final-work.workers.dev/).
The Worker and D1 database were created on 23 Nov 2026, and the first D1
migration was applied. The Worker requires the OAuth App and deployment
secrets below for GitHub sign-in.

The Week 11 deployment workflow is in `.github/workflows/deploy.yml`. An
administrator must create a Cloudflare D1 database and GitHub OAuth App.
Set the OAuth App homepage to the HTTPS Worker origin and its callback to
that origin plus `/api/auth/github/callback`. Add these eight repository
Actions secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`,
`CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_WORKER_NAME`, `APP_URL`,
`OAUTH_CLIENT_ID`, `OAUTH_CLIENT_SECRET`, and `SESSION_SECRET` (at least
32 characters). `APP_URL` must be the exact HTTPS Worker origin. Never
commit secret values. The workflow injects the D1 ID and Worker name into
an ignored temporary config, checks code, migrates remote D1, then deploys
the Worker with OAuth and session secrets.
For local development, use a separate OAuth App and ignored `.dev.vars`:
`npm ci`, `npm run build`, `npm run db:local`, `npm run dev:cloud`.
After the secrets are configured, the workflow runs on a push to `main`, or
an administrator can run it manually from GitHub Actions. If secrets are
missing, an automatic run skips deployment; a manual run reports the missing
names and fails. Test the deployed Worker URL using two GitHub accounts:
account A saves and reloads a dream; account B sees only B's records; a
signed-out request to `/api/archive` is rejected. GitHub Pages guest archives are stored separately from archives on the Worker
because the two sites have different origins.

Sign-out ends the Dream Recorder session. The next GitHub sign-in opens
GitHub’s account picker, where you can select an account or sign in. Once
signed in, open the account menu to see your GitHub username and profile link.

Signed-out records stay local. After login, cloud data and a local cache
are scoped to that GitHub ID. Existing signed-out entries are imported only
when the user selects **Import local archive**, so a shared browser does not
silently copy another person's dreams into the signed-in account.

## Community

The Cloudflare Worker provides the [community post API](docs/community-api.md).
Public posts are separate snapshots. Guests can read them, and the signed-in
author can withdraw them independently of the private dream archive.
Run `node --test tests/community.test.mjs` to check the API against SQLite.

## Navigation and settings

Create, My dreams and Community are available from the main navigation. On roomy desktop screens, the creation form sits beside a larger live canvas; on narrow screens and short landscape windows, the canvas stays above the form. Saving keeps the picture visible, clears the input and shows archive, sharing and dismiss actions. A dream opened from the list or the existing 3D sky has its own private detail with selected scene elements and matched words. The edit page updates the title, description and mood of the same archive entry. Published snapshots keep the public text chosen at publication. Settings include Chinese and English, the default archive view, and audio controls.

The community is served by the Worker. Guests can browse, publish, like, comment and send dream replies anonymously. Their posts and activity are available in the same browser while its community cookie is present. The archive’s **My posts** tab shows published cards with links to the public posts and a withdraw action. Signed-in authors can publish anonymously or enter a display name. The publishing form generates a cover from the approved public text. The classroom mode uses simulated data in memory and can be used without credentials.

The publishing form keeps a public copy of the dream text, an optional note to readers and an independent mood. Its artwork and keyword preview update as the public copy changes. Readers can revisit liked and commented-on posts from the community feed. Community search matches public titles, notes and visible descriptions. Open the search field to see the seven-day ranking, which uses the original keyword matcher and counts an element at most once per dream across the 60 most recent public works in that window. Select an element to see those matching works.

Dream sound is off by default. When enabled, artwork has a continuous backing track made from lightly overlapping notes based on the existing mood chords. Touching a word on the creation canvas or in a private or public dream adds a short synthesised plucked-string note. The Ambience slider can reduce or mute the backing independently. Audio stops when no artwork is open.

## Dream organization and reflection

The private archive retains tags on existing dreams and allows editing them in saved entries. Search matches a dream's title, text and existing tags; filters can narrow by mood, tag and date range. The calendar groups saved entries by their local saved date. The profile summarizes the current archive, its active recording streak and the most-used moods and tags. These views use the existing local archive and signed-in account archive; records without tags remain valid and are treated as untagged. New dreams no longer ask for manual tags on the creation page.

Private dream details offer a direct AI dream reading to signed-in users when the Worker has a Workers AI binding. The interpretation opens in a focused dialog and covers the dream's main thread, key images, emotional movement and a grounded possible meaning. Users can optionally choose from personalized multiple-choice prompts and request a deeper reading; the deeper reading replaces the first one in place. Only after a successful AI reading, that specific dream record receives a prewritten, mood-matched omikuji-style note. It opens as a separate paper-slip dialog, dismisses when its surrounding backdrop is clicked, and can be reopened from that dream's detail or calendar entry. English slips use horizontal text; Chinese slips use a vertical verse. The note is not AI-generated. After consent, only the current dream, its mood and tags, and choices the user selects are sent; earlier dreams are not sent. Readings remain in page memory and are not added to the archive. Each model call counts toward a limit of 10 requests per account per UTC day. Interpretations are possibilities for self-reflection, not diagnoses or predictions. The Worker uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast` for structured JSON output. Workers AI usage counts against the Cloudflare account allocation; local `wrangler dev` calls the remote model too. The `ai` binding in `wrangler.jsonc` must be available to the deployment, and migration `0006_ai_usage.sql` must be applied by the normal migration workflow. GitHub Pages guest-only mode does not provide the private AI endpoint.

## Credits

- Scene paths, typography, layered star fields, particles and sound are generated by project code; no third-party images, recorded audio, datasets or reference-video footage are included.
- Fonts: Google Fonts when available, with system fallbacks.
- The GitHub mark identifies the GitHub sign-in option.
- Codex helped with the responsive navigation, private-to-public flow and audio performance. All artwork is generated by project code from sample or user-entered text.
- AI assistance: Claude helped with the original prototype and pitch slides, as credited in the existing project. Codex helped integrate earlier picture/motion and abstract-card work, prepare the archive/sky restoration, and build the optional account archive, entry screen, community implementation and related checks. Concept, direction, review and submission decisions remain with the team.
- The typography idea was inspired by a reference video of words forming a sunflower; its footage/assets are not shipped.

### 19 Nov archive-sky entry fix

The archive sky requires js/sky.js after js/archive.js and before js/ui.js. tests/sky.js now checks this entry and load order, in addition to the projection math, to catch omissions during later merges. This follow-up restores both the sky script and the js/demo.js entry for the original six examples inside the normal archive, retaining the typical-dream scene module and existing saved records. Codex helped diagnose and verify the regression; repository/deployment results are tracked in the fix PR.

### Unified archive

The original six examples appear inside the ordinary Archive together with saved dreams. There is no separate Example sky/My archive option. Built-in examples are generated in memory; stored copies of the same example are not duplicated, and both existing personal and older demo-key records remain visible. Built-in examples are read-only; saved records retain their normal deletion controls. Opening the app writes no example data or migrations to browser storage. Old `?demo` links open the same archive after entry.

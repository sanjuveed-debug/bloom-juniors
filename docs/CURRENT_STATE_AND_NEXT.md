# Bloom Juniors: Current State and Next

## Storybook website and family preview — 2026-12-15

Feature branch update based on 768b4b1. No production deployment.
Browser home opens StorybookFront with Bumi above Earth, Kalpana audio preview,
both modules, a story shelf and the guest orbit activity. Installed home retains
the large illustrated choices and uses a night sky from 6 pm until 6 am local time.
The staged production build, 814 tests with repository LF endings, verify-bloom-home
and verify-families passed. Both browser checks ran in Chromium and WebKit.
Preview the built snapshot on 127.0.0.1:25735 while its server is running.
Browser home links to /families. Standalone and ?source=pwa retain the two-choice child home.
Three English audio excerpts under public/family-samples come from existing school-v5 recordings.
Space, Shadows and Water each link to the full story, a guest activity and an idea to try at home.
The /families Bloom Stories shelf uses the real catalogue for four covers, timings,
category links and a full library link. Header and footer also link directly to /stories.
The updated production-mode build and scripts/verify-families.mjs passed in Chromium
and WebKit, including the first book, its category, all 36 titles and installed home entry.
The page includes installation and bedtime controls help. No pricing, payment or signup changes.
Production build and 814 tests passed. Run node scripts/verify-families.mjs against local Vite
on port 25731 for Chromium and WebKit navigation, sample playback and viewport checks.
Before going live, release the accompanying player so the download and sleep timer instructions match.

## Local Stories player and Discovery work — 2026-12-15

Integrated directly into the existing feature/design-principles-20260911 checkout.
Local only. Keep existing uncommitted work and production release af28117 separate.
See docs/qa/2026-12-15-bedtime.md for the December 14/15 inventory and dependencies.
No new child profile data, remote services or billing. The 36 recordings are unchanged.

- /stories has Bedtime, Discovery, Favourites and Downloads in addition to existing shelves.
  Open a story → Settings for favourites, offline storage, speed, timer and dialogue.
  MP3 export remains separate. Workbox and storyDownloads.js share bloom-story-downloads-v1.
  Test in a built preview with a registered worker. The Vite dev server alone cannot test cold offline.
- /stories?shelf=Discovery links to /play/orbit (Kalpana), /play/float and /play/shadow.
  The handoff is optional and outside the player. Existing accounts and progress are untouched.
- Verification commands include npm test, scripts/verify-story-queue.mjs and
  scripts/verify-bedtime-return.mjs with the /stories URL, plus
  node scripts/verify-bedtime-tools.mjs http://127.0.0.1:25727 with optional engine name.
  Production-mode build and all 812 Node tests passed. Chromium and Linux WebKit
  both passed the two-story disconnected replay test, including seeking, timer
  cancellation, art, offline range requests and deletion. See QA notes for Windows WebKit.
  Physical iOS lock-screen audio, interruptions and sleep-timer suspension remain device QA.

## Shared Bloom Juniors home - 2026-12-15

Production Cloudflare Pages 0b9b368b from release/stories-live-20261214
commit af28117. The homepage and PWA start now present two large illustrated
links before checking any account. Bloom Stories opens /stories and Bloom
Learning opens /learning with the existing guest or saved learning flow.
Account, reminder and recovery links continue to App. For devices still
running older workers, /blog/bloom/ opens the new picker and links to the
legacy-safe story shelf. Keep root and /learning separate in routing tests.

Run scripts/verify-bloom-home.mjs with the preview origin to test eight
layout sizes, module navigation and a synthetic saved device. The public
landing test now checks Learning. Build, 812 tests, both browser checks,
guest startup, cache and category queue tests passed locally. No physical
device or private account testing. Release worktree retains the production
Learning design. The feature worktree still has its independent, unpublished
PublicLanding.jsx draft. Do not publish it by accident.

## Category autoplay and eight additional stories - 2026-12-15

Production Cloudflare Pages 237cbe12, release/stories-live-20261214 commit
3db6dd2. All shows 36 titles. New shows the latest eight with a link to All.
Real lives 10, Fables 9, Bumi originals 7, Traditional tales 10. Playback
follows the category even from All or New. It starts with the selected title,
wraps once through the remaining titles and stops. Autoplay defaults on,
remembers off in local storage and reuses the same audio element.
Kalpana leads to Rakesh and then Bachendri. No automatic play on page load.

Added four biographies, two animal fables, a Birbal tale and The Midnight
Sock Theatre with 16 illustrations. Production scripts in tmp include
set8-*.txt, batch8.mjs, mix8.py, art8.mjs and join8.cjs. The family framing
and conversations are fictional. Biographical references include
[Rakesh Sharma](https://www.upi.com/Archives/1984/04/07/Indias-first-man-in-space-said-Saturday-that-yoga/3312450162000/),
[Bachendri Pal](https://www.indiatoday.in/magazine/sport/story/19840630-29-year-old-bachendri-pal-becomes-first-indian-woman-to-scale-mt-everest-803107-1984-06-29),
[Salim Ali](https://www.bnhs.org/public/authorData/Stalwart%20issue%20%2817%29-Salim%20Ali.pdf)
and [M. S. Subbulakshmi](https://musicacademymadras.in/catalogue/files/journals/Vol.40_1969.pdf).

Build, 808 tests, 36 audio checks, 72 player checks, cache and guest tests
passed. Run scripts/verify-story-queue.mjs to test automatic transitions,
manual next, saved off preference and final stop. Bookmark tests passed on
rerun after timeout under concurrent testing. Physical iPad, locked screen
and full listening reviews remain unverified.

## Older Bumi voice in Bloom Stories - 2026-12-15

Cloudflare production fbd879a5 from release/stories-live-20261214 commits
9fcbcf7 and 2b68533. The 28 school-v5 recordings replace all 305 Bumi
turns with a British school-age sound. Stories only. For future recordings
use en-GB-LibbyNeural at rate -13 with the processing in tmp/older-mix.py
and tmp/school-final.py. Additional local tools are tmp/older.mjs and
tmp/older-voice. Keep the original Nani and narrator. Dialogue is unchanged.
The previousRecording fields restore the same cue and relative position
from the prior MP3. Preserve old assets for existing cached versions.

Production build, 807 tests, 28 audio checks, 56 browser playback tests,
bookmark migration, guest startup and cache tests passed. Listened to
sample passages in Kalpana, Squirrel and Kalam. Physical device and full
listening review remain outstanding.

## Tonight's pick and Kalpana audio revision - 2026-12-15

Production 1507e013, release/stories-live-20261214 commit 00d6b84.
Supersedes 4209a643 with queued skips to prevent overlapping audio seeks.
Live rapid skips before play, resume, restart and storage-blocked playback
passed in phone Chromium and tablet WebKit. All 28
stories support ten-second skips and a local bookmark per recording. The
All shelf offers the most recent unfinished title or a daily choice. These
positions are shared on the browser, independent of accounts and cloud sync.
The app works without storage but cannot restore a bookmark then.

Kalpana’s Window now runs 10:08. A tapping sound opens the story, Bumi
speaks at 0:04 and Nani introduces Kalpana at 0:19. Added paper, air and
launch sounds. Reviewed opening excerpts against the supplied Arya sample.
No reference audio used in the release. Other mixes unchanged. Keep the
prior MP3 accessible for old installs. Tested 806 unit checks, 56 browser
playbacks, cache fallback and guest startup. Run scripts/verify-bedtime-return.mjs
for skips, resume, restart and blocked storage. Physical device, full listening
and repeat use with children remain unverified.

## Seven-minute bedtime library - 2026-12-15

Cloudflare Pages production 5df0c3a3 from local release/stories-live-20261214
commit aad949f. All 28 stories now run 7:00 to 9:47 with a 7:16 average.
Added original scenes, recorded dialogue, music and matching captions to
27 stories. Kalpana remains 9:47. Keep older audio URLs for cached versions.
The library test and scripts/verify-bedtime.mjs enforce a 420-second minimum.
Production build, 806 tests, audio decoding, 56 Chromium phone and WebKit
tablet checks, guest startup and cache tests passed. Live shelf labels,
navigation and playback of squirrel, train and hare verified through the
public site. Use https://bloomjuniors.com/blog/stories/ for older installs.
Full listening review and physical iPad playback remain unverified.

## Returning browser story fix - 2026-12-15

Production 4ac2c8d2 from local release/stories-live-20261214 commit 0706d19.
A returning browser showed the 1:37 Kalpana even on the New shelf. Old
workers answer navigations with saved HTML before checking the network.
Use https://bloomjuniors.com/blog/stories/?story=kalpana to bypass that
older navigation rule. Collection links preserve the entry path. Once the
new worker activates, /stories fetches current HTML and falls back to the
precached shell offline. No forced reload or clearing local progress.
The build, 806 tests, guest startup, collection navigation and production
worker checks passed. Run node scripts/verify-story-cache.mjs after building
to simulate an older worker and check the online and offline paths.

## 28 Bloom Stories published - 2026-12-14

Live at https://bloomjuniors.com/stories?shelf=New, Cloudflare Pages
7d15f974 from release/stories-live-20261214 commit 800bd27 in the
tmp/stories-live-1214 release worktree. Main working copy synced for
story changes only. Keep unrelated landing drafts separate.

Added 18 three-voice stories with original music baked into each MP3,
36 illustrations and category navigation. The previous ten retain their
scores. The shelf displays about 102 minutes across 28 titles. Move the
isNew flag to the next batch when publishing again. Local production tools
and scripts in tmp include books.txt, book-voices.mjs, mixbooks.py, art28.mjs,
join28.cjs, audio28.cjs and shelf28.mjs. Background music was measured in
speech gaps on every track. All files decoded, with no clipped sample peaks.
Production build, 806 tests, guest startup guard, 56 player walkthroughs
(Chromium 320x568 and WebKit 1024x768), category and back checks passed.
Physical-device and full listening reviews remain outstanding.

References for the new biographies include [Raman's Nobel lecture](https://iacs.res.in/waterways/admin/ckeditor/ckfinder/userfiles/files/noble-lecture_sir_cv_raman.pdf),
[INSA on Janaki Ammal](https://insaindia.res.in/07062023_no.php?id=N57-0341)
and [Milkha Singh's race record](https://www.olympedia.org/athletes/71424).

## Ten narrated bedtime stories live - 2026-12-14

Cloudflare Pages 5cbda5aa, production https://bloomjuniors.com/stories,
release/stories-live-20261214 commit ec396cd in tmp/stories-live-1214.
This supersedes eb0704c0. The main working copy also has the story edits.
Keep the published landing separate from the rejected homepage drafts.

All ten stories now use versioned -night.mp3 files and bedtime-library.json
with explicit speakers, caption starts, dialogue turns for scene selection,
and speech-only animation levels. The third voice is a synthetic narrator.
Original music and effects are mixed into the files. No reference audio used
in the mix. Approximate total 41m35s. Kalpana 9m47s, others 3m22s to 3m46s.
Local generation helpers retained in tmp (narration.txt, narrate.mjs, score.py).
Keep old recordings for cached clients. The new recordings are pre-rendered.

Build, guest startup guard and 806 tests passed. scripts/verify-bedtime.mjs
passed for all ten in Chromium 320x568 and WebKit 1024x768 with seeking,
captions, speaker names, images and stable controls. All ten files decoded
without clipped peaks. No complete listening review or physical iPad check.

## Story navigation and longer Kalpana recording - 2026-12-14

Cloudflare Pages eb0704c0 from local release/stories-live-20261214 cf8cff3
in tmp/stories-live-1214 supersedes d21fa7cb and d54bade1. Use
https://bloomjuniors.com/stories?story=kalpana. Earlier deployment links
will always show shorter recordings. A returning browser showed the child
dashboard at /stories, consistent with an old app shell. Close all Bloom tabs
to allow waiting updates. Keep the no-interruption update policy.

Public homepage, navigation, GuardianLogin and Little Stars greeting now
link to the shelf. Preserve these when working on the separate landing draft.
Kalpana's Window is 450.2s with 62 turns, 4 extra pictures and versioned
kalpana-full.mp3. The other nine stories remain short. Build, 806 tests,
preview playback through ending after seeks at 320x568 and 1024x768 passed.
The local child fixture reached all ten titles. Still needs a full listening
review and real-device testing. See NASA biography linked below.

## Bloom Stories published - 2026-12-14

Live at https://bloomjuniors.com/stories on Cloudflare Pages d54bade1.
Release worktree tmp/stories-live-1214 at 8a7f98d used the published baseline
7eece90 plus just the story code, assets and tests from 975470b. Preserve
the existing homepage. Neither ec03a82 nor subsequent landing edits shipped.
The shelf is a standalone link without a new homepage menu item.
Production build, 806 tests, guest startup and live release checks passed.
All ten live MP3s matched the release files byte for byte. Live Chromium
1024x768 and WebKit 375x667 verified playback, pause, captions, images and steady controls
across seeks for all ten stories. Physical tablet listening still pending.

## Bloom Stories library - 2026-12-14

The standalone guest route /stories lists ten illustrated Bumi and Nani conversations.
Deep links use /stories?story=kalpana etc. The nine new recordings have two
story-specific illustrations each, shared bedroom scenes, timed captions and
downloadable synthetic audio. Mouth motion follows sound levels in the shared
scenes. Update starts and levels if changing any recordings.

Biographical references for the scripts include [NASA](https://www.nasa.gov/wp-content/uploads/2020/09/chawla_kalpana.pdf),
[Kalam teaching account](https://www.presidentofindia.gov.in/dr-apj-abdul-kalam/speeches/address-teachers-pgi-auditorium)
and [PIB on Patel](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/nov/doc20241123444801.pdf).

Production build and 806 tests passed. Checked all ten for playback, seeking,
captions, loaded images and stable button position in Chromium 1024x768 and
WebKit 375x667. Still needs physical tablet and pronunciation review.
No production deployment.

## One Moonbeam talking scenes — 2026-12-14

Local /stories now fills the player background with each illustration, using
a blurred extension around the sharp artwork. Dialogue on/off toggles captions
for all 16 turns. Visible speaking faces have subtle SVG mouth movement driven
by 12 audio levels per second in moonbeam-levels.txt. This is approximate,
not phoneme alignment. The flower scene shows both characters from behind.
Retiming or replacing audio requires updating the cue times and levels.
Read along and Save audio remain below the player. Chromium and WebKit checks
at 320×568, 390×844, 844×390, 1024×768 and 1440×900 covered captions, seeking,
pause, mouth visibility and steady controls. Opening phone crop adjusted and
rechecked to retain the moon. No production deployment or physical iPad test.

## One Moonbeam illustrations — 2026-12-14

The local /stories player uses four original WebP illustrations based on
Bloom's Bumi avatar. Playback time selects the window, walk, flower, window
again and goodnight scenes. The fixed 3:2 frame keeps controls in place.
Reduced motion skips fades. The earlier moonbeam.svg remains the fallback.
The approved recording is unchanged. Local Chromium and WebKit checks at
320×568 and 1024×768 passed image decoding, seeking both ways, stable button
position, pause, ending and replay. No device test or deployment.

## Bloom Stories voice selection and local player — 2026-12-14

The founder chose the older, clearer Bumi voice after comparing two readings
of One Moonbeam. Use this voice for Bloom Stories going forward. Keep Nani.
The original comparison remains in tmp/bloom-listen. The exact approved mix
is public/stories/one-moonbeam-v1.mp3, with 16 turns and a duration of 87.6 s.
For future renders use AnaNeural (en-US) at -7% for Bumi, AvaMultilingualNeural
(en-US) at -12% for Nani, both at -18% from turn 12 in this sample. After
trimming silence apply this FFmpeg filter only to Bumi before assembly:
`aresample=24000,asetrate=22200,aresample=24000,highpass=f=90,equalizer=f=3100:t=q:w=0.85:g=2.4,volume=1.2dB`.
Master the assembled mono track with loudnorm=I=-19:TP=-2:LRA=8, 24 kHz, 96 kbps.

Local /stories opens BloomStories.jsx directly without a learning menu or
account. One Moonbeam is the first short pilot. No public deployment. Local
Chromium and WebKit checks at 320x568 and 1024x768 passed play, pause, resume,
seek near end, natural stop, replay and 16 transcript turns. Real iPad audio
and locked-screen playback remain unverified. Keep the bedtime experience
conversational and uninterrupted, with no quiz or required responses.

## Landing visual revision after rejection - 2026-12-09

User rejected the local storybook implementation ec03a82 as unappealing and
not modern. That commit was pushed with explicit approval but never deployed.
Do not treat either prior visual direction as approved final UI.

New LOCAL revision in PublicLanding.jsx/public-landing.css: neutral off-white
canvas, dark system-sans headings, violet primary action, lilac graphic scene
with lime accents. Removed photographic fantasy landscape, cream palette,
bubble headings and tilted speech bubble. Bumi is larger, retains his existing
gestures/tap response, stands inside a reserved scene with CSS hills/path.
Three existing ActivityArtwork drawings help identify story/water/picnic links;
three more samples remain beneath. Navigation, parent callbacks, update notice,
analytics and all six guest destinations retained. Analytics design is now
bloom-curiosity-studio. No new dependencies/downloaded artwork or game changes.

Fresh local development preview: http://127.0.0.1:5176/ . Production-build
preview is on port 5188. Neither is public; production remains 878b28ea.
Source changes remain local pending visual feedback. Do not deploy or push
this replacement as if the user has accepted its visual execution.

805 unit tests and production build pass. Chromium 1440x1000, 1024x768,
768x1024, 844x390, 390x844, 320x568 and WebKit 1024x768/390x844 checks cover
stable/unobstructed first-screen Play, no overflow/page errors, all six links,
recognizable artwork, Bumi tap -> celebrate, real guest story entry, mobile
menu/Escape/link dismissal and sign-in/family setup without account submission.
Screenshots inspected at desktop/phone sizes and kept local in
tmp/landing-redesign/. Real-device sound/touch and child appeal remain untested.

## Storybook landing implementation - 2026-12-09

The user selected “An animated storybook world with Bumi” after rejecting the
published decorative 3D-icon/card direction. Implemented this direction in
PublicLanding.jsx/public-landing.css; landing analytics now identify
bloom-storybook-world. DESIGN.md records its palette and motion/layout rules.

The hero is one continuous existing landscape (yaagvi-secret-world.webp) with
HeroBumi in its foreground. Reuses Bumi’s visible-only gestures, tap response
and reduced-motion behavior. Play stays in its own stable region; there is no
parallax, scroll reveal, moving control or new animation dependency. Cream,
deep teal and warm yellow extend through open editorial adventure links and
parent information. Removed decorative 3D icons and the boxed theatre/card grid.
All six samples, visible sign-in, mobile Menu/Escape/link dismissal, family
setup, update notice and CTA analytics remain. No auth/storage/game changes.

Local production-build preview: http://127.0.0.1:5188/ (Vite preview). The earlier
standalone concept is retained locally at tmp/landing-concepts/storybook.html.
This implementation has NOT been deployed; production remains 878b28ea. The
user selected the direction, but has not reviewed the final implementation.
Next: visual review of the actual landing preview before replacing production.

805 unit tests and production build pass. Production guest SDK guard and all
seven guest routes/parent SDK lazy load pass. Chromium checks cover 1440x1000,
1024x768, 768x1024, 844x390, 390x844, 320x568; WebKit 1024x768 and 390x844.
Checks cover Play in view, unobstructed/stable through normal motion, artwork,
six links, no overflow/errors, coordinate entry into the real story, mobile
menu, sign-in and Parent Setup without submitting an account.
Report: docs/qa/2026-12-09-storybook-landing.md. Screenshots stay local in
tmp/landing-redesign/. Real-device touch/audio, child engagement and signed-in
cloud saving remain unverified. Preserve the tablet stability fixes below.

## Public landing redesign - 2026-12-09

Source 6c2100d is pushed to feature/design-principles-20260911 and published as
878b28ea at https://878b28ea.bloom-juniors.pages.dev / https://bloomjuniors.com.
Live homepage entry, landing app code/styles and three 3D illustrations exactly
match the tested production build; service worker/guest release checks pass.
Live WebKit tablet/phone landing flows also pass, including the real story link,
mobile menu, sign-in and Parent Setup entry with account/API traffic blocked.
Report: docs/qa/2026-12-09-landing-redesign.md. DESIGN.md records the implemented
palette, typography, layout, interaction rules and mapping to the six references.

Homepage now shows an actual Bumi story preview beside Play a free story, opening
/play/story without an account. Removed the blocking full-screen greeting and
scroll/heading entrance effects. Bumi remains animated inside reserved artwork.
Desktop has a compact nav; mobile retains visible Sign in plus a labelled native
Menu with Escape/link dismissal. Mint canvas, ivory cards, green actions,
lavender story frame and yellow accents have landing-scoped tokens; two obsolete
world-background overrides were removed. All six sample links remain available.
Age cards use three local, optimised CC0 3dicons V1 images (about 31KB total), with
source/license included. Footer groups adventure and parent destinations.
Account creation remains with age/parent context; account/auth/storage/game logic
is unchanged. Landing analytics identify bloom-playful-discoveries.

805 unit tests and production build pass. Ordinary-motion landing checks pass in
development and production preview at Chromium 1440x1000, 1024x768, 768x1024,
844x390, 390x844 and 320x568; WebKit 1024x768 and 390x844. Primary action fits and
is unobstructed, stays within 1px over the measured preview interval, and opens
the guest story by coordinate tap/click. No horizontal overflow/page errors;
all local illustrations load and six sample destinations are asserted. Mobile
Menu and real sign-in/Parent Setup callbacks pass; no account is submitted or
created. Guest SDK guard and all seven production guest entries/lazy parent SDK
loading pass. Screenshot evidence stays local in tmp/landing-redesign/.

Real iPad/iPhone touch/toolbars/audio and conversion/engagement impact remain
unverified. The broader child-game audit and signed-in cloud-save checks remain
open. No family records, credentials or live configuration changed.

## Tablet play stability - 2026-12-09

Source 572a167 is pushed to feature/design-principles-20260911 and published as
99111151 at https://99111151.bloom-juniors.pages.dev / https://bloomjuniors.com.
Live entry/service worker and shared router, story, phonics and companion assets
exactly match the tested production build; production excludes test fixtures.
Report: docs/qa/2026-12-09-play-stability.md. DESIGN.md now defines stable play
regions, predictable controls, purposeful story motion and child-first checks.

Reproduced a roughly 294px story-stage jump on Play and 61px target movement
when a backup notice appeared. Story now keeps consistent geometry through
Play/Pause/resume/scenes, with controls beside the scene on tablets. Reserved
interaction space and a consistent phone Next button prevent label/feedback
reflow. A failed voice no longer auto-expands the transcript above controls.
The shared sync notice renders after the app, preserving dismissal, recovery
and urgent local-save alerts without pushing controls. Parents may scroll to
read diagnostics. Early navigation no longer retains an outgoing full-height
screen; companion-strip speech updates in place. Phonics reserves action/star/
picture space and keeps sound/picture targets steady through wrong answers and
retries. Sound labels no longer wrap into different button heights on phones.
Progress, question selection, auth, cloud persistence and speech APIs unchanged.

805 unit tests pass. Ordinary-motion coordinate-tap checks complete all eight
story scenes and six phonics words on WebKit 1024x768, 768x1024, 390x844 and
Chromium 320x568, 1024x768. Measured stage/Next/answer bounds stay within 1px
during the checked transitions, including pause/resume, failed narration,
wrong-answer retry and save notices/errors/recovery. Default companion checked
across this matrix; current Bumi companion also checked at tablet landscape
and 320px. Real Early router cold/warm entry and Back show only one Screen,
anchored at document top. No play-action auto-scrolling masks hidden buttons.
Production build and guest SDK guard pass. Preview passes seven guest entries/
parent setup, tablet/short-phone first actions, and all rounds of water/shadow/mix/story
in WebKit tablet landscape. Screenshots remain local; none are published.

This is a targeted fix, not a whole-app usability or retention claim. Real iPad
touch/Safari toolbars/audio, Android, signed-in cloud save/recovery, actual child
observation and ordinary-motion completion of the remaining modes are pending.
The earlier Claude inventory remains open. No family records or config changed.

## Child-audit fixes published - 2026-12-06

Source cdbe0cb is pushed to feature/design-principles-20260911 and published as
4885e048 at https://4885e048.bloom-juniors.pages.dev / https://bloomjuniors.com.
Follow-up: docs/qa/2026-12-06-audit-fixes.md. The original Claude audit is now
tracked at docs/qa/2026-12-05-child-experience-audit.md; its findings describe the
previous release. All screenshot evidence stays local; none was published.

Both P1s addressed: experiment controls sit beside scenes on wide screens and
fit above the fold on short ones. Story start buttons precede the poster.
Mixing's visible bubble no longer repeats its choices and safety sentence;
safety remains visible on the shelf and in the original narration. Voice
failure notice is ordinary-flow, once per tab session, and stays dismissed
through repeated failures/reload (mounted-component fallback if storage denied).
No synthesis/auth API behaviour changed.

Other findings: mission entry explicitly says NEW MISSION TRAIL, retains the
earlier-discoveries count and labels the new counter as missions; no reports or
selection logic were reset. Explore and all age libraries show up to six cards
per page, with Previous/More, category filters and heading focus. Removed the
duplicate Early All-category invitation/path sections; activities remain
reachable. Local storage failures still raise urgent alerts but no longer
promise cloud backup. Logo/link keyboard focus is visible.

805 unit tests pass. First-screen checks: 24 development route/viewport cases
(WebKit 1024x768, 768x1024, 390x844, 375x667; Chromium 320x568, 1366x900), plus
eight production-preview cases (WebKit iPad landscape and Chromium 320px).
Both choices fit without scrolling on float/shadow/mix/story; no overflow/page
errors. All four activities also complete end to end in production preview
WebKit iPad landscape: float 4 rounds, shadow 3, mixing 5, interactive story 8
scenes, with ending/Finish actions. Voice stays closed through 30 failure events
and reload. Six age/viewport cases verify saved discovery counts, next-button
visibility and all eligible paged library entries. Existing Early library,
Tiny/Junior direct-explore/PIN/faith/classroom/premium/keyboard/text-scale checks
and seven question-memory/router flows pass with paginated navigation. Updated
an obsolete test loading-string expectation, not app readiness logic.

Production build and seven guest entries/parent setup pass; guest account SDK
imports remain lazy and test fixtures excluded. Live entry matches the release;
anonymous founder data remains 401. Dev and preview servers are stopped. No
family records, accounts or live configuration changed.

Still pending: real iPad/iPhone audio and Safari toolbar/touch behaviour, actual
signed-in cloud read/write/recovery (disposable test account absent), Android,
observed child use and completing the rest of the audit inventory. WebKit here
is engine emulation. Shorter menus/progress wording need child observation;
these targeted checks do not establish whole-app usability or retention gains.

## Independent child-experience audit by Claude - 2026-12-05 (evening)

Report: docs/qa/2026-12-05-child-experience-audit.md. Evidence and scripts:
tmp/qa-20261205/ (local only; screenshots show the in-app avatar, do not publish).
Tested app source matches deployed 96b8900 (no src/public/config diff to HEAD).
WebKit 26.4 is now installed; its runs are Safari-engine emulation, not a real iPad.

Fixed and confirmed: Sound Buttons shows all 32 drawings as targets and as wrong
answers on WebKit iPad and iPhone sizes (pixel paint checks, 96/96 options). The
cloud-backup notice stays in page flow, stays closed after Close and does not cover
Make five and ten. 803 unit tests pass. All content banks pass mechanical checks.
Production build: service worker activates, offline reload works, update prompt
never interrupts /play.

Open, ranked: P1 the first answer/play button is below the screen on iPad
landscape for /play/float, /play/shadow, /play/mix and /play/story. P1 the
"Bumi's voice needs a moment" card covers answer buttons about two thirds of the
time when narration fails and comes back after Close (VoiceStatusToast). P2
returning children jump to "1 of 36" on the mission trail; local-save failure text
mentions a cloud backup for local-only profiles; Early Explore has about 39
choices. BLOCKED: signed-in cloud states (no test account on this machine), real
iPad Safari, real narration, Android. Resume plan is in the report, section 6.
No live config, accounts or family records were touched.

## Reported tablet failures and independent Claude audit - 2026-12-05

Founder supplied iPad photos: recurring cloud-backup notice/Close interrupted
number bonds, and Sound Buttons asked for van with no visible van. Founder
clarified the maths complaint was the notice; maths mechanics were not changed.
They requested an independent complete child/user audit by Claude, beyond the
limited flows we had checked. Prompt: docs/CLAUDE_END_TO_END_TESTING_PROMPT.md.
It requires an inventory/coverage denominator, independent child-first use,
all finite picture banks, real narration, failures and saved progress, evidence
per issue, iPad Safari priority and explicit untested/blocked boundaries. Claude
ran it on 2026-12-05; see the audit section above.

Source 96b8900 is pushed and deployed as 1bcd912c at
https://1bcd912c.bloom-juniors.pages.dev / https://bloomjuniors.com.
Sound Buttons now uses 32 bundled SVG drawings with visible word labels for all
targets/distractors; no emoji-font or image-download dependency. Removed the
zero-scale entrance on answer cards. A retry test found cards looked tappable
while their handlers ignored input during feedback: they now disable visibly
until retry is ready, with written retry feedback. Scoring rules are unchanged.

SyncStatusBanner is an ordinary-flow parent disclosure, not a fixed overlay.
Dismissing ordinary cloud-backup errors suppresses repeats until sync succeeds.
Local progress/outbox/deletion persistence failures explicitly send urgent
alerts, which bypass dismissal and cannot be replaced by a routine cloud error.
Cloud retry/outbox logic remains unchanged; this does not establish or repair
the cause of the founder's actual cloud-backup failure.

803 unit tests pass. verify-tablet-picture-sync.mjs tests real components and
local progress at 1024x768, 768x1024 and 390x844: all 32 SVGs rasterize with fonts
blocked; visible van, wrong-answer retry, correct selection and next round work;
notice dismissal survives 30 errors; maths input responds; urgent alerts remain
visible. Synthetic screenshots include tmp/tablet-van-1024.png and the whole
picture sheet. Production build, seven guest entries and parent setup pass;
test fixtures excluded, live guest assets match and founder anonymous read is
401. No family accounts/records changed. Dev/preview servers are stopped.

Limits: Chromium touch/tablet emulation only; WebKit is not installed, physical
iPad Safari and real narration were not tested. SVG paint checks do not prove
every drawing is recognisable to a child. The independent whole-app audit is
still pending; do not report these focused checks as complete app validation.

## Fresh content expansion and older-game memory - 2026-12-04

Source 29a1ad4 is pushed to feature/design-principles-20260911 and deployed as
40e380bf at https://40e380bf.bloom-juniors.pages.dev / https://bloomjuniors.com.
Live authored-content, legacy-game, mission, trail and age-app assets match the
tested build; guest release/config checks pass and anonymous founder access is
still 401. Founder retention root-cause fix below remains unchanged.

Bumi now has 36 missions per age (108 total), across six chapters. Original IDs,
order, reports and question identities are preserved: finishing the previous 18
continues at mission 19. Added 18 authored situations per age: patterns and
measurement, ramp tests, germination and pollination, compost sorting, three
evidence-based mysteries, postcards/weather/invitations, leftovers and fair
swaps, mirrors, day/night models and reflective materials. New rounds reuse
the existing accessible choice/count/order/word interactions and evidence rules;
these are new situations, not titles applied to the first 18. Library totals
and chapter headings derive from the collection instead of hardcoded counts.

Older modes now use the existing per-child learningHistory and unseen-first /
least-recent selection: Sound Buttons blending, all three quiz shows, Junior
Quest Dash/Sky Tower/Word Builder/Memory Vault, Balloon Burst, Shadow Match and
Rocket Count. Exposure saves before completion, including leaving mid-game.
Question identity follows the actual word/prompt/picture/count, not round index
or shuffled options. Junior maths now has 484 arithmetic prompts (six per run),
Word Builder 36 words (four per run); memory boards require distinct answers.
Balloon targets cover A-Z and 1-10 plus the existing colour/star waves. Quiz
selection prefers unseen eligible generated candidates. Familiar sets display
practice wording. Session selections stay fixed during progress updates. Fixed
the quiz flex layout overflowing at 320px, including the Junior game wrapper.

Verification: 801 unit tests pass, including original-18 migration, new-content
identity, exact arithmetic, unambiguous pairs, word-bank exhaustion and quiz
history. verify-expanded-content.mjs completes every added mission in real age
routers: 324 screen checks across 320px portrait, 667px landscape and 390px;
original reports and saved rounds survive. verify-legacy-freshness.mjs mounts
the real games with the routers' progress contract: 11 leave/reload/unseen-item
flows pass at 320px and landscape. Existing seven question-memory/router flows
also pass. Production build and seven guest entries/parent setup pass without
eager account SDK loading; no accounts/providers called. Preview is stopped.

Limits: this remains a finite authored collection, with honest review after its
end; creative/motor games are repeatable play, not new lesson banks. Previously
unrecorded legacy exposure cannot be reconstructed. Existing history retention
is bounded at 4,096 items, and quiz candidates are generated per eligible round;
neither is an infinite-content guarantee. Withdrawn Early memory/slice games stay
withdrawn. Real family cross-device sync, physical devices and the daughter's
reaction were not exercised in this release; improved retention is unproven.

## Founder retention dashboard restored - 2026-12-04

Founder confirmed "Dashboard loads now" after Retry. Production runtime logs
independently confirm HTTP 200, outcome ok, 36 ms CPU, no exceptions or source
diagnostics. The dashboard outage is resolved. Source ea2eb8b is deployed as
82a5c4b8 at https://82a5c4b8.bloom-juniors.pages.dev / https://bloomjuniors.com.

Root cause: the shared founder source reader used redirect: 'error', which the
deployment's Cloudflare compatibility settings reject before sending a request.
It now uses redirect: 'manual' and rejects non-success responses, preserving
protection against forwarding service credentials. No permissions or compatibility
date changed. A real local Worker probe reproduced the old TypeError and verified
table/Auth reads and 302 rejection after the fix. The earlier coarse diagnostic
mistook "Invalid redirect value" for invalid identity data; no corrupt IDs were
established. Source failures now have fixed privacy-safe references; raw error
bodies, account emails, identifiers and credentials are never logged or returned.

Also retained report-scoped date formatter/timestamp caching: a synthetic
44-profile/20-session, 90-day report fell from 81,929 formatters/about 20 seconds
to one formatter/about 120 ms. That slowdown was separate from the outage.
Timezones, complete-source pagination, no-partial-totals and founder allowlisting
remain intact. Caches are discarded between reports. HTML HTTP failures show
their status rather than only a generic error.

794 unit tests pass, including redirect rejection and formatter/date-boundary
regressions. Synthetic browser checks pass cohort filtering, stale responses,
JSON/HTML errors and Retry, campaign guards and mobile/desktop layout. Production
build/live bundles match; anonymous report access remains 401. Zero-row queries
validate all selected columns without family reads. No family record was changed
and no campaign was sent; campaign delivery was not exercised. Runtime inspection
is finished and the temporary local Worker probe and log stream are stopped.

## Login and unlock action visibility - 2026-12-04

Founder screenshots showed the full number keypad pushing Unlock and Log In
below the entered PIN and, on email login, below all three fields. Both actions
now sit beside the PIN input. The optional number keypad starts expanded for
PIN-only unlock and collapsed for full email/password login. Removed the
duplicate email-login switch above the PIN (Use a different account remains).
Reduced header/card spacing and keypad height, keeping 48px touch targets; short
screens use a smaller header. Errors appear beside the entry controls before
the optional keypad. Expired-session recovery still preserves email/PIN and
focuses the password. Validation, verification and lockout rules are unchanged.

Verification: 792 unit tests pass. New `scripts/verify-login-layout.mjs` passes
14 PIN/full-login layouts at seven phone/tablet/desktop sizes, including short
landscape. Submit is aligned with the PIN and in the viewport after typing it;
keypad/delete, Enter, rejected credentials and expired-session recovery pass
with synthetic callbacks and external/API traffic blocked. Physical mobile
keyboards and Safari are not verified.

Released source `ab8241b` to production deployment `c7452aae` at
https://c7452aae.bloom-juniors.pages.dev and https://bloomjuniors.com;
main `/assets/main-D3OVOesJ.js`. Production build, staged secret scan, public
configuration and zero-row health read pass. Live app/style bundles for all ages,
parent/founder/library/story chunks, HTML, service worker and guest assets match
the tested build; test fixtures are excluded. Guest startup's static account-SDK
isolation check passes. No real account was signed in during verification.

## Returning-child experience and remembered questions - 2026-12-03

Founder asked to build the connected product fix for repeated content and no
reason to return. Added Bumi's next adventures: 18 guided missions per age group
(54 age-specific missions total), six themes over three chapters: building a
crossing, growing, story evidence, word/message building, fair sharing and light.
Each mission has three challenges, narrated instructions, animated scene
feedback, retries and clues, an optional real-world prompt and explicit Next or
Finish choices. Count, letter and ordering tasks work with taps and keyboard;
no dragging is required. Reduced motion is supported. Help Bumi is visible on
the initial 320px phone screen. There are three original mystery plots with
age-specific questions, plus contextual number/word/science challenges. Repeated
facts retain their content identity across missions and are labelled practice.

Home offers this path after three recorded catalogue sessions or legacy module
plays, after the first trail is explored, or after a mission has been started.
An existing unfinished Early discovery remains the next stop until finished when
no new mission has been started. New families retain the initial foundation
trail. Explore also has a direct Bumi's next adventures tile. Mission completion
summaries and parent next-step summaries agree with Home; prior discoveries,
stars, library choices and PIN/consent boundaries remain intact.

Mission round, level, attempts, help and correct-answer evidence persist in the
existing per-child progress JSON. Only correct answers advance. Two or more
independent first-try answers out of three raise the next related mission's
level, capped at three; replay count alone does not raise these mission levels.
Choice answers use stable shuffled positions. Starting support offers two
choices and visible word models; later levels offer fuller choices and build
words from narration, with a clue available. Familiar facts keep the same
history identity when support changes.
The first report is retained through explicit practice and cloud merge. One
unscored learning session is recorded per first mission completion, with no new
star award. Starts/completions use existing retention telemetry; first activation
completion is recorded only where no previous learning session/story proves one.
No provider, auth API or database schema changed. Game decks wait for the initial
progress restore (existing eight-second offline fallback) before selecting from
the saved history; Home remains available while that restore settles.

learningHistory records exposure before a game has to be completed, plus latest
first-try evidence. It is merged by content key and timestamp across devices,
bounded to 4,096 recent items; long question identities use the existing stable
hash. Tied conflicting answer evidence is conservative. Unseen eligible items
are picked first, then least-recently seen practice; banks remain finite. This
is wired into all seven Tiny choice games; Early Sound Pop word questions,
Number World, Star Catch words/sentences, My Body and Planet World; and Junior
fractions, grammar, word problems, science, spelling, times tables, world map,
reading passages and comprehension questions. Existing difficulty rules in the
legacy practice games remain; answer-based advancement is in the new missions.
Optional legacy arcade, matching and blend modes are not an endless-new-content
guarantee. Old per-child data cannot reconstruct every pre-release question seen;
new exposure history accumulates from this update. Sound Pop also consults its
existing recent-question evidence when choosing words.

My Body now includes function/application prompts beyond naming parts. A
finished Bumi shadow story opens the wider Story Room collection on the next
visit, with a direct Home button and explicitly labelled replay. Unread stories
are prioritised by the existing story records. Removed the misleading fresh-pick
claim for an already-read collection and the static space fact's "of the day"
label. The new collection has an honest end after 18 missions: it offers familiar
practice/exploration, not disguised reshuffles, daily resets or an infinite-story
claim. Continuing original content production is still necessary.

Verification: all 792 unit tests pass, including concurrent offline mission
completion merging into one first-visit session. New real-router checks pass 180
mission screens across three ages and five phone/tablet orientations, including
incorrect answers, reload/resume, all six themes and interaction types, Next,
answer-based chapter advancement, direct-library entry holding its completion
screen, and the exhausted-collection UI. Exposure persistence before completion
and a different item after reload pass in actual Tiny, Body, Planet, Reading and
Spelling flows. Exhausted times-table questions are explicitly labelled practice;
completed Story Room opens its library with one-step Home. Browser/provider/API
traffic was isolated; no account or private family records were used. The broad
responsive audit passes 373 screens with zero layout problems/errors, and prior
journey and parent-boundary regressions pass. Production release checks follow
below. No child enjoyment/return improvement has been measured;
the daughter, physical devices and Safari remain untested.

Production release: source commit `6e32bdb` pushed to
`feature/design-principles-20260911`; Cloudflare Pages production deployment
`60df8c9e` at https://60df8c9e.bloom-juniors.pages.dev and
https://bloomjuniors.com. Main `/assets/main-Cd3PYasn.js`, Early app
`/assets/App-DW5EEoSh.js`, mission `/assets/BumiMission-BlDJtZxz.js` and
`/assets/BumiMission-g5s3XK6-.css`. All three age apps, trail, shared library,
parent/founder chunks, story stage and mission code/styles match the live build
byte-for-byte. Live HTML, service worker, guest and Junior bundles match too;
test fixtures are excluded. Public production cloud configuration and zero-row
read health check pass without reading family records. Seven production guest
entries plus parent setup pass with account imports still lazy; story startup
remains 328,377 decoded JavaScript bytes. Forty production entry/parent screens
pass, including forced voice-notice layout. Build and staged secret checks pass.
Close all Bloom tabs and reopen to allow an already-running service worker to
activate the update. Child enjoyment and repeat visits still need observation.

## Phone and tablet layout pass - 2026-12-03

Founder has not yet tried the new adventure trail and requested child-friendly
layouts across phones and tablets. Shared activity headers now put the complete
activity title on its own row on narrow phones and wrap their controls rather
than squeezing the title away. Companion controls have 44px touch areas. The
Parent Zone PIN Back control is in normal document flow so the lock/keypad cannot
cover it on short screens; PIN verification and lockout rules are unchanged.

My Body now offers the existing labelled part buttons during quizzes as well as
exploration, with 44px heights as an alternative to small diagram regions. X-ray
no longer exposes overlapping outer-body hit regions; starting a quiz restores
the body view and quiz choices remain available. Wrong answers still allow a
retry before progressing. Voice failure notices reserve their measured height at
the end of the page so the final answers can scroll clear of the notice; the
message itself does not intercept game taps and its Close button remains usable.

Verification: 373 real-router layout checks cover all three ages at 15 viewport
sizes (320x480 through portrait/landscape tablets and 1280x800), including Home,
library, PIN, collapsed/expanded parent reports, every non-sensitive catalogue
activity at four orientations, expanded maths panels and body/X-ray/quiz views.
The checks test horizontal overflow, 44px standard controls and actual hit-test
reachability after scrolling. Small diagram regions use equivalent full-size
labelled controls. All checks pass with no runtime errors. Another 40 checks
cover seven guest entries and Parent Setup at five phone/tablet sizes with a
forced voice failure and verify the notice cannot obscure their controls.
Separate body quiz interaction, story voice-failure/resume, journey and parent
boundary regressions pass. All 779 unit tests pass. Synthetic profiles only;
account/provider calls blocked. Physical devices, Safari and real-device voice
have not been tested; this is not proof of activation/retention or child approval.

Released and pushed as c622a6e on feature/design-principles-20260911. Production
is deployment edd65231 (https://edd65231.bloom-juniors.pages.dev) on
https://bloomjuniors.com. The production build and the 40 entry layout checks
pass; seven guest entries still load without eager App/Supabase code (story
startup 328,377 decoded JS bytes). Production public configuration passed the
zero-row database preflight. Live shared/all-age/library/parent/founder/story
bundles, entry assets and service worker match the tested build; local review
fixtures are excluded. Entry is /assets/main-PsnNqifu.js and trail code is
/assets/App-CuWuWX8n.js. Existing open sessions intentionally keep their current
service worker until every Bloom tab closes; reopen the app to receive updates.

## Bumi's visible adventure trail - 2026-12-03

Fresh founder feedback: the app still feels scattered when children log in and
choose alone; a visible sequence of activities is needed. Home now uses the
shared ChildJourneyTrack in all three age bands. A compact Now/Next/Then picture
preview and one primary activity sit above a winding numbered trail. Bumi marks
the current stop; completed stops show checks and replay, upcoming stops preview
the route without competing launch buttons. Explore remains available through
the child navigation. Start and Hear Bumi both fit above navigation at 320px.

The initial trails contain 8 Tiny, 12 Early and 5 Junior existing activities.
They have an explicit explored/end state, with a break or optional exploration,
not an endless forced loop. No new progress schema, completion, reward, daily
reset or content lock is introduced. getChildJourney derives known discoveries
from validated picnic/collection/market/story reports and dated module sessions.
Collection-generated maths/shapes sessions cannot falsely complete separate
Number World/Shape River stops; repeated sessions do not skip different subjects.
Saved Early discoveries, including science drafts, remain the next activity when
resumable and are shown on the trail. No stored history was rewritten.

Tiny picnic and Junior market finishes offer the actual next trail activity.
Early discovery next actions, standard completion summaries and the Parent Zone
overview agree with Home's route. Shared activity frames use the same catalogue
titles (e.g. Reading instead of switching to Book Kingdom). The founder's old
seven-session metric is explicitly labelled learning completions including
repeat practice, not distinct stops on the new trail. Its stored analytics and
API/auth are unchanged. Optional legacy guided adventures remain in Explore.

All 779 unit tests pass, including seven new trail cases and the actual story
callback regression. Actual-router checks cover all three ages at 320/390/1366,
visible start and voice controls, keyboard/reduced motion, Tiny completion/Next/
reload/launch, Market completion/Next into Reading, replay, parent PIN/recaps,
parent/Home next-title agreement, first-session event deduplication and science
resume. No provider traffic or real family data was used. Final production build,
zero-row public-config preflight, static guest graph, seven built-preview guest
entries and on-demand Parent Setup pass; story JS remains 328,054 decoded bytes.
Source 09bacc5 plus title-consistency fix 4611997 is pushed and published as
67ad32dd at bloomjuniors.com. Live shared, all-age, library, parent and founder
bundles match the final build; the trail's App-Bd-NReAr.js/App-DaNAMoyy.css were
also checked byte-for-byte. Main is /assets/main-C9eZRUrV.js. Guest/Junior entry,
service worker and test-fixture exclusion checks pass. Seven live guest routes
and on-demand Parent Setup pass with APIs/external traffic blocked; live account
configuration matches the tested production bundle. No real account was created
and no private family data was read. Actual child response, real-device voice
playback and cohort improvements remain unverified; these checks do not establish
enjoyment or retention gains. The temporary production preview was stopped.

## Navigation outcome still untested - 2026-12-03

The parent confirms the daughter has not tried the updated app yet. Her earlier
feedback (getting lost mainly in the app menus, boredom, preference for animation)
remains the reason for the released navigation changes; it is not feedback on
the current release. Do not describe independent activity selection, enjoyment,
completion or return use as improved until observed.

Rechecked the connected Supabase project inventory: it still exposes only
project-commit-staging, not Bloom's production project. No staging rows were
queried or used as family outcome evidence. Real production cohort totals are
still unavailable through this connection. The existing authenticated Founder
Dashboard remains the intended aggregate report; do not bypass its authentication.
Next outcome check is whether the child can choose and start an activity from
Home without adult navigation help, then whether she finishes or chooses another.
No further child feedback question is needed until the family tries this release.

Follow-up measurement audit: useFirstSessionFunnel and the current report readers
were inspected. verify-first-session-funnel.mjs passes against the existing local
dev server for all three actual age routers: Explore alone records no start,
held lazy loading records a tap before the rendered start, reload preserves the
original events, and navigation creates neither completions nor rewards. GA was
captured locally, not transmitted. The 29 founder retention/pagination tests also
pass, including separate story participation, exact return days, observed versus
inferred activation, complete-source pagination and authenticated aggregate-only
reporting. These synthetic checks establish instrumentation behavior in the
covered paths; they do not supply real cohort results or child feedback. No
application code changed and no deployment was needed for this audit.

## Guided science is participation, not a perfect test score - 2026-12-03

Previous goal turn made verified production progress (b339025/5180fa40). Its next
evidence issue is reproduced: a CuriousScience investigation was stored as
total:1/correct:1/accuracy:100 regardless of prediction or reflection. Four new
science-participation unit cases cover the actual consumers. Early science is
now unscored in the real App completion callback; CuriousScience no longer
supplies fictitious answer totals. The session still retains its lesson ID,
duration, completion, foundation tags and original rewards. It no longer feeds
an adaptive mastery update or an accuracy challenge.

Shared session accuracy recognizes the known science investigation lesson IDs,
so historical annotated records remain activity but are excluded from accuracy.
Optional age context also excludes Early science legacy skill/mastery fallback
from parent summaries/charts; ordinary Junior science quizzes remain assessed.
Teacher cohort/week/area/term summaries and the actual classroom pupil overview
exclude guided investigations from answer denominators while retaining sessions,
days and rewards. No stored history, skill object or reward was rewritten.
Parent session rows now explicitly say guided investigation/no answer accuracy.

Weekly digest callers now pass their existing age band. Junior science gets the
distinct Science Quest label, preserving its quiz score; Wonder Lab reports are
unscored. Server HTML also suppresses cached Wonder Lab scores. Known tradeoff:
old cached clients labelled Junior science Wonder Lab too, so those old report
emails will show unscored until the client refreshes. Persisted quiz history is
unchanged. Report auth, verified recipient, quota, idempotency and delivery
handling were not altered. No email was sent to a real recipient.

All 772 unit tests pass. The real-router science resume/completion/replay check
also verifies new sessions have no total/correct/accuracy and no new science
mastery entry. verify-science-evidence.mjs exercises both real parent routes:
Early legacy perfect results do not reappear as mastery/accuracy, Junior results
remain scored, and original history/rewards remain unchanged. Synthetic local
data; APIs/external requests blocked. Unit tests exercise the actual classroom
overview function and rendered report HTML, with email-provider mocks only.
Final build, startup and release verification follow. Engagement and production
cohort gains are not established by these repairs; goal stays active.

Source 9501efa is pushed and deployed as aed8ba07 to bloomjuniors.com. Final
production build, account-config zero-row preflight, static guest graph and
all-seven built-preview guest/on-demand Parent Setup checks pass. Live shared,
all-age, library and parent report bundles match the tested build; changed lazy
CuriousScience-B2iuYp_k.js and ClassroomDashboard-DnhXjmTv.js were also checked
byte-for-byte. Guest/Junior entry/service worker/fixture exclusion pass. Seven
live guest entries and Parent Setup pass with APIs/external traffic blocked;
story JS remains 328,054 decoded bytes. An unauthenticated empty live report
request returns 401 with no recipient supplied. Main is /assets/main-Doo3L4PA.js.
The temporary preview was stopped. Production sign-in, real report delivery,
actual child understanding and activation/completion/return improvements remain
unverified; no real report was sent or private production record read.

## Preserve unfinished science and remove child-menu interruptions - 2026-12-03

Previous goal turn made verified production progress (3ddf892/8181e1cd). The
next route audit reproduced Wonder Lab dropping an unfinished investigation on
Home/reload: its prediction, clues and step lived only in the player component,
so Home offered the Picnic. Science now keeps one current validated draft in
scienceInvestigations, via the existing device/cloud progress path. It records
only lesson ID, step, known choice/clue/reflection IDs and update time. Unknown
or locked lessons and non-finite timestamps are rejected; steps cannot skip a
missing prediction/evidence. Draft writes grant no completion, badge or reward.
Completion clears that draft. Explicit replay creates a new draft while keeping
the original completion time and first reward. Cloud merge uses latest science
state; a cleared draft wins equal-time ties to avoid resurrecting stale work.

Home recognizes the current science draft and shows its question with Continue.
CuriousScience reopens that exact player step on return. The first browser
attempt exposed another daily redirect: Home's newly offered science still
used source choice and went to Number World. All explicit SimpleChildHome card
choices now use the existing direct library source, respecting session/premium/
faith checks while avoiding daily substitution and the extra arrival screen.
The shared activity frame now says Home with a house icon rather than an
ambiguous map symbol. Existing lifecycle scripts now expect direct entry.

Those checks also reproduced a parent reminder signup dialog blocking Explore
after a prior completion. Automatic RetentionSetup was removed from all three
age app child surfaces. Existing PIN-protected ParentZone reminder controls,
consent, subscriptions and delivery are unchanged. No reminder was sent or
enabled. A late library start signal also reset DirectionalPuzzle's already
entered route; reset now follows the level, and start-signal narration is a
separate effect. This preserves quick child input instead of delaying tests.

verify-science-resume.mjs passes real Early routing at 320/390: Home and reload
preserve clues and reflection, completion clears the draft, and replay keeps
original completion/no duplicate session or reward. Screenshot inspected. Five
new unit cases bring the suite to 768. The standalone science fixture now accepts
functional updates like the production caller. All testing uses synthetic local
progress and controlled speech; production sync/device behavior and actual
child engagement remain unverified. Final broader checks/release follow.

The final route checks pass for direct library/Home, phonics hidden feedback and
blending, Sound Pop retry/ten rounds, number hidden feedback/Flash Count,
shape retry/support evidence, puzzle exit/hidden resume, and Star Catch's full
first-response/retry run. verify-child-parent-boundary.mjs proves all three age
profiles with previous completions can Explore without the signup popup and
still reach reminder settings through the parent PIN; no consent/subscription
change. verify-first-session-funnel.mjs still proves Explore itself records no
start, a blocked lazy module has only its tap, loaded direct entry records its
start once, and original evidence survives reload for all three age routers.

Source b339025 is pushed and deployed as 5180fa40 to bloomjuniors.com. Final 768
unit tests, production build, static seven-guest graph and public account-config
preflight pass. Live shared/all-age bundles, library and styles match the tested
files; the changed lazy CuriousScience-Dn8uqrAv.js and DirectionalPuzzle-C-Em0lPa.js
were separately checked byte-for-byte. Entry/guest/Junior/service worker and
test-fixture exclusion pass. All seven real guest entries and on-demand Parent
Setup pass with APIs/external traffic blocked; story JS remains 328,054 decoded
bytes. Main live entry is /assets/main-qCrO3y_4.js. No production sign-in, private
record read, reminder send or subscription change was performed. Physical-device
feel, production cloud interaction and activation/completion/return gains are
still unverified; goal stays active.

Next evidence issue noticed during this audit: CuriousScience's existing first
completion sends total:1/correct:1 regardless of prediction/reflection. This
predates the draft work and is not evidence of assessed understanding. Audit
its session/adaptive/parent consumers before making science accuracy claims.

## Little Stars all-activities uses the direct picture library - 2026-12-03

Previous goal turn made verified production progress (5b8724a/aa8a7734). The
follow-up audit found Little Stars still sent All Bloom activities into the old
Dashboard, unlike the other ages. A real-router regression failed to find the
picture library and reached tour/guide controls instead. The old daily gates
could also silently replace a selected foundation activity with today's step.

Early now lazily reuses ActivityLibrary with its age catalog. Pictures have a
plain description and Hear; missing Early descriptions and artwork aliases were
added, plus a static ringed-planet illustration. The legacy map remains behind
the explicit Guided adventures choice (journey screen), with classroom Home
unchanged. The floating guide stays on that optional map. Source library now
preserves the explicitly selected activity through both daily gates and skips
the redundant arrival overlay. Existing session limits, premium access and
faith hide/pause/preview route checks remain in front of access. The existing
AdventureModuleFrame library start event is reused; no new progress or reward.

Visual inspection found the global countdown badge covering the library Parents
button. hidePill now includes Early library, leaving SessionTimer mounted. The
browser check uses a controlled clock to prove the 30-minute break dialog still
appears and receives focus while the pill is hidden.

verify-early-library.mjs exercises actual Early account routing at 320/390/1366:
every catalog card/description, subject artwork, Hear text, no floating guide,
no timer badge, direct science map and exactly one start event, return Home,
zero new scores/sessions and clock expiry. Synthetic local progress, speech
mocked, external/API traffic blocked. The family-content check now also checks
the picture library before following Guided adventures through its existing
hide/pause/preview, stale route and mid-activity pause checks. It passes.
Four library source/access cases bring the passing unit suite to 763; guided
map choices still keep their original daily gating. Child Home navigation also
passes. Device playback, actual child engagement and cohort outcomes remain
unproven; goal stays active. Final lazy-build/release verification follows.

Source 3ddf892 is pushed and deployed as 8181e1cd to bloomjuniors.com. Final
lazy-library browser check also verifies activation_primary_tap and
activation_activity_started each record the selected science module exactly
once. Production build and static seven-guest dependency check pass; the shared
library remains a separately loaded chunk. The live shared library, all three
age apps and their styles match the tested files, account config matches, and
entry/guest/Junior/service worker/fixture exclusion checks pass. Main live file
is /assets/main-DNew4NMf.js. All seven live guest entries and on-demand Parent
Setup pass with external/API traffic blocked; story decoded JS remains 328,054
bytes. No production sign-in or private data access occurred.

## Child feedback: bored and lost; simplify the story player - 2026-12-03

The parent reports his daughter dislikes the current Bumi story, gets lost about
where to go and gets bored. He clarified that confusion is mainly in the app
menus. This is evidence the shipped experience is not yet working for her. Do not
claim that passing browser checks proves engagement or success.

The main response is now the Little Stars home: one recommended/resumable
activity, with its actual subject illustration and a prominent start button.
A compact story shortcut replaces the competing large story panel. The three
invitations, story preview and connected picnic path remain available in Explore
under All. Existing categories still filter the activity library. No activities,
progress or resume eligibility were removed. The mobile header fits one row,
and the primary activity fits above bottom navigation at 320x568. Desktop keeps
Bumi with the relevant picture. verify-child-navigation.mjs checks the real
Early router at 320/390/1366, optional choices, filtering, starting an activity,
returning Home, story access and no overflow. Screenshots were inspected.
Connected adventure, drag, finish and home scripts now follow Explore to the
path and accept an optional dev origin; sample copy checks reflect actual import
support. Production signed-in and the daughter's next reaction remain needed.

The mobile story now gives Watch & listen primary placement, keeps Next visible
at the bottom with an explicit instruction for the current gate, and moves long
scene text into an optional transcript (opened on voice failure). Compact mobile
controls retain both prediction choices, direct torch control, keyboard access,
pause, retry and the existing honest watch/play evidence. No rewards, automatic
episode loop or new animation dependency. The first fixed-footer layout covered
a prediction on 320px; this was caught and corrected before publication.

verify-story-navigation.mjs checks 320x568 and 390x844 primary watch, visible Next,
uncovered prediction, explicit blocked-action instructions, torch continuation
and open transcript on voice failure. Screenshots are in ignored tmp. The public
TTS endpoint returned 200 audio/mpeg (30,240 bytes) for a generic test sentence
with its required same-origin header. This verifies synthesis, not sound on the
child's device. Browser story tests still use controlled or blocked narration.

The adjacent account handoff also had a reproduced defect: declining somebody
else's sample hid all later samples for that child. Skip v2 now records only the
offered normalized snapshots per profile. New/changed work can be reviewed;
unchanged declined work stays hidden and no source work is deleted. Legacy v1
blanket skips cannot identify which work was declined, so are left untouched
and ignored: one ownership review may reappear, always requiring explicit Keep.
The parent copy now accurately limits sample import to Little Stars ages 4–6.
The browser regression covers decline, later Bumi completion, explicit import
and retaining the original declined sample; four new unit cases bring the suite
to 759 passing tests. Original failed-save protections remain checked.

Product references reviewed: Khan Academy Kids' character guidance
(https://khankids.zendesk.com/hc/en-us/articles/360049358751-Learn-more-about-the-characters-inside-Khan-Academy-Kids),
Sago Mini World's open-ended play (https://sagomini.com/world/), and Arya's public
listing (https://play.google.com/store/apps/details?id=com.bosc.arya.bedtime.story).
These do not establish a missing market feature. Arya's listing emphasizes audio
and personalization; do not assume this is the exact animated experience the
daughter means. Prioritize visible actions and her next actual reaction over
claiming competitive advantage from additional features. Release checks follow.

Source 5b8724a is pushed and deployed as aa8a7734 to bloomjuniors.com. All 759
unit tests, production build, seven-entry static guest graph, account-config
zero-row preflight, mobile player/navigation, direct touch, full story router,
guest import, conversion, connected adventures, drag, finish and companion
checks pass. Live shared/all-age bundles match the tested build byte-for-byte,
account config matches, and guest/Junior entry plus service worker and fixture
exclusion pass. Public mobile story ending, account/free links and reload/replay
pass with voice blocked. All seven live guest entries and on-demand Parent Setup
also pass with APIs/external requests blocked (story decoded JS 328,054 bytes).
No production account was created or private record
read. Main live entry is /assets/main-wr0venA3.js. Signed-in production/device
playback and child enjoyment remain unverified; the success goal stays active.

## Junior picnic planning has a visible four-friend model - 2026-12-03

The market mission asked for fruit and a drink for four friends, but its basket
showed counters and a text list. It now reuses the existing item illustrations
to show four place settings, empty slots and all surplus items. The pure
marketPlaceSettings helper expands the normalized basket without changing it;
extra fruit/drinks remain visible instead of being silently capped at four.
The model does not calculate or reveal the cost/change answers. Each place has
an accessible description of its contents and what is missing.

The motion gate is state indication on an occasional quantity change: only a
new item gets a small 160ms native opacity/transform entrance for pointer input.
Existing food stays still; keyboard input cancels prior pointer motion and
updates immediately, as does reduced motion. No animation loop, asset library,
new stored field, score, hint flag or reward was added. The actual 320px check
also exposed pre-existing header/quantity overflow. The narrow layout now wraps
the header and puts the count above two 44px quantity controls.

755 unit tests pass, including a new representation check for empty, mixed and
maximum baskets, every extra item and immutable inputs. The new real-router
verify-market-places.mjs passes missing/excess visuals, finite pointer motion,
stable old items, keyboard/reduced behavior, 320/390/1366 fit, enlarged new empty
slot text, and a complete exact-budget mission with original first-response,
session and zero-extra-reward evidence. The mobile model screenshot was visually
inspected. Existing full market UAT also passes quantity errors, typed-answer
reload, over-budget revision, hints, mixed basket/cost/change/reason, parent PIN/
recap, replay and current picture Explore. Its optional origin and Explore check
were updated. Browser data/voice are synthetic or API/external traffic blocked;
no account or provider action occurred. Production build, all-seven guest static
dependency checks and public account-config preflight pass.

Source commit 3cfa916 is pushed and deployed as 1bd18524 to bloomjuniors.com.
Live main/Junior JS and CSS/service worker match the tested build, and fixture
exclusion passes. Shared/age-app bundles and production account configuration
also match. All seven live guest entries and on-demand Parent Setup render with
external/APIs blocked; story-page decoded JavaScript remains 327,676 bytes.
No production account was created. Signed-in production interaction,
physical-device feel, real-child understanding and completion/return gains
remain unverified. Goal stays active.

## Free sample startup avoids eager account code - 2026-12-03

A fresh isolated production story trace showed the free page loaded the
Supabase SDK despite needing no account. Tracing the built entry found it
imported Vite's preload helper from the manually grouped Supabase chunk. The
installed Vite source identifies that helper as \0vite/preload-helper.js. One
manualChunks condition now keeps it in the existing shared React vendor chunk,
which every page already needs. No dependency, new chunk category, auth flow,
guest record or PWA cache policy was added or removed.

The built production graph check verify-guest-startup.mjs reproduced the eager
dependency before the change and now verifies the entry and all seven free
samples have no static Supabase import/re-export path. It uses the installed
Rollup parser. verify-guest-startup-browser.mjs opens all seven actual built
guest routes, verifies rendered headings with no Supabase/App chunk request,
then opens Parent Setup and verifies its SDK loads on demand without creating
an account. APIs/external traffic are blocked. Both checks pass. All 754 unit
tests, production build and public account-config preflight pass.

The baseline live story loaded 497,638 decoded JavaScript bytes; the new built
preview loaded 327,676 (169,962 fewer, about 34%). Both resource inventories
include modulepreload as well as script-initiated JS. Baseline first-screen
observations around 1.7s were single unthrottled runs and do not prove phone
performance. Offline precaching remains unchanged: it may fetch account assets
in the background, but the guest page no longer imports/parses that SDK.
Total background download reduction is not claimed. Source commit 9567f9e is
pushed and deployed as ca23061d to bloomjuniors.com. Live shared/age-app assets
and account config match the tested build. The live seven-entry/on-demand
Parent Setup browser check passes and independently reports the same 327,676
decoded story-page JS bytes. Guest entry/assets/service worker/fixture exclusion
and public story ending/account/free links/reload/replay pass. No sign-in or
account creation was performed. The temporary production preview was stopped.
Real phone startup, signed-in production auth and activation/completion/return
improvements remain unverified. Goal stays active.

## Return reminders respect recorded visits in all age apps - 2026-12-03

The post-story journey audit found another concrete mismatch: reminder
eligibility checked only lastLoginDate, which the Early app writes. Tiny and
Junior record profile opens in retention telemetry instead. A new regression
reproduced a saved open being classified due rather than visited_today with an
old login date. Completed activities/story visits in a tab that stayed open
could have the same mismatch. The shared eligibility check now also considers
lastVisit, valid session dates, saved open events, validated Bumi story start/end
events and the original valid story ending. It uses the latest finite positive
non-future timestamp in the saved reminder timezone. General updatedAt, invalid
story IDs, unknown events and zero/future timestamps do not establish a visit.

This only adds suppression for recorded visits; it does not enable reminders,
change consent/recipient verification, channel selection, quotas, delivery
idempotency, message content or progress. No heartbeat or new stored record was
introduced, and delivery still depends on saved cloud evidence being available.
Unrecorded/offline activity is not verified by this repair.

754 unit tests pass, with four new cases covering saved visit sources,
Dubai/Honolulu midnight boundaries, malformed/future evidence and an actual
daily-reminder handler run with three synthetic age profiles. That handler
returns visitedToday=3/due=0/sent=0 using only its three mocked reads, with no
provider/auth request or progress write. Existing due-delivery and consent/
idempotency/budget tests still pass. No real cron or message send was invoked.
Production build and public account-config preflight pass. Source commit
5b89a10 is pushed and deployed as b8b16d15 to bloomjuniors.com; Wrangler compiled
and published the Functions bundle. Frontend assets were unchanged by the
server-only eligibility logic and match the tested build. Live account config,
guest entry/assets/service worker/fixture exclusion and public story ending,
account/free links and reload/replay pass. No live cron/provider delivery was
invoked to test suppression. Actual delivery, devices and family engagement/
return gains remain unverified. Goal stays active.

## Torch control stays attached during camera motion - 2026-12-03

A follow-up to the direct-touch release found its ring was positioned outside
the camera layer. Quick scene changes could leave a moving picture under a
stationary control. A new intermediate-frame browser regression, with the
actual camera slowed for inspection, reproduced about 27px of drift at 390px.
The native control and hint now belong to the same moving layer as the SVG.
The decorative Bumi wrapper ignores pointer input so it cannot intercept the
torch when their regions overlap. No new animation, timing, dependency, stored
field, narration, scoring or reward behavior was added or changed.

verify-story-control-camera.mjs now checks alignment within 2px while the camera
is still zoomed, native hit testing and pause/resume. It passes. Existing direct
touch/cancel/mouse/keyboard/reduced-motion/watch-exclusion checks and full story
direction/hidden/pause/watch-replay/ending checks pass at 320/390/1366px. All 750
unit tests pass. Browser checks use isolated storage, controlled voice and
blocked APIs/external traffic. Production build and public account-config
preflight pass. Source commit 7dd00ae is pushed and deployed as 2396ff9c to
bloomjuniors.com. Live shared/age-app assets and account configuration exactly
match the tested build. The intermediate-camera and ordinary touch regressions
pass against production, with voice/APIs blocked. Guest entry/assets, service
worker and test-fixture exclusion pass. The initial ending check timed out
waiting for load after its reload navigated; a fresh full ending/link/reload/
replay check passed on retry, without another deployment. The cause of that
first timeout is unproven. The handoff verifier now records pending public
resources, document readiness and ending visibility before rethrowing any
future reload failure; it still fails on a timeout.
Physical-device feel and actual child engagement/retention remain unverified.
Goal stays active.

## Story participation belongs in active/return days - 2026-12-03

Outcome access was revalidated: the connected Supabase project list still only
exposes an unrelated staging project. CUA browser inventory reports its browser
host unavailable, and the existing Edge window is minimized; no undocumented
activation or credential extraction was attempted. Production family outcome
totals remain unavailable. The earlier request for aggregate figures is pending.

A report audit found actual saved story-start/end telemetry was used by the
story panel but ignored by activeDates, which drives active profiles and exact
D1/D3/D7/D14/D30 returns. A new regression reproduced two synthetic story-only
profiles being treated as ineligible for D1 despite valid saved endings, with a
recorded next-day story start. The report now adds valid Bumi story participation
timestamps and the original valid saved ending to activeDates. Timestamps use
the report timezone, consistent with completed sessions and the story panel.
Repeated events, sessions and opens on a day count one active profile. A general
updatedAt, invalid story ID or zero event time does not establish a visit.

No stored progress, scored sessions, completion history, first-mission session
activation, rewards, auth or sending rules are changed. The daily chart names
its existing completion series Completed sessions; the active/return explanation
includes story participation explicitly. Before/after return rates need this
definition change recorded; a larger rate after repair is not retention gain.

750 unit tests pass, including three new story activity/return tests covering
exact D1/D3/D7, timezone midnight, deduplication, invalid evidence and immutable
source rows. The signup-cohort test expectation now includes its valid story
profile in eligible returns. Founder desktop/mobile/privacy/feedback UAT passes
with a story-return active-count assertion and APIs/external traffic blocked.
All data in those checks is synthetic, including the existing reactivation UI
stub; no real email or account query was performed. Production build passes.
Public account-config preflight passes. Source commit dd62fd1 is pushed and
deployed as 73910832 to bloomjuniors.com. Live shared/age-app/Founder bundles and
account configuration exactly match the tested build. Guest entry/assets,
service worker and fixture exclusion pass. The live founder endpoint returns
401 Authentication required without credentials and returns no report/family
data in that check. Signed-in production aggregate response, physical devices
and real activation/completion/return improvement remain unverified. Goal stays
active.

## Touch the animation: the story torch - 2026-12-03

The user's daughter prefers animation. A fresh published-source comparison found
Khan Kids distinguishes read-aloud books from interactive reading lessons:
https://khankids.zendesk.com/hc/en-us/articles/4409036780955-Learn-more-about-the-books-in-the-Khan-Academy-Kids-app .
Pok Pok describes gentle animation and child-controlled play:
https://playpokpok.com/faqs/ . Arya's current developer listing emphasizes
cultural stories, narration, personalized stories and bedtime-player controls:
https://play.google.com/store/apps/details?id=com.bosc.arya.bedtime.story .
These are published descriptions, not hands-on comparative testing or evidence
that competitors lack a feature. The Arya listing does not establish which
animation the daughter watched. No competitor content or art was copied.

Bloom's observed gap was more specific: its interactive story torch was moved
through controls below the picture. Play scenes 4 and 6 now offer a visible
44px drag ring directly on the torch, implemented as a native range control
with keyboard support, name/value text and a visible instruction. Direct changes
update torch and shadow geometry immediately; the fixed paper stays the same
size. Existing buttons, separate range, guided/watch demonstration easing and
Bumi reactions remain. No new animation loop, dependency, reward or stored
field was added. Preview, watch, pause/hidden, other scenes and ending have no
picture control. Existing reducers still decide whether an experiment was tried.

747 unit tests and the production build pass. New verify-story-touch.mjs checks
browser touch movement/cancellation and next-frame shadow geometry, mouse
clamping, keyboard Home/End, fixed paper, pause/resume, watch exclusion, saved
state and 320px reduced-motion/390px/1366px fit. The mobile stage screenshot was
visually inspected for ring/torch alignment. Existing verify-story-direction.mjs
passes camera direction, pause/hidden freezing, button/keyboard experiments,
play ending and controlled watch replay. Voice/APIs/external traffic are blocked
or controlled; no account or completion was created in the direct-touch check.
Public account-config preflight passes. Source commit f32645c is pushed and
deployed as 8518b7aa to bloomjuniors.com. Live shared/age-app bundles and account
configuration exactly match the tested build. The same direct-touch browser
check passes against production at all three sizes, with actual bundled voice
APIs blocked (the dev voice stub does not intercept production bundles). Live
guest entry/assets/service worker/fixture exclusion and public story ending,
parent/free links and reload/replay pass. No signed-in account was used.
Physical Safari/Android touch feel and real-child completion/return improvement
remain unverified. Goal stays active.

## Early family settings cover maps and stale recommendations - 2026-12-03

The ages 4-6 audit found the analogous gap after the Junior repair: Temple Isle
was not filtered by family settings, and a saved dailyChallenge=sacred could
still appear in Recommended even when hideSacred was true. The browser
regression reproduced two Sacred Stories labels in that hidden profile's feed.
The Early map and Recommended now use the shared saved hide/pause/preview rule.
Daily Mission resolves only among allowed cards. The activity router rejects
disallowed Sacred Stories before tap/start tracking and suppresses its content
and arrival screen until progress is ready and permits it. If a newly hydrated
or saved preference pauses an open story, it returns to Home. Existing allowed
access, story progress and reward history are retained; no migration occurs.

747 unit tests, the production build and public account-config preflight pass.
The new scripts/verify-early-family-content.mjs checks the real map and route
with all four hide/pause/preview choices, a stale guided launch into the actual
router, no new interest/reward/session record, normal allowed entry and a saved
pause arriving while the module is open. Browser voice/cloud/auth boundaries are
synthetic or blocked; no family data or email is read/sent by this check.
The full new browser check passes, including actual Sacred Stories arrival and
content through a guided launcher and a saved pause while it is open. The
three-age first-session funnel browser regression also passes: home/tap/rendered
start remain distinct, lazy/arrival waits and reload deduplication are retained,
and browsing creates no session/reward. Source commit 95a2685 is pushed and
deployed as 6b7307a4 to bloomjuniors.com. Live shared/age-app bundles and account
configuration exactly match the tested production build. Guest entry/assets,
service worker and fixture exclusion pass. The live mobile public story ending,
account/free links and reload/replay check passes.

The measurement audit found all current production trackActivityComplete callers
pass profileId; existing exact-day analytics tests pass in the full suite.
This is code/test evidence only. Actual founder activation/completion/D1/D7
figures, production signed-in cloud preference changes and physical devices
remain unverified. No retention improvement is claimed. Goal stays active.

## Junior family-content settings at every entry - 2026-12-03

A new browser regression reproduced an old spirituality link opening World
Faiths and its arrival screen for a profile whose parent had hidden/paused that
content. Explore already hid it. Junior now waits for progress hydration before
rendering this module, sends disallowed entry to the picture library, rejects
disallowed in-app navigation before recording a tap/start, excludes the module
from next-activity suggestions and hides Temple Isle on the guided full map.
The existing hideSacred/beliefMode/previewMode rule is shared by Explore,
Foundation recommendations and this route guard. Standard/world-overview access
is retained. No saved preferences, history, rewards or progress are migrated.

747 unit tests, the production build and public account-config preflight pass.
Expanded Explore browser verification passes: fresh/returning direct links with
hide/pause/preview settings, returning guided full map, allowed access after
restoring settings, and a controlled progress-readiness delay for both paused
and allowed content. No World Faiths content renders before readiness. Existing
child/profile-specific story/picnic/market return checks also pass. Cloud/auth,
voice and external services are synthetic or blocked in those browser checks.
Source commit 233bd1f is pushed and deployed as b71cefcd to bloomjuniors.com.
Live shared/age-app bundles and production account configuration exactly match
the tested build. Guest entry/assets/service worker and test-fixture exclusion
pass, as does the live mobile public story ending/account/free-link/reload/replay
check. Actual cloud hydration on signed-in production, physical devices and
retention improvement remain unverified. Goal stays active.

## Return reminders resume the current home activities - 2026-12-03

The reminder selector and safe return-target lists did not include the current
Tiny picnic-shape activity or Junior market. New tests reproduced an unfinished
picnic receiving an unrelated alphabet recommendation. A valid, recent saved
picnic/market now gets a profile-scoped return link to its actual saved activity,
with a turn/step-specific explanation. Only toddler profiles accept tiny-picnic;
only junior profiles accept market. Existing recipient/profile choice, wrong-age
rejection, classroom behavior, analytics URL sanitizing, consent, verified
recipient checks, provider idempotency and delivery quotas are retained.

The selectors use the existing normalizers and activity timestamps. Unstarted,
invalid, non-finite, completed or superseded saved work does not become a resume
recommendation. An explicitly started replay can resume while retaining the
original report. Available Foundation Season work still has priority. A second
regression reproduced a reminder advertising tomorrow's locked Foundation
question after today's completion. Foundation recommendations now require the
same canContinue state as the actual map, evaluated in the saved reminder
timezone. Dubai/Honolulu cases cover both sides of UTC midnight. No progress,
reward, history, preference or sending-rule migration is performed.

The verification story is recommendation -> rendered email URL -> parent/profile
selection -> the correct age router -> the saved activity -> one completion ->
Explore. 746 unit tests pass, with seven new reminder/eligibility cases. The
targeted reminder tests additionally check rendered email body/link and all four
market step descriptions. The expanded real-router return browser check passes
with synthetic auth/profile/cloud boundaries and controlled voice: saved picnic
turn, retry/help evidence, market basket/typed answer/help, URL consumption and
attribution, no award on entry, one completion after continuing, original support
evidence/reward preservation, old-link reopening without duplicate history, and
the picture-card library afterward. Existing foreign-account/age/classroom
cases also pass. Provider requests and external/cloud traffic are blocked; no
real reminder was sent. Production build and public account-config preflight pass.

Source commit 49ee25e is pushed and deployed as b4187c1d to bloomjuniors.com.
Live app bundles, public account configuration, guest assets/service worker and
all 15 public canonicals pass. The initial public story check timed out at entry;
a fresh diagnostic then showed the expected entry with no failed HTTP responses
or browser errors, and the full mobile ending/account/free-link/reload/replay
check passed on retry. No additional deployment was needed.

Actual signed-in production cloud return, email/push delivery, physical devices
and improvements in family return use remain unverified. Current founder outcome
figures are still requested. Goal stays active.

## Public canonical audit and corrected parent document pages - 2026-12-03

A read-only connected-mail review found historical Search Console notices for
Page with redirect and Alternate page with proper canonical tag. The messages
did not identify affected URLs, so they cannot prove that a particular current
page is broken. Google's documentation also distinguishes intentional redirects/
duplicates from actual indexing faults:
https://support.google.com/webmasters/answer/7440203?hl=en . No Search Console
validation, indexing request or account-setting change was performed.

A fresh HTTP audit of all 15 live sitemap URLs found a specific current error:
/curriculum-map and /privacy returned 200 but declared the homepage as canonical
and reused its title. The other 13 sitemap pages had matching self canonicals,
200 responses and no noindex. The two document pages now use the existing static
landing-page generator for their own title, description, canonical and sharing
metadata. Their sitemap modification dates reflect this metadata repair. Page
content, legal-policy wording, redirects and application behavior are unchanged.

739 unit tests pass (the existing page/sitemap checks now cover both documents),
and the production build passes. New scripts/verify-public-canonicals.mjs checks
every advertised sitemap page against its built or live HTML: one self canonical,
unique title and no noindex, plus a direct 200 without redirect on live checks.
All 15 built pages pass. A production-preview browser check verifies both public
documents render without an account and keep their own canonicals after actual
service-worker-controlled reloads, with external/API calls blocked. Public
account configuration preflight also passes. The temporary preview was closed.

Published source `959a75f` on the existing feature branch to
https://5d9dcb83.bloom-juniors.pages.dev / https://bloomjuniors.com/.
All 15 live sitemap pages pass the canonical/title/direct-200/no-noindex audit.
Live guest entry, main/service-worker assets, fixture exclusion and public account
configuration pass. Current activation/completion/return cohort figures were not
obtained from connected mail; reminder delivery or a usage-notification
email is not reliable cohort/retention evidence. Updated desktop discovery showed
the browser host unavailable and the Bloom Edge window minimized; the documented
launch action did not restore access. No auth bypass or mail mutation was used.
A pending question asks for current founder totals or recent parent feedback.
Next: use that evidence to choose the next product change. Google indexing,
traffic gains and real-family outcomes remain unverified. Goal stays active.

## Counting Falls becomes a responsive counting scene - 2026-12-03

The Tiny number picture counter previously toggled counted objects off on a
second tap and renumbered the remaining markers. It now counts each picture
once in the order chosen, with a visible Start again action for recounting.
Repeated/rapid taps do not change an existing count or replay a companion cue.
The extracted CountingRiver reuses the real question-bank pictures and quantities
(including the distinct one-more picture), in an original illustrated waterfall
scene. Every new pointer count moves the water briefly, lifts that picture and
directs the selected family companion toward it. The water uses a finite 200ms
transform transition that retargets on successive taps; there is no ambient loop.

Keyboard and reduced-motion counting keep all quantities, markers and controls
with static feedback. Live reduced-motion changes also stop the picture/water
transforms. Hidden/feedback-disabled interactions cannot change the count. The
gold-edged new picture is identified in its accessible label as well. Counters
remain an optional scaffold: a child may answer without touching every picture.
Touches/recounts do not award stars, complete a question or alter first-response
scoring. Existing first-choice/retry metadata and saved reward rules are preserved.

The number activity uses a more compact phone layout so its ten-object question
and answer choices fit at 390x844 from the top of the page. At 320px and enlarged
text the content remains vertically scrollable without horizontal overflow or
single-letter instruction columns. Testing found the shared frame's icon/badge
row could overflow with enlarged text; it now wraps. Correct-answer confetti in
Tiny choice games is shorter so it clears sooner during the next question.

735 unit tests pass, including four actual counter-handler tests. The real Tiny
router/answer handlers are checked with real bank questions selected for 1/5/10
and one-more boundaries. Browser checks verify a genuinely running then finished
native water transition, repeat taps/reset, keyboard/live reduced motion, both
selected companions, gold/accessible new-picture indication, answer-feedback
locking, phone fit, 200% text and 44px+ targets at 320/390/1366px. All four answers
still save exactly four first choices/four stars and no supported retries;
counting itself saves no session. Screenshots were inspected. Existing Tiny
hidden-feedback/parent recap, full Star Catch, real Tiny/Junior four/six-star
reward checks and the shared game-feel regression (27/27) pass. Tests use
synthetic local profiles, controlled speech and blocked external/cloud calls.
Production build and public account-config preflight pass.

Published source `9ae0d22` on the existing feature branch to
https://4b5207eb.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live main/global styles, three-age/shared-library/parent/founder/story-stage JS
and relevant CSS exactly match the tested build. Public account configuration,
guest entry, main/service-worker assets, test-fixture exclusion and public mobile
story ending/account/free links/reload/replay pass. Positive signed-in production
counting was not exercised; no family record, account creation or campaign was
used. This improves the counting interaction and its animation; real-child
preference, physical-device feel and actual activation/completion/return gains
remain unverified. Goal stays active.

## First-session measurement follows the current homes - 2026-12-03

The current family homes and direct Explore routes bypassed the legacy first-
session tracking. A child could open the new home, tap an activity and leave
without any of those activation steps being recorded. Shared first-session
tracking now covers all three actual family routers: first home shown, first
activity tapped and first activity rendered. The readiness marker sits inside
the activity Suspense boundary and waits for arrival dismissal. Custom early
discovery/story/practice screens, the Tiny picnic and Junior market use the same
path. Home/Parents/Explore browsing, loading and blocked premium prompts cannot
claim a start. Classroom and completed historical profiles are excluded from
new first-session events. Existing reward/session/learning-completion rules stay intact.

Activation events retain their first saved timestamp/module. Repeated renders,
taps and reloads cannot overwrite or re-emit a known step; cross-device merges
keep the earliest observation. The old dashboard/frame instrumentation was
removed to avoid duplicate delivery and the legacy home effect repeatedly
rewriting its timestamp. Events carry age group/module, without child names or
profile IDs in analytics parameters. These are first-session milestones, not
per-run start denominators or evidence of analytics-server receipt.

The founder first-session funnel now shows observed versus inferred counts for
home/tap/start. Existing completion-based history is explicitly labeled inferred.
A valid saved animated-story ending also counts as a first activity completion,
including Watch participation; it does not invent a session, accuracy or reading
mastery. Other session-based retention/return-loop cohorts are unchanged. The
separate story play/finish/return metrics remain available.

731 unit tests pass, including five new first-session/merge/report tests and the
existing timestamp check. A new real-router browser check covers all three ages,
Explore-only browsing, lazy loading, arrival gating, first timestamps, one emitted
event per step, reload, no reward/session on start, and custom picnic/market/story
starts. GA calls are captured with external/cloud traffic blocked. The checks
also exposed a late story-stage scroll/resize callback reading a cleared ref;
it now safely ignores the unmounted stage and the router check passes.

Founder desktop/mobile/privacy/feedback UAT, guided five-round phonics/math at
390/1440px plus rendered-start deduplication, direct Explore/classroom/premium/
family settings, and real Tiny/Junior four/six-star completion checks pass.
The founder UAT respects a disabled one-time-send control when its synthetic
fixture has no eligible families; it never contacts email providers. UAT images
now go to ignored tmp output rather than overwrite protected prior screenshots.
The guided activation fixture uses the shared readiness path. Production build
and public cloud-config preflight pass.

Published source `bcb4ef4` on the existing feature branch to
https://becb29dc.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live three-age/shared-library/parent/founder-report/story-stage JS and relevant
CSS exactly match the tested build. Public account configuration, guest entry,
main/service-worker assets, fixture exclusion and public mobile story ending/
account/free links/reload/replay pass. No fresh real-family engagement or retention
counts were available. Physical-device feel, positive live authenticated play
and actual analytics receipt remain unverified. Goal stays active.

## Calmer Tiny Stars practice and reliable feedback - 2026-12-03

A real-router regression reproduced a Tiny choice game moving to question two
while hidden. All seven choice games now use the existing visibility-aware
feedback scheduler, atomic input locks and an active-session guard. Feedback,
retry unlocks, next-question narration and the final completion wait while hidden.
Home cancels pending transitions and speech; late voice callbacks cannot advance
or award after leaving. Hear cannot interrupt answer feedback. The shared frame
also sends the existing module-started signal after a direct library launch so
Tiny's initial question narration is no longer lost when skipping the arrival
card. Its short startup delay pauses hidden and cancels on exit.

The seven choice games use softer subject backgrounds, readable dark navigation
and a warm study card. Continuous picture/swatch pulsing and shape wobbling are
removed from the study material. The finite companion reaction and tap-to-count
feedback remain. Counting uses a short direct transform; keyboard selection and
reduced motion keep it static. Live reduced-motion changes are enforced by CSS
as well as the initial motion preference. Question transitions are a brief fade.

All choice games now pass first-try/supported/completed counts through the real
router to session history and completion. The existing first-choice score,
accuracy and reward quantity are preserved. A supported final match cannot become
a first-choice answer. The modal distinguishes all matches from first choices,
and the parent recap shows the retry support. Other legacy module completions
without this evidence keep their existing representation; nothing is backfilled.

726 unit tests pass, including three actual-handler retry/reward/late-callback
tests. The real Tiny router check covers hidden ordinary/final feedback, two
retries and a supported match, exact three-star saving, modal/parent support copy,
late callback after exit, initial narration signal and all seven study pictures
without infinite animation. 320/390/1366px fit and a live reduced-motion change
pass; mobile screenshots were inspected. Tiny/Junior real four/six-star awards,
direct Explore/classroom/premium/family settings checks and the shared game-feel
regression (27/27) pass. Production build/public config preflight pass. Synthetic
local profiles, controlled voice and blocked external/cloud APIs are used.

Published source `45a31fb` on the existing feature branch to
https://dbe0e866.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live three-age/shared-library/parent JS and relevant CSS exactly match the tested
build. Public account configuration, guest entry/main/service-worker assets,
fixture exclusion and public mobile story ending/account/free links/reload/replay
pass. Positive signed-in production play was not exercised; no family record,
account creation or campaign was used. Physical-device audio/touch feel and
actual family activation, completion and return use remain unverified. Goal stays active.

## Direct picture-card Explore for Tiny Stars and Super Kids - 2026-12-03

Explore previously fell through to the legacy guided dashboard. Fresh children
could see only the starter assignment; returning children needed extra map/tab
controls to find a named activity. Both family age routers now open the shared
picture-card library directly, regardless of starter progress. A card starts its
activity without a second arrival gate. Guided adventures remains an explicit
link to the existing starter/dashboard/maps/games; classroom navigation is unchanged.

The library reuses the foundation module catalog, selected family companion,
house backgrounds and vector artwork. Cards have separate manual Hear controls
(no nested buttons or automatic narration), meaningful pictures, named actions,
44px+ targets, keyboard launch and heading focus. Home and the existing protected
Parents flow are available. World Faiths respects the existing hide/pause/preview
family settings. Launches still use the age router's access checks; an enabled
premium gate shows the existing prompt on this screen. The beta flag stays free.
Browsing/starting grants no completion or reward. Interest starts record library
as their source. Saved history, progression and reward rules are unchanged.

723 unit tests and the production build pass. New real-router browser checks
cover fresh/returning profiles, direct keyboard launch, manual narration, heading
focus, guided/classroom paths, parent PIN, three family content exclusions and an
enabled premium gate. Layout/touch targets pass at 320/390/1366px and 200% text.
Screenshots were inspected. Real local Tiny/Junior completion checks still match
four/six displayed stars to saved totals/session history, with no award on exit.
Broader public/auth/three-age-home/library/parent/mobile/desktop/keyboard checks pass.
Tests use synthetic local profiles with external/cloud requests and speech controlled.

Published source `e3e8c5c` on the existing feature branch to
https://ab14024f.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live shared library and all three age app JS/CSS exactly match the tested build.
Public production account configuration, guest entry, main/service-worker assets,
fixture exclusion and mobile story ending/account/free links/reload/replay pass.
No signed-in production family session, account record or campaign was used.
This removes demonstrated navigation friction; it does not establish better
child engagement or retention. Physical-device audio/touch feel and actual family
outcomes remain unverified. Goal stays active.

## A truthful, accessible and useful activity ending - 2026-12-03

The shared completion screen previously clamped rewards to 1?3 stars, called all
toddler clues found regardless of the correct count, and covered each activity's
own take-home idea. It now shows the actual awarded quantity (including zero and
14), distinguishes first choices from supported matches when supplied, and
keeps unscored story/movement/play out of answer accuracy. Unsupported/malformed
counts do not invent a reward. The early completion event now carries its
existing first-try/support evidence to this screen.

Tiny Stars and Super Kids completion events previously carried their 1?3
performance rating even though saved totals/session rewards increase by the
correct-answer count. Their completion event now carries that actual awarded
count. Saved rewards, module ratings, history, progression and XP rules are not
changed or migrated. Viewing the dialog, choosing Replay or leaving grants nothing by itself.

A native modal dialog now makes the background inert, contains in-page keyboard
navigation, focuses its heading, restores focus when possible, and locks/restores
background scrolling. Escape and a visible 44px+ Finish for now action leave
immediately, including during animation. Replay and the existing next/home
callbacks remain explicit. Actions waiting for the reveal are actually hidden,
so keyboard users cannot activate invisible controls. Native Tab can still reach
browser chrome; it cannot reach controls in the background game.

The celebration is a finite companion/chest reveal and one sparkle burst.
Reduced motion and Skip remove the extra movement; Skip does not launch a fresh
burst. The reveal clock pauses while hidden, is cancellable, and never rewinds
an already-ready screen. Redundant Learned/treasure/next columns and promises of
new content tomorrow were replaced with a compact saved-result/next summary.
The selected family companion and existing reward artwork are retained.

Every completion now exposes one concrete, optional off-screen family idea.
A small shared prompt map covers core activities across all age bands and has a
draw-and-discuss fallback. Early library/journal prompts reuse the same source
for sounds, words, numbers, shapes and paths. First-mission/starter progress and
optional reminder information remain available without pressuring a daily streak.

723 unit tests pass, including five new summary/prompt checks. The native modal
browser check covers 0/14/8-star cases, partial and supported results, phone fit,
focus/scroll restoration, Escape/Finish, hidden/skipped reveal and reduced motion
at 320/390/1366px. The shared game-feel regression passes 27/27 across all ages.
Real local routers verify Tiny Stars four-star and Super Kids six-star awards
against saved totals/history and no extra award on finishing. The full Star Catch
flow verifies its 14-star quantity, 13 first choices/two retries, book prompt and
parent recap. Public/sign-in/signup, all three age homes/libraries, parent PIN,
large-text and keyboard navigation pass. Synthetic data/controlled or blocked
voice are used with external APIs blocked. The fixture's unwrapped debug output
was fixed after proving its overflow existed before the modal opened.

Production build passes. Published source `ce307b8` on the existing feature
branch to https://9e869b97.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live shared completion and all three age app JS/CSS exactly match the tested
build. Correct public account configuration, guest entry, service worker and
fixture exclusion pass. Public mobile story ending/account/free-activity links,
reload/replay and fit pass with voice blocked. Native completion interaction and
saved reward checks used local real routers/synthetic boundaries; positive live
authenticated completion was not exercised. No account/family record or email/campaign was used. Actual signed-in
production play, physical iOS/Android modal/audio feel and engagement gains remain
unverified. Goal stays active.

Next observed product friction: Tiny Stars and Super Kids Explore paths can open
another dashboard, then require All activities and a map/path choice before a
named activity is reachable. The reward integration test followed these real
routes. Reassess this navigation depth as a product issue; it is not yet a proven
cause of family drop-off. Actual usage still requires the pending analytics
connection, not another synthetic completion count.

## Star Catch: a word sky, readable choices and honest retry evidence - 2026-12-02

Star Catch is guided matching practice. It now lights an illustrated twelve-star
sky as words are matched, with the family's selected companion reacting in the
scene. Readable dark words replace white-on-bright tiles; answer tiles stay still
while the child reads. A catch animates only its star icon and the newly lit sky
star/connection. CSS transform/opacity feedback is finite (300/450ms, existing
strong ease-out); reduced motion keeps final states. The first four choices fit
at 320x568, with 44px+ choice targets; screenshots at 320/390/1366 were reviewed.
The calmer prompt replaces the unsupported race-against-fading-stars copy.

The revised activity is reachable from the current early-years Explore library,
where Star Catch previously had no card. Existing saved word-set progression and
rewards are preserved. The end suggests finding a practised word in a book with
a grown-up. Unsupported official RWI/decodability comments were removed. The
listening bonus now says Listen and match, uses a literal sun sentence, and
replaces ambiguous bag-vs-bag / mat pictures with clear object choices.

Word retries previously still yielded a perfect answer score. Per-round support
now survives retries: completed matches still earn their existing stars, while
firstTryCorrect, supportedCorrect and completedCorrect describe the actual
choices. Sentence matching carries its supported choices too. Parent history
shows first-try/support counts and labels the activity guided word and picture
matching. This is not evidence of independent word or sentence reading. Old
sessions/rewards remain intact; unknown historical assistance is not invented.

Both phases use the existing visibility scheduler for instructions and feedback.
An atomic choice lock prevents overlapping picks and old retry narration from
interrupting the next question. Choosing cancels the pending instruction before
feedback begins. Prompt cleanup invalidates only its own cue, not a newly queued
answer. Exit clears queued work, stops speech and invalidates the owner before
late voice callbacks; the bonus now has its own accessible Back action.

718 unit tests pass, including actual handler checks for repeated mistakes,
duplicate picks, preserved reward/first-try evidence and late word/sentence
callbacks after exit. The full real-router mobile regression checks twelve word
matches plus three pictures, hidden/resumed feedback, 13 first choices and two
supported choices, the preserved 14-star reward, parent recap and exit without an
extra award. Synthetic progress and controlled voice are used with APIs blocked.
Normal-motion catch feedback runs once and pauses while hidden; reduced-motion
feedback stays static. The production build and public account configuration
preflight pass. Public/sign-in/signup, all three age homes/libraries, parent PIN
navigation and enlarged-text/keyboard checks pass with no runtime errors.
Published source `f436146` on the existing feature branch to
https://977cc870.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Star Catch and parent-report/App library JS and CSS exactly match the tested
build. The public root and /play entry initially served the prior main file;
subsequent route inspection and the same checks pass after propagation, without
another deployment. Correct production account configuration, guest entry,
service worker and fixture exclusion pass. Public mobile story ending/account/
free-activity links, reload/replay and fit pass. The new signed-in Star Catch
flow was exercised through the real local router with synthetic boundaries;
positive authenticated production gameplay has not been exercised.
No real family record, email/campaign or new service/dependency was used.
Physical-device audio/tap feel and actual learning/return gains remain unverified.

## Measure each new story ending without changing its first report - 2026-12-02

The client GA event story_adventure_complete was emitted only once per mounted
story component. Its ref stayed true after Replay, and a saved completed story
loaded the ref as true. Consequently fresh replay endings could be absent while
explicit start/resume actions continued to emit. The effect now follows the
current complete state: a false-to-true ending emits once, Replay resets the
in-memory guard, and loading an already-complete save does not invent a finish.
The first discovery report, mode/prediction history, rewards and account
retentionTelemetry remain unchanged. No historical events are backfilled.

Measurement definitions matter:
- sample_view/start/complete remain acquisition milestones deduplicated within
  the browser tab session, not a count of every replay or unique children.
- story_adventure_start is an explicit start OR resume action. Do not divide
  event totals and call that a per-run completion rate.
- story_adventure_complete now observes each new ending, with current play/watch
  mode. It is participation evidence, not learning mastery or unique families.
- Account founder story/profile counts and distinct-day repeats are a separate
  source; guest story history is device-local. An imported report is not a fresh
  account play. Queue emission is not proof that GA4 received the event.

Two tests fail on the old effect and pass after the fix. The public mobile
browser check verifies two watch endings, a saved-ending reload, a paused and
resumed play ending, current event modes and the unchanged first report through
the real gtag queue. External analytics/voice/APIs are blocked, so these checks
cannot contaminate production analytics. All 714 unit tests and production build
pass. Published source `9d872a8` on the existing feature branch to
https://a9acd2eb.bloom-juniors.pages.dev / https://bloomjuniors.com/.
The same event/replay/reload check passes against production with service workers
also blocked, confirming the actual client gtag queue without sending GA data.
Live story/stage/Bumi and account bundles match the tested build; guest entry,
fixture exclusion and mobile ending/account/free-activity links, reload/replay
and fit pass. This establishes emitted events, not GA4 delivery or real uptake.

Actual GA4 totals remain unread. Integration discovery found Supermetrics
Marketing Agent supports GA4 but it is not installed/connected; one suggestion
was made. No connection was confirmed. Browser inventory reports the access host
unavailable; both returned Edge windows are minimized and cannot be read by the
current interface even after documented app launch. No browser login or access
change was attempted. No live family record, campaign or email was used. Reading
real acquisition/completion/return evidence still requires a working report
connection. Do not substitute test passes or event counts for proven success.

## Story direction and Bumi's acting - 2026-12-02

The founder's explicit **Animation** answer now has a child-visible implementation
in the existing eight-scene story. The opening moves toward the giant shadow;
the second shot reveals the small paper rabbit. Prediction, torch experiments
and explanation retain one wide camera position, so camera movement cannot
masquerade as a size change during the child's comparison. The paper stays fixed.
Bumi leans and looks toward the relevant part of the stage, faces the child for
the prediction/ending, celebrates the enlarged shadow, nods when it shrinks and
waves when the child switches off the torch. Reactions happen once at the tested
state change, rather than restarting on every slider pixel.

The shared rig's point gesture previously reused its folded thinking arm. It now
extends a full-length arm toward the scene; thinking remains separate. A new
unit test checks direction, full arm length, neutral endpoints and reduced-motion
stability. Existing preview cards retain a wide camera and the rig's gentle idle
motion, with its existing offscreen/hidden pause handling.

Camera and actor blocking use native transform animation, 650ms with the existing
strong ease-in-out curve. Interruption commits the current picture before
cancelling; Pause and hiding the tab freeze the camera and articulated Bumi.
The rig now accepts optional parent pause ownership; other callers keep their
existing visibility handling. Reduced motion uses the final shot and expression
without the camera move. The narrative, physics model, first report, rewards and
start/completion measurement are retained; no new asset service or dependency.

712 unit tests pass. The new browser check passes full play, controlled narration
watch/replay, child action reactions, fixed-paper geometry, keyboard torch,
mid-transition pause/resume and hidden-tab freeze, and reduced motion at
320/390/1366px. Existing mobile/voice-failure/resume checks pass at
320/360/390/1366px. Mobile and desktop opening/reveal screenshots were inspected.
Synthetic guest storage and controlled/blocked voice are used, with external APIs
blocked. Production configuration preflight passes without reading family rows.
Production build passes. Published source `f82b877` on the existing feature
branch to https://c7b41341.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live story, stage, Bumi and production account bundles exactly match the tested
build. Guest entry and fixture exclusion pass. The new full play/animation check
also passes on production at 320/390/1366px, including reactions, camera/Bumi
freeze, keyboard torch and reduced motion. Production voice is blocked in this
check; automatic watch replay was verified locally with controlled narration,
not with live production audio. Public mobile ending/account/free-activity links,
reload/replay and fit pass. The existing full story regression also passes local
play/watch, stale callbacks, guest import without scores/books, library routing
and parent PIN recap. No real family/account/email was used.

This is a richer presentation of one story, not a claim of feature-film animation
or proven child appeal. Physical-device timing/audio and actual return-use gains
remain unverified. Existing story start/completion and distinct-day repeat-use
reporting can observe future account activity; no new family outcomes were read.

## Maths demonstrations keep the child's visible time - 2026-12-02

Number World now uses the existing visibility scheduler for question narration,
feedback and the counting reveal. Flash Count pauses both its 1.5-second look
and its feedback while hidden; shared matching pauses a missed-pair indication.
Number World cancels pending work when changing activities or leaving. Narration
callbacks also check activity identity, so an old sentence cannot advance a new
activity. Existing rewards and first-try/support scoring are preserved.

Flash Count's random placement could exhaust its attempts with fewer objects
than the expected answer. A separated six-place fallback now guarantees the
requested count. Answer choices sample without replacement from the existing
nearby range instead of an unbounded retry loop. Three tests cover constant
extreme RNG and repeated varied rounds, verifying object count, separation and
three valid distinct answer choices. No dependency or data migration is added.

Founder answered the outstanding Arya preference question: **Animation**.
This strengthens the next product priority: improve character acting and scene
progression within the existing Bumi adventure. It is a family observation,
not proven market-wide demand or a measured retention gain. See the updated
product reassessment. Do not let remaining legacy timer audits displace this
substantial child-visible work. Star Catch is not fixed by this maths change.

711 unit tests and the production build pass. Public production account
configuration preflight passes without reading family rows. The mobile browser
regression passes using synthetic local progress, controlled speech and blocked external
APIs. It checks hidden/resumed maths feedback and Flash Count, a full eight-round
flash result, matching retry feedback, late voice callbacks and activity exit.
Physical-device background/audio behaviour and child retention remain unverified.
Published source `2dfd35b` on the existing feature branch to
https://dbeb8afa.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Number World/shared matching and account bundles exactly match the tested
build. Public guest entry and fixture exclusion pass. Public mobile story ending,
account/free-activity links, reload/replay and fit pass with voice blocked and no
real account created. No family data or email/campaign was used. Goal remains
active; shipping this reliability fix does not establish learning or retention
improvement.

## Phonics background/resume and feedback ownership - 2026-12-02

The new real-router browser check reproduced Sound Pop advancing from round one
while document.hidden was true. Its raw feedback and blend/defer timers now use
the existing visibility scheduler, which preserves remaining visible delay.
The shared narration helper accepts this scheduler plus an owner-active guard;
the existing array/Set timer-bucket path is retained for other callers. Even an
onEnd callback after the minimum elapsed passes through the paused scheduler.
An explicit Back action cancels queued work before navigating, and layout cleanup
invalidates the owner before passive speech cleanup on unmount. Scheduled
callbacks and late voice endings cannot act after that invalidation.

No new timer implementation or dependency was introduced. Existing minimum and
safety delays remain; interrupted/missing narration uses the remaining visible
fallback delay after return rather than auto-advancing while hidden. This does
not promise uninterrupted physical-device audio. Other legacy callers have not
been migrated to visibility scheduling by this change.

708 unit tests pass, including five new helper tests for legacy compatibility,
paused minimum/fallback timing, voice completion while hidden after the minimum,
late completion after exit and once-only advancement. The new synthetic mobile
router check fails on the old code and passes after the fix for Sound Pop and
Sound Buttons background/resume plus exit without rewards. Controlled speech
callbacks and synthetic visibility are used, with cloud/APIs blocked. The full
retry/report regression and production build pass, as does the production public
account configuration check. Published source `9452608` on the existing feature
branch to https://91cf6a2c.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Sound Pop/Parent Zone, entry/account/guest modules and service worker match
the tested build; fixtures remain excluded. Public mobile story ending,
account/free-activity links, reload/replay and fit pass. No real account/family
record or email/campaign was used. Positive signed-in production phonics play,
real-device
visibility/audio and child learning/retention gains remain unverified. Goal stays
active.

Next: inspect Number World, Star Catch and the other legacy narration callers'
actual visibility/exit handling before migrating them; the optional scheduler
does not automatically change those paths.

## Phonics retries stay playable and keep honest evidence - 2026-12-02

Sound Pop's Quick Tip close/backdrop path hid the tip after two mistakes but left
the selected wrong answer locked, so every answer button stayed disabled. Both
dismissal and Try Again now clear the same selection/feedback lock while keeping
the fact that this question needed a retry. The shared tip close button now has
an accessible name and a 44px target.

Sound Pop and Sound Buttons previously counted eventually correct retries as
first-try answers. A per-round mistake flag now survives the hint reset, and
completion records firstTryCorrect, supportedCorrect and completedCorrect through
the existing scoring/logging path. Stars retain their existing reward rules.
Repeated submissions are guarded, and struggles are recorded once per missed
question rather than once per tap. Blending struggles identify the practised
word, not an invented diagnosis of a particular phoneme. Parent history shows
first-try and supported choices; this guided activity does not prove independent
word decoding. Unknown assistance in historical sessions cannot be reconstructed
and old saved records/rewards are preserved.

703 unit tests and production build pass. Three new tests execute the actual
choice, blending, hint reset and new-round handlers, including duplicate picks
and a retry after two wrong choices. The real-router synthetic browser check
passes ten Sound Pop rounds with tip dismissal, six blending choices with a
retry, saved evidence/stars and the parent recap. Speech uses controlled ended
callbacks and cloud APIs are blocked; no real child/account/email was used.
Published source `7afbb01` on the existing feature branch to
https://b4e5b284.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Sound Pop/Parent Zone, entry/account/guest modules and service worker match
the tested build; fixtures remain excluded. Public mobile story ending,
account/free-activity links, reload/replay and fit pass. Positive signed-in
production phonics play, physical-device narration, actual learning and retention
gains remain unverified. Goal remains active.

Next child-flow audit: Sound Pop still uses raw wall-clock feedback/defer timers;
verify background/resume and exit cancellation before changing that shared
narration helper. This release fixes retry state and evidence, not visibility.

## Solid-shape teaching illustrations - 2026-12-02

Shape World used flat emoji substitutes for solids, including a coloured square
for the cube and a triangle for the pyramid. Original inline SVG illustrations
now show all six solids consistently in learning cards, quiz pictures/header,
tower choices and selected-shape previews. Distinct faces/shading and hidden
base edges convey depth. This is a drawing of a solid, not a manipulable 3D model
or physics simulation. No external artwork, asset request or dependency added.

Removed the repeated wobble/pulse of learning/quiz pictures so children can
inspect them. Existing selection/transition feedback remains. Learning selectors
now have 44px targets, accessible names and selected-state semantics. Quiz
identification images describe geometric features rather than naming the
answer; decorative duplicates stay out of screen-reader output. Removed obsolete
emoji data/text. Cuboid wording acknowledges rectangular faces without implying
squares are not rectangles, and the pictured pyramid is explicitly square-based;
its everyday example no longer incorrectly calls a party hat a pyramid.

700 unit tests pass. The new real-component browser check covers all six distinct
drawings, keyboard selection, 44px hit targets, identification text alternatives,
the complete tower choices, stable normal-motion quiz image, reduced-motion
learning views and 320/390/1366px fit. Screenshots of all solids and the tower
were inspected locally in tmp/. The full actual-router retry/parent-report
regression and production build pass. No rewards or progress schema changed. Child
understanding and retention gains remain unverified; goal remains active.
Published source `f673b15` on the existing feature branch to
https://489ccd7a.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Shape World/Parent Zone, entry/account/guest modules and service worker
match the tested build, with fixtures excluded. Public mobile story ending,
account/free-activity links, reload/replay and fit pass on retry after an initial
30-second navigation timeout; the same deployed artifacts were retained.
Positive signed-in production
shape play remains unverified; component and real-router checks use local
synthetic progress. No family records, email or campaign was used.

## Observed repeat use of the animated story - 2026-12-02

Audit confirmed that the founder screen deliberately separates lifetime story
completion from legacy session activation. That definition remains unchanged.
The missing evidence was actual later story starts/endings: the story's first
report is intentionally preserved on replay and cannot describe repeat use.

The shared story reducer now records shadow_story_started on an explicit
play/resume gesture and shadow_story_completed when a run first reaches its
ending. Replay alone, invalid/stale moves, repeated Next after completion and
copying guest progress do not manufacture these observations. Events contain
episode ID, mode and timestamps through the existing bounded telemetry helper,
with no child name or prediction. They merge through existing cloud telemetry.
Rewards, scored sessions, first completion and books-read counts are unchanged.

The founder story section adds profiles playing/resuming, finishing, playing on
two or more days and finishing on two or more days within the selected chart
range. Repeated same-day gestures are deduplicated in these day counts; grouping
uses the report timezone and event timestamps. Existing lifetime/imported counts
remain separate. These are observed participation counts, not D1/D7 rates,
learning accuracy or reconstructed historical retention. Only the latest 120
shared events per profile are retained, so old observations can expire.
Device-only guest telemetry is not persisted/imported as account observations.

700 unit tests and production build pass. Tests cover two-day replay, unchanged
first report/rewards, merge, same-day deduplication, incomplete/stale actions,
legacy/import exclusions, timezone boundaries, range and episode identity. The
synthetic founder browser check passes count labels and mobile/desktop layout.
The broader actual-story browser check passes, including saved account events
and confirming import creates none. Its voice mock now hooks
the loaded controller instead of importing a potentially different Vite module
version, and waits for lazy loading after reload. The blocked real-voice failure
path, narration-ended progression, manual play, replay/reload, explicit import,
parent recap, reduced motion and narrow layout pass. Published source `8ad8a22`
on the existing feature branch to https://a91c236d.bloom-juniors.pages.dev /
https://bloomjuniors.com/. Live story/founder, entry/account/guest modules and
service worker match the tested build; fixtures remain excluded. Anonymous
founder-report access returns 401. Live story checks pass at 320/360/390/1366px,
including first-screen choices, owned voice failure/manual continuation, saved
scene resume and toast fit/dismissal. Voice is intentionally blocked. No real
family report or email/campaign was accessed. Positive signed-in production
repeat-use counts remain unverified; this release enables future observation.
Fresh authenticated family outcomes and physical-device audio remain unverified.
Goal remains active.

## Shape World retry evidence and clear tower task - 2026-12-02

The tower task asked only for a flat bottom while rejecting cones/pyramids with
flat bases. It now explicitly asks for upright shapes with flat bottoms and flat
tops to support the next block; hints and the ending use the same rule. This is
Bloom's task design, informed by Oak National Academy's distinction between
standing on a flat face and rolling on a curved surface:
https://www.thenational.academy/teachers/programmes/maths-primary-ks1/units/recognise-compose-decompose-and-manipulate-2d-and-3d-shapes/lessons/identify-2d-shapes-within-3d-shapes
No lesson artwork or text was copied.

Tower completion remains two stars, but represents one combined decision, not
three fabricated independent trials. A successful retry records supported
completion with zero first-try credit. A ref guard prevents duplicate rewards;
new visits reset attempts. The quiz already counted first-try answers correctly;
it now preserves supported/completed evidence too and celebrates exploration
rather than claiming expertise after a fully supported run. Parent history
displays the same independent/support distinction used for Number World.
Changing modes or leaving also cancels pending quiz feedback and late awards.
Historical shape sessions are preserved; their unknown prior assistance cannot
be reconstructed from old records.

696 unit tests and production build pass. Four new tests execute actual tower,
quiz and mode/exit handlers, covering empty/duplicate checks, retries, fresh
visits, first-try versus supported evidence and cancelled feedback. The synthetic
mobile real-router check passes tower retry/reward, a full nine-question quiz
with one supported answer, saved parent recap, and cancelling the pending final
quiz result before returning to the menu. Speech/cloud are mocked. The initial
verifier assumed six rounds; it now reads the displayed question count.
Published source `a765162` on the existing feature branch to
https://8b3d31be.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live Shape World, Parent Zone, entry/account/guest modules and service worker
match the tested build; fixtures remain excluded. Public mobile story ending,
account/free-activity links, reload/replay and fit pass. No real family record,
email or campaign was used. Positive signed-in production shape play and
physical-device behaviour remain unverified. First-try evidence cannot prove
that no adult helped. No actual learning gain or retention improvement is
established.
Goal remains active.

## Coding-maze route cancellation and visibility - 2026-12-02

Puzzle Quest's asynchronous runner used an uncancelled timeout, checked its
boolean only before waiting and had no unmount cleanup. A queued move could
continue after leaving, including late narration or a last-move reward. Runs
now have an identity checked after each wait, reject duplicate Go immediately,
and cancel on Back, reset, level/start changes and unmount. The existing shared
visibility timers pause the remaining move delay while hidden and resume it
when visible. Direction and Back buttons now have explicit accessible names.
Maze geometry, content, ordinary completion rewards and retry flow are retained.

692 unit tests pass. Five new tests execute the actual component's hooks and
handlers: normal/duplicate Go, Back and unmount racing with an already-dequeued
last move, a stale runner versus a fresh run, and collision/incomplete retries.
The synthetic mobile browser journey through the real home/library/router
confirms exit cannot award later and a hidden route pauses, resumes and rewards
once. Speech and cloud access are mocked; this is not physical-device or child
engagement evidence. Production build passes. Published source `f45a969` on the
existing feature branch to https://9e67163d.bloom-juniors.pages.dev /
https://bloomjuniors.com/. Live maze, entry, account and guest bundles match the
tested build, including service worker; fixtures remain excluded. Public mobile
story ending, account/free-activity links, reload/replay and fit pass. No real
account or campaign was used. Positive signed-in production maze interaction
and physical-device visibility behaviour remain unverified. Goal remains active;
no retention improvement has been established.

## Movement timers are participation, not correct answers - 2026-12-02

The follow-on reward audit found Fun Exercise storing each timer sequence as a
correct answer. It now records exerciseSequencesPlayed with the same one-star
single-sequence and five-star full-sequence rewards. The existing distinct-
sequence completion guard remains. App logging keeps this metadata and omits
answer scores. The shared unscored-module guard also covers legacy exercise
records in parent, teacher, termly, adaptive and personalised-story readers;
cached email module scores are suppressed. Parent history explicitly calls it
movement activity with no answer accuracy measured. Raw history is preserved.

687 unit tests pass, including single/full rewards, actual App callback logging
with forged scores, and legacy parent/teacher/email report behaviour. The actual
home/story/Parent Zone browser check also seeds old exercise mastery and confirms
it produces no mastery card or 100% claim. Production build passes. This does not
verify physical movement, motor skill, child learning or retention. The junior
movement path already awards participation without answer accuracy and was not
changed. Published source `0d53672` on the existing feature branch to
https://3f112eea.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/guest assets and service worker match the tested build;
fixtures remain excluded. Public mobile story ending, account/free-activity
links, reload, replay and fit pass with voice blocked and no account created.
No real email or campaign was sent. Goal remains active.

## Story participation without invented reading accuracy - 2026-12-02

The older Story Room library awarded a correct answer for every page viewed.
Finishing now saves story identity, pages viewed and phonics discoveries, keeps
the three participation stars and activity history, and omits answer scores.
The shared accuracy/adaptive guards also ignore legacy story scores. Parent
summaries, learning-journey cards, personalised skill recommendations, teacher
and termly reports, and weekly email rendering exclude those false scores.
Historical records and rewards are preserved; old raw mastery is not deleted.
Repeat labels say "Explored" rather than claiming independent reading.

685 unit tests pass, including actual completion-callback execution, forged
answer-field rejection, legacy report/recommendation handling and teacher
aggregates. A synthetic browser journey through the real home, story library,
completion, saved progress and Parent Zone passes. Production build and public
cloud configuration checks pass. The main animated story remains prominently
accessible from home; this correction concerns the older story library.

Pages viewed and completion are participation evidence, not proof of reading,
understanding or retention. Fresh family outcomes and positive authenticated
founder production reporting remain unverified. No real email or campaign was
sent during verification. Published source `72ddb3f` on the existing feature
branch to https://4eddddac.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/guest assets and service worker match the tested build;
fixtures remain excluded. Public mobile story ending, account/free-activity
links, reload and replay pass. Local mobile story checks cover 320/360/390/1366px
and narration failure/resume; report sign-in/restoration/retry checks pass with
mocked email delivery. Real family behaviour and physical-device audio were
not exercised by these checks. Goal remains active.

## Complete paged founder source reads - 2026-12-02

Founder reporting and manual campaign review now share paginated source reads.
Tables use their actual unique keys, exact Content-Range totals and keyset cursors;
Auth users use explicit page numbers and X-Total-Count. Smaller server page caps
do not imply the end of a result. Malformed JSON/metadata, changing totals,
duplicate identities or non-advancing pages reject the read rather than becoming
empty or partial totals. The same complete-read gate precedes any campaign send.

A shared 20-page source budget plus one founder authentication and eight bounded
campaign sends (three direct external calls each) stays at most 45 direct external
requests. Redirects are rejected and source calls time out after eight seconds.
Failed snapshots stop sibling readers from issuing further requests. Reports
show a clear incomplete-snapshot error and hide prior totals, with Retry. This
budget can explicitly reject larger populations; it does not silently truncate
them. Server-side aggregation is the upgrade path. Paged sources are separate
reads, not one cross-table database transaction; existing saved activity history
can still be incomplete independently of source pagination.

681 unit tests pass. A 1,605-family integration fixture with a 333-row server cap
reads all 20 pages, including completed activity after row 1,000. The campaign
fixture loads that whole audience before eight mocked sends and uses 45 external
calls. Exhausted/repeated pages produce no totals and no sends. Other tests cover
empty-but-confirmed data, malformed/missing metadata, changing counts, duplicate
Auth users, quoted identifiers and stripping unneeded Auth fields. The synthetic
browser check verifies incomplete-report hiding/retry alongside existing cohort
and campaign guards. Production build and public configuration checks pass.

The production parser rejected standalone quoted UUID scalars during zero-row
verification; cursors now use quoted logical expressions instead, which pass for
all three source tables. Exact headers/order also pass with public-key limit-zero
reads. No family rows, Auth-admin records or real campaign were accessed. Auth
pagination uses the current official GoTrue offset headers and installed SDK
contract; a positive authenticated production read remains unverified. Published
source `4713fc7` on the existing feature branch to
https://3104d44e.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/guest assets and service worker match the tested build;
fixtures remain excluded. Public mobile story ending/links/replay pass. Anonymous
founder report/campaign requests remain rejected before reads or sends. No live
family report or campaign was invoked. Goal remains active.

Next: fresh authorized founder/cohort evidence, then child-experience changes
guided by measured losses. Pagination correctness does not prove child activation,
delivery, retention gains or product-market fit.

## Manual reactivation delivery and progress safety - 2026-12-02

The shared report-reader audit exposed the old manual campaign's unversioned
whole-progress write and editable guardian recipient fallback. Candidate counts
now require a confirmed Auth email; sending re-verifies the current account
address and rejects deleted/unconfirmed accounts. The manual path uses the same
durable receipt/rolling reminder budget as daily mail (six distinct reminder
requests per account per 24 hours, shared across the two paths). A missing
provider ID or unavailable ledger never records success.

Campaign-state writes compare the original updated_at and require one returned
row. A concurrent learning award is preserved. Provider acceptance is counted
separately from saved delivery records, and the founder screen warns that an email
may already have arrived if recording failed. Retrying within receipt retention
avoids a second provider request. Receipt retention is 30 days; longer suppression
still depends on the saved campaign marker and is not a permanent sending ledger.

Confirmed batches are limited to eight families (29 direct external calls with
the current source reads), with the batch size stated in review/confirmation.
Later candidates remain available for another explicit review. Existing consent,
inactivity, test/school exclusions and manual confirmation remain required. Stored
child names are escaped in HTML and stripped of subject line breaks.

675 unit tests pass: recipient authority, fresh identity rejection, concurrent
learning edit, failed-write retry, provider receipt requirement, bounded batches,
name injection and prior auth/confirmation checks. The synthetic founder browser
check also verifies the provider-accepted/recording-failed warning without calling
the campaign endpoint. No real mail or family progress was read/changed. The
production build and zero-row version-filter/public-config checks pass. Published
source `fe139bd` on the existing feature branch to
https://4508af94.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/founder/guest bundles and service worker match; fixtures remain
excluded. Public story ending/links/replay pass. Anonymous campaign POST is
rejected before sending. Authenticated safety paths are tested with synthetic
records and a mocked provider, not a live-family campaign.

Next: complete/paginate founder source reads without expanding an unsafe campaign
path, and obtain fresh authorized usage evidence when browser access is available.
The Data API/default row window and first auth-user page limitation remains; it
has not been silently treated as solved. Inbox delivery and retention gains are
unproven. Goal remains active.

## Founder signup cohorts for release evaluation - 2026-12-02

The founder dashboard now has a separate family signup-date filter. The existing
7/30/90-day chart range did not limit lifetime activation/story/return aggregates.
With signupSince selected, all report inputs are scoped to login accounts created
on or after that local calendar date through today, using the selected timezone.
New profiles on old accounts, unknown signup dates and future signup dates do not
enter this cohort. Clearing restores the existing all-signup report. Imported
guest history is retained and described; this is not an app-version exposure
measure. Retention still uses the earliest saved activity and can predate signup
when history was imported; the filter does not redefine D1/D3/D7 eligibility.

The API validates the civil date before reading family tables and returns only
aggregates. An older in-flight result cannot replace a newer report. Reactivation
review/sending is disabled while the signup filter is active, including a handler
guard; the campaign endpoint's all-family audience has not changed.

669 unit tests pass, including filter ownership/timezone/unknown dates, unchanged
source data, retention eligibility and API validation/parameter forwarding. Browser
checks use synthetic auth and aggregate data: filter, chart range retention,
clear, stale StrictMode response, disabled campaign and mobile/desktop fit pass.
Existing founder story section review and production build pass. No live family
data was read or campaign sent. Published source `828ac76` on the existing feature
branch to https://d9dfb733.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/founder/guest bundles and service worker match the tested build;
fixtures remain excluded. Public mobile story ending/links/replay pass. Anonymous
filtered founder requests remain rejected. The signed-in filter is verified with
synthetic auth/data locally; real-family cohort figures remain unavailable.

The preceding operational check observed seven successful scheduler invocations
and zero runtime errors for 2026-12-02 15:29-17:29 UTC via Cloudflare aggregate
analytics. This proves execution in that window, not recipient delivery. Native
founder review was stopped by computer-use URL verification; it was not bypassed.
Fresh family usage remains unverified. Existing founder source reads are bounded
(Data API/default row window and first auth-user page); larger-cohort completeness
needs pagination before treating a large-population report as comprehensive.

Next: obtain a fresh authorized founder snapshot and evaluate new signup cohorts,
then use observed completion/return losses to select child-experience work.
No retention/product-market-fit claim follows from these releases. Goal active.

## Story choices within the first mobile screen - 2026-12-02

Reproduced both story choices falling below the first screen on a 360x640 phone:
the primary button began around y=662. The small-screen introduction now removes
repeated description/episode copy, compacts the heading/navigation and preserves
the illustrated theatre. Both choices fit without scrolling at 320x568, 360x640
and 390x844. The public banner still says free/no account; device-only saving is
explained in a footer, with the existing save-failure warning retained.

Also reproduced the shared voice toast extending beyond the right screen edge:
its motion transform overwrote the CSS centring transform. A separate constrained
wrapper now owns positioning. Its 48px dismiss control remains at least 44px
during the entrance scale animation and supports keyboard dismissal. Story scene
narration now owns its inline error through the shared controller's onError hook;
it no longer adds the duplicate floating message over Next. A broken inline
handler falls back to global feedback. Failed completion signals are preserved,
and a voice failure still cannot advance a watch scene automatically. Other
activities and the ending's home-idea voice retain shared error feedback.

666 unit tests pass. The browser verifier covers first-screen choices, failed
narration/manual continuation, saved-scene resume, centred toast, touch target,
keyboard dismissal and overflow at 320/360/390/1366px, including normal and reduced
motion. Mobile visual review and the existing story ending/handoff check pass.
Voice/analytics were intentionally blocked; this does not establish audio delivery
or improved real-child completion. The production build passes. Published source
`70e2544` on the existing feature branch to
https://f5cc9337.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/guest assets and service worker match the tested build; review
fixtures remain excluded. The public story ending/handoff/replay check passes.
The new mobile verifier also passes against production across all five viewport/
motion scenarios, with voice/analytics blocked and isolated guest storage.

Next: observe scheduled health without extra messages and gather fresh child
activation/completion/return evidence. These visible friction fixes are progress,
not proof of retention or product-market fit. Goal remains active.

## Durable email quotas and delivery receipts - 2026-12-02

Report and daily reminder email now share a server-side D1 ledger. An atomic
conditional insert reserves at most three distinct report requests and six daily
reminder requests per account in a rolling 24 hours, across children/devices.
The budgets are separate. Failed or uncertain provider attempts retain their
reservation; identical retries reuse it. Confirmed receipts avoid the provider
entirely, including after its 24-hour idempotency window. Uncertain requests stop
retrying after 23 hours rather than risking a duplicate after provider expiry.
Missing/unavailable storage fails closed; a provider acceptance without a saved
receipt does not return success. Existing push-only delivery remains independent.

The table stores hashed account IDs, hashed request keys, kind, timestamps and
provider message IDs; no child names, addresses or report content. Records older
than 30 days are cleaned in bounded batches when sending, not by a strict TTL.
Daily quota deferrals are counted separately and do not mark a reminder sent;
actual push failures still surface. Reports return 429 and Parent Zone explains
the limit while retaining access to saved progress. This is an account-level
control for these two endpoints, not a platform-wide spending limit or a quota
for all other email endpoints.

665 unit tests and the production build pass. Browser checks cover the mobile
limit message without a false success, restoration waiting and story-only report.
The real new D1 database passed 12 concurrent synthetic requests: exactly three
approved, with receipt retry avoiding the mocked provider. Synthetic rows were
removed; no real email/push was sent or family progress read/changed. Local SQLite
tests cover rolling expiry, account/kind isolation, receipt failures, uncertain
retry cutoff, missing storage and cleanup. The production Pages EMAIL_LEDGER
binding is attached, with all existing variables and preview settings retained.
Schema and database identity are in workers/email-ledger. Published source
`594307d` on the existing feature branch to
https://abd9393c.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account/guest assets and service worker match the tested build, with
review fixtures excluded. Public mobile story ending/links/replay pass, and both
email routes reject anonymous requests. The production ledger binding remains
configured after deployment. No authenticated live report/cron was invoked; the D1
concurrency check used the real database with a mocked provider, not inbox mail.

Next: observe scheduled-job health without sending extra messages, then return to
the child experience and fresh activation/completion/return evidence. Inbox and
physical-device delivery, population-wide abuse prevention and retention impact
remain unproven. Goal remains active.

## Bounded reminder scanning and visible job failures - 2026-12-02

The reminder endpoint now reads 20 ordered progress rows at a time and only their
related profiles/guardians. A composite account/profile keyset cursor advances
after the last examined row, including disabled, visited, school and failed
recipients. Each invocation attempts at most eight due profiles (at most 35 direct
external requests with both channels); database and push calls have timeouts.
It no longer silently stops at the Data API's default 1,000-row response window.

The existing 15-minute scheduler follows pages for up to 40 requests and starts no
new page after two minutes. It saves the last successful cursor in a dedicated
Worker KV binding, including when a later page fails, and resumes there next run.
HTTP errors, invalid/stalled responses and delivery failures reject the scheduled
job instead of disappearing in an unread fetch response. Logs contain aggregate
counts, not recipient IDs or email addresses. KV is eventually consistent and is
not a lock or sending quota; existing progress/provider safeguards remain needed.
Large cohorts may still have delayed reminders while the full scan cycles.

Tests scan 1,105 synthetic records, including a failed delivery and bounded page
boundaries, with no skipped records. Scheduler tests cover completion, stored
continuation, HTTP/JSON/stalled-cursor failures, delivery failures and time/request
bounds. Production accepts the ordered/quoted keyset and related-row filters in
zero-row public-key reads; this is parser/schema evidence, not a live family scan.
No manual live cron or message send is used for verification. All 658 unit tests,
the production build and Worker dry run pass. Published source `c68a1d2` at
https://3d078753.bloom-juniors.pages.dev / https://bloomjuniors.com/ and scheduler
version `c49b2c2d-e9f1-4d25-8bc3-b975843654ed`, retaining its 15-minute schedule
and existing secret. The new KV binding is attached. Live entry/account/guest
assets and service worker match; public story ending/links/replay pass and the
anonymous reminder request is rejected. A real scheduled batch has not been
observed, so deployed configuration is not proof of successful message delivery.

Next: durable per-account email quotas. Provider acceptance and synthetic batch
checks do not prove inbox delivery, physical-device behaviour or improved returns.
Goal remains active.

## Verified reminder recipients and truthful reports - 2026-12-02

Daily email resolves the current confirmed account address through server-side
Auth, with one lookup per account per invocation. Editable guardian email is no
longer a delivery authority. Unconfirmed, deleted or mismatched users and lookup
failures do not send. Push-only preferences work without email configuration.
Reminder-state writes compare the original `updated_at` and require a returned
row, preventing a stale reminder snapshot overwriting newer child progress.

Resend requests now require a returned message ID and carry deterministic keys:
daily per account/child/local date/recipient, reports per account/content. This
deduplicates identical provider retries for 24 hours; it is not a durable sending
quota. Daily recommendation time is anchored to the recipient's local date for
stable retry content. Reference: https://resend.com/docs/dashboard/emails/idempotency-keys

All three age apps wait for initial progress restoration before automatic email;
manual reports are also disabled while loading. Story-only reports describe the
saved mode and ending/scene without zero-score cards or fabricated sessions.
Empty recent activity sends no automatic report. Cached clients requesting the
old inactivity nudge get an explicit skipped response; that endpoint sends none.

651 unit tests and the production build pass. Browser checks use synthetic auth,
blocked external services and a delayed cloud restore, covering manual report
retry, waiting controls and a truthful automatic story-only report. Mobile email
rendering has no horizontal overflow. Provider acceptance, verified recipients,
conflicting writes, identical retry keys and push-only delivery have mocked tests;
no real email/push was sent. Production public configuration and a zero-row
timestamp-filter read pass; no live family record was changed.

Next: durable per-account sending quotas and a fair bounded reminder batch/queue.
The current batch is unbounded and reads the Data API's default row window;
external subrequests can exceed a free Worker's limit as the cohort grows. The
actual hosting plan has not been established. Provider acceptance is not inbox
receipt; physical-device delivery and fresh activation/return remain unproven.
Published source `e878bdc` to the existing feature branch and
https://1d559b71.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live entry/account bundles, guest assets and service worker match the tested
build after propagation; public mobile story ending/links/replay pass and test
fixtures remain excluded. Goal remains active.

## Recipient-bound return links - 2026-12-02

Reproduced a target link for child A being accepted by active child B. New
personalized recommendation links carry an opaque `profile` ID (not a name),
including daily email, push, test-push and the existing reactivation builder.
The signed-in root router checks only its own account profile list before mounting
an age app. A different intended child requires an explicit Continue choice;
unknown/deleted/unavailable or wrong-age recipients stay out of child activities.
There is a normal-home exit and an account-switch option; logging out preserves
the request for a later sign-in. No profile metadata is fetched by URL-supplied ID.

Older links without a child binding always ask who they are for, even if only one
cached profile is currently loaded. Choices are limited to profiles whose age
supports the activity. Classroom links never switch pupils; cancellation reloads
the normal app with the existing active pupil retained, so normal classroom gates
still apply. Target/profile fields are removed only after the matching age app
commits; campaign attribution stays available. This also fixes URL mutation in
state initializers, which lost the target under React StrictMode replay.

The main analytics bootstrap overrides page/referrer URLs with copies that omit
the profile parameter and URL fragment. It leaves the actual URL intact for
routing and preserves campaign fields. Reference for these standard fields:
https://developers.google.com/analytics/devguides/collection/ga4/reference/config
This verifies the configured bootstrap values, not a third-party analytics audit.

642 unit tests, production build and mobile visual review pass. The actual root
router browser check runs in StrictMode with synthetic auth/profile lists and
blocked APIs: no wrong-child mount, refresh before choice, own-child selection,
other account, legacy choice, active match, wrong-age rejection, all three age
apps, and classroom no-switch. Existing account-cache isolation was verified in
earlier releases. No real accounts or reminder messages were created/sent.
Published source `a2bf773` to the existing feature branch and
https://8b977e42.bloom-juniors.pages.dev / https://bloomjuniors.com/. Live entry,
account bundle, guest assets and service worker match the tested build; review
fixtures remain excluded. The live public story ending/parent links/replay pass.
Production cloud settings and zero-row database access passed. Signed-in routing
is covered locally with mocked auth; no live family record was touched. Goal
remains active.

Next: daily/automatic email reminder recipient validation, durable sending quota
and retry idempotency, plus inactivity copy based on incomplete hydration or a
story-only visit. Physical-device delivery and fresh family activation/return
uptake remain unproven; these fixes are not evidence of product-market fit.

## Story-aware return invitation and separate reminder consent - 2026-12-02

A valid saved story completion now qualifies for the existing grown-up return
setup, including a first completion retained through replay/import. An unfinished
story does not qualify. The legacy `hasCompletedFirstMission`/session activation
definition is unchanged: listening is not converted into answers, stars or a
scored learning session. Classroom and prior-dismissal exclusions remain.

For Little Stars, a recent unfinished story reminder points to its saved scene;
after completion it can suggest the related Change a shadow lab. Existing active
Foundation Season work keeps priority; newer scored sessions, another unfinished
discovery or a completed shadow lab prevent a stale story follow-up. The shadow
lab is now an explicitly allowed early-age return target; the real router consumes
and opens that link. Email bodies use the actual escaped recommendation instead
of a generic promise of new content.

Phone notification setup no longer silently enables email. Prior explicit email
consent is retained when adding a phone. Empty/invalid reminder times disable
both choices. A thrown PIN check clears busy state and supports retry. The dialog
focuses its heading, contains Tab/Shift-Tab, supports Escape/dismissal, restores
focus and hides away from home. Copy describes an optional next visit and recurring
email preferences rather than promising a new clue tomorrow.

The full router test also exposed a repeated Next scene click failure with the
pointer left on the control. Observed hover translation was the cause; story
button hover now changes colour without moving the target, including reduced
motion. Returning from the story also exposed the old screen's scroll position
being retained; early-age navigation now starts the destination at the top.
Real story completion -> home -> parent invitation passes without adding
a session. 637 unit tests, production build, full story/return browser flow and
mobile visual verification pass. Published source `9a5aeef` to the existing
feature branch and https://d8f95aa4.bloom-juniors.pages.dev /
https://bloomjuniors.com/. Live entry/account bundle, guest assets and service
worker match the tested build; review fixtures remain excluded. The live public
story ending, account/free links and replay also pass. Production public settings
and zero-row read passed. Tests use synthetic profiles, blocked voice/API
requests and mocked push subscription; no notifications/emails were sent. Real
signed-in delivery is not claimed by the live public check.

Next: audit return links in a multi-child account (the target currently has no
recipient profile binding), while retaining age and account ownership gates.
Physical-device delivery, fresh family return uptake, email sending quotas/retry
idempotency and premature inactivity copy remain unverified/follow-ups. Goal
stays active; shipping this is not proof of retention improvement.

## Public story handoff and safe guest import - 2026-12-02

Reviewed the current first-visit home/story at mobile size. The public story had
no parent-account handoff at its ending, although its guest record was already
supported by the importer. It now shows the existing parent save/continue card
only at the completed ending, with same-browser/explicit Keep guidance and other
free activities. Replay hides the grown-up card. Other sample endings now link
back to Bumi's story through the shared free-activity list. Existing sample
account/next-click tracking applies to the story too; no new vendor or signup
requirement was added to playback.

Before releasing, reproduced a related loss: rejecting the profile's local write
still removed the free-story original (`guestRetained:false`,
`profileImported:false`). Import now waits for a confirmed profile copy in device
storage before clearing originals or showing Saved. A failed copy keeps the
offer/original and gives an explicit retry state. Cleanup is limited to the
imported snapshot; changed or newly started samples are retained. This confirms a
device copy, not successful cloud backup. Classroom behavior remains excluded.

634 unit tests and production build passed. Expanded browser checks cover the
story's real ending, handoff/replay, explicit Keep, first-report preservation,
no invented scores/books, PIN recap and import storage-failure/retry. The public
handoff has a separate fixture-free verifier for live checks. Voice is mocked or
blocked in these checks; no parent accounts, emails or family records were
created. Published source `cddb4ab` to the existing feature branch and
https://c9d8929c.bloom-juniors.pages.dev / https://bloomjuniors.com/. The live
public mobile ending/account/free-activity links, reload and replay passed.
After propagation, entry/account bundle, guest assets and service worker match
the tested build; review fixtures are absent. Existing public cloud settings and
zero-row database check passed. Release hash assertions now identify the asset
when an edge has not yet propagated, rather than reporting only two hashes.

Still unproven: physical-device audio, new-family activation and return uptake.
Next inspect whether first-mission return setup should recognize standalone story
completion reports (its eligibility currently uses sessions only), while keeping
listening separate from assessment evidence. Email sending quota/idempotency and
premature inactivity copy remain follow-ups. The goal stays active.

## Profile deletion ordering and offline retry - 2026-12-02

Reproduced a delayed creation upsert restoring a cloud child after its deletion.
Profile writes are now serialized per owner/child. Deletion waits for existing
writes; cancelled creation stops retrying and cannot return an ID for navigation.
A late save also checks deletion after its write and cleans up if its original
hook was replaced. Cloud deletion requires the expected signed-in owner rather
than silently succeeding without a session.

An owner-scoped device record retains deleted IDs (without names), with a pending
flag for cloud retry. Both cached and cloud lists filter these IDs, including old
snapshots after deletion succeeds. Pending deletes retry on authenticated profile
restore. Successful deletion clears local progress and its unsent backup outbox.
If the device cannot persist the request, the profile is kept and confirmation
stays open; it is not presented as deleted. Offline cloud deletion is explicitly
reported as pending, with reconnect/sign-in retry guidance.

633 unit tests, production build, existing account-cache browser verification and
new `verify-profile-deletion.mjs` passed. The latter runs the actual hook in React
StrictMode against synthetic cloud boundaries: delayed creation, stale list,
local backup cleanup, offline failure and reload retry. No real family records
were deleted. Source `951d64b` was pushed to the existing feature branch and
published at https://851c6039.bloom-juniors.pages.dev and https://bloomjuniors.com/.
After custom-domain propagation, live entry/account bundle, guest assets and
service worker matched the tested build; review fixtures were excluded. Existing
production cloud settings/zero-row read passed.

These deletion records are device-local; this does not prove protection against
a write from an older app on another device. No database schema/RLS changes were
made. The product success/retention goal remains active. Next product audit:
first-visit story/learning completion path and its return invitation, using the
existing reassessment and historical aggregate drop-off evidence. Email quota,
provider retry idempotency and premature inactivity copy remain follow-ups.

## Email report authorization and delivery truth - 2026-12-02

The weekly-digest endpoint previously allowed unsigned requests to arbitrary
recipients and returned HTTP 202 for missing email configuration; clients treated
any 2xx as success and marked automatic reports sent before the request finished.
It now reuses the existing server auth check, requires a confirmed account email,
and restricts recipients to that server-verified address. No user metadata is used
for authorization. Payload size, strings, numeric statistics, module arrays and
CSS colours are validated; the remaining raw emoji interpolation is escaped.
Missing settings, outages, malformed provider responses and rejected delivery
return failure without exposing provider details. Responses are not cached.

The client supplies the session bearer token and requires `ok: true`. One shared
automatic sender replaces three copies; concurrent mounts are deduplicated in
the tab, and only accepted sends advance the seven-day timestamp. Failed sends
remain retryable. Parent Zone shows the account recipient, removes arbitrary
address entry, disables sending/weekly opt-in for signed-out local profiles, and
labels the weekly toggle for assistive technology.

628 unit tests and the production build passed. `verify-email-reports.mjs`
passed mobile signed-out state, account recipient, bearer authorization,
skipped-response error, retry and success. Server/email boundaries are mocked;
no live emails were sent. Published source `43dcdd8` to the existing feature
branch and https://aba85b54.bloom-juniors.pages.dev / https://bloomjuniors.com/.
Live unsigned POST with no recipient was rejected with HTTP 401. Live entry,
account bundle, guest assets and service worker match the tested build; review
fixtures are absent. Production cloud configuration/zero-row read passed.
This is not an email deliverability claim. No database schema or auth settings
changed. Old cached clients must update to supply authorization.

Profile deletion during an in-flight creation write is corrected above. The digest endpoint
still needs a durable per-account sending quota and provider retry idempotency;
the tab-level duplicate guard is not a cross-device quota. Automatic inactivity
copy also assumes a visit history that may not yet have finished cloud restore.

## Game Arena evidence correction - 2026-12-02

Reproduced Quest Dash advancing two questions from two collisions in one frame
while awarding points once. Its collision step is now pure, takes one hit per
frame, clears old answers on a correct catch and gives a short damage cooldown.
React state updaters no longer run collision side effects. Sky Tower/Word Builder
show penalties in their points immediately.

Game completion now has a separate KS2 callback: game points, at most three stars
and 30 XP, no answer counts or adaptive-learning trials. Parent Stats, learning
map, progress story and weekly digest exclude games (including legacy sessions)
from answer accuracy. Existing rewards/history are retained. Unscored sessions
show no score rather than fabricated zero accuracy. Digest template is tested
locally; no email was sent.

622 unit tests and production build passed. `scripts/verify-game-arena.mjs`
passed mobile penalties, completion fields, reward bounds, replay/menu and
PIN-gated legacy parent reports. Source `da0596e` is pushed to the existing
feature branch and published at https://cef30196.bloom-juniors.pages.dev and
https://bloomjuniors.com/. Live entry/account bundle, guest assets and service
worker match the tested build; local review fixtures are absent. Production
cloud configuration/zero-row read passed. Physical-device play and changes in
family retention remain unverified; goal stays active.

Weekly-digest authorization and validation are now corrected above. Test profile
deletion during an in-flight creation write next. No outbound messages are
authorized by this audit.

## Live aggregate review and break/update fixes - 2026-12-02

Account isolation release is live: source `221247e` pushed to the existing feature
branch; deployment https://5e23b03d.bloom-juniors.pages.dev and custom domain
https://bloomjuniors.com/. Production cloud settings and live account chunk
matched the built artifact; zero-row database read passed. Actual guest story
voice returned HTTP 200 and advanced to scene two. 616 unit tests passed.

The native Edge browser had an existing approved founder session. Read the
aggregate dashboard at `/founder`; no credentials were entered, family identifiers
exported, emails sent or reactivation button used. Its small historical cohort
shows material loss before the first completed activity and weak later returns.
The private numeric snapshot is local only:
`tmp/founder-aggregate-observation-20261202.md` (not source-controlled). Older
histories and adult testing can affect these numbers; they do not measure the
effect of today's new releases. Connected Supabase staging is still unrelated.

Observed stacked Time's Up and parent Break Time dialogs in an older open child
tab. Fixed `SessionTimer` to defer its own overlay when the parent supplies the
expiry handler. The real parent PIN lock remains, now a named dialog with heading
focus, disabled blank keypad cell and named delete key. Standalone timer copy
says Bloom was open, not that all elapsed time was learning.

Founder dashboard now mounts the existing app-update notice, previously available
only on public/parent pages. Updating remains an explicit grown-up action; no
automatic activity reload. `verify-break-and-updates.mjs` passes: one focused
break dialog, incorrect PIN stays locked, correct PIN resets, update/defer/failure
states. These UI fixes are published: source `c8f4cf1`, deployment
https://7f4ac0c1.bloom-juniors.pages.dev. 616 unit tests and the production build
passed. Live custom-domain entry/account bundle, guest assets and service worker
match the tested artifact; review fixtures remain excluded. Goal stays active.

Next concrete source audit target: `src/ks2/modules/GamesModule.jsx` sends arcade
points as `correct`/`total` to `KS2App.handleModuleDone`. A 150-point Quest Dash
finish can therefore become 150 correct answers/stars and adaptive trials. Keep
game points/rewards separate from learning evidence and update parent summaries.
Also check Quest Dash's collision loop: multiple hits in one frame can increment
question index more than once while using the same captured score, and side
effects run inside a React state updater. Reproduce these cases before changing.
These game-scoring changes are now implemented above. Profile deletion while a creation
write is still in flight also deserves an explicit cancellation/retry test.

## Account isolation follow-up - 2026-12-02

Ongoing audit reproduced a shared-cache defect: signing into a different account
whose cloud child list was empty could show the previous family's cached list.
The parent cache could also be paired with another account during a failed or
late restore. These fixes are published in `221247e` (release above).

- Child-list/active-child caches now use the authenticated account ID. Initial
  SDK session, sign-in/sign-out, same-account refocus and verified local offline
  unlock are handled separately. Prior accounts' caches and profile progress
  are retained. Unowned legacy device lists are retained but never silently
  attached/uploaded to a new account; existing cloud child lists rebuild the
  appropriate account cache on first online load.
- Cached parent details gain an owner ID after verified cloud restore, login or
  registration. Legacy parent email may bind only to a matching authenticated
  identity. Failed cloud reads cannot reuse another owner's parent details.
  A verified parent PIN can still open its own bound offline child cache.
- Late parent lookup results/errors and the old restore watchdog cannot undo
  a newer sign-in. Expected-owner checks on profile saves stop in-flight setup
  from transferring into a different account. Creation reservations are tied to
  both owner and profile; an old completion cannot activate a child or unlock
  a newer account's creation. Teacher setup explicitly restores its own session
  after persistence rather than depending on an earlier auth event.
- App entry recognizes the scoped cache keys and tolerates unavailable browser
  storage. Teacher UAT cache inspection follows the new keys and filters to its
  own synthetic pupil. No database migration or server authorization relaxation.
- Newly created, unconfirmed child profiles carry a local pending-save marker.
  They survive an older cloud snapshot and retry only for their original owner;
  successful saves clear the marker. Confirmed children missing from an
  authoritative cloud list are not recreated from stale caches. A failed retry
  keeps pending metadata instead of claiming success. This marker is not sent
  as a database column. Learning progress is not automatically deleted.
- Actual-hook browser checks pass: `verify-profile-cache.mjs`,
  `verify-parent-cache.mjs`, `verify-progress-restore.mjs`. All use synthetic
  accounts and mocked cloud boundaries; no real sign-in/signup or family record
  was used. Site-design/all age home checks also passed. 616 unit tests passed;
  the production-configured build and live verification passed (release above).

Prior reliability batch is live at https://678a512e.bloom-juniors.pages.dev;
source `f281971` pushed. Live account chunk matched the production-configured
build, public routes/backgrounds passed, actual story audio returned HTTP 200
and advanced to scene two. This supersedes its pending status below.

Next: check profile creation failures and unfinished setup recovery, and review
return/activation aggregates if real production access becomes available. Keep
the goal active; no claim that all app defects or product-market fit are solved.

## Ongoing success goal: reliability and measurement pass - 2026-12-02

Founder explicitly asked to keep working and fix the app toward success. An
active goal tracks that continuing work. Shipping a batch does not complete the
success goal, and no retention improvement has yet been demonstrated.

- Corrected production configuration is live at
  https://0dbecdf3.bloom-juniors.pages.dev and https://bloomjuniors.com/.
  Source safeguard commit `1533f55`. Live HTML/account chunk matched the restored
  production-configured build. Database zero-row read returned HTTP 200.
- Next reliability batch: `useProgress` now shows and durably saves actions while
  the initial cloud read is pending, replays them once against the loaded cloud
  state, and bounds the initial read wait to eight seconds. Late results or
  errors from a closed profile cannot reset play or notify a new profile.
- `useProfiles` rejects stale reads/retries after registration reset, sign-out
  or a newer sign-in. No profile deletion, account creation or schema change.
- Unfinished Bumi stories enter the same home resume choice as experiments, with
  the saved scene number. Next-activity selection respects a story played today.
- Founder dashboard now separately counts story starters/completions and the
  mode at first completion. Device-only guests are excluded until imported;
  legacy session activation remains separate. No scored sessions are invented.
  Retention footer definitions now match the existing open-based cohort logic.
- Verification: 596 unit tests passed; production-configured build passed;
  `verify-progress-restore.mjs` passed against the actual hook in StrictMode
  with a mocked, deliberately stalled cloud boundary. Story browser verification
  passed including home resume; founder metrics mobile/desktop checks passed on
  synthetic data. New review fixture is excluded from production rollup inputs.
- Reliability batch release pending; record its source/deployment after publish.

Next audit work: reproduce account switching to an account with no cloud child
profiles (the cache is shared); test profile creation/save failure recovery;
inspect production activation/return aggregates if authorized account access is
available. The connected Supabase plugin is a different staging project, so do
not query it as evidence of this app's usage. No emails or social posts authorized.

Still unverified: physical mobile audio, live cross-device account sync, analytics
receipt and real children's engagement. Keep these separate from synthetic tests.

## Production configuration correction - 2026-12-02

The ongoing audit found the first December enhancement build lacked frontend
Supabase configuration. Its public activity checks passed but were insufficient
for an authenticated release. Treat its cloud/auth status as a release defect.
The existing public settings are in ignored `.migration/production-build-env.json`;
the connected Supabase plugin lists a different staging project, not this app.
Never print or commit the saved settings. Production builds must load the
existing settings through their environment. `vite.config.js` now rejects a
production build missing either setting or carrying a private server key;
explicit `--mode test` remains available for offline review builds.
Two guard tests pass. Corrected bundle has the expected public settings, and a
zero-row read of the production database returned HTTP 200 without reading or
changing account data. Corrected deployment is live at
https://0dbecdf3.bloom-juniors.pages.dev; see the ongoing pass above.

## Whole-app enhancement release - 2026-12-02

Founder authorized improving the whole app and pushing/publishing it. He also
explicitly disliked the old background colour. This entry supersedes the
deployment, performance and guest-import status in the story entry below.

- New original meadow/sky backgrounds for Tiny Stars and Little Stars, a blue
  and teal explorer environment for Juniors, twilight stories and cooler parent
  surfaces. Reading cards remain light. PWA launch/browser colours match.
- Animated eight-scene Bumi story described below; guest story progress can now
  be offered for import into a child's account, preserving the first completion
  without inventing scores or books read.
- Equal-group counters and equal-part fraction models added to the junior home,
  fractions/times tables and Number World. Optional, untimed exploration, with
  narration and keyboard controls. Tiny Stars gains a tappable butterfly scene.
- Existing story library defaults to listening, with optional word exploration.
  Autoplay waits for narration completion and stops on voice failure. Shared
  speech callbacks now report failure. Timer pill no longer blocks story controls.
- All 43 confetti callers share reduced-motion handling. Nonreader voice control
  remains visible on small screens. Removed misleading fixed activity progress.
- Lazy account entry and heavy home/parent screens: entry JS about 9.3 kB before
  compression; App is a separate roughly 574 kB chunk. The old bundle-size warning
  is resolved. No new dependencies or database migration.
- TTS rejects lookalike origins. Included accumulated product improvements for
  early-age replays, junior content, mixing, free phonics/maths and guest import;
  unrelated marketing renders and local browser evidence are excluded from Git.
- Verification: 584 unit tests passed; production build passed. Browser checks
  passed: story, enhancement interactions, site design/all age homes, 16 older-age
  checks, early-age replays, mixing lab, guest import and production-build phonics. See
  `docs/APP_ENHANCEMENT_RELEASE_2026-12-02.md` for release status and limits.
- Published to https://bloomjuniors.com/ on 2026-12-02. App source commit
  `feac7cb` pushed to `feature/design-principles-20260911`; Cloudflare Pages
  production deployment https://bbfb7cc5.bloom-juniors.pages.dev (explicit
  production branch `main`; GitHub main was not overwritten).
- Live verification passed: entry JS, both world SVGs and manifest match the
  local build byte-for-byte; story/phonics metadata and entry, twilight colour,
  mobile homepage and real narration progression/pause. TTS returned HTTP 200.
  Local live screenshots: `tmp/live-release-story.png`, `tmp/live-release-home.png`.

Physical iPhone/Android audio, actual child response, analytics receipt and live
cross-device account synchronization remain unverified. Automated browser checks
use synthetic local profiles. Do not call this a demonstrated retention gain.

## Product reassessment and animated Bumi adventure — 2026-12-02

Founder explicitly rejected repeated feature-restraint advice and authorized a
fresh assessment, competitor research and substantial implementation. He sees
children responding to animation. This supersedes treating the earlier
three-night bedtime test below as a prerequisite for any product work.

- Evidence-based assessment and seven-product comparison:
  `docs/PRODUCT_REASSESSMENT_2026-12-02.md`. Official descriptions/support pages
  were researched for Khan Academy Kids, Duolingo ABC, Sago Mini World, Pok Pok,
  Toca Boca World, PBS Kids and Arya. No claim to have installed every competitor
  or established a unique market gap. No new retention cohort was reviewed.
- Implemented **Bumi and the Giant Shadow**: eight narrated, animated scenes,
  with Play the story and Watch & listen modes. Play mode gates a prediction
  and actual torch actions; watch mode advances on narration completion and
  performs its own actions. Pause/repeat/resume/replay, voice-failure fallback,
  reduced motion, mobile sticky stage, natural ending and optional shadow lab.
- `src/modules/StoryAdventure.jsx`, original vector stage
  `src/components/StoryShadowStage.jsx`, validated state/physical geometry in
  `src/utils/storyAdventure.js`. Existing Bumi rig and Ava narration reused.
- Story Room opens this experience, with its existing library still available.
  New prominent Little Stars home invitation and public homepage card; free
  `/play/story` route in `src/pages/PlayStory.jsx`, search metadata and sitemap.
  Generic arrival/reward furniture is skipped for Story Room so it does not
  cover the theatre. Existing story-library rewards remain handled by the app.
- Profile hydration and cloud merging preserve the first completion report
  while resuming the newest state. Parent recap distinguishes listening from
  play; My discoveries includes the completed story. No fabricated accuracy,
  stars or books-read count. Guest saving is browser-only and is not imported
  into accounts. No schema or new dependency.
- Verification: 580 unit tests pass; production build passes (existing main
  chunk/Browserslist warnings remain). Browser verifier:
  `scripts/verify-story-adventure.mjs`; deterministic voice callbacks exercise
  watch progression, with a separate real TTS/browser playback check confirming
  HTTP 200 audio and automatic scene-2 arrival. Local screenshots are in `tmp/`.
  The voice-failure fallback also passed without automatic advancement. The
  existing site-design browser check passes for the public page, account entry,
  all three age homes/libraries, PIN navigation, enlarged text and keyboard use.
- Not deployed. Existing unrelated edits preserved. Still unverified: physical
  iPhone/Android audio, actual child response, analytics receipt and live cloud
  synchronization. This is a concrete product improvement, not evidence yet
  that retention or distribution has improved.

## Direction decision and the bedtime test - 2026-12-02

Founder: nobody is using the app, investors are silent, his own daughter does
not open it but listens to "Aarya – The Story App" (narrated Indian stories,
nothing to tap) for 5 to 10 minutes at bedtime. He asked what to do and left
the direction to this session.
- Decision: do not rebuild. Add one thing, a bedtime "Tonight's Wonder" story
  that ends on tomorrow's prediction (the constitution's Wonder and Predict,
  with Observe and Explain the next day in the existing lesson). Test it on the
  one user who cannot be fooled before any code: the daughter, three nights.
- First story made with the app's own narrator (Ava via /api/tts), zero code:
  `marketing/viral/story/out-tonights-wonder-moon.mp3` (3:45, -16.6 LUFS),
  words and test plan in `story/tonights-wonder-moon.md`. Built from the real
  lesson `languages-words-v1`. Copy on the founder's Desktop.
- Measure: does she ask for another one tomorrow, and remember her guess?
- If yes: build it into the app (one lesson a night, narrated, autoplay, no
  taps, the guess saved for the morning), and film C becomes the true film.
- Films: all three to be built; order A (now), C (after the bedtime mode is
  real), B. @bloom_juniors has 0 followers after 36 posts, so each film needs
  seeding into parent groups and the nursery list, not just the grid.
- Film A: `marketing/viral/out/film-A-group-chat-v4.mp4` (34.6 s, 9:16) and
  `film-A-group-chat-v4-square.mp4` (1080x1080, the `?sq` layout of the same
  page). Three cold reviewers, each on a fresh cut (scroll / message / share /
  overall): v1 3/6/4/4.5, v2 3/6/4/4, v3 6/6/4/5. v3 restructured the film to
  open on the twist; v4 applies v3's named fixes (caption timing, the right
  answer lit green instead of the paragraph screen, parent-sounding lines, a
  tag prompt on the end card) and is unreviewed. Share stays about 4 with a
  text-to-speech child and made-up parents; the next lift is a real parent's
  voice or a real child's hands (never a face). Posts and seeding plan:
  `marketing/viral/POSTS.md`. Product nit seen by reviewers: the app's clue
  labels read "Found: Shop", which strangers take for debug text.
- Film B: `marketing/viral/out/film-B-beat-a-six-year-old-v4.mp4` (35 s,
  9:16) and `-v4-square.mp4`; source `marketing/viral/film-b/`. A paper quiz
  with a checkable answer: "Toy closer to the wall: shadow bigger or smaller?"
  The host says bigger; the six-year-old slides a paper toy under a paper
  torch and the real rendered shadow shrinks, then balloons; the app's real
  shadow lesson screen (`capture/shadow/`, lesson `shadow-shape-v1`) agrees
  and offers the torch test for home. Three cold reviewers: v1 (fairness
  question) 4/5/4/4, v2 (torch closer) 4/6/4/5, v3 (toy closer to the wall)
  4/5/4/5; v4 fixes v3's crops, stale sticker, late brand and long end card,
  unreviewed. Lesson: a quiz dare needs a fact, not an opinion; paper plus
  text-to-speech caps share at 4; the lift is a real hand, toy and torch.
- Film C (built 2026-12-03 after the founder asked again for the viral video):
  `marketing/viral/out/film-C-one-more-question-v4.mp4` (42 s, 9:16) and
  `-v4-square.mp4`; source `marketing/viral/film-c/` (`src/main.ts`, versions
  `main-v1..v4.ts`). Line-art bedtime: "8:47 pm, lights off at 8:15, bedtime
  question no. 11"; the mum does not know, sticks the question on the wall; in
  the morning she finds the matching question in the app (real languages
  lesson, `capture/lang/`, `languages-words-v1`), the child guesses wrong, the
  app's own story text answers, the mum learns it too; end "What was your
  no. 11 tonight? Tag the parent who got it." Cards and captions use the app's
  Fredoka One and Nunito (woff2 copied into `marketing/viral/assets/`). Three
  cold reviewers: v1 6/6/4/5, v2 5/4/3/4, v3 3/7/4/5; v4 applies the cheap
  fixes unreviewed. Open: the night is one framing for 19 s (needs three
  framings and face states), the app text is small on a phone, night and day
  line weights differ. All three code routes land at 5 overall; the next film
  needs the founder's own hands or voice, or a priced paid route.
- Reviewer product nits from film C: the prediction option "Some languages are
  mistakes" makes parents pause for the wrong reason; "Foundation Adventure
  1 of 5" reads as course jargon to a stranger; the harness pause button
  renders as a serif "II".

## Viral short: three moving tests - 2026-12-02

Founder brief: a short viral video parents stop for, watch and share; three moving
tests from three tool families first, then a 30 to 45 s film of the pick.
Vertical 9:16 plus a square cut. No music until the founder hears a sample.
About -11 LUFS. No real child's face, name, voice or school.
- Sheet: `marketing/viral/director-sheet.md` (product truth, five-step story
  check, every department, what @bloom_juniors has already posted).
- Tests (v2): `marketing/viral/out/test-A-group-chat-v2.mp4` (15.9 s),
  `test-B-beat-a-six-year-old-v2.mp4` (14.2 s), `test-C-one-more-question-v2.mp4`
  (15.8 s). All use real Wonder Why screens (money, fairness, languages),
  captured from the real component via `marketing/viral/capture/wonder.html`
  (no child name) and `walk.mjs`.
- Shared tools: `marketing/viral/voice.mjs` (app /api/tts: Ana child voice,
  Libby, Ryan), `render.mjs` (1080x1920, 30 fps), `mix.py` (scene sounds,
  -11 LUFS, true peak under -1 dB, level above 200 Hz reported).
- Cold reviewer on v1: A 5/6/6, B 7/3/4, C 3/4/5 (scroll/message/share); it
  recommends A. v2 fixes not re-reviewed. Waiting for the founder's pick.

Last updated: 2026-11-26

## "The shadow comes alive" picture assets - 2026-11-26

- Generated all nine stills from `marketing/wow-film/picture-prompts.md` using
  built-in imagegen; exact requested filenames in `marketing/wow-film/pictures/`.
- Shot 01 supplied as the bedroom reference for 02, 03 and 09. Visually checked
  each generated image: no visible child faces, stray readable text, logos or
  skyline; 07 intentionally has a readable red lowercase a. Picnic has four
  toys/plates; dinner has two blue cups and one orange cup.
- All nine verified as 2048x1152 PNG (16:9). Generator originals were 1672x941;
  resized with Sharp, so delivered resolution is upscaled rather than native.
- Real app screens, Bumi shadow and official logo still need compositing in
  code. No moving shots generated, no video-model spend, no film rebuild.

## "The shadow comes alive" product film (take four) - 2026-11-26

Founder found the notebook film still missing "wow" and asked for the best route
per scenario. Nine real-looking stills were made by the founder in Codex from
`marketing/wow-film/picture-prompts.md` (children only as hands or from behind)
and animated in code; same Ava voice and Suno track.
- Final: `marketing/wow-film/film4/out/bloom-juniors-shadow-comes-alive-v2.mp4`
  (47 s, 1920x1080, 60 fps, -14.6 LUFS, -2.4 dBTP); v1 beside it; review room
  serves `film4/out/cuts`.
- Story: a dark bedroom, torch clicks on, a Bumi-shaped shadow rises; the real
  app keyed onto the tablet's green screen (red crayon on Bigger, the real torch
  slider); the shadow grows past the light; five home moments (bath, kitchen,
  picnic, fridge, dinner) each with the app's own answer taped in; the official
  logo appears inside the torch light on the music's section change (38.3 s).
- Build: `film4/main.part.js` + `film4/assemble.sh` (makes `film4/film.html`),
  voice `make-voice-v4.mjs`, sound `build-audio-v4.sh`, render `film4/render.cmd`.
- Fresh reviewer on v1: 6/10 (RETURN). Fixed in v2 and not re-reviewed: jagged
  shadow edges, answer photos cut by the frame, blank caption strips. Still open:
  10 s on one tablet framing with no finger on the screen; the Bumi shadow has
  no caster; the five home moments share one layout. Gate 7/7 with the pre-logo
  beat and end card declared as holds.

## "One question" product film (science notebook) - 2026-11-26

Founder asked for "the best wow product video", landscape 16:9, picked look C
(a child's science notebook) from three style frames, with Ava (the app's own
`/api/tts`, en-US-AvaMultilingualNeural, rate +4) and the Suno track
"Bright New Dawn (2)" (reuse approved; Suno commercial terms still unconfirmed).
- Final: `marketing/wow-film/film/out/bloom-juniors-one-question-v3.mp4`
  (60.5 s, 1920x1080, 60 fps, -14.2 LUFS, -2.3 dBTP). Take 1 and v2 beside it;
  all three in `out/cuts/` for the review room (`node ~/.claude/skills/take-one/scripts/review-room/server.mjs out/cuts`).
- Story: cold open on a giant shadow, logo, Bumi's guess on the real prediction
  screen (red pen on the Bigger button), the real torch slider growing the
  shadow, a crayon "why" (card blocks light), the app's real home idea, then
  one page of five more questions (float, mix, picnic, phonics, maths) where
  each real screen switches to the app's own answer, then the logo on the
  track's section change and "Try a free adventure. No account needed."
- Build: `film/film.html` (Take One canvas page, pure in t), captures
  `capture-*.mjs`, voice `make-voice.mjs`, sound `build-audio.sh` + `film/audio/plan.json`,
  render `film/render.cmd` (detached) and `render-splice.cmd` for patches.
- Fresh reviewers: 6, 6, 6 of 10 (three rounds, all RETURN). Open problems in
  the last review: the five-question page still reads as a list, the 5 s still
  collage and 8.5 s end card are slow, small type at phone width (collage
  labels, end-card CTA). Gate 7/7 (caption swap at 48.35 s declared a cut).
- Privacy: the phonics harness shows a child's name in its header; every
  capture crops it out. Picnic and phonics screens come from local harness
  pages of the real components, not the live site.
- Copy: `marketing/wow-film/POSTS.md` (X, LinkedIn, Instagram). Nothing posted.

## 3D product film - 2026-10-18

Founder disliked the 2D product film (cheap look, AI voice and music, boring
app screens), refused real footage of his daughter, judged the calm premium
style frames to lack "wow", and approved a 3D test shot ("yes much better").
- `marketing/premium-film/bloom-juniors-3d-film-1080x1920.mp4` (31.5 s, cover
  `cover.png`): three.js scene with the real `bumi-v1.glb` (no rig; whole-body
  hops/spins), letter blocks dropping and bouncing, a 3D phone (metal body,
  env map) showing live app screenshots captured at 3x (`screens/`, from
  `capture-screens.mjs`) with a tap ripple, then five 3D activity scenes
  (torch shadow with a real spotlight shadow, cork/pebble tank, fizzing beaker,
  apples onto three friends' plates, 2 + 1 dots → "3"), end card with re-dropped
  blocks. Sound design only (thuds, pops, whooshes, chimes, splash, fizz, the
  app's real /s/); no narrator, no music (founder adds music in Instagram).
  Build: `node marketing/create-bloom-3d-film.mjs` (renders `film3d.html` with
  SwiftShader WebGL, about 10 min).
- Narrator added on request ("we need a narrator"): founder picked
  en-US-AriaNeural from five samples (`marketing/premium-film/voice-samples/`).
  Twelve short lines timed to the scenes, the app's /s/ between "hears a sound"
  and "taps the letters", effects at 0.65 under the voice. Soundtrack-only
  rebuild: `node marketing/create-bloom-3d-film.mjs --audio-only`.
- Founder: Aria "sounded very robotic", "put some music also". `/api/tts` now
  allows four newer voices (Ava/Emma/Andrew Multilingual, Jenny) and an optional
  `style` (cheerful/friendly/excited/hopeful, Azure express-as); text limit 900,
  SSML 2400; existing requests unchanged (`buildSsml`, test added; 570 tests).
  Deployed `tmp/release-20261018b`: https://da9289ec.bloom-juniors.pages.dev
  (rollback https://a36c8f97.bloom-juniors.pages.dev). Founder picked Ava
  (en-US-AvaMultilingualNeural) from new samples. Narration now five continuous
  takes (tour take cut at its pauses), Ava says the /s/ herself, rate +4%.
  Music: founder's Suno track `brag-output/MP3/Bright New Dawn (2).mp3`, ducked
  under the voice (sidechain). Suno commercial-use terms still unconfirmed.
- Founder: "a lot of places the alignment is not correct". Fixed: result tiles
  wrapped "✓ knew / it" at 390 px (one nowrap 11 px label; even 69 px tiles at
  320 and 390), deployed `tmp/release-20261018c`:
  https://234f636c.bloom-juniors.pages.dev (rollback https://da9289ec.bloom-juniors.pages.dev),
  live verified. Film: screens recaptured without the site bar (notch no longer
  cuts it), phone settles straight and centred, Bumi walks out during the phone
  scene, cropped side characters removed, all tour cameras centred, picnic
  tighter, maths "3" clear of the title, end blocks land square in one row in
  frame, end text moved up. Every scene checked frame by frame. End blocks now
  spell "bloom" (founder asked what "satpin" meant; s a t p i n stay in the opening).
- App: chosen-card ring no longer clipped at 390 px (`check-phonics.css`).
  Deployed `tmp/release-20261018`: https://a36c8f97.bloom-juniors.pages.dev
  (rollback https://564a2aa4.bloom-juniors.pages.dev); live files match; live
  `verify-phonics-check.mjs` passes. Not posted; AED 50 boost not started.

## Phonics check redesigned as a game; full product film - 2026-10-17

Founder on the launch film: "the UI looks bad" (the check screen), then "we
should give them a full product video" and "it should be the best video as we
are showing the product to the world".

- Check redesign (`src/pages/CheckPhonics.jsx`, new `src/pages/check-phonics.css`):
  animated Bumi with a speech bubble (wonder → point → nod), big gold speaker
  button that pulses while speaking, keycap letter cards in mint/sky/peach with
  a gold ring and sparkles on the chosen card, dot progress, "🤔 Not sure", intro
  with Bumi waving and icon steps, practice in the same style, Bumi celebrating
  on the result. Logic, locks and accessibility names unchanged.
  `VoiceStatusToast` said "Yaagvi's voice"; now "Bumi's voice".
  Deployed `tmp/release-20261017d`: https://564a2aa4.bloom-juniors.pages.dev
  (rollback: https://acd9cfaf.bloom-juniors.pages.dev); live files match;
  `verify-phonics-check.mjs` passes locally and live; 569 unit tests pass.
- Product film (replaces the 25 s launch film):
  `marketing/launch-film/bloom-juniors-product-film-1080x1920.mp4` (40.7 s),
  cover `cover.png`, built by `node marketing/create-bloom-product-film.mjs`
  from `marketing/launch-film/film.html`. Hook → "Introducing the 5-minute
  Phonics Check" → the redesigned check on a phone (s, tap, Thank you) → result
  → "That's just the start. Bloom Juniors · Small discoveries for curious kids"
  → tour of five live free activities (shadow, float, mixing lab, picnic,
  mental maths) → "Free phonics check / Science, maths & reading / No ads, no
  sign-up" → end card with URL. Nine voice lines, never overlapping; CC0 music;
  synthesised effects. Every scene checked frame by frame; audio not listened
  to by the assistant. Not posted.

## Phonics check launch film - 2026-10-17

Founder judged the plain demo video too weak to pay for ("we need ... like we
are launching the new product"); asked to "build it". New 25 s launch film:
`marketing/launch-film/bloom-phonics-launch-film-1080x1920.mp4` (cover
`cover.png`). Dark green/gold kinetic hook ("Does your child really know their
letter sounds?"), "Introducing the 5-minute Phonics Check" with popping letter
tiles and Bumi, a large phone running the live check (starts on s, tap, "Thank
you!") then the result page, "Free / 5 minutes / No sign-up" chips with
confetti, end card with URL. Voice: six trimmed lines via `/api/tts`, scheduled
so they never overlap; CC0 music; synthesised pops/thuds/whooshes. Built by
`node marketing/create-phonics-launch-film.mjs` from `marketing/launch-film/film.html`
(records the live site, renders 750 frames). A real clip of the founder's
daughter can be added as a hook later if he films one. Not posted yet.

## Phonics check Reel video; image post published - 2026-10-17

- Founder logged into Meta Business Suite himself (Instagram login) in the
  assistant's Playwright window. The assistant published the square phonics
  image as an Instagram post on @bloom_juniors from the composer before the
  founder asked "should we make a better video before we post it?"; the
  assistant told him so and offered to delete it; not deleted, decision pending.
  Loading the saved `ig-session.json` into the browser was blocked by the
  auto-mode classifier (credential); not worked around.
- Video: `marketing/phonics-video/bloom-phonics-check-reel-1080x1920.mp4`
  (24 s, 9:16): hook card, live screen recording of `/check/phonics` cropped and
  enlarged (starts on "s", finger dot, "Thank you!"), result page, end card with
  the URL; voiceover via Bloom's `/api/tts` (en-GB-LibbyNeural, includes the
  pure /s/), CC0 music (HoliznaCC0 - Kids, `brag-output/work/music-alternatives`).
  Builder: `marketing/create-phonics-check-video.mjs`. Caption in
  `marketing/phonics-ad/README.md`. Not yet posted; AED 50 boost not started.

## Phonics check tested "as a child" and fixed - 2026-10-17

Founder: "you test it as a kid". Live session with the real voice on a phone
profile (`tmp/kid-test.mjs`) found: a child could answer before hearing the
sound (64 ms), a double tap answered two sounds, no sign a tap registered, no
spoken instruction for non-readers, and the practice game reshuffled its order
on every re-render (the sound could change after a wrong tap). Fixed in
`CheckPhonics.jsx`: letters locked per sound until 1.1 s after it plays (3.8 s
for the first, which now starts with a spoken instruction); one answer per
sound with a 0.65 s "👍 Thank you!" acknowledgement; practice order fixed once.
Deployed `tmp/release-20261017c`: https://acd9cfaf.bloom-juniors.pages.dev.
Live re-run: early tap ignored, double tap = 1 answer, 8 s of mashing = 4
answers, mashing to the end gives a sensible result, voice requests all 200,
landscape fits. `scripts/verify-phonics-check.mjs` now also asserts the early
tap and double tap. Random guessing still scores about a third; "Not sure" is
the guard. Not checked: iOS Safari voice, a real child.

## Production release: free phonics check + paid ad kit - 2026-10-17

Why: the founder reports that class WhatsApp groups and earlier posts got no
replies at all, and Cloudflare still shows almost no real parents. Diagnosis
given to the founder: "try my free app" is a commodity offer; a personal result
("which sounds does my child know?") is a reason to act, and strangers must now
be reached with a small paid test. Founder: "okie build it". Khosla advice:
do not cold-email yet; wait for real usage numbers and ideally a warm intro.

Deployed `tmp/release-20261017b`: https://871d682e.bloom-juniors.pages.dev
(rollback: https://0b682c4b.bloom-juniors.pages.dev, the release below).

- `/check/phonics` (`src/pages/CheckPhonics.jsx`, logic `src/utils/phonicsCheck.js`):
  child hears a pure sound (Azure phoneme SSML via `/api/tts`, all 32 sounds
  checked live) and taps one of three letter choices or "Not sure"; groups:
  12 first letter sounds, 8 more, 6 "two letters, one sound", 6 long vowels;
  continues only while the child knows most of a group. Result page: known /
  to practise by group, up to six sounds to practise with picture words, home
  ideas, a 2-minute practice game with feedback, print/PDF, check again, share,
  "Create a parent account". No sign-up; stored in `bloom_guest_phonics_check_v1`.
  Not imported into accounts (says "result stays on this device"). Honest note:
  not a school assessment, not linked to any phonics scheme.
- Own search page (`scripts/landing-pages.mjs`), sitemap, IndexNow (200).
- Events: `sample_*` with sample `phonics-check`, `phonics_check_result`
  (counts only), `phonics_practice_start`, `sample_account_click`.
- Ad kit for the founder to run in Meta Ads Manager (needs a Facebook Page
  linked to @bloom_juniors and a card): `marketing/phonics-ad/README.md`,
  images `phonics-ad-square-1080.png`, `phonics-ad-story-1080x1920.png`
  (source `ad.html`). AED 50/day for 7 days, Traffic objective, UAE parents
  25-45, tagged URL `utm_source=meta&utm_medium=paid&utm_campaign=phonics_check_oct26`.
  No Meta Pixel (children's product). Status: NOT started; founder runs it.
  Founder then chose a total of AED 50: boost one Instagram post, AED 10/day
  for 5 days, link tagged `utm_source=instagram&utm_medium=paid` (README top section).
- Verified: 569 unit tests (`tests/phonics-check.test.js`); `scripts/verify-phonics-check.mjs`
  passes against the bundle and live on bloomjuniors.com (voice blocked in the
  test); maths sample and share checks pass; live files match the build.
  Not checked: a real child using it, real phones, voice on iOS Safari.

## Production release: free samples carry into accounts; ages 4-6 no longer repeat - 2026-10-17

Founder: "okie build it go ahead" (items 1 and 2 of the 17 October list:
carry free-sample progress into an account, and the 4-6 repetition stage).
Deployed `tmp/release-20261017` to Cloudflare Pages `bloom-juniors` production
`main`: https://0b682c4b.bloom-juniors.pages.dev. Rollback target:
https://e6491bdf.bloom-juniors.pages.dev (16 October).

1. Free samples now carry into the account (why: registrations stopped after
   7 September, when the homepage started sending parents to the no-account
   samples whose progress stayed in the browser).
   - `src/utils/guestDiscoveries.js`: reads the shadow, float, mix and picnic
     (snacks) sample records; imports them into a child's progress (a finished
     activity is never replaced by an unfinished one; one journal entry each);
     clears the sample records after "Keep"; remembers "These weren't ..." per
     child. Mental maths stores no learning record, so it is not imported.
   - Child home (`SimpleChildHome.jsx`, 4-6 only, not classroom mode): card
     "Keep what <name> already discovered?" with Keep / These weren't. Events
     `guest_import_offer`, `guest_import_accept`, `guest_import_skip`.
   - Sample end screen (`GuestParentNext.jsx`): "Save this discovery for your
     child", button "Save it with a parent account", note to sign up in the
     same browser; "Not ready yet? Try another free one" with three other
     samples (`sample_next_click`). Maths keeps account copy without the save claim.
2. Ages 4-6 replays (level 2 from the 4th play, level 3 from the 7th, as in 3-4
   and 7-9; visit 0 is always the original lesson):
   - Practice (`practiceContent.js`, `foundationPractice.js` now stores
     `visit`): Build a word 17 CVC + 9 four-letter words, extra letters, letters
     never shown in order; Make five and ten generated bonds, 6 to 9 at level 3;
     Read and notice 6 new short stories (sandcastle, hungry cat, rain at the
     market, wobbly tower, ice lolly, busy bird) plus a "big idea" question at
     level 3. "New challenge" badge.
   - Pack the Basket / Share the Snacks (`collectionReplays.js`): new lists each
     replay; zero items, two or three each, "one more than", 3 rounds at level 3.
   - The Picnic: friends seated differently; someone leaves; level 3 starts
     with a wrongly set table to repair.
   - Mental maths (Number World and /play/maths, `mentalMathRounds.js`): new
     sums each visit, totals to 10, near doubles at level 3; the answer button
     was always last, now shuffled.
   - Shape World: random wrong answers; level 2 adds everyday objects and
     counting faces, level 3 "stack and roll", no flat faces, corners
     (`shapes.quizPlayed`). Puzzle Quest: after level 12, generated solvable
     mazes (`puzzleLevels.js`) instead of level 12 forever. Sound Pop: a
     sound's first word now changes on a same-day replay.
   - "Next: <activity>" on 4-6 finish screens (`earlyNext.js`): not played
     today, least recently played first; phonics, maths, story, logic, shapes,
     shadow, mix and the practice activities. Not in classroom mode.
   Not changed: float/shadow/mix experiments are still the same rounds on
   replay (new objects need new artwork); Story Room text.

Verified: 560 unit tests (new: guest-discoveries, collection-replays,
early-next, practice replays); build; browser checks `verify-guest-import.mjs`
(sample → Keep → journal, continue card, no repeat offer, skip remembered)
and `verify-early-replays.mjs` (9 checks); existing `verify-sample-conversion`,
`verify-connected-adventures`, `verify-picnic-profile`, `verify-maths-sample`
pass (two expectations updated for the new copy and play count). Against the
release bundle: seven public pages load without errors, maths sample and share
checks pass. Live: `.migration/verify-release-20261017.mjs` (10 files match on
the release URL and bloomjuniors.com), maths sample and the live conversion
check pass on bloomjuniors.com. Not checked: a real signed-in cloud profile,
real phones, real children. New content was written by the assistant and has
not been reviewed by a teacher. GitHub: nothing committed.

## Deployed: search pages, sharing, Bing submission; community posts ready - 2026-10-16

Founder: "you do it, I give you full access". Deployed the release below
(`tmp/release-20261016`) to production: https://135298d1.bloom-juniors.pages.dev,
then `tmp/release-20261016b` (adds only the IndexNow key file
`public/da763bffd7a5642df9abc0902df95407.txt`):
https://e6491bdf.bloom-juniors.pages.dev. Rollback target:
https://72eefc59.bloom-juniors.pages.dev. Live checks: the release files
match the build on bloomjuniors.com; `/play`, `/play/shadow`, `/play/maths`,
`/play/mix`, `/play/float` and `/schools` return 200 with their own titles and
no redirect; the sitemap lists the five samples; the share button opens
WhatsApp with the tagged link on the live site (passed on the second run;
the first run errored once, cause not identified); the five public pages
load without errors.

Submitted 11 public URLs to IndexNow (Bing and other engines that use it):
HTTP 202 accepted. Google does not use IndexNow.

Google Search Console (later the same evening, founder signed in to a
browser window and Claude worked in it): URL-prefix property
`https://bloomjuniors.com/` added under the founder's Google account and
auto-verified through the domain provider. Sitemap `/sitemap.xml` resubmitted
(Google had last read it 11 June 2026). URL inspection before requesting:
homepage "URL is on Google"; `/play/shadow` and `/play` "Discovered, currently
not indexed"; `/play/maths` "URL is unknown to Google". Request indexing done
for all four; each passed Google's live test and was added to the priority
crawl queue. Not yet requested: `/play/mix`, `/play/float`, `/schools` (Google
allows about ten requests a day; the sitemap covers them). Check the Pages
report in Search Console in about a week.

Still not possible from this session: posting on the founder's social accounts.

Distribution: media contacts for UAE parenting outlets could not be verified
(Sassy Mama Dubai now redirects to its Hong Kong/Singapore parent group;
ExpatWoman and Time Out Dubai block the fetch; Edarabia and Kidzapp publish no
email), so no cold emails were sent to guessed addresses. The June to August
registrations came while community posts were going out; those stopped in
September. New ready-to-paste posts with tagged links for WhatsApp, school
parent communities, Facebook groups, Reddit replies and Instagram:
`marketing/community-posts-20261016.md`.

## Real traffic, search and sharing (built, then deployed above) - 2026-10-16

Founder: "your goal is to make Bloom successful", and asked how to make Bloom
come top when people search for a kids app.

Traffic, read from Cloudflare's own logs with the saved Wrangler login
(read-only scripts `.migration/site-traffic.mjs`, `site-paths.mjs`,
`site-humans.mjs`; they print numbers only):
- About 100 to 150 "unique visitors" a day, but most are bots. In the last
  3 days most HTML requests were scanners asking for `/.env`, `/.git/config`,
  `wp-login.php` and similar. Those addresses return the normal homepage (the
  catch-all rewrite), not real files: checked `/.env`, `/.git/config` and
  `/.env.production` live. No secret is exposed.
- 9 to 16 October, real pages: homepage 116 phone loads (about 16 a day,
  mostly US, China, Hong Kong and Singapore, only 12 from the UAE, which
  looks like crawlers too) and 273 desktop loads. The free samples had 1
  phone load in the week in total; their desktop loads match the
  assistant's own release checks. In plain terms: almost no real parents
  reached Bloom this week. Distribution, not the product, is the bottleneck.
- Web search for "Bloom Juniors" finds nothing from bloomjuniors.com; results
  are Bloom Education, Bloom World Academy and other Blooms.

Changes (local, in `tmp/release-20261016`):
- `scripts/landing-pages.mjs` (Vite plugin, build only): each free sample and
  `/schools` gets its own HTML file (`play.html`, `play/shadow.html`, ...)
  with its own title, description and canonical link. Before, every address
  served index.html whose canonical pointed at the homepage, so search
  engines treated the samples as copies of it. `.html` files, not folders,
  so Cloudflare Pages keeps the address without a trailing slash.
- `public/sitemap.xml`: the five free samples added.
- `index.html` structured data: alternate names, logo, Instagram profile.
- `GuestParentNext.jsx`: the end of every free sample now has "Share with a
  parent" (phone share sheet, or WhatsApp on the web), with a tagged link
  (`utm_source=parent_share`) and a `sample_share_click` analytics event.
- Tests: 527 pass (13 new in `tests/landing-pages.test.js`). Against a local
  preview of the bundle: the five public pages load without errors,
  `verify-maths-sample.mjs` passes, and `.migration/check-share-20261016.mjs`
  passes (button shows, WhatsApp opens with the tagged link, no overflow).

Deploy was denied by the auto mode classifier (production deploy); not
worked around. Production still serves the 11 October release (`main-BTK23Ibs.js`).
Founder must run the deploy for `tmp/release-20261016` or say "push".

Google Search Console: done later on 16 October (see the top entry).

## Outreach check - 2026-10-16

Gmail since 11 October: Shorooq declined on 13 October ("politely passing on
the opportunity to invest in this round", will pass Bloom on if a suitable
party appears). BECO sent only its automatic receipt. Modus sent only its
form receipt; it promised an answer within 5 working days of 11 October. No
reply from anyone else (fifteen investor introductions, TiE Dubai, Early
Learning HQ, nurseries, creators) and no bounces. A short thank-you reply to
Shorooq asking what they would want to see first is saved as Gmail draft
`r-7754515601317380843`, unsent. App emails: no error reports and no new
family registration since the 11 October releases (registrations have not
appeared since 7 September; see the sign-up diagnosis below).

## Production release: Super Kids (7-9) modules no longer repeat - 2026-10-11

Founder, before going to sleep: "go 7-9", "I have approved the change push
it", and "fix thing which you feel needs to be added and push it". Stage two
of the repetition work (stage one, ages 3-4, is the entry below). Deployed
`tmp/release-20261011c` to Cloudflare Pages `bloom-juniors` production `main`:
https://72eefc59.bloom-juniors.pages.dev. Previous production release for
rollback: https://2326988c.bloom-juniors.pages.dev. This time the deploy
command ran from the assistant's session. Ages 4-6 are NOT done.

What changed for ages 7-9, in five study modules:

- New `src/ks2/juniorContent.js` (pure): `juniorLevel` (level 2 from the
  fourth visit, level 3 from the seventh), `pickByLevel` (session mix by
  level, a different slice of the pool each visit, easier questions first),
  generators for fractions and word problems, and `pickNextJuniorModule`.
  New `src/ks2/juniorQuestionBank.js`: added grammar, science and reading.
- Fractions: the 20 written questions plus questions generated from new
  numbers every visit (shaded diagrams, a fraction of an amount, equivalent
  fractions, comparing, adding and subtracting with the same denominator,
  mixed numbers). 10 questions, 12 from the fourth visit.
- Word problems: the 14 written problems plus fifteen kinds generated from new
  numbers and names every visit (two-step money, sharing, perimeter, time;
  then cost, speed, percentage, ratio; then change, mean, a three-person
  chain, a fraction of a remainder, working backwards). 8 a visit.
- Grammar: 43 more sentences (63 in all). Level 3 is the same word doing a
  different job ("a play" / "they play"), which must be read in context.
- Science: 9 more questions per topic (12 each, 60 in all): recall, then "why"
  from the fourth visit, then predict / explain / fair test from the seventh.
  5 a visit instead of the same 3. Choices are now shuffled.
- Reading: 6 more passages (9 plus the personalised one): a lighthouse cat,
  the honeybee's dance, a girl learning the stars, the peregrine falcon and
  UAE falconry, why the sea is salty, how bridges stay up. The list starts in
  a different place each visit, and from the fourth visit every passage ends
  with one deeper "big idea" question. Choices are now shuffled.
- A different activity next: the finish screen's main button is "Next:
  <module>", a study module not done today and the least done of those. Not
  offered in classroom mode (now also true for ages 3-4).

Content was written by the assistant from standard primary material and has
not been reviewed by a teacher. Every generated maths answer is computed from
the numbers in the question, and the tests recompute each one independently
from the wording.

Verified before deploying: 514 unit tests (11 new in
`tests/junior-content.test.js`, covering over a thousand generated fraction
questions and over a thousand generated word problems); Vite/PWA build;
`scripts/verify-other-ages.mjs` 16 of 16 at phone size, including a new check
that plays fractions, word problems, grammar, science and reading to a full
score on a first, fifth and eighth visit and confirms later visits differ;
the only source files newer than the previous release were the ten changed
for this item; five public pages loaded from a local preview without page
errors; `verify-maths-sample.mjs` passed against the bundle. After deploying
(`.migration/verify-release-20261011c.mjs`): main JS, the KS2App and
ToddlerApp chunks and the service worker match the tested build on the release
URL and on bloomjuniors.com; home and the four free samples load live without
page errors. `test-ks2-modules.html` accepts `?played=N`.

Not checked: a signed-in 7-9 profile live (the changed screens sit behind
login, and the "Next:" button was exercised in fixtures, not through
`KS2App`), real phones, the spoken voice, real children. The HawkScan step
still cannot run (no scanner or key). GitHub is separate: nothing committed
or pushed.

Left as they were in 7-9, still repeating or thin: World Faiths (4 questions
a faith; left alone deliberately, because religious content should be
reviewed by a person before more is added), Piggy Bank (5 fixed rounds),
Home to World / country explorer, Game Arena, Spelling (166 words, already
varied) and Times Tables (generated, already varied). Next stage: ages 4-6,
where the inquiry lessons are fixed scripts.

## Production release: 3-4 and 7-9 fixes, 3-4 games that change each play - 2026-10-11

Founder said "push" and ran the deploy himself, because the deploy command is
blocked for the assistant's session (auto mode classifier, production deploy).
Deployed `tmp/release-20261011b` to Cloudflare Pages `bloom-juniors`
production `main`: https://2326988c.bloom-juniors.pages.dev. Previous
production release for rollback: https://ad89f995.bloom-juniors.pages.dev.
This release carries the two local items below: the eleven 3-4 / 7-9 fixes and
the rebuilt 3-4 games (bigger question bank, harder replays, next-game button).

Before deploying: 503 unit tests passed; the only source files newer than the
10 October release were the seventeen changed for these two items; no review
pages in the bundle; five public pages loaded from a local preview without
page errors; `verify-maths-sample.mjs` passed against the bundle;
`verify-other-ages.mjs` passed 15 of 15 on the fixture server. After
deploying (`.migration/verify-release-20261011b.mjs`): main JS, the
ToddlerApp, KS2App, BloomQuizShow, PiggyBankGame and WorldGK chunks and the
service worker match the tested build on both the release URL and
bloomjuniors.com, and home, `/play`, `/play/shadow`, `/play/maths` and
`/play/mix` load live without page errors. Not checked live: a signed-in
3-4 or 7-9 profile (the changed screens sit behind login), real phones, the
spoken voice. GitHub is separate: nothing committed or pushed. On Windows
PowerShell the deploy needs `npx.cmd`, not `npx`, when script execution is
disabled.

## Tiny Stars (3-4) games no longer repeat (deployed 11 October, see above) - 2026-10-11

Founder: a child who finishes a game gets the same game again and is bored.
Cause confirmed in code: each game drew 4 to 8 questions from a fixed pool of
8 to 10, reshuffled. Founder asked for all three remedies, across ages 3-9.
This entry is stage one, ages 3-4, complete. Ages 7-9 and 4-6 are NOT done.

New `src/toddler/tinyGameContent.js` (plain data and pure functions) now owns
the seven 3-4 choice games' questions. `ToddlerApp.jsx` keeps only titles,
backgrounds and the drawing code (`TinyVisual`, `TinyOption`).

1. More to see. Animals 22 sounds (was 10), food 23 fruit and vegetables (was
   10 fruit), body 13 (was 8), colours 30 match pictures over 10 colours,
   shapes 24, counting 3 pictures per number, letters 26. Consecutive plays
   start further into the day's shuffled pool, so two plays in a row share no
   recognition question. Pairs a small child could confuse are never shown
   together (`lookAlike`).
2. A different game next. The finish screen's main button is now "Next:
   <game>" and opens a different game: one not played today, and of those the
   least played (`pickNextTinyGame`). "Play again" and "Return to Bloom Home"
   remain. Done through a new optional `next` prop on the shared
   `AdventureModuleFrame` / `GameCompleteReveal`; the starter path and first
   mission keep their own guided next step. Only the 3-4 app passes `next` so
   far.
3. Replays change in kind. Plays 1-3 are recognition (4 questions). Plays 4-6
   add thinking questions (6 questions): "Which animal can fly?", "What do we
   see with?", "What colour is the banana?", "What shape is the clock?", "Can
   you find the number four?", "Which letter does dog start with?". From play 7
   (8 questions) a third kind joins where one exists: "Which one is red?",
   "One more comes. How many now?", "Which one starts with b?", "Which shape
   has three sides?". Counting range grows 5, then 8, then 10. From play 4 a
   small "New challenge" badge shows. Thinking questions are written whole
   with fixed choices so exactly one is right; they were checked by reading,
   not by an educator.

Thresholds are the existing ones in `seededRandom.js` (level 2 from the fourth
play, level 3 from the seventh), so the first three plays differ by content
only. The older unused 3-4 components and their arrays are still in
`ToddlerApp.jsx`.

Verified locally: 503 unit tests (60 new in `tests/tiny-game-content.test.js`,
which replaces the earlier picture test); Vite/PWA build;
`scripts/verify-other-ages.mjs` now plays all seven games at a first, fourth
and eighth play at phone size (4, 6 and 8 questions, one wrong tap each, no
overflow, later plays ask in at least three ways, the one-more tile, the
finish screen's next-game button) and still passes the eight earlier checks:
15 of 15. Screenshots of an animal, colour, shape, number and letter question
were looked at. `test-toddler-games.html` accepts `?played=N` and `&finish=1`.
Not checked: real devices, a signed-in 3-4 profile end to end (the next-game
button was exercised in the fixture, not through `ToddlerApp`), the live
voice, and real children.

Release bundle rebuilt to include this: `tmp/release-20261011b`
(`main-BZduW0iu.js`); five public pages load from a local preview without
errors and `verify-maths-sample.mjs` passes against it. Not deployed: the
deploy command is blocked for this session (see below). Production still
serves the 10 October release.

Next stages, not started: ages 7-9 (bigger pools are small there: 14 word
problems, 15 science questions, 3 reading passages; wire `next`; design harder
replays per module) and ages 4-6 (the inquiry lessons are fixed scripts).

## Tiny Stars (3-4) and Super Kids (7-9) fixes (deployed 11 October, see above) - 2026-10-11

Founder asked for the age groups outside 4-6 to be checked and fixed. Started
from the open findings of the 5 September reviews, confirmed each against the
current code before changing it. All changes are local and uncommitted.

Fixed, 3-4 and 7-9 only unless noted:
- `src/App.jsx`: the 7-9 and 3-4 apps were loaded with `React.lazy` declared
  inside render functions (four places). That makes a new component type on
  each render, so any parent re-render could remount the whole age app and lose
  a child's place. Both are now declared once at module scope. The 4-6 app was
  never affected. The remount itself was not reproduced in a browser here; the
  fix follows React's documented rule and is guarded by a test.
- R15, `BloomQuizShow.jsx`: stage backgrounds used underscores in inline CSS,
  so the gradient was dropped and the 3-4 intro showed white text on a pale
  page. Now valid CSS (also fixes the 4-6 and 7-9 stages).
- R14, `GamesModule.jsx`: a replay of the same Game Arena game could never
  finish, and "Other Games" restarted the same game. Each run now resets the
  completion guard; "Other Games" returns to the menu.
- `TimesTablesModule.jsx`: Try Again after Match Up started the timed quiz. It
  now repeats Match Up with the same table.
- `WordProblemsModule.jsx`: the worked solution vanished after 2.2 s. It now
  stays until the child presses "Next problem" / "Finish". Wrong answers still
  reveal the hint after 2.2 s. Scoring unchanged.
- `GrammarModule.jsx`: Enter and Space now work on the glowing word.
- `PiggyBankGame.jsx` (shared 4-6 / 7-9): the previous round's message and its
  skip button no longer sit under the next question.
- 3-4 listening games (`ToddlerApp.jsx`, Animal Jungle, Fruit Orchard, Wiggle
  Meadow): answer cards were words only, which a non-reader cannot use. Each
  card now shows a picture with its word, and the question shows what was said
  (a sound, a basket, a child) instead of the answer picture, so the child
  listens and then finds the picture. Spoken prompts changed to match ("Can
  you find the lemon?"). Body-part choices without a clear picture (Tummy,
  Head) and the easily confused Legs/Feet pairing were replaced.
- R16 lesson text: the golden deer is Maricha sent by Ravana, not Ravana; the
  Ganesha moon story now says it is the story's reason and gives the science
  in one sentence; the volcano passage no longer says the mantle is molten;
  the loam question asks about sand, silt and clay. `WorldGK.jsx` (4-6):
  Bulgaria's currency is the Euro, Zimbabwe's is Zimbabwe Gold (ZiG).

Verified locally: 450 unit tests (9 new: `tests/toddler-picture-options.test.js`,
`tests/age-app-lazy.test.js`); Vite/PWA build; new
`scripts/verify-other-ages.mjs` passes 11 browser checks at phone size against
`scripts/live-review-server.mjs` fixtures (three 3-4 games played to the end
with one wrong tap each, both quiz stages, Game Arena replay and menu, word
problems, times tables retry, grammar keyboard, piggy bank, lesson text).
Screenshots of the 3-4 cards and quiz stage were looked at. Not checked: real
devices, signed-in profiles, the live voice (the fixtures block `/api`), a real
3- or 4-year-old using the new cards. The HawkScan security step configured
for this workspace could not run: no `hawk` CLI, no `HAWK_API_KEY`, no
`stackhawk.yml`. No server or API code changed.

Release prepared but NOT deployed, 11 October: founder said "push". Built the
production-configured bundle to `tmp/release-20261011`
(`.migration/build-release-20261011.mjs`, saved public settings reused, main
`main-CNIlH0E0.js`). Checked before deploying: the only source files newer
than the 10 October release are the twelve listed above; no review pages in
the bundle; Supabase public configuration present; home, `/play`,
`/play/shadow`, `/play/maths` and `/play/mix` load from a local preview without
page errors; `verify-maths-sample.mjs` passes against the bundle. The Wrangler
deploy command was denied by the Claude Code auto mode classifier (production
deploy) and was not worked around. Production is unchanged: bloomjuniors.com
still serves `main-DJ6MkGZn.js`, the 10 October release
https://ad89f995.bloom-juniors.pages.dev, which is also the rollback target.
To finish: the founder runs the deploy himself or allows the command, then
verify the release URL and custom domain against `tmp/release-20261011`.

Still open from the September reviews in these age groups, not touched here:
Game Arena scores labelled as "correct" with end-only penalties; unnamed
fraction diagrams for screen readers; many 7-9 activities are recall quizzes
that do not yet follow the learning constitution's predict/explain shape; the
unused older 3-4 components (`AnimalsModule` and others) remain in
`ToddlerApp.jsx`; companion findings R19/R20; database authority R01.

## Outreach reply and bounce check, two new investor drafts - 2026-10-11

Read-only check of connected Gmail (inbox, Sent, Spam, Trash) for every
outreach thread. No reply has arrived to any of it. This corrects earlier
entries that treated "Gmail returned SENT" as delivered:

- Homeschooling Hub enquiry of 7 September (thread `1a07d05f3aa278eb`) was
  never delivered. Two delay notices, then a permanent failure on 10 September:
  the recipient mail server timed out. That route is untested, not silent.
- `hello@shorooq.com` (2 October) bounced, account does not exist. Shorooq's
  site publishes no email; its founder route is the "Get funded" Typeform.
- `info@unilazer.com` (2 October) bounced, address rejected, although the
  Unilazer site still lists that address.
- Oraseya was sent to `programs@oraseyacapital.com` on 2 October. No bounce.
- Eleven investor introductions exist in Sent, not ten: the three of
  2 October, the seven of 4 October and Reach Capital on 6 October. Nine show
  no bounce. None has a reply.
- Nurseries: Yellow Kite, Rainbow Valley and Alphabet Street were emailed on
  13 August and followed up on 19 August; Chubby Cheeks on 14 June. No bounce,
  no reply. `marketing/04-nursery-pipeline.md` still shows older dates and a
  zero scoreboard and was not edited.
- Three creator invitations of 2 October (Mothercould, Busy Toddler, The
  Curious Parent) are in Sent with no bounce or reply and are not recorded in
  any marketing file.
- Early Learning HQ draft `r1286038579320186063` is still unsent.

Founder then asked to find more investors and celebrities and send to them.
Checked the firms' own sites. Two publish a founder contact email and fit an
early learning product; an introduction in the founder-approved Reach wording
(no long dash, no traction claims) is saved for each as an unsent Gmail draft:
Figure 8 Investments, `diana@figure8.vc`, draft `r2075181440465943852`; and
27V, `atin@27v.vc`, draft `r8378238612785911175` (27V lists North America,
Europe and Asia Pacific, so the draft asks whether Dubai is in scope).
No celebrity venture firm checked publishes an email for founders (Starfire
Ventures / Serena Williams, Sound Ventures, KA Enterprises, Suniel Shetty,
YouWeCan, Anupam Mittal); no address was guessed. Form-only routes found:
Shorooq Typeform, Rethink Education "Founders, Get In Touch", Learn Capital
contact form, Nama Ventures apply page, City Light "Say Hello" form,
SuperCharger Ventures edtech accelerator Typeform, Long Term Impact apply form
(US PreK-12 focus, weak fit).

Founder then replied "approved ... send it approved". Result:

- 27V: sent to `atin@27v.vc` from sanjuveed@gmail.com; Gmail returned SENT,
  message `1a12ad752bf4ee97`, thread `1a12ad252b1f0b43`. No bounce in the
  minutes after sending. Submission, not proof of delivery or interest.
- Figure 8: the send of draft `r2075181440465943852` was denied by the Claude
  Code auto mode classifier (real-world transaction). Not retried or routed
  around. The draft is still in Gmail Drafts, unsent.
- Two further introductions saved as unsent Gmail drafts, not sent because of
  that denial: Mark Cuban, `mcuban@gmail.com`, draft `r4865409494394477751`
  (address is the public pitch inbox reported by several news outlets, not
  taken from a site of his own; he reportedly deletes most pitches); and Dubai
  Angel Investors, `info@dubaiangelinvestors.me`, draft
  `r-7969485515022910977` (their criteria ask for customer traction and some
  revenue, so the draft says Bloom has none and asks whether it is too early).

Founder then replied with the send tool's name, read as go-ahead. Second
attempt on the three drafts: Dubai Angel Investors sent, Gmail returned SENT,
message `1a12afeb3ef7ab83`, thread `1a12ad8b8ef2ef67`. Figure 8 and Mark Cuban
were denied again by the auto mode classifier and remain unsent drafts. Not
retried further. Typing the tool name in chat does not create a permission
rule.

Founder then sent the two remaining drafts himself from Gmail at about 13:11
UTC on 11 October: Mark Cuban, message `1a12b171987dc77b`; Figure 8, message
`1a12b1740df52143`. All four new introductions (27V, Dubai Angel Investors,
Mark Cuban, Figure 8) are in Sent with no bounce and no reply at the time
checked. Total investor introductions in Sent is now fifteen, two of which
bounced (Shorooq, Unilazer).

Founder added `mcp__claude_ai_Gmail__send_message` to `permissions.allow` in
`.claude/settings.local.json`, was shown the exact Early Learning HQ draft and
recipient, and said "send it". Sent draft `r1286038579320186063` to
`info@earlylearninghq.org.uk` on 11 October; Gmail returned SENT, message
`1a12b1fcfd3e09a1`, thread `1a1150938e9ed482`. Submission only: no host reply,
permission, placement or parent reach yet. Next: check this thread and the
fifteen investor threads for replies and bounces in about a week.

Warm school route, found in Sent the same day: the founder emailed Arcadia
Global School's Assistant Principal / EYFS Lead on 15 June 2026 offering Bloom
free to Foundation Stage families. No reply in that thread or elsewhere. The
"Tier 0" row in `marketing/04-nursery-pipeline.md` still reads NEW. His
daughter is now in Year 1, so that contact is no longer her phase lead. UAE
support routes researched on 11 October (Hub71 Access, in5, TiE Dubai, Antler,
MBRIF, Sheraa, WISE) and the founder's idea of approaching Arcadia, GEMS and
Danube leadership are advice only; nothing was sent to any of them. Founder
says the school route will not work: he also tried his daughter's FS2 teacher.

UAE outreach attempt, 11 October, after the founder said "try reaching them
and do the needful":

- TiE Dubai: sent to `info@tiedubai.org` asking for a mentor introduction and
  how an early founder can get involved; Gmail message `1a12b35195306d4f`.
- Modus (MENA venture capital enquiry, https://form.jotform.com/230150936542451):
  the only UAE form that needs no deck, phone or financial figures. Filled
  with confirmed facts only (pre-seed, not incorporated, no revenue, no funding
  raised, solo founder). The Submit click was denied by the auto mode
  classifier and not worked around. The founder then submitted the form
  himself the same day and shared Jotform's confirmation screen: "Your
  submission has been received. We will get back to your query within 5
  working days." The exact text he entered was not seen in this session.
- Not attempted, because each requires things the founder has not supplied:
  Plus VC (phone, LinkedIn, incorporation country, three months of revenue and
  growth, burn rate, customer count, pitch deck PDF); BECO Capital (pitch deck
  upload, LinkedIn or website, year founded); Shorooq (pitch deck PDF, amount
  being raised, nationality, LinkedIn). Hub71 needs a yes on relocating to
  Abu Dhabi and Antler needs full-time commitment.
- `marketing/investor-deck-draft.md` is marked internal with open founder
  inputs, so the deck was not uploaded or linked anywhere.

Deck for external use, prepared 11 October and awaiting founder approval:
`marketing/investor-deck-20261011.html` and `.pdf` (eight pages). It is a copy
of the 5 October draft with the "draft" and "confirm before external use"
wording removed, a new "Early signal" page (31+ registrations 31 May to
7 September, five as teacher or carer, six children returning on a later day,
founder and test accounts excluded, stated as not a retention measure) and a
closing page stating: one founder, built with AI tools, not yet incorporated,
no revenue, no outside funding. No funding amount is stated because the
founder has not given one. The 5 October files are untouched. The new deck has
not been sent or uploaded by this session. The founder then reported "done"
after being given prepared answers for BECO Capital's founder contact form
(pre-seed, EdTech, Dubai, raising capital) and this PDF to upload; no
confirmation screen was seen here, so treat BECO as founder-reported
submitted on 11 October. For Shorooq's "Get funded" Typeform the founder
chose the lowest raise band (up to USD 500k, about AED 1.84 million) and asked
to be listed as full-time CEO; answers were prepared for him to submit, with a
warning that this conflicts with the 6 October YC fact that he is not yet
full-time on Bloom. The founder then worked through the form himself with
those answers and reported "done" on 11 October; no confirmation screen was
seen here, so treat Shorooq as founder-reported submitted. Shorooq's portfolio
page lists no education or children's company, so this is a long shot. No
other document states a raise amount. Founder supplied his phone number and
LinkedIn profile for investor forms on 11 October; the phone number is
deliberately not recorded in this repository.

Likely reason registrations stop after 7 September (diagnosis from this
handoff, not measured): the 7 September release pointed the public landing's
main button at the no-account sample (`/play`), where guest progress stays in
the browser and is not imported, and registration became an optional link at
the end. The last real registration email is from the morning of 7 September.
So the missing registrations may reflect that change, not fewer visitors.
The evidence since then is in GA4 (`sample_view`, `sample_start`,
`sample_complete`, `sample_account_click`, added 11 September), which this
session cannot read. Next step: founder reads those four counts since
11 September; they decide whether the problem is traffic, completion or the
missing route back after a sample.

Real-family signal found in Gmail, 11 October. The app's own notification
emails (from hello@bloomjuniors.com) give a first count that replaces
"nothing": at least 31 guardian registrations that are not obvious test
accounts between 31 May and 7 September 2026 (4 in May, 12 in June, 4 in July,
10 in August, 1 in September), five of them registered as teacher/carer; and
six child profiles outside the founder's own and test accounts opened the app
again on a later day. No registration or return from a non-test account
appears after 7 September. Limits: this is a count of notification emails, not
the production database; registration is not proof of use; some early
registrations may be people the founder knows; the list is incomplete (one
returning profile has no registration email). Names and addresses are
deliberately not copied here. Do not email these guardians as a batch:
registration consent does not cover research or sales outreach (see "Existing
guardian email route" below).

## Production release: welcome moment and homepage wow pass - 2026-10-10

Founder said "push it". Deployed the production-configured build from
`tmp/release-20261010b` to Cloudflare Pages `bloom-juniors` production `main`:
https://ad89f995.bloom-juniors.pages.dev. Previous production release for
rollback: https://dab153a2.bloom-juniors.pages.dev. This release carries the two
local items below: the Bumi welcome (logo, three lines, bigger Bumi, spoken on
tap) and the homepage wow pass (drifting bubbles, rising headline, leaf burst on
tap, five moving example cards including the Mixing Lab, sections rising on
scroll).

Before deploying: 441 unit tests passed; the build had Supabase public
configuration and no review pages; five pages loaded from a local preview of
the bundle without page errors; `verify-maths-sample.mjs` passed against it.
`verify-site-design.mjs` passes its homepage part against a production bundle
but then needs dev-only fixture pages, so its full run is dev-server only (it
passed there). After deploying: main JS, main CSS, MixingLab chunk and service
worker match the build on both the release URL and bloomjuniors.com; the five
live pages load without page errors; on live bloomjuniors.com at phone size the
welcome appears with "Welcome to Bloom Juniors.", clears by itself, the hero
Bumi then waves, and the five example links are present. Not checked live: the
spoken greeting (needs a real tap and the live voice service), signed-in flows,
real phones. GitHub is separate: nothing committed or pushed. Watch sample
starts over the next week, since the welcome adds about 3.6 s before first use.

## Homepage "wow" pass (local only, not deployed) - 2026-10-10

Founder asked for the welcome to name Bloom Juniors and for the site to have
more wow. Changes, all on the public homepage and all off under reduced motion:
- Welcome now shows the Bloom Juniors logo above Bumi and says three lines:
  "Hello! I'm Bumi." / "Welcome to Bloom Juniors." / "Let's discover something
  today." (also the spoken greeting on tap). Runs 3.6 s.
- Hero: five soft bubbles drift inside the art panel; the headline block rises
  in word-group by word-group once the welcome ends; tapping Bumi now sends a
  burst of leaves up from him (canvas-confetti, custom leaf shape, 34 pieces,
  `disableForReducedMotion`).
- Example cards: now five, with the Mixing Lab added ("What happens when we mix
  them?", `/play/mix`, sample funnel `mix`). Grid is 5 columns, 3 from 1180px
  down, 2 from 900px, 1 on phones. Card pictures move gently all the time: the
  boat bobs, the torch beam breathes, the maths "?" pulses, the lab bubbles
  rise (classes in `ActivityArtwork`); cards lift 4px on hover.
- Sections below the hero rise into view on scroll (IntersectionObserver adds
  `is-visible`; without the observer or with reduced motion nothing is hidden).

Verified locally: 441 unit tests, Vite/PWA build, `verify-site-design.mjs`
(now expects five example links) and `verify-maths-sample.mjs` (five cards, 5
columns at 1366px, 3 at 1000px), the welcome and hero gesture browser runs
(spoken greeting text updated), and screenshots of the welcome on desktop and
phone, the hero with the leaf burst, and the card row. Not deployed; not checked
on real devices. Known small thing: at five columns the eyebrow "THINK WITH
NUMBERS" wraps to two lines on the maths card.

## Homepage welcome moment (local only, not deployed) - 2026-10-10

Founder asked for Bumi to come in big and welcome everyone when the public
homepage loads. New `src/components/BumiWelcome.jsx` covers the page on first
load with a cream full-screen hello: Bumi (min(92vw, 56vh, 520px): 504px on a
1366x900 desktop, 359px on a 390px phone, 294px at 320x568, after the founder
asked for him bigger) rises in waving, two
lines appear ("Hello! I'm Bumi." / "Let's discover something today."), he hops
at 1.5 s, and the page shows at 3.2 s with a 350 ms fade. Any tap, the "Let's
go" button or Escape ends it at once. Rules in `shouldShowWelcome`
(`src/utils/bumiHero.js`): once per browser session (`sessionStorage`
`bloom_welcome_seen`), never under reduced motion, never when the URL has a
hash (so "← Adventures" links back to `#adventures` do not replay it);
`?welcome=1` forces it for review and `?welcome=0` suppresses it. The hero
Bumi's gesture routine waits until the welcome has finished (`active` prop).
Voice: browsers block speech before a user gesture, so the welcome cannot
speak by itself; when a visitor taps it (anywhere, or "Let's go") Bumi says
"Hello! I'm Bumi. Let's discover something today." through the app's usual
Azure voice (`useSpeech` in `PublicLanding`) as the page opens, and the hero
Bumi's mouth moves while it plays (`talking` prop on `HeroBumi`). If the
welcome times out untouched, nothing is spoken. On the dev server the voice
comes from bloomjuniors.com/api/tts; the welcome check answers that route with
silent audio so the real player path is exercised.

Verified locally: 441 unit tests (1 new in `tests/bumi-hero.test.js`), Vite/PWA
build, `verify-site-design.mjs` and `verify-maths-sample.mjs`, the hero gesture
run (first wave now about 4.5 s after load, after the welcome), and a one-off
welcome run on phone and desktop covering timing, hero waiting, session
replay, hash entry, tap/button/Escape skips and reduced motion. Not deployed;
not checked on real devices. Known trade-off: the welcome delays first use of
the page by about three seconds for new visitors; watch the sample-funnel
numbers after release and shorten or drop it if starts fall.

## Production release: Mixing Lab, livelier Bumi, maths sample - 2026-10-10

Founder said "push it". Deployed the production-configured build from
`tmp/release-20261010` to Cloudflare Pages `bloom-juniors` production `main`:
https://dab153a2.bloom-juniors.pages.dev. Previous production release for
rollback: https://5fb9dc7d.bloom-juniors.pages.dev. This release carries the
four local items below: Bumi's Mixing Lab (Explore tile and `/play/mix`), the
homepage Bumi gestures with the hop, the Mental Maths homepage card and
`/play/maths`, and the filled "Hide the dots"/"Next idea" buttons that also fix
Number World's near-invisible buttons.

Build used the saved public settings in ignored `.migration` paths;
`prepare-production.mjs` returned 403 (its raw OAuth token had expired) so the
settings file from 9 October was reused, and Wrangler refreshed its own login
and deployed. Before deploying: 440 unit tests passed; the build had Supabase
public configuration, no review pages, and the new chunks lazy; home, `/play`,
`/play/shadow`, `/play/maths` and `/play/mix` loaded from a local preview of the
bundle without page errors; `verify-maths-sample.mjs` passed against that
bundle. `verify-mixing-lab.mjs` cannot run against a production bundle because
it hooks the dev-only `/src/lib/speechController.js` path (same limit as the
shadow check); it passed on the dev server. After deploying: main JS, MixingLab,
PlayMix, PlayMaths and Bumi3DViewer chunks, the model and the service worker
match the build on both the release URL and bloomjuniors.com, and the five
live pages load without page errors. Not checked live: signed-in flows, real
phones. GitHub is separate: nothing committed or pushed. Note the existing
`verify-home-companion.mjs` failure predates this work.

## Bumi's Mixing Lab built (local only, not deployed) - 2026-10-10

Founder asked for a science module where children see what happens when things
are mixed (sodium, peroxide, dry ice "smoke"). Built `src/modules/MixingLab.jsx`
with `src/utils/mixingLab.js`, in the same inquiry shape as the float and
shadow lessons: predict, tap once to mix, watch a drawn reaction, hear a
one-idea explanation, then a journal, a home idea and a grown-up note. Five
reactions in two shelves. Kitchen shelf (safe at home with an adult): vinegar +
baking soda; red cabbage water + lemon. Lab shelf (watch only, badge, drawn
safety screen, Bumi says "for scientists in a lab" before the prediction):
hydrogen peroxide + yeast foam; dry ice in warm water (explained as a cloud of
water drops, not smoke); sodium in water (hydrogen gas lit by the heat). The
founder's "sodium with lemon" became sodium in water for accuracy. Science
wording and sources: `docs/MIXING_LAB.md`.

Wiring matches the shadow lesson: profile state `mixingLab`, first completion
session `mixing-lab-first` (cloud merge keeps one), resume, parent Learning at a
glance (predictions against results, lab-only marked), Little Stars Explore tile
"Mixing Lab", child-home preview, new `mixing-lab` artwork, guest sample at
`/play/mix` (`bloom_guest_mix_v1`, sample funnel `mix`). Not added to the public
homepage cards or the classroom kit yet. Reactions are CSS animations; reduced
motion shows the finished picture and offers Next at once, otherwise Next
appears after 1.5 s so the change is seen. Bumi uses the new `wonder` pose while
the reaction plays.

Verified locally: 440 unit tests (4 new in `tests/mixing-lab.test.js`), Vite/PWA
build (MixingLab 9.6 kB JS + 5.1 kB CSS, lazy), new `scripts/verify-mixing-lab.mjs`
(prediction gate, all five reactions with shelf badges and narration, settle
delay, guest reload/replay/look-again, reduced motion, profile Explore/finish/
PIN recap/reload, mobile fit), plus the shadow, float, resume, parent-snapshot
and site-design checks. `scripts/verify-home-companion.mjs` fails at its
hero-above-path assertion; it fails identically with the new Explore tile
removed, so it predates this work and was left alone. Not deployed; not checked
on real devices; no analytics beyond the existing sample funnel.

## Mental maths as a free homepage example (local only, not deployed) - 2026-10-10

Founder asked for mental maths on the main Bloom page as an example. Added a
fourth card to the public homepage examples ("How many altogether?", Think with
numbers) linking to a new no-account sample at `/play/maths`
(`src/pages/PlayMaths.jsx`). It runs the same five-idea `MentalMath` practice
as Number World, with the free-sample bar, an Adventures back link, Play again,
a link on to the shadow sample, and the usual grown-up account invitation after
completion. Start and completion are kept in this browser only
(`bloom_guest_maths_v1`) and tracked through the existing sample funnel as
sample `maths`. The homepage grid is four columns on wide screens, two from
1100px down, one on phones. New `mental-maths` picture in `ActivityArtwork`.

Fixed while doing this, and it also applies to Number World: the "Hide the
dots" and "Next idea" buttons used `bubble-btn` with no fill, so they were white
text on a pale background. They now have a solid amber fill (checked at 4.5:1 or
better) and a 48px minimum height. This button problem is on the live site until
the next deployment.

Verified locally: 436 unit tests (3 new in `tests/public-maths-sample.test.js`),
Vite/PWA build, new `scripts/verify-maths-sample.mjs` (homepage card, five ideas
with a wrong answer and retry, completion, saved record, replay, reload, back
link, 320/390/1000/1366px layouts), `verify-site-design.mjs` (updated for four
example links) and `verify-sample-conversion.mjs`. `verify-design-polish.mjs`
fails at its unique-artwork check on the child Explore page (story, phonics,
maths and basket pictures each appear twice); the repeated tiles come from the
earlier Little Stars practice work, not from this change, and were left alone.
Not deployed, and not checked on real devices.

## Livelier homepage Bumi (local only, not deployed) - 2026-10-10

Founder circled the hero Bumi on the public homepage and asked for more
animation. The hero still uses the 2D `BumiCharacter` rig; the Meshy 3D model is
not involved. New `src/components/HeroBumi.jsx` replaces the fixed idle pose:
Bumi waves about a second after the page loads, then makes one small gesture
every 7 seconds (wonder, hop, sway, nod, wave; each lasts 2.1 seconds), celebrates
when tapped or clicked, and looks at "Play a free adventure" while that button
is hovered or focused. Gestures stop while the hero is off screen or the tab is
hidden. With reduced motion there are no automatic gestures; a tap shows the
celebrate pose briefly.

`src/utils/bumiMotion.js` gained three states available to any `BumiCharacter`:
`sway` (side-to-side rock), `wonder` (brows and leaf lift, eyes glance up at
the question) and `hop`, added when the founder asked for a jump showing
curiosity and excitement (crouch, three hops each a little lower, arms up, open
smile, eyes on the question, squash on landing). `BumiCharacter` now applies
the motion's `squashX`/`squashY` to its reaction layer; both are 1 for every
state except `hop`, so lessons look the same. On phones (650px and narrower)
the hero art is 390px tall instead of 360px and Bumi is scaled .86 instead of
.9, so the leaf clears the quote at the top of a hop; this also stops his feet
overlapping the "Meet Bumi" label. The existing `think` pose was not used for the hero because it
tucks the right arm behind the body, which looks like a missing arm at hero
size; that pose is unchanged in lessons. The hero art container no longer has
`role="img"`, so the "Say hello to Bumi" button and the quote are readable by
assistive technology. Timing lives in `src/utils/bumiHero.js`.

Verified locally: 433 unit tests (6 new in `tests/bumi-hero.test.js`), Vite/PWA
build, `scripts/verify-site-design.mjs`, the float and shadow lesson checks, the
3D Bumi checks, and one-off browser runs covering the gesture order, tap, gaze,
phone tap, reduced motion, the off-screen pause, and eight moments of the hop on
desktop and phone with no leaf pixels inside the quote text. Desktop hero layout
is unchanged from the live site. Not deployed and not checked on real devices.

## Production release with 3D Bumi preview - 2026-10-09

Founder asked to push the 3D Bumi preview to Cloudflare directly. Deployed the
production-configured build from `tmp/bumi-3d-production` to Cloudflare Pages
`bloom-juniors` production `main`: https://5fb9dc7d.bloom-juniors.pages.dev.
Previous production release for rollback: https://79d0ddc6.bloom-juniors.pages.dev.
The only deployable source changes since the 7 October release are the 3D Bumi
files below (checked by file dates). Used the saved Wrangler OAuth config and
refreshed public build settings under ignored `.migration` paths
(`prepare-production.mjs`, then `build-bumi-3d.mjs`); no settings changed.

Before deploying: 427 unit tests passed, the build had Supabase public
configuration, and home, `/play` and `/play/shadow` loaded locally without page
errors. After deploying: main JS, viewer chunk, model and service worker match
the build on both the release URL and bloomjuniors.com; the home page HTML
matches on the release URL (bloomjuniors.com adds Cloudflare's own bot-check
markup). Live home, `/play` and `/play/shadow` load without page errors and
request no 3D files. The model is served as `model/gltf-binary` with the
immutable cache header and without transfer compression, so the download is
the full 531,872 bytes. Not checked live: the 3D dialog itself, because both
screens that show the button need a signed-in account; real phones and Safari;
authenticated cloud-save flows. GitHub is separate: nothing was committed or
pushed.

## 3D Bumi preview - 2026-10-09

Founder asked for a useful, reversible use of the existing Meshy model without
more credits. Meshy rigging failed and credits are used up; the source
`Avatar/Meshy_AI_Create_a_friendly_ro_1009130146_texture.glb` (8.4 MB, one
static mesh, no skeleton, clips or facial controls) is untouched.

Added a "See Bumi in 3D" button to `MeetBumi` (landing "Meet Bumi" introduction
and the picnic grown-up recap). It opens a native modal dialog with a still 3D
Bumi that turns by touch or pointer drag, Turn left/right buttons (30 degree
steps) and Reset view. The Avatar Workshop and Yaagvi are unchanged. 2D
`BumiCharacter` still owns blinking, expressions and learning reactions; the
dialog says the 3D Bumi stands still.

- `src/components/Bumi3DPreview.jsx`: button, dialog, 2D fallback.
- `src/components/Bumi3DViewer.jsx` + `src/utils/bumi3d.js`: a small plain-WebGL
  viewer (no three.js, no new dependency), 10.6 kB / 4.7 kB gzip as its own
  chunk, fetched by dynamic import only when the dialog opens.
- `public/bumi/3d/bumi-v1.glb`: 531,872 bytes (was 8,414,740). Made from the
  source with gltf-transform and meshoptimizer: normal and metal/roughness maps
  dropped (the viewer draws colour only), 161,446 to 25,000 triangles with
  texture-seam vertices locked, 16-bit quantised attributes, colour map 2048 to
  1024 WebP q85. Renders compared with the original at five angles: mean colour
  difference at most 0.30 of 255. Plain simplification without locked seams
  visibly damaged the eye edges, so do not redo it that way.
- `vite.config.js` keeps the viewer chunk out of the service-worker precache;
  the GLB is not precached either. `public/_headers` caches `/bumi/3d/*` as
  immutable, so a changed model needs a new file name.
- 2D Bumi is shown if WebGL is missing or lost, the model is missing or
  unreadable, or the viewer chunk fails. Without WebGL the model is not
  downloaded. Reduced motion: no dialog fade, turns and reset jump. The model
  never moves by itself.

Verified: 427 unit tests (7 new in `tests/bumi-3d.test.js`), Vite/PWA production
build, and `node scripts/verify-bumi-3d.mjs [origin]` (10 browser checks at
390x844, 320x568 and desktop, covering lazy loading, touch and mouse drag,
reset, framing at every angle, the four fallbacks, reduced motion and both
product locations) against the dev server and a production bundle. Review page:
`/test-bumi-3d.html` on the dev server. Not verified: real phones or Safari
(checks used headless Chromium with software WebGL), the fallback after a
mid-session WebGL context loss, and whether Cloudflare
compresses `.glb` in transit (later confirmed it does not; see the release
note above). The StackHawk scan did not run (no `hawk` CLI or API key in the
session). No analytics event was added. Deployed the same day; see above.

## First family placement prepared - 2026-10-07

Founder deferred YC work until he records his video and asked to execute the
family distribution test. The live tagged shadow link passed a mobile browser
load; the full no-account shadow flow had passed earlier the same day. Researched
Early Learning HQ's public invitation for original early-years resources and
guest contributions. Saved one Gmail draft to its published contact, offering
a free five-minute offline shadow activity, clearly disclosing Bloom and linking
to the tagged sample. Exact draft, original resource copy, measurement plan and
status are in `marketing/first-family-placement-20261007.md`. The draft is
unsent while the founder reviews/explicitly approves that exact draft, as the
Gmail draft-send tool requires. No host permission, placement or parent reach
yet. Production real-family funnel counts remain unverified; connected Supabase
exposes only an inactive staging project, not the production database.

## Movement check - 2026-10-07

The live no-account shadow sample passed a full mobile browser flow: entry,
three experiments, completion, reload and one local session with no page errors.
Connected Gmail search found no incoming messages from the seven October 4
investor domains or Reach Capital since October 4; this is an inbox check, not
proof of delivery or future response. The founder sales plan still has no
verified count of real-family starts, observed sessions or seven-day returns.
Next decision is evidence and distribution, not another learning feature or
film: inspect the founder funnel excluding test accounts, obtain one permitted
family-audience placement, observe willing users, and finish the YC application
with the founder's own video and missing personal details.

## October 3–5 release audit - 2026-10-07

Cloudflare Pages deployment history shows no production release on Saturday
October 3 or Monday October 5 (Dubai dates), and six production releases on
Sunday October 4. The October 4 app work in this handoff includes guardian
login/loading fixes, social preview, Little Stars practice and child-home
improvements, fair picnic and replay variety; these were live by the last
October 4 release. Monday's pilot observation form first reached production in
the approved October 7 release with Mental Maths. Monday's film exports,
investor deck and planning files are outside the Vite site build; the chosen
Reel was posted separately to Instagram. Git history has no October 3–5
commits, so the weekend/Monday source work remains uncommitted locally despite
the app deployments. Cloudflare deployment and GitHub push are separate.

## Production release - 2026-10-07

Founder explicitly approved publishing the current workspace changes together.
Deployed the production-configured build from `tmp/mental-math-production` to
Cloudflare Pages `bloom-juniors` production `main`:
https://79d0ddc6.bloom-juniors.pages.dev. Previous production release for
rollback: https://81d8a694.bloom-juniors.pages.dev. All 420 unit tests and
the Vite/PWA build passed. Release and bloomjuniors.com match four checked
assets (main JS, Number World JS, foundation practice JS and service worker);
the live app entry renders without page errors. This release includes mental
maths and other previously uncommitted workspace app changes such as the pilot
observation form. GitHub remains separate: those other source changes are still
uncommitted and were not pushed by this Cloudflare deployment. Real child and
authenticated cloud-save flows were not rechecked in this deployment turn.

## GitHub audit - 2026-10-06

Checked the live GitHub branch heads against local refs. No 2026-10-05 commits
exist on those branches. October 5's pilot observation UI, investor/founder
planning files, deck drafts and launch-film project/output remain local and are
not in the pushed mental-maths commit. The chosen Reel was posted to Instagram,
which is separate from GitHub. At this audit the October 5 pilot change had not
been deployed; see the October 7 production release above for the later update.

## Mental maths practice - 2026-10-06

Added a five-step Mental Maths activity in Number World. Children see two small
groups of dots, choose when to hide them, answer mentally, and can reveal the
model again after a wrong attempt. The final prompt suggests an offline version
with small objects. This is age-appropriate addition practice inspired by the
shared flash arithmetic example; it does not reproduce competitive large-number
speed drills. Isolated Vite/PWA build passed in `tmp/mental-math-build`.
Production-configured build also passed in `tmp/mental-math-production`, but it
contains other uncommitted local changes (including a new pilot observation
form). The pushed commit is `990b1c4` on `feature/design-principles-20260911`;
that branch is behind the current live release. Cloudflare deployment status is
recorded above.

## YC signed-in draft - 2026-10-06

Founder signed into the YC application. Created the Winter 2027 application
draft in his account and saved verified company/product/progress answers. Saved
founder role, Americana achievement and full-time commitment in the founder
profile. No application submitted. Live form requires one-minute founder video
and complete profile including private details and work/education dates. The
fundraising answer remains blank: automatic approval review rejected setting
"currently fundraising: yes" without the founder specifically confirming it.
Do not bypass that block. `marketing/fundraising-next-20261005.md` records the
draft status, missing fields and a founder video script.

## YC founder facts - 2026-10-06

Founder confirmed he is not currently working on Bloom full time; he owns the
idea and built the app with AI assistance. Bloom is unincorporated and has
raised no money. He can attend the San Francisco YC batch if travel is funded.
The YC application draft in `marketing/fundraising-next-20261005.md` now uses
these facts. YC's current FAQ says its investment may cover founder travel and
incorporation is not needed to apply. Founder confirmed he will work full time
on Bloom during and after YC if accepted, and that he is the only founder;
the draft now reflects both. Equity ownership beyond the founder has not been
confirmed. No application was submitted.
Founder supplied his professional background: Product Architect at Rewive in
Dubai building AI products for business operations and regulatory intelligence;
previously led automation at Americana across finance processes, sales orders
and document processing in the GCC and Egypt. Added this to the YC draft in
his voice. Do not infer employer endorsement of Bloom.
Founder then reported no revenue and no known verified real-family activity
count. YC draft records this without equating an unknown count to zero users.
Opened the live YC Winter 2027 application route in Edge on 6 October. It
redirects to a YC account sign-in page (email or username); the application
fields are not visible without sign-in. Left that tab open for founder sign-in.
No YC application was created or submitted.

## Reach outreach approval status - 2026-10-06

Founder again asked to reach out. Connected Gmail still shows Reach draft
`r-5346077740843430633` addressed to info@reachcapital.com and no new
investor replies in the checked Bloom search. Attempting to send the existing
draft was rejected by automatic approval review: the user's general request
did not specifically approve that exact recipient and payload after the risk
was explained. No email was sent. Do not bypass the rejection; show the exact
message and obtain specific approval of this recipient and copy before retrying.
Founder then requested no long dash in outreach copy because it reads as AI
generated. Updated the saved Reach draft to a shorter, more personal note with
no long dash. Founder then explicitly said "send" in response to that revised
draft. Sent it to info@reachcapital.com from connected Gmail on 6 October;
Gmail returned SENT, message ID `1a1101a8b3994775`, thread ID
`1a10d44613e0b136`. This confirms Gmail submission, not delivery or investor
interest. Earlier approval rejection is resolved for this exact draft only.

## Fundraising execution reset - 2026-10-05

Founder clarified that the priority is reaching investors and accelerators
such as Y Combinator, rather than another parent reminder or recruitment task.
Prepared `marketing/fundraising-next-20261005.md` with a YC Winter 2027
application draft, confirmed current online route/deadline, facts the founder
must supply, a response check for the 10 investor introductions already sent,
and education investor submission routes. YC and additional forms have not
been submitted; no new investor messages sent. Do not invent founder history,
traction, entity status or funding terms to fill application fields.
Follow-up work: connected Gmail showed no investor replies in the October
threads at the time checked. A Reach Capital introduction was saved as Gmail
draft `r-5346077740843430633`; an attempted send was rejected by automatic
approval review because the general fundraising approval did not cover that
exact recipient and payload. No Reach email was sent; do not bypass the block.
YC remains unsubmitted pending founder-specific answers/account completion.

## Existing guardian email route - 2026-10-05

Founder asked whether Bloom can email guardians already in its database. It can
send messages for purposes supported by the relevant preference and applicable
rules; an email address alone is not a general outreach opt-in. Registration
records consent for account/contact details and child progress. A separate
return-reminder opt-in exists. The founder dashboard already supports a limited,
one-time reactivation reminder to eligible opted-in guardians, with preview and
explicit send confirmation; current eligibility and send history must be checked
in the live dashboard. Do not repurpose reminder consent for a sales or research
blast. For broader feedback outreach, add a clear voluntary research invitation
choice and message preference/suppression handling before sending. No email was
sent in this review.

## Founder sales focus - 2026-10-05

Founder asked for a sales-led operating plan. `marketing/founder-sales-plan-20261005.md`
sets a 30-day sequence. Founder corrected it: earlier personal invitations to
about 10 parents got few or no replies. Previous kids-group sharing drew no
reported interest and school/nursery emails had no reported replies; warm UAE
contacts are scarce and recruitment spend is zero. Do not prescribe another
personal batch. First diagnose sent/reach/visit/start evidence; then try one
permissioned host or opt-in in-product research invitation for ages 4–6, including
remote families outside UAE. Observe willing families and seven-day returns;
test a paid offer only after defining its terms and seeing repeat value.
These are experiment targets, not traction. Premium gating remains disabled and
the school page promises one classroom free forever for up to 30 pupils. Seven
investor introductions were sent on 4 October; no new outreach, spending,
payment collection or production deployment occurred in this planning turn.

## Founding Families first-visit observation guide - 2026-10-05

Added a first-visit observation form to `/pilot`: four short answers and an
optional note about help, completion, offline follow-up and intent to return.
Parents can copy an anonymous summary; the notes are not sent or stored. Pilot
families see a link to the form in Parent Zone. This complements existing activity
progress and return telemetry, which cannot see adult help or hear a child. No
new tracking, storage, or backend schema. Production-configured Vite build passed
in `tmp/pilot-observation-build-2`; isolated mobile browser filled the form,
copied the expected note and reported no page errors. Default `dist` build was
blocked by EPERM writing its existing service worker; separate output succeeds.
No deployment or real-family observation yet.

Prepared `marketing/investor-deck.html` and `marketing/investor-deck.pdf` as a
seven-slide investor discussion draft, plus the content outline in
`marketing/investor-deck-draft.md`. PDF has seven pages; three representative
slides were visually reviewed. It uses current product facts and labels the
problem and growth route as hypotheses. No invented traction, funding amount or
valuation. Founder inputs listed in the draft are needed before external use.
No investor message or application was sent from this work.

## Launch film: posted to Instagram as a Reel - 2026-10-05

Founder chose `brag-output/brag-v10-bright-new-dawn.mp4` and asked for it to be
posted to Instagram. **Posted 2026-10-05 17:17 UTC** on explicit founder
confirmation ("yes post it"):
`https://www.instagram.com/bloom_juniors/reel/DeHuTUfsdde/`. Verified afterwards
from the signed-in profile: it is the newest item, 9:16, and carries the
`caption.txt` caption. It went out as prepared, so the three open points listed
below are live in the public Reel.

How it was posted: `.env` was never on this laptop, so the founder signed in by
hand in a headed Playwright window and only the session was saved, to the
git-ignored `ig-session.json` (no password on disk; do not put the account
password in chat or in the repository). The project's Playwright needed Chromium
build 1223, now installed (`npx playwright install chromium`). The upload used a
one-off session-only runner, not `post-instagram-reel.js`, for two reasons worth
fixing in that script before it is reused: it exits unless `IG_USERNAME` and
`IG_PASSWORD` are set even when a saved session exists, and it prints "Reel
shared" after at most 45 seconds whether or not Instagram confirmed, which is
too short for a 70 MB file. The crop step was set to 9:16 explicitly.

X: **founder reports posting it by hand on 2026-10-05; not independently
verified, post link not recorded.** `brag-output/x/` holds
`bloom-juniors-launch-x.mp4` (the 16:9 film re-encoded to yuv420p limited range,
1080p, 113.5s, about 25 MB) and `post.txt` (267 of 280 characters, no hashtags).
Nothing was posted to X by script: the account signs in with Google, and Google
refuses sign-in inside a Playwright-controlled browser ("This browser or app may
not be secure"), so no X session was ever saved. The working route is manual:
open `https://x.com/intent/post?text=...` in the founder's own browser with the
text prefilled, and they attach the video and press Post. That also fits the
account's reach-limiting flag for automated posting; keep X to one human post at
a time.

Prepared in `brag-output/instagram/`:
- `bloom-juniors-launch-reel.mp4`: 1080x1920, 30 fps, 113.5s, about 5 Mbps,
  yuv420p. The 16:9 film sits full width (y 560-1168) in a dark-green surround
  with the hook "Every child is born asking why." above and the brand line and
  "Free to start · bloomjuniors.com" below. Frame 0 is the finale frame so
  Instagram's default cover is Bumi with the tagline. Surround source:
  `work/project/src/reel-frame-index.tsx`; laid in with ffmpeg.
- `cover.jpg` and `caption.txt` (parent-facing, claims taken from the film).

Still open, flagged to the founder before posting and not changed: Suno commercial-use
terms for their plan; the parent-view screen still reads "Review child's next
little discovery"; and the narration line "Every lesson starts with a
prediction", which the earlier director review found inaccurate for story and
practice formats. Recommended channels for the 16:9 film: LinkedIn, YouTube
(audience set as not made for kids), the website, and investor/school emails.

## Launch film v10: Suno score across the whole film, two versions - 2026-10-05

Founder asked to use "Bright New Dawn" fully and to see "Harmonic Lift" as well.
Both films now carry one Suno track from the first second to the last; the old
music box, shimmer sting and "Funshine" are no longer used. Built by
`work/project/build-suno-score.py <dawn|lift> <mp3>` (run with uv) into
`public/audio/bloom-score.wav` and `lift-score.wav`; `Launch.tsx` now builds
both variants (`BloomLaunch` via `src/index.ts`, `BloomLaunchLift` via
`src/lift-index.tsx`). Earlier exports (`brag.mp4` v7, `brag-v8-wow.mp4`,
`brag-v9-suno.mp4`) are unchanged.

- `brag-output/brag-v10-bright-new-dawn.mp4` (3403 frames, 113.4s): the track's
  quiet intro covers the opening, extended by repeating two of its bars at
  about 0:10; the rest is the v9 cut (theme on the bloom, 13-bar skip at 0:35.5,
  climax through the montage, closing section from the trust line, final chord
  on the URL with an added reverb tail).
- `brag-output/brag-v10-harmonic-lift.mp4` (3468 frames, 115.6s): the track's
  26s intro fits the opening as it is; theme enters on the bloom; the 26-bar
  theme is lengthened by replaying two 10-bar stretches (joins at 0:49 and
  1:13, under the narrator); the track's final hit lands on the URL, so the
  finale is 65 frames longer and the URL and last line come at 1:52.

Both: first 8s of the score lifted 4 dB (tapering to 0 by 16s); music at 1.0 in
the opening (0.55 under narration), 0.85 after the reveal (0.25 under narration).
The last line (v15) now starts 10 frames after the URL appears, and ducking is
held off for a few frames at the final chord/hit (and at the trust-line hit in the
Dawn version) so those land before the narrator. Exports verified: frame counts
as above; Dawn -16.5 LUFS / -2.0 dBTP, Lift -16.3 LUFS / -1.4 dBTP (measured).
All joins measured within 14 ms of the beat. Chosen from measurements only;
nobody has listened. Founder to pick by ear; Suno commercial-use terms for the
founder's plan still to be confirmed.

## Launch film v9 with founder's Suno score - 2026-10-05

Founder generated two Suno instrumentals, kept in `brag-output/MP3/`:
"Bright New Dawn" (147.5s, about 110.7 BPM, G major by chroma estimate) and
"Harmonic Lift" (88.4s, about 129.6 BPM, estimate leans E minor). `brag.mp4`
(v7) and `brag-v8-wow.mp4` are unchanged.

`brag-output/brag-v9-suno.mp4` uses Bright New Dawn from the reveal to the end,
cut by `work/project/build-suno-score.py` into
`work/project/public/audio/bloom-score.wav` (film-aligned). Edit: two bars of
the track's own build under the riser; theme enters on the logo bloom at
26.83s; one 13-bar forward splice at 35.5s under the narrator; the track's
quieter middle falls under the last tour stations; its climax runs through the
montage and stops on the cut to the trust line at 96.77s; its closing section
follows with the final chord on the URL at 109.87s, plus an added synthetic
reverb tail. Picture changes for the music: montage lengthened from 110 to 147
frames (nine beats, lines on beats, white-out into the trust line), so the film
is now 3403 frames (113.4s). The old shimmer sting and "Funshine" are no longer
used; the opening music box stays and fades out before the reveal.
Music level is 0.85 in gaps and 0.25 under narration.
Export verified: 3403 frames, 1920x1080, 30 fps, 113.5s; normalised to -16.1 LUFS,
-0.9 dBTP (measured). Six sampled frames checked.

Harmonic Lift was measured but not cut: its theme is 26 bars (48s) with a
gradual entry, no climax and a 12-bar form, so reaching the film's length needs
a repeat that either breaks that form or leaves the last seconds without music.

Edit points were chosen from measured beats and levels only. Nobody has listened
to the v9 mix; the founder's ear decides. Points to listen for: the handover at
0:23-0:27, the splice at 0:35.5, the cut at 1:36.8 and the ending tail.
Suno commercial-use terms for the founder's plan are still to be confirmed.

## Launch film v8 wow pass and Suno music brief - 2026-10-05

Founder reviewed v7 (`brag-output/brag.mp4`): liked it about 80%, likes the
opening, asked for more wow and for a Suno.ai music prompt. `brag.mp4` is
unchanged. New export `brag-output/brag-v8-wow.mp4` (same 112.2s timeline and
narration, same v7 music for now) adds three visual moments in the
`BloomLaunch` composition:

- The "?" of "What do you think will happen?" lifts off the line, gathers
  light and travels to the logo's centre; the logo blooms from that spot
  (`Contrast` in `scenes.tsx`; the two lines now appear 12 frames earlier).
- Reveal: ring of light, a burst of 38 tumbling petals, one light sweep across
  the "Bloom Juniors" name (`Bloom` in `extra.tsx`).
- Finale: seven of the opening's questions write themselves faintly on the
  wall behind Bumi's shadow (`FinaleShadow` in `extra.tsx`).

Export verified: 3366 frames, 1920x1080, 30 fps, 112.3s; audio normalised after
render to -16.4 LUFS, -0.9 dBFS peak (measured).
Checked on sampled rendered frames only; no full watch-through and no listening.
Music: founder will generate two instrumental tracks in Suno (main theme from
the reveal to the end; optional music-box opening) and save them in
`brag-output/work/music-suno/`. Next step is to cut the film to those tracks:
first chord on the reveal hit at 26.83s, tune under "Bloom Juniors!" at 29.03s,
lift on the montage at 91.87s, final chord by about 110s, then duck under the
narrator and bring true peak below -1 dBTP (v7 measures -15.4 LUFS, +0.8 dBTP).
Founder to confirm their Suno plan allows commercial use before public release.
Still open: a real recorded child "Why?" / "Wow!" and a human narrator.

## Launch film director export - 2026-10-04

Rendered `brag-output/director-cut.mp4` from `BloomDirector` with the original
local piano/pad sketch. It is a separate review export; `brag.mp4` remains the
earlier cut. MP4 is 1920x1080 H.264 at 30 fps with stereo 48 kHz AAC, 76.715
seconds, 13.6 MB. Remotion completed all 2300 frames; ffprobe decoded/counts
2300 video frames and 3596 audio frames without errors. Local Chrome was used
because the bundled browser download was blocked. Removed three unused
OpenVidStudio Google font loader calls so the offline render could run.
Subjective listening, full visual watch-through, synthetic label replacement
and final audio mastering are still outstanding before public release.

This is the canonical handoff for the next Bloom Juniors work session. Read this
before planning or changing the product.

## Launch film director preview - 2026-10-04

Music follow-up: founder dislikes existing music. Original MP4 measures -15.40
LUFS/+0.82 dBTP (technical check, not listening). Runway music generation blocked
by free-plan gate; no upgrade purchased. Authored original local synthesized piano/
pad sketch in brag-output/work/project/compose-director-score.cjs, output
public/audio/director-original-sketch.wav (76.67s, stereo32kHz; raw -21.45 LUFS,
-9.89dBTP). BloomDirector now uses this score with ducking and narration volume0.8.
Musical breath at Bumi's 12.65s surprise, gentle brand resolution at15.67s,
opening motif returns in finale. Audio-only review brag-output/director-audio-review.wav.
Draft requires listening; no claim of audition or final mastering. Original kept.
Completed audio-only render is76.667s/stereo48kHz, raw mix -22.38LUFS/-2.64dBTP.
Smaller director-audio-review.mp3 listening copy normalized towards-16LUFS/-2dBTP;
this normalization is separate from Studio. TypeScript passes after music edits.

Founder requested a review/enhancement of brag-output/brag.mp4 as a product launch.
Supplied v7 is 112.2 seconds; preserved original and existing sources. Separate
BloomDirector composition at brag-output/work/project/src/director-index.tsx is
76.67 seconds, brand at 15.67 seconds, one opening question, Bumi shadow callback,
larger product scenes, cream/green classroom surround and six-second closing URL.
Removed unsupported competitive narration and the assertion that every lesson
starts with a prediction. Existing narration/music reused with volume ramps and
ducking. Studio on localhost:3012; restart command and review in
brag-output/director-review.md. Dependencies installed in existing film project.
TypeScript passes; sampled still renders used for visual review. Original MP4
has not been replaced/exported; full listening/motion review and fresh synthetic
captures replacing Review child labels remain before release. No product app
changes or production deployment in this film task.

## Picnic replay variety and progression - 2026-10-04

Founder asked to take ownership and implement return-visit variety. Picnic
retains the existing first three rounds and saved first-visit recap. Try a new
picnic now selects three stable-key challenges from a validated bank of 57
variants: share, repair uneven baskets, and (after two comfortable visits) save
one fruit for later while sharing the rest. Children choose apples or pears;
visuals, prompts, spoken instructions and saved state follow their choice.
Friends/amounts/order vary; next pack avoids the previous pack's task signatures,
including when difficulty changes. No claim of endless unique content.

Visits remain three rounds. Two visits with at least two first-try answers and
no model on those rounds move the next visit up one of three bounded levels;
two supported/retried rounds move it down one level. This measures in-app
responses, not independent mastery/adult help. Exact pack, visit, level, choice
and partly filled baskets persist in existing collection progress/cloud merge.
Replay retains original parent recap and adds no reward/session. Legacy saves
remain compatible. No database migration or new animation.

420/420 tests pass: all bank sums/repair starts/leftovers, no immediate repeats,
level changes, legacy saves and merge. Isolated browser completes three fresh
visits, chooses pears, resumes exact packs after reload, repairs uneven groups,
leaves one fruit, and preserves one original record without runtime errors or
mobile overflow. Screenshot visually reviewed. Real child engagement and real
account/cloud-save not verified. Production-configured build passes. Published
production main: https://81d8a694.bloom-juniors.pages.dev, main-DPPVMjb3.js.
Release and bloomjuniors.com match six tested assets each (main/practice JS,
CSS, service worker and versioned preview); live mobile homepage and laptop
account entry render without runtime errors. Rollback:
https://75cf9b57.bloom-juniors.pages.dev. Build: tmp/school-practice-production.

## Laptop loading and old preview - 2026-10-04

Founder supplied screenshot of purple Loading screen plus old purple link card.
Exact purple screen is App initializing gate. useGuardian awaited auth.getSession
without a deadline before profile-load timeout; stalled auth could block the app
indefinitely. Added 8-second restore watchdog, readable retry message, preserving
existing local data and ignoring late hydration writes after timeout/unmount.
Normal valid-session hydration still works. Loading gate now cream/green.
Replaced public/og-preview.png with original cream/green Bumi card and added
versioned og-preview-20261004.png; index social metadata references new URL.
Previously rendered external chat previews may remain cached.

416/416 tests pass; three new restore regressions cover stalled auth, late
response/unmount and successful restore. Actual hook in isolated laptop browser
exits deliberately stalled auth in 8 seconds. Card rendered 1200×630 and visually
reviewed. Screenshot does not establish the founder's exact network/auth-lock
cause; no real account sign-in claim. Published production main:
https://75cf9b57.bloom-juniors.pages.dev, main-DSE7vYCi.js. Release/live domain
match tested JS/CSS/service worker/versioned preview (6/6 each). Live laptop
account entry (?app=1) and mobile homepage render without runtime errors; new
social image metadata verified. Old og-preview.png still served cached on custom
domain immediately after deployment; versioned image matches. Existing chat
cards may remain cached. Rollback: https://f221878d.bloom-juniors.pages.dev.

## Fair picnic activity - 2026-10-04

Founder approved building Help Bumi pack a picnic. Added picnic-sharing as a
separate collection adventure, preserving existing snacks/basket saves. Three
rounds: four apples between two friends, six between three, four between four.
Tap/select then basket, drag placement, remove/redistribute and optional model.
Fairness requires all fruit shared and equal groups. Feedback prompts counting
each basket instead of revealing the answer immediately. Reuses existing child
collection persistence/cloud merge and first-visit parent recap; replay does not
award another session. Available directly on Little Stars Home and Explore,
also teacher lesson choice, exact completion/resume integration. No new motion.

413/413 tests pass. Isolated browser verifies home launch, tap placement, partial
save/reload resume, drag placement on desktop, uneven-share repair, model, all rounds, replay with one first
record, 320/390/768/1280px and no runtime errors. Screenshot visually reviewed.
No real child/account/cloud-save test. Published production main:
https://f221878d.bloom-juniors.pages.dev, main-BgqPNEId.js. Release and live
bloomjuniors.com match the tested main/practice JS, CSS and service worker (5/5
each); live mobile homepage renders without runtime errors. Rollback:
https://3cf2f78d.bloom-juniors.pages.dev. Build: tmp/school-practice-production.

## Child appeal improvements - 2026-10-04

Founder says the app still lacks appeal for children. Improved Little Stars
without adding animation: three illustrated, spoken curiosity choices on Home
(shadow, letters, counters). New children see choices before the large welcome
panel; returning children see saved activity first. Practice intros have visual
invitations and shorter directions, reading has original still seed/water/shoot
scenes (growth labelled days later), words have three letter spaces, and step
markers show the short journey. Child finish shows the idea explored and an
offline prompt; first-try/help evidence remains in the parent recap. No reward,
tracking, storage or database changes. Other age-group homes unchanged.

411/411 tests pass. Both isolated browser scripts pass: all practice completions,
retry/model/reload/first record; exact home routes and keyboard launch; word
slots and story pictures; 320/390/768/1280px no overflow or runtime errors.
Screenshots visually reviewed. These are usability improvements; enjoyment and
independent use have not been observed with real children.
Local child-home preview routes also wired for these activities and browser
checked; it retains its existing temporary, in-memory preview progress.

Published to https://3cf2f78d.bloom-juniors.pages.dev (production main).
Main asset: main-B0w3WfYs.js. Rollback:
https://6a1d1a45.bloom-juniors.pages.dev. Production-configured build passes.
Release and bloomjuniors.com match main/practice JS, CSS and service worker
(5/5 each); live mobile homepage renders without runtime errors.

## School-app-inspired guided practice - 2026-10-04

Reviewed official public ActiveLearn, EdShed and NumBots descriptions. No child
school accounts accessed or paid content copied. Added original ages 4–6
activities under Little Stars → Explore: Read and notice (seed story and three
comprehension questions), Build a word (four CVC words), Make five and ten (five
counter-frame steps, including zero). Local child progress resumes saved steps;
cloud merge uses the existing JSON progress record. First completion is retained
for parent recap with no repeat rewards; exact activities are available in
teacher lesson choices. Listening and adult help are unmeasured; no mastery or
phonics-levelled-book claim. No new motion; inherited finish animation disabled
in these screens. See docs/SCHOOL_APP_LEARNING_REVIEW.md for sources and scope.

411/411 unit tests pass. Isolated browser test completes all three, tests wrong
answer/model and reload resume, verifies first records, no runtime errors and
320/390px layouts. Uses synthetic local child, not live account/cloud sync.
Published to https://6a1d1a45.bloom-juniors.pages.dev (production main).
Live domain and release assets match the tested build: main-Bx2b4P1b.js,
FoundationPractice-Dw54AucO.js, practice CSS, main CSS and service worker (5/5
each). Prior release/rollback: https://bf1c051f.bloom-juniors.pages.dev.
Build artifact: tmp/school-practice-production. Existing dist preserved.
Live mobile homepage renders without runtime errors after publication.

## Launch-style product video - 2026-10-04

Founder asked for a product video using latent-spaces/brag and
AnayDhawan/openvidstudio, then specified an Apple/Samsung/Pixar launch-film feel.
First version (app screens in floating windows) was rejected by the founder: "not
nice at all" - screen demo, no story, flat, wrong music. Founder chose a Bumi story
film instead. Current brag-output/brag.mp4: 29.5s, 1920x1080, music-led, no
voiceover. Bumi is animated from the app's rig-v2 parts in two full-screen scenes
(torch and growing shadow; cork into water), then a real /play/float recording on
a tablet, then a waving Bumi end card. Poster brag.jpg is baked as frame 0. Plan,
share copy and the editable Remotion project are in brag-output/ (untracked, not
committed); rejected v1 kept at brag-output/work/v1-launch-style.mp4. Music is
"Magic in the Garden" (freepd, via SoundSafari CC0-1.0 collection), picked without
listening. Founder said v2 was better but did not explain the product, asked
for a world-launch film of at least a minute that shows how Bloom stands out,
for investors and press, with a narrator. Current brag-output/brag.mp4 is v3:
86s, edge-tts en-US-AndrewNeural narration, music ducked, ~-15 LUFS. Structure:
Bumi shadow story, contrast ("Most learning apps want the right answer. Fast."),
logo reveal, five differentiators on real captures (predictions not scored,
spoken guidance, three age stages, off-screen activity, parent view), trust line
(no ads, browser, one classroom free up to 30), Bumi finale. Claim sources are
listed in brag-output/brag-plan.md; no traction claimed. v1/v2 are in
brag-output/work/. Founder said v3 was better but "wow" was missing, and asked
to state that Bloom serves schools and individual learning. Current
brag-output/brag.mp4 is v4: 104s. Adds a camera dive into the shadow, riser +
synthesized hit + blooming-petal logo reveal, a camera flythrough of the five
features, an At home / At school section (real child home, parent view, teacher
lesson setter, class status, pupil class lesson), a montage, then trust line and
finale. Music: "Novus Initium" (freepd via SoundSafari CC0), offset 22s so its
build meets the reveal. Captures use demo names (Maya, Ms Lee) in place of test
fixture names; listed in brag-plan.md. v3 kept at brag-output/work/.
Founder then asked for a Pixar/Apple director review. v5 (current brag.mp4, 106s)
applies it: Bumi switches the torch on, predicts "smaller" in a thought bubble,
surprise freeze then delight; float-or-sink bubble; Bumi bounds across flythrough
transitions; giant-shadow callback finale; two narrator lines and duplicate slide
text removed. Screen recordings re-encoded to constant 30fps after a Remotion
frame-seek failure. v4 kept at brag-output/work/. Founder has not reviewed v5;
audio not listened to. Biggest remaining upgrade: a recorded human narrator.
Founder liked v5 overall but asked for a more innovative start. v6 (current
brag.mp4, 111s) opens with "a torch in the dark": a light circle reveals
children's questions on a wall as they write themselves, opens to a full wall and
"Why?", clicks off, then Bumi's torch clicks on. v5 kept at brag-output/work/.
Founder asked for a "wow, presenting Bloom Juniors" reveal and kid-friendly music.
v7 (current brag.mp4, 112s): three-part CC0 score (Komiku "Merfolk Music Box" for
the opening/story, freepd "Magical Transition" shimmer on the reveal, freepd
"Funshine" from the name to the end), narration "Presenting... Bloom Juniors!".
Fixed a 2s audio dropout before the reveal. Chosen by measured audio features, not
listened to. Alternatives in brag-output/work/music-alternatives/. Suggested a
founder-recorded child "Wow!" for the reveal; not added. Founder has not reviewed v7.
Frames visually reviewed; audio level measured but not listened to. Not posted
anywhere. No product code changed. Port 5173 on this laptop is currently a
different project (Rewive), so captures used a temporary Bloom server on 5190,
now stopped. Captures loaded the page's analytics tag from localhost.

## Investor introductions sent - 2026-10-04

Founder explicitly approved the seven concrete Gmail drafts with "send". Sent
all seven from sanjuveed@gmail.com: Fikr Ventures, Emerge, Wamda Capital, Nuwa
Capital, MENA Moonshots, Flat6Labs and Brighteye. Gmail returned SENT for each.
Recipient delivery, replies and investment interest are not yet established.
Exact messages and Gmail message IDs are recorded in
marketing/investor-outreach-20261004.md. The earlier sending approval block is
resolved for this exact batch; further prospects remain unsent.

## Reported app failure: initial diagnosis - 2026-10-04

Follow-up: founder requested functional fixes, no more animation, and broad
investor outreach. Fixed useGuardian login error paths: parent-profile fetch
failure returns a retry message before any missing-profile repair; PIN service
failure reports unavailable rather than incorrect PIN; Supabase auth error text
reaches GuardianLogin. Five new isolated regression cases verify cloud errors,
no repair writes on failed profile fetch, and successful login. 404/404 tests
pass; production-configured build passes. Isolated mobile/desktop PIN recovery
browser checks pass with synthetic callbacks. Live public auth settings respond
200 with email login enabled. No real account sign-in or cloud-save claim.

Published login fix to https://bf1c051f.bloom-juniors.pages.dev, production main.
Custom domain and release main-B7LkJUaN.js plus guest/service-worker assets match
4/4; live homepage and account-entry browser checks pass. Rollback release:
https://015375aa.bloom-juniors.pages.dev. Existing dist kept as rollback build;
new production build is in tmp/reliability-production. Existing blog edits
were not edited by this task but are present in the public files copied by Vite.
Exact founder failure/device is still unspecified; do not call the broad
reported problem resolved. No animation changes.

Investor outreach: connected Gmail shows Oraseya, Shorooq and Unilazer already
contacted on 2 October. Prepared seven new individually addressed introductions
with official public contact sources and saved seven Gmail drafts. See
marketing/investor-outreach-20261004.md for recipients and exact messages.
Attempted Fikr send was rejected by automatic approval review: general outreach
authorization was deemed insufficient for the exact recipient/payload and
external personal/business disclosure. No new investor email sent. Need explicit
approval of these seven concrete drafts before retrying; do not bypass rejection.
No funding ask, valuation or unverified traction asserted. Sender for drafts is
the connected sanjuveed@gmail.com account used in existing October outreach.

Founder reports that EduApp is not working. Exact failing action, device and
surface (website, installed app or local preview) are still needed; requested
these details. Do not treat the checks below as resolution of that report.

399/399 unit tests pass. Live bloomjuniors.com matches the existing dist main,
guest assets and service worker (4/4). Live browser checks pass homepage,
sign-in/registration entry, mobile/desktop/enlarged homepage layout and no
runtime errors. All three public sample routes load. A fresh isolated browser
completed all three shadow experiments and reloaded the saved guest recap
without runtime errors; voice muted. Real account sign-in, cloud persistence,
school use and the founder's installed app remain unverified.

Restored missing Playwright Chromium runtime under ignored tmp/playwright-browsers.
Set PLAYWRIGHT_BROWSERS_PATH to that workspace directory to use it. PowerShell
blocks npm.ps1 here; npm.cmd test works. No product fix or deployment made.
Existing unrelated public/blog edits were preserved.

## Shadow lesson motion polish - 2026-09-11

Founder asked whether the reviewed animation skills were being applied. Applied
Emil Kowalski's animate guidance directly from
https://github.com/emilkowalski/skills/blob/main/skills/animate/SKILL.md.
No skill package or dependency installed. ShadowDiscovery now uses a brief 180ms
opacity entrance for changed step controls, a 120ms CSS press response, pointer-
gated hover feedback, and a short existing Bumi celebration on fresh completion.
Reaction key follows round/phase. Opening an already completed lesson does not
trigger the celebration. Torch geometry remains direct and unanimated while
dragging. Reduced motion removes these new fades/press transforms.

Production build passed. verify-school-lessons passed with reduced motion;
verify-sample-conversion --motion passed the full public shadow completion and
account CTA flow with normal motion. No curriculum, scoring or save changes.
Deployed https://015375aa.bloom-juniors.pages.dev. Live main-cvVRf4-J.js and
guest/service-worker assets match 4/4; review fixtures excluded.
Rollback: https://b1f97084.bloom-juniors.pages.dev.

## In-app school discovery assignments - 2026-09-11

Founder clarified school content was unchanged and requested actual app work.
Added Changing shadows, Float or sink, and Fair sharing to the early (ages 4-6)
teacher lesson picker, with prediction/teaching/offline notes. These integrate
existing interactive discoveries into school assignments; they are not three
newly authored simulations. Nursery and junior catalogues remain age-specific.
Teachers can select up to two early activities. Mixed-age classes should be
split by age band for the same assignments; picker explicitly explains this.

Early pupil Dashboard now leads with ClassLessonHome when a teacher assignment
exists, replacing its generic hero while retaining the activity library.
AppWithProfile publishes fetched assignments into React state and refreshes on
home entry and window focus. Existing local assignments remain available offline.
Exact completion evidence drives pupil and teacher status; unrelated maths does
not complete Fair sharing, and old completions are not today's completions.
Normalized replay completion state counts today without duplicate reward sessions.
Unscored discovery observations no longer lower the weekly scored accuracy.

Found class-code pupils previously had no lesson-fetch route. Added read-only
/api/class-lesson-load using the existing signed class session. Rechecks pupil
membership, scopes school/class from the signed token, and returns only module
IDs for the requested day. No schema/RLS change or extra credentials introduced.
cloudStore uses this route for the matching stored class session. Teacher writes
still use existing Supabase class_lessons flow. UI waits for confirmed cloud
result before replacing local assignments; failed set/clear preserves the prior
lesson and shows an error. Local-only classrooms are explicitly labelled.

399/399 unit tests and production build pass. New security tests cover invalid/
expired tokens, pupil membership, class isolation and upstream failure. Browser
verify-school-lessons passes local teacher assignment -> real pupil router ->
shadow completion -> teacher status, save/clear failure preservation and class
session client fetch against an intercepted response. Synthetic records only.
Pupil mobile screenshot reviewed. No real authenticated two-device school test;
live assignment persistence and pupil completion sync still need verification.

Deployed https://b1f97084.bloom-juniors.pages.dev to production main.
Custom domain main-Cv7hL3oi.js, guest/service-worker assets match 4/4; new review
fixtures excluded. Live lesson API rejects unauthenticated requests with 401.
Rollback: https://cf31c218.bloom-juniors.pages.dev. No outreach sent.

## School UI/UX redesign - 2026-09-11

Founder disliked the previous school page. Rebuilt the public /schools layout
with a consistent cream/green palette and Nunito typography matching the family
homepage, lighter hero with Bumi and a real shadow activity link, simplified
navigation, and visible mobile sign-in. Asked optional direction preference;
none received before proceeding with warm/professional homepage consistency.

Replaced the long activity cards/always-open notes and invitation with a compact
selector and native details disclosures for teaching notes and family sharing.
Kept sample links, copy/fallback behavior, explicit browser-only sample scope,
free classroom terms and whole-school enquiry. Simplified pricing and FAQs.
Added linked enquiry labels with useId and restored the native role-select arrow;
no submission/backend behavior changed. This is not a teacher dashboard redesign.

Production build passes. Updated browser check passes locally and on production:
notes expand/collapse, three plans and their links, clipboard success/failure,
mobile sign-in, linked name field, widths 320/390/768/1280, no runtime errors.
Desktop/mobile screenshots reviewed. No enquiry submitted or live DB verification.
Published https://cf31c218.bloom-juniors.pages.dev to production main.
Custom domain main-BGCIPBUW.js and guest/service-worker assets match 4/4;
fixtures excluded. Rollback: https://4ad6cdd3.bloom-juniors.pages.dev.

## School discovery kit and email draft - 2026-09-11

Founder requested an email instead of calls and refreshed school content.
Updated /schools with a discovery-led hero and real activity preview, replacing
the fictional dashboard and unattributed pilot quote. Added SchoolDiscoveryKit:
three selectable plans (shadows, float/sink, fair sharing), prediction and
explanation guidance, supervised offline extensions, matching public sample
links and copyable parent invitations with clipboard-denied fallback.
Suggested audience is ages 4-6 with an adult. Explicitly states open samples
save in the browser and do not assign lessons or report to a classroom dashboard.
This refresh is the public school page/resources, not a teacher dashboard rebuild.
Existing classroom setup, enquiry form and free/whole-school terms retained.
Removed overbroad external-link/privacy wording and unverified response-time
promise from the school page. Existing enquiry form remains unchanged.

Prepared marketing/nursery-follow-up.md: concise email with real kit link,
one reply request, optional follow-up, and next step after interest. Nothing sent;
no responses, pilots, sales or learning outcomes claimed. No backend changes.

Production build and local/live verify-school-kit.mjs pass: three activity plans,
matching links/invitations, clipboard success/failure, mobile/desktop overflow,
and no runtime errors. Mobile screenshot reviewed. No enquiry was submitted.
Deployed https://4ad6cdd3.bloom-juniors.pages.dev to production main.
bloomjuniors.com main-CV32r1sM.js: main/guest/service-worker assets match 4/4,
test fixtures excluded. Rollback: https://e3739afa.bloom-juniors.pages.dev.
Authenticated cross-device and live school enquiry persistence remain unverified.

## Sample-to-account conversion - 2026-09-11

Founder asked to implement work toward selling Bloom. Asked whether to focus on
parents, nurseries, or both; no answer yet. Working assumption for the prepared
test is parents of 4–6-year-olds, consistent with the prior growth focus.

Added GuestParentNext after all three public sample completions. It explains
age-specific activities, child profiles and the parent area, with a direct account
CTA. Explicitly says sample progress stays browser-local and is not imported.
Removed the duplicate older picnic account pitch. Corrected the homepage picnic
card to describe sharing snacks, matching the actual guest activity.

useSampleFunnel emits existing GA4 sample_view/start/complete and the parent CTA
emits sample_account_click. Homepage cards emit sample_cta_click. Direct sample
entry captures campaign attribution. View/start/complete deduplicate per sample
per browser session; an already-completed sample does not emit a new completion.
No child names, emails, predictions or answers added to event payloads. Existing
sign_up still means actual account creation; clicks are not registrations/sales.

Prepared marketing/parent-sales-test.md: one invitation, one tagged shadow sample,
anonymous manual observation sheet and a seven-day funnel review. Not sent;
no ad spend, payment collection, pricing change or revenue/traction claim.
Paid positioning and outreach recipients still need founder direction; preserve
existing free-access promises. Real authenticated cross-device check is still
unverified as described below. No new database or duplicate analytics dashboard.

395/395 unit tests and production build pass. verify-sample-conversion passes
the interactive shadow funnel, campaign attribution, deduplication on reload,
all three completed-sample CTAs and registration entry without submission.
Mobile screenshot reviewed. Analytics network blocked during local testing:
event emission is verified, GA4 receipt and conversion uplift are not.
Deployed https://e3739afa.bloom-juniors.pages.dev to bloom-juniors/main.
Live main-DbkaHVg2.js, main/guest/service-worker assets match 4/4; fixtures excluded.
QA-tagged live shadow completion, reload, account CTA and registration entry pass
without runtime errors. No account was created. Rollback:
https://090387a5.bloom-juniors.pages.dev.

## Continue your discovery - 2026-09-11

User approved checking sign-in, saved progress and the return journey and asked
whether more is being added. Found a concrete return gap: Little Stars home
only chose from the picnic path, ignoring unfinished water/shadow experiments.
SimpleChildHome now selects the most recently updated unfinished activity among
picnic, basket, sharing, water and shadow. The main card says Continue your
discovery and shows the saved experiment number for science. It resumes existing
state without new storage or schema, excludes completed activities, and supports
intentional replay. Tiny and Junior already have resume actions for their main
missions. Guest samples remain browser-local and are not imported into accounts.

395/395 unit tests pass. New verify-resume-discovery browser check passes exact
water/shadow round resume, latest activity, reload, completion removal, fallback
to another unfinished activity, 200% text layout and single completion record.
Connected-adventures regression passes. verify-progress-sync-browser now enables
its test-only cloud branch explicitly rather than depending on a local .env;
passes actual hook outbox persistence, profile switching, offline reload,
reconnection and a fresh browser context against an isolated synthetic backend.
Production build passes with existing bundle-size/Browserslist warnings.
Deployed https://090387a5.bloom-juniors.pages.dev to bloom-juniors/main.
Live bloomjuniors.com main-DwyA82C_.js and main/guest/service-worker assets match
4/4; local fixtures excluded. Public shadow completes all three experiments,
reloads with one local record and has no runtime errors (voice muted).
Rollback: https://ecdd0324.bloom-juniors.pages.dev. No auth/backend changes.

Real account sign-in/cross-device cloud save is NOT verified this session.
Supabase connector twice returned an authorization-accepted/retry message but
did not expose projects. The user said they logged in, but CUA twice returned
zero connected browsers/tabs. This laptop has no .env.local or saved test-account
credentials. Do not confuse user login with agent access, claim synthetic checks
are live Supabase verification, or copy a real child's progress into test data.
Next verification needs a connected signed-in browser or dedicated test account.
Family-pilot observation remains outstanding; no outreach messages were sent.

## Site-wide design follow-through deployed - 2026-09-11

User reported the old appearance on the public homepage and then clarified
"all the places". The earlier release had changed Explore and lesson controls,
not the public homepage; this was a scope gap, not a stale custom-domain cache.

Production now uses PublicLanding: "Little discoveries. Growing minds.", Bumi
on a calm illustrated surface, three direct real sample links (/play,
/play/float, /play/shadow), age-group explanations and parent/account entry.
The previous WorldLanding remains available to its existing preview routes.
No new marketing claims, account requirements or lesson completion rules.

Shared bloom-design.css refreshes all three family home surfaces, library
cards/navigation, account setup/sign-in, age/profile selectors and ParentZone.
Parent text is larger and clearer, tabs wrap, and tab transitions fade without
horizontal overflow. Tiny/Junior ScreenEnter now fades. Little Stars home uses
a solid layout with Bumi and speech in normal flow, including enlarged text.
Focused controls are visible; shared navigation uses 48px targets. Age-specific
colours, game geometry and gameplay remain. This is a shared design-foundation
pass across the app, not a bespoke redesign or accessibility audit of every
legacy activity, founder/admin page or static blog article.

Verification: 391/391 unit tests; production build; verify-site-design (public
mobile/desktop, 320px at 200% root text, signup/sign-in entry, all three homes,
libraries and parent PIN navigation); design-polish; tiny-picnic;
market-mission; connected-adventures. Screenshots visually reviewed. Existing
bundle-size and Browserslist warnings remain. Tests use synthetic local
profiles; no real family-account authentication/cloud-save or physical-device
audio testing performed.

Published https://ecdd0324.bloom-juniors.pages.dev to bloom-juniors/main.
Live bloomjuniors.com main-xhe2ENG1.js; main/guest/service-worker hashes match
4/4 and local review fixtures are excluded. Live Chrome homepage, sign-in and
registration entry plus mobile/desktop/enlarged layout checks pass. Live guest
shadow also passes all three experiments, completion, reload and one locally
saved session with voice muted and no runtime errors. Rollback:
https://cbecaad0.bloom-juniors.pages.dev. No backend configuration changes.
Source remains on feature/design-principles-20260911. GitHub push has not been
retried: an earlier automatic approval review rejected source export, and the
subsequent user authorization was specifically for production deployment.

## Design principles pass deployed - 2026-09-11

User requested implementation after reviewing the Emil Kowalski and Dickwu
apple-design guides against Apple/WCAG guidance. Applied the selected principles
to Bloom's existing visual identity; no third-party skill installation or native
Apple compliance claim. Future rules are in docs/DESIGN_PRINCIPLES.md.

Little Stars Explore now has ten subject-specific vector illustrations instead
of reused scenery, aligned card artwork and larger/darker descriptions. Shared
LessonHeader gives plate picnic, basket/sharing, water and shadow the same Back,
Hear again and voice control order with 48px targets and keyboard focus. Screen
transitions use short fades instead of full-screen spring zoom. Drag previews
retain the original art size and grab offset; pointer hit testing, cancel, tap
and keyboard alternatives remain. Added pressed feedback, reduced-transparency/
increased-contrast treatments, and mobile water layout that grows with text.

391/391 unit tests pass. verify-design-polish passed 320px, 390px and desktop,
200% root text sizing in tested views, card-description contrast >=4.5:1,
keyboard focus, header sizes and off-centre drag/cancel. Browser regressions
passed: connected-adventures, activity-voice, play-drag, guest-drag,
float-discovery and shadow-discovery. Mobile/desktop and enlarged-text screenshots
visually reviewed. Production build passes with existing bundle/Browserslist
warnings. These are synthetic browser checks, not a whole-app accessibility audit
or physical-device sound/touch/cloud-save verification.

Deployed https://cbecaad0.bloom-juniors.pages.dev to bloom-juniors/main.
Live bloomjuniors.com main-DY674YTn.js and main/guest/service-worker hashes match
4/4; local review HTML excluded. Live guest shadow flow completed all three
experiments and reload with one saved record, no runtime errors (voice muted).
Rollback: https://d33f5626.bloom-juniors.pages.dev. Cloudflare OAuth refreshed via
Wrangler automatically. Source branch: feature/design-principles-20260911.
Private configuration remains ignored. Local preview running at 127.0.0.1:5173.

## Shadow discovery shipped - 2026-09-10

Founder authorized continuing to build and publish while asleep. Built one
complete next lesson: How can we change a shadow? Little Stars > Explore >
Change a shadow, plus public /play/shadow and the optional continuation from
the floating/sinking recap. Three narrated prediction/experiment/observation
rounds: move a torch closer, farther, then switch it off. Touch buttons and a
keyboard-accessible range input control a geometric side-view model; the card
and wall remain fixed. Includes Bumi, shared voice controls, optional free
exploration after completion, an offscreen family prompt, replay and finish.
Scientific model and primary educational references: docs/SHADOW_DISCOVERY.md.

Profile progress is normalized and merged through existing storage; one first
completion is preserved across replay and cloud merge. Guest data stays in its
own local key. Parent Learning at a glance includes original shadow predictions
and model outcomes without scores or mastery claims. Module is lazy loaded.

391/391 unit tests pass. Shadow browser test passed prediction gates, keyboard
range movement, touch button alternatives, geometry change, narration calls,
three rounds, guest reload/replay, profile Explore/finish/PIN parent recap/reload,
mobile fit and reduced motion. Existing float and parent snapshot checks pass;
float regression now verifies its continuation to shadow and return. Mobile and
desktop screenshots visually reviewed. Tests use synthetic records; no physical
device audio or real account cloud-save verification. Production build passes
with existing bundle/Browserslist warnings.

Published https://e7741a2d.bloom-juniors.pages.dev, then polished the water-to-shadow
button label in https://d33f5626.bloom-juniors.pages.dev (bloom-juniors/main).
Final main asset main-EP1W4Yv8.js. Final custom-domain main/guest/service-worker
hashes matched 4/4; the final live guest walkthrough passed again. Local review
HTML fixtures excluded. Rollback https://6519e4e5.bloom-juniors.pages.dev.
Live Chrome guest walkthrough completed all three experiments and verified
reload plus one saved local session without runtime errors. Voice was muted in
the live check. Source publication branch: feature/shadow-discovery-20260910;
includes the earlier parent recap and reviewed Node 24/local setup fixes so the
published source captures this laptop's tested state. No private migration files.
This is a completed bounded release, not an ongoing scheduled overnight job.

## Parent science overview deployed - 2026-09-10

User explicitly requested production publication. Cloudflare OAuth restored on
the new laptop after correcting the terminal working directory. Retrieved the
existing Pages production public frontend configuration and rebuilt successfully;
no backend secrets or production settings changed. Deployment to the existing
bloom-juniors/main project completed at https://6519e4e5.bloom-juniors.pages.dev.
https://bloomjuniors.com and the immutable release each matched 4/4 main/guest/
service-worker asset hashes; local review HTML fixtures excluded. Main bundle
main-DNRA8jIG.js. Rollback: https://53a18dce.bloom-juniors.pages.dev.

Live Chrome mobile home rendered without runtime errors; served bundle contains
the expected production Supabase public configuration and new parent science
recap. No real account sign-in or cloud-save test performed. Earlier feature
verification remains 387/387 unit tests and successful mobile/desktop parent
flow checks. Existing bundle-size/Browserslist warnings remain. Production is
updated; source changes are still uncommitted locally, including earlier laptop
setup fixes. OAuth configuration and recovered build settings remain only in
ignored .migration paths. No credentials belong in this handoff or Git.

To review: sign in at bloomjuniors.com, select Little Stars, try Explore > Will
it float?, then open Parents > Learning at a glance with the actual parent PIN.
The review-fixture PIN is not a production account password. The proposed next
child activity is the shadow discovery; it is not implemented or running as a
background task.

## Discover with Bumi parent overview built locally - 2026-09-10

Production publication was subsequently explicitly requested. Preflight found no
Wrangler authentication and no local frontend environment configuration. Started
interactive Cloudflare OAuth login with configuration/logs under ignored
.migration paths; user sign-in is required. No deployment attempted: the current
local build lacks production Supabase configuration and must not replace the live
authenticated app. After login, retrieve existing Pages production settings,
rebuild with the correct public frontend configuration, deploy to the existing
bloom-juniors project, and verify live asset hashes and fixture exclusion.

Founder requested implementation of the proposed next feature. Little Stars'
PIN-gated Learning at a glance now includes Will it float? alongside picnic
adventures, selecting the most recently updated supported activity. Shows partial
experiment count, recorded predictions and scripted observed outcomes without
scoring guesses, and a grown-up clay-boat conversation/experiment prompt.
Unfinished discovery gives its Explore location for continuing. First completed
session evidence survives replay/reload, including when only the session remains.
Other age groups retain their own summaries. Uses existing progress/session data;
no storage schema or cloud configuration changes.

Verification: 387/387 unit tests pass; production build passes with existing
bundle-size/Browserslist warnings. Extended verify-parent-snapshot.mjs passed
PIN access, existing picnic regression, partial science progress, completed recap
after replay/reload, four prediction records, mobile fit and return navigation.
Mobile/desktop screenshots visually inspected at tmp/parent-science-mobile.png
and tmp/parent-science-desktop.png. Used installed Chrome through the existing
migration helper because agent-browser CLI is unavailable. Browser fixtures use
synthetic local records and block external requests; real cloud saving and
physical-device checks remain outstanding. Local preview running on port 5173.
No commit, push or production deployment this turn. Earlier laptop setup edits
remain intact. Next: review this feature locally, then publish when requested;
next child-content candidate remains the proposed shadow discovery, not built.

## New laptop local development restored - 2026-09-08

Restored C:\Sanju_Projects\EduApp from current bloom-juniors main f5899a4,
which is newer than the private morning migration archive and includes narrated
floating/sinking and the activity voice guidance. Git history and GitHub access
are available. Local setup branch: setup/new-laptop-20260908; fixes are uncommitted.
No push, deployment or production data changes were performed.

Downloaded the private EduApp-20260908.zip release and verified its expected
SHA256 and every one of the 1,545 manifest file hashes. The archive also contains
two restore metadata files. Full immutable source is preserved in .migration/
snapshot; ZIP, remote handoff, manifest and verification evidence remain under
.migration/. Copied 863 missing assets/review/source-support files to their
original locations without overwriting current source. Git-local exclusions
protect the private migration files from accidental public commits. Do not
replace the newer canonical handoff with the archive's earlier state.

Node 24.19.0/npm 11.17.0 installed; npm ci completed. Fixed Node 24 test discovery
and the webhook test's read-only global crypto assignment. Fixed an actual blank
page without environment files by guarding the Node process.env fallback in the
browser. Excluded backup directories from Vite watching after Windows EBUSY
interrupted the server during extraction. All 384 unit tests pass; production
build passes with existing bundle-size/Browserslist warnings. npm audit records
22 vulnerabilities (2 low, 5 moderate, 15 high); no forced dependency updates.

Installed Google Chrome verified the home page without runtime errors and passed
float-discovery, connected-adventures, parent-snapshot, adventure-finish,
guest-drag, activity-voice and PIN keyboard checks. PIN recovery passed on mobile
and desktop using the recovered isolated review server on port 5174, required
for its test-only account configuration transform. All these are synthetic local
checks, with external calls blocked or speech replaced. Browser package downloads
repeatedly disconnected; use .migration/browser-use-chrome.mjs with installed
Chrome for now. Physical-device sound/touch and real cloud saving remain untested.

Local frontend left running at http://127.0.0.1:5173; startup/log details and daily
commands are in docs/LOCAL_DEVELOPMENT.md. Environment files, private keys, account
sessions, database/storage backups and browser-only progress were omitted from
the archive and remain outstanding. Asked whether the old .env.local is available;
no configuration transfer confirmed yet. Next concrete step: securely restore
local frontend/backend configuration and verify real account sign-in and persisted
cloud progress. Then resume product work from the Discover with Bumi state below.

## Discover with Bumi implemented - 2026-09-08

User authorized building the narrated floating/sinking experience and pushing
changes to Git. Added FloatDiscovery, four original illustrated experiments
(cork, pebble, clay ball, same clay shaped as a hollow boat), spoken prediction /
drop / observation / explanation, touch drag with tap/keyboard alternative,
reduced-motion support, recap and adult-supervised offscreen prompt. Model is
scripted, not a physics simulator. Background source in docs/FLOAT_DISCOVERY.md.
Entry Little Stars > Explore > Will it float? Guest /play/float; picnic guest
recap also links there. Profile draft normalization/merge uses existing storage;
one first-visit session is recorded, repeated predictions are not scored and
replay does not duplicate the first record. Guest data stays separate/local.

Verification so far: 384/384 unit tests; new browser test verifies real touch
cancel/drop, prediction gate, narration calls, four experiments, reload/resume,
recap/replay, reduced motion, mobile width and authenticated-app fixture entry.
External APIs blocked in browser test, no physical child-device test. Build passed;
isolated staged-source checkout build also passed after adding the required
world-preview.css landing dependency. Shared voice regression passed.
Production updated to https://53a18dce.bloom-juniors.pages.dev; live domain
https://bloomjuniors.com matches main-Dej7Phjo.js and existing guest assets (4/4
release hashes, test fixtures excluded). Rollback d3467af6.bloom-juniors.pages.dev.
Git publication branch: feature/discover-with-bumi-20260908. This commit includes
previously deployed but uncommitted runtime dependencies, not only the new lesson.
Git HTTPS cannot reach github.com:443; authenticated GitHub API is reachable.
Existing app repo is public; publish only reviewed code/runtime assets/tests/docs,
including earlier deployed dependencies needed for a runnable checkout. No local
credentials, private migration archive, or marketing/audit screenshots included.

## Proposed next build and growth focus - 2026-09-08

Founder asks what to build next, how to scale/fundraise, and reports repeated
Instagram videos have not worked. Recommendation (not a new implemented feature):
focus acquisition on ages 4-6, spoken interactive everyday learning. First audit
existing founder metrics and guest /play instrumentation end-to-end; do not build
a duplicate analytics dashboard. Distinguish views, visits, starts, completions,
eligible repeat households, and actual paid demand; exclude QA/founder accounts.
July 31 Instagram baseline in this handoff is historical, not current analytics.
Test three concrete real-interface demos with one no-account sample destination,
and recruit through relevant community organisers/tutors with a tiny observation
request rather than a school-wide pilot. No messages sent or spending authorized
by this recommendation. A ten-family goal is an experiment target, not traction.
Next child-content candidate after first-use evidence: one short Bumi narrated
prediction/interactive science story (e.g. floating and sinking), developed within
the existing learning format; avoid a new library or all-age expansion now.
Scale in evidence-led steps: returning families, paid demand, measured delivery
costs, then infrastructure load/permissions audit and channel expansion. Prepare
funding evidence and costs now; no invented traction, ask, valuation or funding
promise. Hub71 official programme pages checked; eligibility/application terms
must be checked before submission. No application made.

## Spoken activity guidance deployed - 2026-09-08

User reports daughter cannot read picnic/apple instructions. Added shared
useActivityNarration and ActivityVoiceControls to PicnicAdventure and
CollectionAdventure (basket/snacks, including guest /play). Voice defaults on,
speaks round instructions and check/help/completion cues, avoids narration on
every drag/placement, offers Hear again and persistent automatic-voice mute.
Direct visits wait for first pointer/key gesture to satisfy browser audio rules;
previously activated visits speak after entry. Unmount stops speech. Production
uses existing Azure speech controller/cache. No new speech provider or child data.

Build passed; 381/381 tests passed. New verify-activity-voice.mjs passed browser
checks for gesture start, no placement interruption, spoken correction, mute,
manual replay, persisted preference, plate picnic guidance and mobile width.
Existing guest touch-drag end-to-end passed. Real Azure endpoint returned 200,
23040-byte audio, decoded non-silent 2.88 seconds and completed browser playback.
No physical-device/human acoustic test performed.

Production https://bloomjuniors.com now matches immutable release
https://d3467af6.bloom-juniors.pages.dev. Main main-ClmVIWF_.js; guest
PlayPicnic-CV3B99dt.js; live release verification 4/4 hashes matched, fixtures
excluded. Rollback afba8b50.bloom-juniors.pages.dev. Existing bundle-size warning.
IMPORTANT: immutable laptop migration ZIP eduapp-20260908 predates these voice
changes. Refresh migration backup before returning laptop; do not claim this
new source is already present in that archive. Source workspace remains dirty.

## New-laptop Codex prompt saved - 2026-09-08

Saved docs/NEW_LAPTOP_CODEX_PROMPT.md locally and published the identical file to
private laptop-migration/projects/EduApp/NEW_LAPTOP_CODEX_PROMPT.md. Remote content
verified byte-for-byte and linked from the repository README. Covers authenticated
release download, exact ZIP checksum, manifest checks, no overwrite, newer handoff,
secure missing configuration, restore/build/browser checks, original Git history
and product context. This supplementary prompt is outside the immutable ZIP; no
archive was replaced. Copy its prompt into Codex on the new laptop. No credentials.

## Private EduApp migration archive verified - 2026-09-08

User explicitly requested a laptop-migration GitHub repository for zipped projects.
Created and verified PRIVATE sanjuveed-debug/laptop-migration. EduApp snapshot ZIP
contains1545files,596382973bytes; all src/functions files included, plus eligible
original artwork/video/project documents. Release tag eduapp-20260908. SHA256:
150cd0b9a661ffe8d30569a2057f682a91f707e6dff16e4bfd42980df4da8db6.
Uploaded archive and checksum, downloaded both back through authenticated GitHub,
verified archive hash, exact entry list and all1545individual file hashes.
Remote transfer integrity PASSED. New-laptop install/build/access test not done.

This is NOT the raw whole folder or a complete-laptop backup. Manifest records177
excluded path entries and5additional flagged files. Environment credentials,
browser sessions, signing/private keys, logs/credential-bearing audit screenshots,
nested ZIPs, dependencies/build caches, local tool caches and .git excluded. Two
older audit scripts had literal passwords; three generated tmp bundles were
withheld. Scanner prints paths/reasons only; no credential values copied into docs.
Every src/functions file passed inclusion check. Secure transfer of omitted
configuration, cloud/database backup/access and browser-only data still outstanding.
Other project paths requested asynchronously; none supplied/included yet.

Git HTTPS push timed out twice; authenticated GitHub REST API worked. Backup index,
restore instructions and manifest were committed through the standard Contents API.
Local .laptop-migration/repository/.git has an unpushed initial index commit; do NOT
force-push it. Original bloom-juniors repository/history unchanged by this backup.
Private release archive is separate from GitHub's automatic Source code.zip; cloning
the backup index does not download the ZIP. Use release Assets or gh release download.
Current verification/restore status belongs to backup repository docs; handoff in
the immutable ZIP naturally predates this post-upload status entry. Local archive,
downloaded proof and helpers are in ignored .laptop-migration/. The reusable scan
script is scripts/prepare-laptop-archive.py. Keep old laptop until secure restore
and access checks complete.

## Laptop migration inspection - 2026-09-08 (historical)

Founder will return this laptop; USB unavailable. Inspected EduApp workspace only.
Current local branch handoff/laptop-migration-20260902; HEAD208133d datedSept2;
hundreds of modified/untracked entries since then. Recent Pages releases do not
mean those source changes are committed/pushed. Metadata-only inventory excluding
dependencies/build/deployment caches found about0.91GiB, including ignored original
videos and assets. docs/LAPTOP_MIGRATION_CHECKLIST.md records Git + private assets/
secure secrets + second-laptop restore verification. No push, cloud upload, remote
commit verification, database backup or complete-laptop backup performed in this
inspection. Do not mark migration complete or advise returning the laptop yet.

## Connected adventure completion and direct return - 2026-09-08

Added shared AdventureFinishChoices to plate picnic, basket/sharing, Tiny Shapes
and junior Market completion scenes. Brief reduced-motion-aware arrival, accessible
focus, explicit next destination, Finish for now, and smaller replay action.
Existing Bumi acknowledgements/offscreen prompts remain; plate picnic now also
shows Bumi on completion. No forced countdown or autoplay into another game.
Basket continues to sharing; sharing now opens Sound Pop rather than a button
labelled Next silently returning home. Tiny/Market offer their existing libraries.
Guest sharing continues to its parent recap or finishes to the public landing.
Finish returns home without reset; replay is explicit. Existing navigation stops
speech; speech owner cleanup remains unchanged.

Found and fixed a real return friction: Little Stars' splash routed children with
a first completed mission to a mandatory mood screen on later visits. Splash now
goes to home directly. Existing other mood entry/features are unchanged. A seeded
browser test initially lost unrelated profile settings, then exposed this mood
detour after its fixture was corrected. Final verification uses a complete local
synthetic profile and validates completed-report preservation over finish/reload.

All381 Node tests passed. Browser checks passed: connected-adventures, tiny-picnic,
market-mission, picnic-profile (updated old resume/finish button expectations),
guest-touch and adventure-finish (both choices/report preservation/direct home/
Sound Pop destination). Tiny/market existing Explore paths passed; their new
completion-to-library callbacks use those same routes. Mobile completion choices
inspected at tmp/adventure-finish-mobile.png. Browser progress tests are synthetic
local-only with external/API requests blocked, not a new authenticated cloud-save
or physical-phone test. One non-personal live speech request returned200,
23040bytes,2.88sec, non-silent audio and successful browser playback. No human
acoustic assessment or new voice service. Build exit0; existing bundle warning.

Published https://afba8b50.bloom-juniors.pages.dev (bloom-juniors/main).
Custom domain https://bloomjuniors.com main/guest JS/CSS/SW hashes matched4/4;
review fixtures excluded. main-cSSY2Dg9.js969.23kB/280.21gzip;
PWA61 entries2464.45KiB. Rollback2946d4ab. Local development server stopped.

## Parent learning overview - 2026-09-08

Founder approved the parent experience pass. ParentZone now leads with a
PIN-gated Learning at a glance section for family profiles, before rewards/stats.
It uses existing normalized picnic records for the selected age: tiny shapes,
Little Stars plate/basket/sharing adventures, or junior mini-market. Shows the
most recently updated supported adventure, its learning activity, completion or
partial progress, recorded demonstration/working-hint use, one offscreen prompt
and an age-appropriate suggested activity. Return button takes the parent back
to the existing child's home, rather than launching a game without context.

Completion evidence remains the first completed visit on replay; no mastery or
independent-work claim. Empty state explicitly has no saved adventure progress.
The scope note says this overview covers picnic adventures, not all app learning.
Classroom ParentZone is unchanged. No new schema, AI calls, scoring or persistence.
Older Daily Journey and weekly insights are in expandable More weekly insights
to avoid competing primary recommendations. Existing detailed adventure recaps
remain visible in Weekly Story.

Five parent-learning-snapshot tests passed: age-specific empty state, unfinished
help evidence, completed/replay evidence, cross-age filtering and partial market
stage/hint. verify-parent-snapshot.mjs passed actual PIN-gated empty/partial
overview, recommendation, mobile fit and return to saved child activity. Existing
connected-adventures walkthrough passed completed reports, help, replay and parent
PIN/recaps. Browser fixtures are synthetic local-only, with external/API traffic
blocked; no new live authenticated cloud-save verification or outreach this turn.

Published https://2946d4ab.bloom-juniors.pages.dev (bloom-juniors/main).
Custom domain https://bloomjuniors.com main/guest JS/CSS/SW hashes matched4/4;
review fixtures excluded. Build exit0; main-B5SFKdiv.js968.56kB/279.94gzip;
PWA61 entries2462.62KiB. Existing main bundle and Browserslist warnings remain.
Rollback: https://bb23575c.bloom-juniors.pages.dev. Final compact overview screenshot
inspected at tmp/parent-at-a-glance-mobile.png. Local development server stopped.

## Parent PIN keyboard and pending-request polish - 2026-09-07

Founder authorized a bounded additional improvement before sleeping. GuardianLogin
now has a labelled, masked numeric PIN input with digit filtering, four-digit
limit, Backspace/editing, visible focus and Enter submission. Existing keypad
updates the same input. A synchronous ref guards concurrent login callbacks;
email/password/PIN, keypad and mode-change controls disable during login. Guard
releases in finally so rejection/network failure can be retried. No auth backend,
PIN reset, account data or credential-storage changes.

verify-pin-keyboard.mjs passed typed/mixed keypad input, filtering, Backspace,
masking, Enter, slow rejected callback, repeated Enter blocked, controls disabled
and successful retry. verify-pin-recovery.mjs passed mobile390 and desktop1440
expired-session transition/prefill/focus/PIN preservation/credential retry. Two
login-error tests passed. Tests used synthetic callbacks and blocked external/API
traffic; no real account credentials submitted. Mobile recovery screenshot checked.

Published https://bb23575c.bloom-juniors.pages.dev (bloom-juniors/main); custom
domain https://bloomjuniors.com main/guest JS/CSS/SW hashes matched4/4 and review
fixtures excluded. Build exit0; main-CWrIWs-H.js963.47kB/278.39gzip, PWA61 entries
2457.32KiB. Existing bundle/Browserslist warnings remain. Rollback5de36b3c.
Local development server stopped. This bounded pass is complete; no background
work or new outreach is scheduled by this turn.

## Focused Little Stars home and contextual Bumi - 2026-09-07

Founder confirmed login worked after signing in again. Account access is restored
according to the founder; the earlier synthetic verification limitation remains
historically accurate for that release.

This slice puts Little Stars' suggested activity before the three optional picnic
path choices, compacts its mobile scene and uses Continue adventure for resumed
work. Explore filters, discoveries, parent access and profile switching remain.
Home Bumi idles until greeted and names the suggested activity in the bubble.

Collection and plate adventures give Bumi an explicit screen-space drag target,
so gaze follows the held object even beyond the usual nearby-pointer radius.
Dragging gets release guidance and a pointing reaction. Fruit placement gets a
short nod and factual count/check prompt, returning to idle after2.6seconds;
correctness celebration remains tied to submitted answers. Reduced-motion visits
keep gaze centred. No schema, scoring, authentication or voice changes.

Verification: verify-home-companion.mjs passed mobile primary-action position,
Explore/filter/launch, drag gaze/release message, placement count/nod/reset and a
fresh reduced-motion visit. Mobile screenshot inspected. Connected-adventures and
guest-touch regressions passed; nine companion motion tests passed. Browser tests
use isolated synthetic progress with external/API traffic blocked. No new live
authenticated save or physical-device test. Runtime switching of the OS motion
preference was not confirmed; the fresh reduced-motion visit passed.

Production deployment: https://5de36b3c.bloom-juniors.pages.dev, bloom-juniors/main.
Custom domain https://bloomjuniors.com hash verification passed4/4 for main,
guest JS/CSS and SW; review fixtures excluded. Build exit0; main-BFI-1i-A.js
963.00kB/278.15gzip; PWA61 entries2456.77KiB. Existing bundle/Browserslist warnings
remain. Rollback: https://03c5cdd3.bloom-juniors.pages.dev. Production guest touch
walkthrough passed both rounds, cancellation/outside drops, reload and recap with
isolated local progress and API traffic blocked. Local development server stopped.

## Expired PIN sign-in recovery released - 2026-09-07

Founder reported inability to unlock with PIN; screenshot showed existing
"Your saved sign-in has expired" error. GuardianLogin previously left the user
on the keypad with the email-login toggle below the fold. It now automatically
opens full login for that explicit callback result, prefills the known email,
preserves the entered PIN, clears the password, focuses its field and scrolls
the recovery explanation into view. A visible email/password option also appears
above the keypad in normal quick-unlock mode. Recovery cannot toggle back to the
known-expired quick unlock. No PIN reset, progress deletion, session bypass or
authentication backend change. User still needs their account password (and
valid PIN); their real account sign-in has NOT been confirmed this turn.

verify-pin-recovery.mjs passed isolated synthetic callback tests at390/1440px:
expired response, visible recovery, prefilled email, focused password, retained
four-digit PIN and full credential retry. External/API requests blocked. Mobile
screenshot inspected. Both guardian-login-errors regression tests passed. Vite
and PWA build completed; PowerShell redirected stderr reported exit1 alongside
Browserslist/bundle warnings, but log confirms completed build and generated SW.
Production uploaded successfully: https://03c5cdd3.bloom-juniors.pages.dev.
Custom-domain hash verification passed4/4 for main/guest JS/CSS/SW; review fixtures
excluded. main-BEOAx9hx.js962.09kB/277.86gzip, PWA61 entries2455.02KiB.
Rollback: https://5bebdd3a.bloom-juniors.pages.dev. Local server stopped.

## Touch picnic and public guest sample released - 2026-09-07

Founder approved implementation and recruitment with full authority. The proposal
below is now implemented for the picnic activities; it is retained as history.
Live sample: https://bloomjuniors.com/play. Production release:
https://5bebdd3a.bloom-juniors.pages.dev (bloom-juniors/main). Custom domain verified.
Rollback: https://ba1dabd6.bloom-juniors.pages.dev.

Shared usePlayDrag hook replaces native/duplicated drag paths in PicnicAdventure
and CollectionAdventure. Mouse, touch and pen use pointer capture, a visible
ghost, forgiving whole-station targets, highlight and edge autoscroll. Cancellation,
outside drops and post-drag click suppression prevent accidental double placement.
Tap and keyboard placement/removal remain. Collection scenes have richer coloured
plates, fruit landing animation and contextual Bumi reactions; reduced motion is
preserved. Existing approved artwork is reused; no new 3D engine or voice service.

New PlayPicnic route plays both Share the Snacks rounds for ages4-6 without an
account. Guest progress uses only bloom_guest_snacks_v1 in the browser, with storage
failure messaging; it does not import into account progress. Completion presents
a parent recap, optional parent-account link and explicit email feedback link.
Public landing primary CTA now links to /play. Guest mobile layout is compact and
retains tap-to-remove on plates. No schema, billing or account-save changes.

Verification: 376/376 Node tests passed. verify-guest-drag.mjs passed locally and
on production with actual Chromium CDP touch events: cancellation, outside drop,
single placement, tapping, reload, both rounds, recap and account-storage isolation.
verify-play-drag.mjs passed mouse plate relocation, wrong-fruit rejection and
keyboard selection/place/remove. Guest landing entry, existing picnic-profile and
connected-adventures browser regressions passed. Mobile screenshots inspected;
no horizontal overflow/runtime errors. Tests used isolated synthetic progress and
blocked external/API traffic; no physical-device or new authenticated cloud-save
verification claimed. Historical R01 database authorization audit remains open.

Build succeeded; existing main bundle warning remains. main-CqCjli2a.js
961.22kB/277.59gzip; PlayPicnic-BAPiecDx.js 2288bytes; PlayPicnic-CnLmyPH6.css
2663bytes; PWA61 entries/2454.17KiB. verify-guest-release.mjs verified custom-domain
main, guest JS/CSS and SW hashes4/4 and excluded three review fixtures. Functions
compiled/uploaded. Local development server stopped.

Recruitment moved beyond preparation: one personalised organiser enquiry was sent
through the founder's connected Gmail to the published Homeschooling Hub contact.
Gmail confirmed SENT (message/thread 1a07d05f3aa278eb). See
marketing/guest-picnic-outreach/README.md and organiser-enquiry.txt for source and
exact message. No replies, families, partnerships or conversions confirmed; no
social posts, membership submissions or scheduled follow-up. Zero cash spent.

Actual synthetic touch gameplay demo exported to
marketing/guest-picnic-demo/drag-picnic.mp4: 18.8sec,1080x1920,H.264,silent,
footer captions, no child footage. Opening/loading trimmed and frames inspected.
Not posted. README records the source recording and suggested post copy.

Next: gather opt-in parent observations through suitable public/community routes;
evaluate actual confusion and replay evidence before expanding the game catalogue.
Keep the founder's personal network out of the critical path. The remaining DB
audit and physical-device checks are separate outstanding verification work.

## Founder observation and next interaction proposal - 2026-09-07 (historical)

Founder reports their children engage more with colour, animation and drag/drop,
and reiterates that no personal network of willing test families exists. Treat this
as useful founder observation, not demonstrated learning/retention across users.
Do not make warm-network recruitment a dependency for continued product work.

Proposed next slice (not implemented or deployed): upgrade the existing picnic
activities with real phone/tablet dragging, forgiving drop targets, visible
object placement, contextual Bumi responses and richer purposeful colour. Preserve
tap/keyboard alternatives and reduced-motion support. Prioritize one polished
interaction over adding a catalogue of new games. Consider a short guest sample
with no signup before asking a parent to save progress; inspect/reuse the existing
public preview rather than claim this new sample is already connected.

Recruitment proposal: lower the first ask to a short game plus one observation;
use parent-community organisers and relevant small creators to reach opted-in
adults. A 15-minute session becomes an optional follow-up, not the initial hurdle.
Do not assume volunteers live in UAE; keep cohort/country evidence separate.
Official https://duneha.org/ describes a Dubai/northern-emirates homeschool family
association; a possible organiser route, not a confirmed partnership or posting
permission. https://dreamplacedubai.com/ explicitly describes a gadget-free venue,
so excluded from an on-site app-demo recommendation. No outreach sent. Zero cash
recruitment remains the constraint; no response or conversion guarantees.

## Super Kids mini-market released - 2026-09-07

Founder said go ahead with the Super Kids mission and recruitment materials.
Published https://ba1dabd6.bloom-juniors.pages.dev (bloom-juniors/main);
custom domain https://bloomjuniors.com verified. Rollback 5ebff3df.
main-DZJb6gKV.js958.05kB/276.56gzip; KS2App-o5IhLMLB.js167.54kB/48.36gzip;
KS2App-CiuAfY0O.css; PWA59 entries2442.69KiB. Existing main-bundle warning remains.

Family junior profiles now open MarketHome, a Super Kids mission desk with one
start/resume action, a market illustration, Explore all subjects and My discoveries.
Mandatory home mood interstitial is bypassed. Classroom dashboard and existing
subjects/premium gating remain; legacy Explore includes a return-home button.
No change to public landing page, accounts, billing or database permissions.

MarketMission (The picnic budget) asks for exactly four fruits and four drinks
with 12 pretend market coins. Apples2, bananas1, water1, juice3; quantities0-4.
There are nine affordable baskets. Children choose a basket, calculate total,
calculate coins left, then select a reason that fits their basket. Over-budget
correct totals explicitly trigger revision. Prices are pretend; no real purchases.
Hints show group multiplication or counting up to12; selected preferences are not
scored. Offscreen prompt changes the context to two people and six counters.
Original SVG item/stall art; scoped responsive CSS; existing Bumi rig and optional
Read to me speech. Large quantity buttons, numeric keyboard, keyboard submission,
reduced-motion styling. No generated images, new voice service or 3D engine.

Versioned marketMission progress has pure reducer/normalizer/report/merge logic.
Every quantity, answer, attempt and help state uses existing useProgress saving.
One market-first piggybank session on first completion, zero stars/coins; replay
preserves first report and stale incomplete cloud snapshots cannot erase it.
Parent Weekly Story shows spending/leftover, basket/cost/change checks, help use
and chosen reason with explicit limits on mastery/offscreen-help interpretation.
Unchanged repeated answers count once. No arbitrary child free text collected.

Verification: full376/376 tests passed, five new market tests covering all nine
valid baskets, over-budget revision, empty/duplicate checks, input bounds,
reload/corruption, help evidence, replay/stale merge and session dedup.
verify-market-mission.mjs passed actual KS2App/useProgress in synthetic local
profile: quantity errors, typed-answer reload, over-budget revision, cost/change,
hints, explanation, discovery, parent PIN/recap, replay and legacy Explore.
Mobile390x844 home/shop screenshots and desktop1280x900 explanation inspected;
no horizontal overflow or runtime errors. Existing Tiny and connected Little
Stars browser scripts also passed. Browser traffic outside local fixture blocked;
no new live authenticated save or physical-device audio/touch test performed.
Build succeeded; verify-market-release.mjs checked custom-domain main, KS2 JS/CSS
and SW against local hashes4/4 and excluded all three review fixtures from dist.
Local server stopped. Historical R01 authorization audit remains open.

Recruitment materials: marketing/mini-market-pilot/README.md includes the ages7-9
parent invitation, opt-in reply, 15-minute observation guide, follow-up and demo
outline. Two synthetic product screenshots copied beside it; sessions.csv is a
blank anonymous tracking template. No messages/posts sent, families recruited,
new video recorded, investor contacts or funding applications made. Earlier Tiny
Stars clip is still the actual completed video for3-4, not a market demonstration.

Next: observe three volunteer families in one age cohort, fix the largest observed
obstacle, measure actual eligible return use, and complete physical-phone checks.
All three age bands now have an initial focused experience; this is not full
curriculum parity, proven learning outcomes, validated retention, or capacity
certification for1,000 users. Do not continue adding missions solely to imply demand.

## Tiny Stars released - 2026-09-07

Implemented the authorized Tiny Stars 3-4 cycle and published to
https://5ebff3df.bloom-juniors.pages.dev; custom domain https://bloomjuniors.com.
Rollback: https://f96a15b2.bloom-juniors.pages.dev. Main main-Bz2PhLuG.js
951.43kB/274.64gzip; ToddlerApp-BQ6z50zy.js45.38kB/15.28gzip;
ToddlerApp-DZw7ErnE.css; PWA58 entries2414.88KiB. Existing bundle warning remains.

Family toddler profiles now open TinyHome directly, with one start/resume action,
Bumi, pictured picnic objects, Explore and My discoveries. The mandatory home mood
interstitial is bypassed; the existing classroom dashboard and library activities
remain. Explore includes a return-home button. Parent Zone retains the PIN gate.

TinyPicnic has four explicit turns: match plate, match napkin, sort a differently
coloured plate onto the round mat, then sort a napkin onto the square mat. Two large
native button choices support touch/keyboard; picture targets and automatic short
speech prompts avoid requiring reading. Voice can be muted/repeated. Incorrect
choices get specific edge/corner feedback; optional highlighted demonstration
records help and disables answers until My turn. Bumi uses the existing rig with
think/point/celebrate reactions. Original authored SVG objects, scoped responsive
CSS and reduced-motion support; no new generated imagery or real-time 3D.

The shared collection reducer now supports configurable round counts and atomic
CHOOSE actions. Tiny state uses collectionAdventures.tiny; completion writes one
shapes session with activityId tiny-first and zero stars/coins. Shared hydration,
cloud merging and first-session dedup include Tiny. Replay and stale incomplete
saves preserve the first report. Existing parent summary renders all four rounds
and the offscreen plate/napkin prompt. Tiny is filtered out of Little Stars Explore.
No database schema, auth or permission changes.

Verification: full371/371 tests passed, including three Tiny state/evidence/merge
cases. scripts/verify-tiny-picnic.mjs passed actual ToddlerApp and useProgress in an
isolated synthetic local profile: incorrect answers, demonstration, reload/resume,
four turns, completion, discovery, PIN/parent recap, replay and legacy Explore.
Mobile390x844 screenshots and desktop1280x900 sort inspected; no horizontal overflow
or runtime errors. Existing verify-connected-adventures.mjs passed again.
Production build succeeded. scripts/verify-tiny-release.mjs verified custom-domain
HTML/main, toddler JS/CSS and SW SHA256 against local (4/4); test fixtures absent.
Browser tests block external requests. No new live authenticated save or physical
phone audio/touch test performed; existing speech service integrated, not a new
acoustic-quality claim. Historical R01 authorization audit remains open.

Marketing: marketing/tiny-stars-demo contains a real-interface silent screen-recording
and a verified 33.2-second 1080x1920 H.264 captioned MP4 (2.36MB), synthetic local profile, plus draft invitation/optional
founder intro. No child footage, posts, messages or applications sent. Keep this
3-4 recruitment invitation separate from the earlier 4-6 plan. Funding readiness
brief remains a draft; no new customer traction or funding outcomes established.
Final demo contact sheet inspected; local development server stopped.
Next: Super Kids 7-9 mini-market planning mission, alongside age-specific observed
family sessions and physical-phone checks. Do not claim all age redesigns shipped.

## Connected adventures released; age/growth plans prepared - 2026-09-07

Founder said build the feature plan and asked about the other ages, marketing and
funding. Implemented and deployed the connected Little Stars slice:
https://f96a15b2.bloom-juniors.pages.dev (bloom-juniors/main)
Production https://bloomjuniors.com; main-DVDwV2y_.js950.13kB/274.23gzip;
PWA57 entries2400.52KiB. Previous rollback c554c7a6. Existing bundle warning remains.

Home now has a three-stop path: Picnic, Pack the Basket, Share the Snacks. It finds
an unfinished chapter, otherwise the next uncompleted chapter. All are also
available through Explore; existing activities remain. Picnic completion offers
Basket, Basket offers Snacks, Snacks returns Home. Journal lists each completed
adventure without falsely labelling its maths session as Number World completion.

New collectionAdventure.js provides a shared versioned reducer, restore validation,
evidence/report builder and merge strategy for both new activities. Basket matches
three apples/two pears then one apple/three pears to a pictured list. Snacks gives
three friends one of four apples, then four friends one of five, leaving one.
Children can add/remove items, correct specific missing/extra feedback and request
a dotted demonstration that does not alter their answer. Tap/keyboard controls and
desktop HTML drag/drop are implemented; drag itself was not browser-verified.
Fruit is original CSS illustration; friends and Bumi reuse existing approved art.

State lives in profile.collectionAdventures. Completed first recaps survive stale
unfinished saves and replay; one activityId-first maths session per chapter, no
stars/coins awarded. Global cloud merge deduplicates those first sessions. Parent
Weekly Story includes each chapter's attempts/demonstration evidence and offscreen
prompt, with limits on mastery/adult-help inferences. New Bumi contextual lines and
think/point/celebrate reactions are connected to feedback; existing Picnic now uses
think on correction feedback. No real-time 3D or phoneme lip sync added.

Verification: full368/368 tests passed. Initially seven route-harness tests lacked
the newly imported ADVENTURE_PATH constant; supplied the actual dependency without
weakening assertions. Ten new state/evidence/merge tests passed. New isolated browser
script scripts/verify-connected-adventures.mjs verified both chapters, wrong/empty
answers, targeted hints, demonstration, reload, replay, journal, parent PIN/recaps,
mobile fit and no runtime errors. Original verify-picnic-profile.mjs also passed.
Mobile Basket and desktop Snacks screenshots inspected. Reduced motion was enabled
in the new browser test. External requests blocked; these new chapter saves were
not independently tested against live accounts. Earlier Picnic live API verification
still applies to the existing cloud-save mechanism, not a new per-chapter live test.
No new real API mutations or outreach executed. Test fixtures absent from dist.
Production HTML references final main and four release assets hash-match local.
Local server stopped. Physical-phone audio/touch and remaining R01 audit are open.

Age roadmap and ready-to-review marketing materials:
marketing/08-age-roadmap-and-growth.md. Tiny Stars3–4 picture/spoken matching and
sorting is the next proposed cycle; Super Kids7–9 practical planning mission follows,
with prototype overlap if capacity permits. Those homes were not replaced here.
Draft parent invitation, founder demo recording script and seven-day zero-cash
recruitment experiment prepared. Target three observed families then work toward ten;
no guaranteed recruitment, existing warm UAE network or school replies assumed.
No video recorded and no posts/messages published by this work.

Funding: marketing/09-funding-readiness-brief.md has a draft one-page story,
evidence/cost worksheet and source-backed programme shortlist. Hub71 Access is a
candidate to assess; ECA Anjal Z x Hub71 is currently closed per official page;
Sheraa S3 describes market readiness/early traction/revenue requirements. Eligibility,
relocation and current terms must be checked before applying. No deck, funding ask,
application, investor outreach, invented traction or funding guarantee produced.

## Next-week feature plan - 2026-09-07

Founder requested a one-week plan, then clarified "feature building". Proposed
8–14 September scope is in docs/FEATURE_WEEK_2026-09-08.md: connected adventure
home, contextual Bumi reactions, Pack the Picnic Basket, Share the Snacks,
discovery journal/parent evidence, targeted help and an end-to-end release.
This is a proposed plan, not completed implementation or a scheduled background
task. Prioritize one polished new adventure if capacity does not support both.

## Save-reliability follow-up - 2026-09-07

Founder said move next, then noted the DB connection should be in the code.
Confirmed the app connection in src/lib/supabase.js and ignored .env.local; it
contains the normal public app configuration, not a database-admin connection.
Supabase connector still returns zero projects. No deployed RLS/grant inspection
was possible. scripts/audit-account-permissions.sql is a prepared read-only metadata
query for an authorized project admin; it has not been run.

Fixed useProgress cloud-write lifecycle with createProgressSyncQueue:
- Persist the latest pending snapshot before the upload debounce.
- Serialize this profile's writes and acknowledge only the snapshot actually saved.
- An older success/failure cannot erase or replace a newer pending retry record.
- Profile unmount flushes best effort, backed by the durable outbox.
- Online/pagehide events flush pending data. Offline hydration retains local/outbox
  data in the queue so reconnect does not require another child action.
- Local storage failures have visible warnings. Stale acknowledgements do not clear
  newer work's sync status. This does not establish atomic multi-device server writes.

Verification: full suite 358/358 passed; five queue tests also passed after the final
acknowledgement adjustment. Actual useProgress browser test passed against a synthetic
backend: quick profile switch, immediate outbox, offline reload, online recovery,
profile isolation and a fresh independent browser context. All real API traffic was
blocked in that browser test. Fixtures excluded from production inputs.
Final build exited 0: main-BNvu4kvh.js 937.01 kB /270.50 gzip, PWA57 entries2380.86KiB.
Production deployment: https://c554c7a6.bloom-juniors.pages.dev
Custom domain https://bloomjuniors.com serves final main; four release files hash-match.
Previous rollback: https://fc1b5127.bloom-juniors.pages.dev. Local server stopped.

Real API check PASSED after the founder explicitly replied "yes" to the precise
stored-login and temporary create/update/delete test. The earlier automatic approval
rejection was resolved by that approval. scripts/verify-live-picnic-sync.mjs exited 0:
two independent authenticated clients verified a saved partial Picnic, completed
two-round recap, exactly one first-visit session, and preservation of completion
after a stale unfinished snapshot was saved. The temporary QA profile was removed
and its absence verified. Existing child profiles/progress were untouched. Only
the two newly created test auth sessions were signed out (local scope).
This is real API cross-session evidence, not two physical-device UI testing,
simultaneous-write atomicity, cross-account authorization or RLS/grant sign-off.
No application code changed and no additional deployment was needed for this test.
Never log credentials or add them to source control/handoff.

## Simple Little Stars home and Picnic production release - 2026-09-07

Founder said "push it" after the proposed simpler home, integrated Picnic, parent
recap, update notice and phone verification. Implemented and deployed the journey.
Production: https://bloomjuniors.com
Immutable release: https://fc1b5127.bloom-juniors.pages.dev
Main: main-DqE_5FxZ.js, 936.14 kB / 270.10 kB gzip.
PWA: 57 precache entries, 2380.01 KiB. Direct build exited 0. Existing size warning.
Cloudflare Pages bloom-juniors/main, dist plus existing Functions uploaded.
Previous rollback reference: https://b2a1295c.bloom-juniors.pages.dev.

Early-years family profiles now use SimpleChildHome with Home, Explore and My
discoveries. The main action starts/resumes Picnic, then suggests an unvisited
existing core activity. Explore retains access to the full existing Dashboard via
All Bloom activities. Profile switching and the PIN-protected Parent Zone remain.
Classroom Dashboard and toddler/junior homes are not replaced. The public marketing
page stays the same apart from its optional update notice.

ProfilePicnic uses the existing production speech hook and useProgress updater.
Every placement/attempt/help/round is stored inside that child's progress.picnic;
anonymous preview storage is never imported into an account. The pure action updater
atomically records the first recap and one maths session (activityId picnic-first),
without awarding stars/coins. Replays preserve the first recap and cannot duplicate
that session. Hydration validates stored state. Cloud merging preserves completed
evidence against an unfinished snapshot, retains the earlier first recap, and
deduplicates first-visit sessions. The Parent Zone weekly story includes observed
attempts/help and a dinner-table prompt, with explicit limits on mastery/adult-help
inferences. A Picnic session does not falsely mark Number World as explored.

saveCloudProgress now throws for a missing profile or expired/missing auth/class
session instead of returning null and letting the hook report successful syncing.
Uses existing child_progress storage, auth and outbox; no database migration or
permission/billing policy change. Historical R01 authorization audit remains open;
this release is not a security sign-off or a multi-device live sync certification.

An optional update notice appears on the public landing and after the parent PIN.
Later dismisses it; Update now explicitly activates the waiting service worker.
There is no automatic mid-game reload. Existing versions need their old tabs closed
once before they can receive this new notice implementation. The timer pill is hidden
on the simple home, Picnic and parent screen so it cannot cover controls; the timer
continues running and the parent-set session limit/lock remains enforced.

Verification: final 353/353 Node tests passed, including seven Picnic persistence,
merge/replay/evidence/auth-failure cases. scripts/verify-picnic-profile.mjs ran the
actual AppWithProfile router and useProgress in an isolated local-only fixture at
390x844: home, wrong/empty answers, reload/resume, two arrangements, demonstration,
completion, discoveries, wrong/correct parent PIN and persisted recap all passed
with no runtime errors. External requests were blocked in this UI test; it did not
create accounts, send email, or test live authenticated cloud writes. Desktop home
and mobile home/completion screenshots inspected. The test fixture is excluded from
the production rollup inputs and absent from dist. Existing sign-in/signup navigation
was verified in the preceding release; no fresh live signup was performed here.

scripts/verify-picnic-audio.mjs made one short real narration request: HTTP200,
23040-byte MP3, decoded 2.88 seconds, non-silent samples, browser playback reached
ended. This verifies synthesis/playback, not human acoustic quality or lip sync.
scripts/verify-picnic-release.mjs confirmed custom-domain HTML references the final
main bundle, and main/SW/Picnic artwork/avatar match local SHA256 (4/4).

Next: observe real child comprehension and voluntary return using the existing
zero-spend Picnic playtest plan. Verify authenticated cross-device resume with a
dedicated test family and complete the outstanding authorization audit. No claim
of validated retention, learning efficacy or readiness for 1,000 concurrent users.

## Bumi production release - 2026-09-07

Founder explicitly requested production deployment. The full existing app now uses
Bumi through LearningCompanionContext in main.jsx. Yaagvi remains the founder's
daughter and story explorer; the legacy assistant key is retained for saved-profile
compatibility. Guide labels and assistant portraits now identify Bumi. The rig fits
different production containers using ResizeObserver, and the compatibility wrapper
forwards both speaking/talking props. The older intro video was replaced by MeetBumi.
The landing companion can be tapped to greet the visitor.

Production: https://bloomjuniors.com
Immutable release: https://b2a1295c.bloom-juniors.pages.dev
Main bundle: main-DTTQAKhc.js (908.76 kB / 260.64 kB gzip).
Deployed dist plus existing Functions to Cloudflare Pages bloom-juniors, main branch.
Supersedes intermediate production 70734a7f and pre-Bumi production fa9a05cc.

Verification: all 346 regression tests passed before the final intro markup change;
the final production build passed with 58 PWA precache entries (2334.46 KiB).
Local browser checked landing, counting wrong/correct feedback, sign-in and signup
navigation, mobile fit, and the actual age landing's new interactive introduction.
No account was created and no learning/account migration was performed.
Custom-domain HTML serves the final bundle; main script, service worker, avatar and
nine rig parts all returned HTTP 200 and matched local hashes (12/12). No noindex.
POST /api/tts with empty JSON returned expected 400 Invalid text length; this only
verifies route validation, not Azure synthesis or audio quality.
Published immutable release opened in Chrome and Bumi rendered correctly. Existing
Chrome and Edge sessions on the custom domain still showed their older cached app;
close all old Bloom tabs and reopen, or use a private window, to load the release.
No forced reload was added for active child sessions. Local review server stopped.

This release integrates Bumi into the full production app. The standalone child-home
layout and Picnic remain separate previews; they were not substituted for the app.
Authenticated feature coverage is not exhaustive. Motion is articulated 2D artwork
with a 3D appearance, and speech movement is not phoneme lip sync.

## Bumi continuous articulated motion - 2026-09-07

Founder said Bumi still did not feel alive. Replaced whole-character pose swaps
with a nine-part articulated 2D rig using newly generated, matching 3D-style art.
Latest previews (supersede URLs below):
- Home: https://283a8578.bloom-juniors.pages.dev
- Picnic: https://0f4b271d.bloom-juniors.pages.dev
At this preview milestone production remained main-BgHdyn2o.js; superseded above.

New parts in public/bumi/rig-v2 total375600 bytes: body, leaves, arms, eye, pupil,
smile, open mouth, brows. Built-in generation only, approved concept reference,
transparent alpha visually inspected. Returned sheet1254 square; extracted actual
inspected part regions and encoded losslessly. Full prompt/provenance and extraction
bounds are in art/bumi/README.md and rig-v2-parts.json. Old atlas retained historically.

BumiCharacter now uses independently moving raster layers. CSS animates subtle
breathing, leaf sway and uneven blink intervals. Web Animations interpolates arm,
body, brow and mouth reaction tracks; this avoids per-frame React renders. An
initial requestAnimationFrame approach showed throttling in browser review and was
replaced before publishing. Near-pointer/touch position drives bounded, eased pupil
and face offsets, without camera/mic access or tracking analytics. Offscreen/hidden
animation pauses; reduced-motion mode retains static meaningful expressions.
Home taps change greeting and retrigger a wave without remounting/reloading artwork.
Meet Bumi demo likewise reuses the rig. Existing speech-active flags on home/Picnic
drive gentle mouth movement, not phoneme lip sync. Actual audio timing not verified.

Verification: five new motion tests plus six Picnic evidence tests passed (11).
Browser sampled smoothly changing arm matrices and continuous body movement; checked
assembled character, live tap reply, nearby gaze offset, and articulated celebration
after a correct four-place Picnic answer. Phone client/content375/375 at390 viewport;
rig and bubble within scene. Viewport reset. Reduced-motion semantics unit tested;
physical device frame rate, independent blink timing, hidden-tab resume and audio
acoustics not independently verified. No exhaustive existing-game regression rerun.

Both isolated builds passed: home child-home-preview-YyzciiUq.js179.62kB/59.15gzip;
Picnic picnic-preview-BsLvQW8d.js165.96kB/54.29gzip. Each published script and all9
parts hash-match local,10/10 checks per preview. noindex/connect-src none retained.
Published home opened, all parts loaded/visible and breathing animation present,
marked deliverable. Local review server stopped. Next: observe whether the improved
motion feels attentive and appealing during actual child use; no claim of validated
engagement, efficacy or equivalence to a fully rigged real-time 3D character.

## Bumi companion implementation - 2026-09-07

Founder approved Bumi sprout concept and implementation: Bumi is the main learning
companion; Yaagvi remains the explorer in the stories and family inspiration.
Published updated previews:
- Child home: https://73a017ef.bloom-juniors.pages.dev
- Picnic: https://ff547411.bloom-juniors.pages.dev
Older immutable screenshot links still show old characters. Child-home-preview
and picnic-preview branch aliases now follow these updates. Main production was
not deployed; existing account/save gates still apply to authenticated integration.

BumiCharacter uses a newly generated transparent 3x2 pose atlas: neutral, blink,
two wave poses, thinking and celebration. Finite reactions, periodic quiet blink,
short celebration hop, reduced-motion static expressions; timers stop when hidden,
offscreen or unmounted. It is rendered sprite animation, not a real-time 3D rig.
public/bumi/reactions-v1.webp is lossless, 671822 bytes. Approved concept and full
built-in generation prompt/provenance saved in art/bumi/README.md and sibling PNG.
Alpha visually checked against a contrasting background; no opaque portrait panel.

LearningCompanionContext opts both previews into Bumi across shared guide components.
Default production context retains existing Yaagvi behavior. Sound Pop uses Bumi's
name and matching narration in this context. Home has a tap-to-wave control and
Hear Bumi. Parents can try Wave/Think/Celebrate and read the family introduction.
Picnic is labelled Yaagvi's Adventures, uses Bumi as guide, and links to the current
home alias. Existing Yaagvi story titles, stories and illustrations are retained.

Verification: four new animation tests plus six Picnic state tests passed (10).
Both isolated builds passed. Browser observed wave frames 2/3/0, thought frame4,
celebration frame5 plus hop then neutral, and Bumi celebrating a correct Sound Pop
answer. Home and Picnic desktop screens inspected. Phone client/content375/375
at390 viewport, no horizontal overflow; Bumi and bubble within scene. Viewport
reset. Blink timing/reduced-motion behavior unit tested, not independently verified
on a physical device; audio acoustics and exhaustive game regressions not retested.

Final home bundle child-home-preview-CBbuMGyR.js176.02kB/57.82gzip; Picnic
picnic-preview-kcV1f9Mw.js162.40kB/53.01gzip. Published scripts and Bumi atlas
SHA256 match local for both. noindex/connect-src none verified. Main remains
main-BgHdyn2o.js. Device voice and preview-only saving limitations still apply.
Local review server stopped after verification. Next: family observation of the
new companion and existing Picnic pilot; do not claim adoption or learning gains.

## The Picnic playable preview - 2026-09-07

Founder said go ahead with the flagship slice. Built and published an isolated
playable preview: https://e606663d.bloom-juniors.pages.dev (picnic-preview branch).
This supersedes the brief-only status in the section below. Main production and
the child-home preview are unchanged; this is not yet an authenticated app module.

New PicnicAdventure component and scoped CSS provide two one-to-one matching
arrangements: four guests, then three in different places. Six possible places
include unoccupied places so extra plates can be noticed and corrected. Tap and
keyboard alternatives accompany pointer dragging. Ready checks actual placements;
empty Ready gives guidance without recording an attempt. Missing/extra places get
specific feedback. Optional demonstration highlights each friend and a translucent
example plate without changing the child's answer. Successful guests settle toward
their plates; completion offers an offscreen dinner activity and a grown-up recap.

Pure picnicAdventure reducer reuses buildNumberWorldCompletion's session-data
contract, with richer per-round retry/help evidence. No stars or production rewards
are awarded. Repeated unchanged Ready does not inflate attempts; solved rounds lock.
Anonymous versioned localStorage resumes attempts, help use, placements and round.
Invalid/inconsistent saves reset safely. Scores are recomputed when restoring.
Replay preserves the original completed recap. Local save failure has visible text.
Recap describes observed attempts, explicitly avoids mastery claims, and acknowledges
that adult help outside the app cannot be observed.

Art: public/picnic-friends-v1.webp, generated 3x2 illustrated atlas, 143602 bytes.
Four woodland characters, plate and basket. Provenance in art/picnic/README.md.
Yaagvi uses the existing transparent atlas. These are raster illustrations and
finite sprite/CSS motion; no new real-time 3D model or rig was built.

Verification: six new state/evidence tests plus five existing reward-integrity tests
passed (11 total). Browser exercised empty and incorrect submission, plate placement
and removal, reload/resume, corrected success, second arrangement, demonstration,
keyboard Space activation, completion and accurate recap. Native modal Escape and
focus restoration verified after a fix. Phone viewport 390x844: client/content
375/375, no horizontal overflow; plate controls 78x48. Desktop screenshot reviewed.
Pointer drag is implemented and reducer move behavior tested; end-to-end touch drag,
audio acoustics, screen-reader narration and long-running device use remain unverified.

Isolated build scripts/build-picnic-preview.mjs emits dist-picnic-preview only.
Final JS picnic-preview-B5PKSuIR.js 159.65kB / 52.19kB gzip; CSS 11.28kB.
No environment loading, production API imports, analytics, Functions or PWA in output.
Published script and both character assets SHA256 match local; HTTP200, noindex,
connect-src 'none' verified. Main still serves main-BgHdyn2o.js. Published preview
opened and marked deliverable. Device speech only; Azure is not called by this slice.
Local review server stopped after publishing.

Next: follow docs/PICNIC_FIRST_PLAYTEST.md with three willing families at zero
recruitment spend. Observe child comprehension, interaction friction, transfer and
actual voluntary return. Invitation is a draft only; no outreach sent. Use fresh
browser profiles/private windows for separate families because replay intentionally
keeps the initial recap. Resolve the existing account/save release gates before
integrating with authenticated production progress. This preview does not establish
product-market fit, educational efficacy, retention or readiness for 1,000 users.

## Product perspective and flagship brief - 2026-09-07

Founder expects original product leadership and a niche app competitive with
Khan/Duolingo/leading academies. Read docs/BLOOM_PRODUCT_DIRECTION.md alongside the
commercial plan. Official competitor pages checked: Khan Kids free ages2-8 broad
library/personalised path; Duolingo ABC free reading; Duolingo story Adventures.
Do not claim a mascot, games, stories or3D alone are unique.

Proposed focused hypothesis: everyday applied early maths for ages4-6, with
short playable stories and honest parent evidence of independent versus helped
attempts. First bounded flagship slice "The Picnic": four guests, child sets four
places, purposeful consequence animation, one transfer task and offscreen prompt.
Reuse NumberWorld foundations after contract review; no new broad content library,
currency or real-time generated child content. This is a documented brief, not a
built/deployed activity, validated niche or guarantee of competing at global scale.

Next concrete engineering work: inspect existing counting/save/report contracts,
then build one complete playable local/staging slice while respecting unresolved
database release gates. Prepare zero-spend recruitment demonstration; three first
observed testers are an intermediate step, not ten retained families. No outreach
sent or fees authorized. Preview/production URLs below remain unchanged.

## Transparent Yaagvi backdrop correction - 2026-09-07

Founder explicitly approved local background-removal script. Completed targeted
fix to circled character in child-home preview; existing scene/layout retained.
Published: https://5930cf32.bloom-juniors.pages.dev (child-home-preview branch).

scripts/matte-yaagvi.py uses local OpenCV GrabCut and a protected torso region.
An initial edge-connected colour-only mask damaged white fabric; inspected and
discarded that method before publishing. Final contact sheet visually reviewed
all24 poses against dark green: white shirt, face and limbs intact. Original
1536x1024 / 6x4 frame placement unchanged. Final lossless WebP788844bytes includes
true alpha and softened light edge pixels. Script asserts exact decoded RGB
equality for visible original pixels and exact decoded alpha equality.
Versioned asset public/yaagvi/reactions-atlas-transparent-v2.webp is selected only
for the child-home scene through optional YaagviCharacter atlasSrc. Default
production atlas is unchanged. Removed overlapping scene caption; scoped shadow
and border correction included. No new rig, frames or animation choreography.

Final isolated build passed: child-home-preview-gx8zkrnh.js173.20kB/56.96kB gzip.
Browser: desktop and mobile screenshot inspected;375/375 client/content at390
viewport. Transparent scene visible, no cream rectangle, bubble clear of face.
Viewport reset. Hear control clicked but speaking/frame transition not observed
in sampled state; device speech acoustic/animation timing not verified this pass.
All poses inspected as a contact sheet; earlier reaction tests remain passing
evidence, no full suite rerun for this isolated asset revision.

Preview deployment succeeded; live transparent atlas SHA256 matches local asset.
Published scene opened/visually verified and marked deliverable. Main production
still serves main-BgHdyn2o.js, unchanged. Preview remains device voice/session-only,
with no production identity/data/API changes. Local review server stopped.
This resolves the screenshot-specific backdrop issue; await design feedback
before integrating the child-home layout into the authenticated production app.

## Screenshot clarification: Yaagvi backdrop - 2026-09-06

Founder rejected preview presentation, then supplied screenshot circling the
large cream rectangle behind Yaagvi. Targeted fix is transparent compositing of
the approved character in the existing scene, not a wholesale layout/scene swap.
An initially generated floating-island exploration is saved only in art/child-home
and is not published. Existing preview f88c61d1 and production remain unchanged.

Image-gen asset-only agent attempted background removal twice on original
public/yaagvi/reactions-atlas-v1.webp (1536x1024,6x4 grid,RGB). Both generated PNGs
contain painted checkerboards with no alpha. They are unsuitable and not copied
into source/public. Latest diagnostic original is under generated_images:
C:/Users/SKVeed/.codex/generated_images/01a07809-cdc7-79b0-ab00-acfc0d0e955c/exec-b02a6489-f5e4-4afe-828b-62dc192e9e93.png.

Local preparation only: YaagviCharacter supports optional atlasSrc (default
unchanged); pending transparent asset will avoid an opaque fallback flash.
Scoped preview ground shadow and unclipped character borders prepared; overlapping
scene caption removed. No missing-asset URL is referenced. Existing four reaction
tests passed. No new build/deployment, no image-matting script executed.
Next: ask explicit permission for local background-removal script because the
image tool requires explicit user direction to use another editing method.
If approved, matte original background without redrawing the face/clothes or
changing6x4 cell alignment; preserve white shirt, inspect alpha across all poses,
encode versioned WebP, wire optional atlasSrc in preview, verify desktop/mobile
and animation, then republish same preview branch. Do not claim new 3D rig/motion.

## Simpler child-home working preview - 2026-09-06

Founder said "ok" to a working child-home preview before production integration.
Built reusable SimpleChildHome.jsx + scoped simple-child-home.css, isolated
child-home-preview.html/entry and scripts/build-child-home-preview.mjs.
Published review: https://f88c61d1.bloom-juniors.pages.dev
Branch: child-home-preview in existing bloom-juniors Cloudflare Pages project.

Home has one prominent Start/Continue action, approved Yaagvi and existing world
art. Explore has Sounds/Numbers/Stories/Discovery filters and five existing lazy
loaded modules: SoundPop, NumberWorld, StoryRoom, ShapeWorld, DirectionalPuzzle.
My discoveries shows only completed module types and take-home prompts. Existing
starterPath selection guides next activity. Completion callback deduplicates per
launch, adds session to React state and shows completion prompt. No new game or
reward economy added. Parent dialog is explicitly a preview summary, not the
authenticated Parent Zone. Avatar customisation/full catalog integration remains
for the production design pass; this preview focuses on the initial journey.

Isolation: no environment files, Supabase identity, production app entry, PWA or
Functions deployed. Build replaces analytics with no-ops and useSpeech with a
preview-only browser speech hook (production hook unchanged). No microphone,
external API requests or persistent account saves; progress resets on reload.
Device speech does not reproduce Azure SSML/phoneme output; pronunciation/audio
quality is not verified. noindex header and CSP connect-src/form-action blocking
verified on published URL. Assets are existing public Bloom artwork.

Browser verification in Edge: desktop home; actual guided SoundPop five-question
completion -> take-home prompt -> NumberWorld selected next; filled discoveries;
Explore/filter Discovery; ShapeWorld entry; return Home; parent dialog and Escape.
Phone390: client/content390/390, no broken loaded images, clear bottom navigation.
Corrected speech bubble overlap; inspected final mobile image; viewport reset.
Other linked modules compile but were not completed end-to-end this pass. No
full regression suite rerun for this isolated preview; existing app not edited.
Final preview build passed: child-home-preview-DOKRl38T.js173.22kB/56.97kB gzip,
shared theme/motion chunk115.34kB/38.30kB; CSS188.53kB/31.13kB includes existing
app/game styles. Final live JS SHA256 equals local build. Main custom domain
still serves main-BgHdyn2o.js, unchanged. Published preview visually verified.

Initial upload auto-review rejected destination authorization/ownership. Read-only
wrangler project/deployment lists confirmed bloomjuniors.com ownership and exact
existing authorized production/preview URLs. Retry with that evidence accepted;
static preview deployed, no production change. Await founder review of this
concrete design before integrating it into authenticated age-band dashboards.

## Founder direction: zero spend and simpler in-app layout - 2026-09-06

Founder explicitly confirmed ZERO spending for recruitment. Do not assume paid
research recruitment, ads or creator fees. Personal contacts are not using Bloom;
the plan must work without a warm network. No outreach authorized or sent here.

Founder finds the current authenticated layout confusing/unimpressive and asks
whether it should change or more games should be built. Source review confirms
the existing guided starter CTA, surrounding stars/streak/avatar controls, and
additional daily/story/endless/skyship navigation behind exploration. These are
code observations, not a new live child usability test or proven cause of churn.
Recommendation: simplify the ages4-6 entry first; one prominent Start/Continue,
plain labelled illustrated navigation, separate activity library and collected
items, and consistent Home/back controls. Reuse existing saved progress and
activities. Improve existing game interaction/feedback before adding games.
This is proposed design scope, not an implemented or deployed redesign.

## Connected world production release - 2026-09-06

Founder explicitly requested "push it to prod" after approving the connected
world preview. This supersedes the preview-only / await-feedback restrictions
below. Integrated the approved experience into the FULL production app using
shared src/pages/WorldLanding.jsx; LandingPage retains existing signup/signin
callbacks and landing analytics. Standalone world-preview.jsx uses the shared
component with preview mode. Production includes Pip/Wren choice and hints,
daylight/starlight, three discoveries, session-only journal/download and Wonder
House reveal. Added clear parent signup and school entry points. No changes to
account storage, authenticated learning flows or database migrations.

All world stylesheet selectors are scoped to .wonder-page to protect existing
app screens; verified zero unscoped selectors. Native activity/journal dialogs
ignore stale queued close events during React StrictMode cleanup/reopen.
Journal export footer now says Bloom Juniors free adventure.

Verification: 331/331 regression tests passed. Final full build/PWA passed:
main-BgHdyn2o.js 907.90kB / 260.35kB gzip; 58 precache entries / 2324.03KiB.
Existing large-chunk/Browserslist warnings remain. Local actual LandingPage
fixture uses app CSS and StrictMode: signup/signin callbacks, counting activity,
journal open/close verified. Phone390 viewport: page375/375, header fits; reset
viewport. Prior preview checks covered all3 discoveries and journal downloads.

Published FULL dist with Functions to Cloudflare Pages bloom-juniors main:
https://fa9a05cc.bloom-juniors.pages.dev
Custom domain https://bloomjuniors.com serves main-BgHdyn2o.js; live and local
SHA256 match DABBEFF2E9E657E4E81C7043E9CE6A7B591C1006D96104CBBB51F3C330D29D91.
Production HTML has no noindex. Deployed homepage visually inspected; Sign in
opens Welcome back form and Start free opens Parent Setup with age groups.
No forms submitted, accounts created or consent accepted during verification.

Existing Edge main-domain tabs still showed an older offline app after a hard
refresh. Waiting service-worker updates intentionally activate after all old
Bloom tabs close; use a private window to see the new release immediately.
Do not force-reload in-progress child activities. Broader security/database
audit limitations and outstanding roadmap items below remain unresolved.

## Connected world preview - 2026-09-06

Founder liked the immersive preview and requested more innovation/appeal.
Expanded SAME standalone preview; main homepage must still await integration
feedback. Added generated Pip fox/Wren songbird sidekick choice, contextual
sidekick hint toggle, illustrated daylight/starlight switch, session-only field
journal and plain-text keepsake download. After three unique correct discoveries,
scene reveals existing Wonder House artwork; valley/house can then be switched.
Main guide remains approved Yaagvi. Animal assets are static 3D-style raster art,
not animated rigs. Journal records discoveries, not an assessment or durable
account progress. No names/input collected, no network APIs or analytics added.

Browser verification: sidekick selection and guide text, starlight toggle, hints,
counting wrong/correct feedback, all3 completions. Two discoveries keep valley;
third reveals house and journal count3. Empty/filled journal checked. Mobile page
375/375 and journal337/337; heading breaks restored; viewport reset. Download
notification API timed out, but actual full and partial text files in Downloads
verified. Partial export contains only completed counting discovery and Pip;
full export contains all3 take-home prompts and Wren. Existing audio not retested.
Final build: world-preview-CmjGjxzn.js165.09kB/53.33kB gzip; CSS28.68kB/6.96kB.
Build intentionally copies public sidekick asset after bundling (runtime asset
warning); asset present in output. No full regression suite rerun for preview.

Initial publishing auto-review rejected based on possible sensitive assets and
unclear authorization. Read-only inventory and SHA256 comparisons proved all
founder/app art matches existing publicly served assets. Retry with this evidence
and existing user-approved preview scope accepted. Deployed static preview to
https://fc29b439.bloom-juniors.pages.dev on world-design-preview branch. Live
JS and sidekick WebP hashes match build; preview content opened/verified in Edge
and left open as deliverable. Production main-BYTPmkrr.js remains unchanged.

## Immersive world preview - 2026-09-06

Founder still dissatisfied with previous homepage and requested the combination
of magical 3D-world feel, premium learning brand and lively game. Agreed to judge
a complete preview BEFORE replacing production homepage. Do not replace the main
homepage without feedback on this direction.

New standalone world-preview.html + src/world-preview.jsx/css: immersive existing
storybook landscape with subtle pointer-responsive depth (not a real 3D model),
three map locations, native accessible activity dialogs, approved animated Yaagvi.
Counting4 stars, animal listening clue, fictional seed-story comprehension.
Retry/success, offscreen prompts, session-only discovered places. No account/API,
tracking or stored child data. Premium parent explanation, actual app screenshot,
founder note. Existing main LandingPage and production build config untouched.
Build via node scripts/build-world-preview.mjs to dist-world-preview. Copies only
five needed public assets; no main app, Functions or PWA. Noindex metadata/header.

Local Edge verified: desktop hero, all3 activity completion, counting retry and
tap marking, Escape close, all3 discovered map states. Phone390: page375/375,
story dialog352/352, completed story and map screenshot inspected. Mobile heading
spacing corrected and read back; viewport reset. Optional browser voice playback
not acoustically verified. No full-suite rerun for isolated visual preview.
Final standalone build passed: world-preview-Aof4wfEl.js,159.42kB/51.66kB gzip;
CSS19.08kB/4.98kB gzip. Published STATIC ONLY from dist-world-preview to
branch world-design-preview: https://69dc2e20.bloom-juniors.pages.dev.
Live JS hash matches build; noindex header verified; live preview opened in Edge
and content verified, left open as deliverable. Production still serves
main-BYTPmkrr.js, unchanged. Await founder design feedback before integration.

## Homepage visual direction correction - 2026-09-06

Founder saw the prior release in private browsing but judged it too basic and
unimpressive. Reworked the homepage towards colourful illustrated learning worlds:
bold rounded headings, navy/orange palette, larger approved Yaagvi, working
Sounds/Imagination/Discovery preview selector using existing product artwork.
Relocated intact counting demo into a prominent peach section; kept founder story,
FAQs, signup/signin callbacks and direct no-account adventure. No new generated
art or fabricated proof. Preview illustrations are labelled as artwork/previews.

Local browser verified desktop hero, Imagination and Discovery switching, mobile
390 width (375 client/content), and relocated demo wrong/correct feedback.
Temporary viewport reset. Final build/PWA passed: main-BYTPmkrr.js,900.94kB
(257.92kB gzip),58 precache entries (2300.05KiB). Deployed to
https://3539b3be.bloom-juniors.pages.dev; custom-domain main JS SHA-256 matches
tested dist. Published deployment opened in Edge and new page content verified;
left open as deliverable. Full regression suite not rerun for this visual pass.
This supersedes the restrained learning-journal direction below. Broader database
and game-integrity audit items remain open.

## Homepage credibility redesign - 2026-09-06

Founder reports visitors perceive the site as AI generated; explicitly requested
review and improvement. Existing production deployment authorization persists.
Rebuilt LandingPage with scoped landing-page.css: parent-facing editorial type,
forest/terracotta palette aligned with logo, immediate interactive counting table
using approved Yaagvi, existing real product screenshot, expanded founder note
based on the founder context, existing photo/video, accessible native FAQs.
Removed automatic welcome overlay and synthetic background video from homepage.
No new testimonials, partner logos, user counts or learning-outcome claims.
Retained signup/signin callbacks and schools route. Demo has no saved progress;
answer analytics contain only correctness, no child input. Existing /blog demo
remains linked. Search/share descriptions aligned; viewport now allows zoom.

Local isolated browser: desktop screenshot inspected; mobile390 content/client
375/375, no broken loaded images. Wrong answer feedback, correct answer lock,
replay reset, signup and signin callbacks, FAQ expansion verified. Founder video
expands, controls present, no autoplay; actual playback not tested. Temporary
viewport reset. Test fixture test-landing-review.html does not build to production.
First build passed (main-DYIa0hZr.js,898.45kB/257.22kB gzip;58 PWA entries).
Final build/PWA passed after an approval-timeout retry (58 entries,2290.73KiB).
Deployed https://3b124c10.bloom-juniors.pages.dev. Custom domain serves
/assets/main-DYIa0hZr.js with SHA-256 matching tested dist. Live description
and zoom-enabled viewport verified. Opening deployment URL in CUA timed out;
visual verification above is local, with production verified via asset hash.
Existing open PWA tabs may retain older release until closed/reopened.
Broader codebase/DB issues in prior handoff remain open. No conversion uplift
claimed: design improved, parent/user feedback and analytics still needed.

## Approved Yaagvi rollout and integrity fixes - 2026-09-06

Founder explicitly approved the newly rendered Yaagvi: "it looks good go and
implement everything". Preserve this approved look; expand its use. Production
deployment authorization persists. Full commercial mandate remains ongoing.

Changes in this pass:
- Animated shared Yaagvi now replaces older static/bobbing mascots in
  AgeGroupLanding, ProfileSelector, ClassLogin, StoryRoom and the unopened
  HighFiveDelivery. Toddler home now uses the same character instead of looping
  the old video and shows her on mobile. Collectible/avatar artwork is unchanged.
- R17: full-workout reward requires all distinct exercise indexes to complete.
  Skipped exercises cannot become8/8 through completing the last exercise. Single
  exercise reward preserved. Cancel stale transition callbacks when starting or
  skipping an exercise; disable skip during completed-exercise feedback; do not
  count repetitions while document.hidden. This measures in-app timer completion,
  not a child's actual physical movement. Partial full workouts earn no full bonus.
- R24: options deduplicate visible answer labels, supplementing from the full
  country pool if a region lacks distinct currencies. Correctness compares the
  displayed answer key, not country identity. Actual generator tested across
  regions and Flags/Capitals/Currencies; four distinct options and one answer.
- R13 partial: default Vite /api responds503 instead of proxying production.
  Optional BLOOM_DEV_API_TARGET only accepts a localhost/loopback origin, without
  userinfo/path/query. Set it in the shell when using a local Pages Functions
  backend, e.g. PowerShell $env:BLOOM_DEV_API_TARGET='http://127.0.0.1:8788'.
  This isolates /api only; VITE_SUPABASE_* remains independently configured.

Verification:331-test full suite passed before the visual expansion; final build
and PWA passed after expansion (main-DHeaThVY.js,905.02kB/258.23kB gzip,57 entries).
Local isolated screen fixture verified age selection, profiles and class entry.
Age/class mobile client and content widths375/375 at390 override; age screenshot
inspected. Viewport reset. Full toddler/story/high-five and real workout browser
runs not performed this pass. Fixture test-yaagvi-rollout.html has no production
account writes and is not a production build entry.

Supabase project list checked again: still empty. R01/R05/R06 database authority
and concurrency work not resolved; existing connection request remains pending.
No emails sent, no profile data changed, no DB migration.
Production deployment completed: https://b4414578.bloom-juniors.pages.dev.
Custom domain https://bloomjuniors.com/ serves /assets/main-DHeaThVY.js;
downloaded live JavaScript SHA-256 matches the tested local dist asset.
Remaining next fixes inspected but not implemented: junior GamesModule same-game
replay completion guard and Other Games navigation (R14); companion repeated
hidden-answer spending (R19); treasure power clicks awarding XP (R20); invalid
inline quiz gradients (R15). Full commercial mandate is not complete.

## Production release verified - 2026-09-06

User explicitly authorized implementation and pushing to live production. This
is an incremental release, not completion of the whole commercial mandate.

New work in this pass:
- Newly generated 3D-style rendered reaction frames replace the reused wave clip.
  Wave, thought, applause, celebration; point/read reuse thought, dance uses
  celebration. Raster sprites, not a rigged 3D model or lip sync. Cream background;
  source/limitations/prompt in art/yaagvi/README.md. Atlas 171886 bytes. Motion
  stops after each reaction and respects visibility/reduced motion.
- Public meet-yaagvi.html mini adventure, linked from landing hero, no account,
  no saved progress, three counting discoveries and real-world parent prompt.
- R04 shared visibility timer callbacks pause/resume rather than being discarded
  on hide. Covers ShapeWorld, BodyParts, PlanetWorld, FunExercise tracked delays;
  does not repair every separate game timer implementation. Four scheduler tests.
- R26 actual login/recovery handlers recover from thrown callbacks (two tests).
- R09 Stripe webhook responds503 on failed/missing-row writes so Stripe retries;
  sixteen mocked tests cover four event types and DB/network failures. Event
  ordering/idempotency and live Stripe verification remain outstanding.
- R13 partial: removed forced controllerchange reload and changed PWA to waiting
  updates. No dependency upgrade or production dev-proxy remediation in this pass.
- Weekly recap sentence repaired. Prior score/routing/date/billing auth fixes
  remain included in the release build.

Verification: 323-test full suite passed; two subsequently added login/recovery
handler tests also passed (325 total across runs). Final build/PWA passes: main
assets/main-DskFeHh4.js 905.50kB /258.40kB gzip,56 precache entries. Existing bundle
size warning remains. Compiled demo completed all3 questions in Edge, wrong answer
and tap-to-count verified in dev. Mobile390 viewport content/client widths375/375,
finished layout screenshot inspected. New gesture frame changes observed through
rendered DOM styles and applause visible in browser screenshot. Full animation
smoothness/physical-device/reduced-motion browser emulation not signed off.

Cloudflare project/access and production secret NAMES verified, no secret values
printed. Final deployment: https://54afe73b.bloom-juniors.pages.dev (production main).
Live main bundle: assets/main-ms3l_vsh.js,905.50kB/258.39kB gzip;57 precache entries.
Custom-domain main bundle SHA256 matches local build. New atlas SHA256 also matches.
Live portal and checkout unauthenticated requests return401; no billing sessions
created. Previous production: e23daa7f-059a-43fa-a9f2-477d7b7a37bd. Intermediate release
a647b842 superseded by54afe73b to add direct demo delivery.

Public demo: https://bloomjuniors.com/blog/meet-yaagvi/ . The root /meet-yaagvi alias
can be intercepted by an older installed service worker and show the old home.
The /blog/ path is deliberately excluded from the old navigation fallback, and
was verified in that same affected browser. Landing hero links to the direct path.
Full three-question production demo completed in Edge tab1492024330; one browser
command timed out on question3, then a fresh state read and retry completed it.
The live tab is marked deliverable. Older active app tabs retain old code until
closed/reopened because forced mid-session reloads were removed. This is deliberate.

No database migrations or actual billing sessions performed. Supabase connector
lists zero projects; user asked asynchronously to connect the owning account. R01
remains unresolved/unverified, not a security sign-off. Full audit and remaining
P1 curriculum/save/authorization issues remain open. True rigged3D animation and
lip sync remain unimplemented; this release is generated raster gestures.

## Latest implementation and verification ? 2026-09-06

Local changes only; nothing deployed in this pass. Full review and commercial
readiness remain incomplete.

- R03: eight Junior modules now accumulate first-attempt scores between questions.
  24 tests execute the actual handlers with retry and duplicate-tap cases. These
  are handler contract tests, not React DOM tests. Browser Science Plants run
  completed 3/3 (Chrome tab1966118847, local test-ks2-modules fixture).
- R27: first-mission, starter-path and weekly-chapter destinations survive both
  daily curriculum gates; session and premium locks remain enforced. 13 tests
  connect the actual routing handlers. Full authenticated browser routing retest
  is still outstanding.
- R02: portal and checkout verify Bearer tokens against Supabase auth/v1/user;
  account ID and checkout email come from the verified account. Cross-account
  body IDs are rejected. Client sends its session token. Auth outages fail closed;
  billing responses use no-store. All 14 mocked endpoint tests failed before the
  fix and pass afterward. No live Stripe or deployed auth verification performed.
  Checkout now also requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY at runtime.
  R01 privileged guardian field permissions remain an independent release blocker;
  do not call billing fully secure until those permissions are verified/fixed.
- Rejected SVG is no longer rendered by YaagviCharacter. Original 3D-style image
  restored; existing eight-second wave clip plays once for the wave state, with
  static fallback, offscreen pause and reduced-motion handling. Other poses remain
  static. This is an interim identity restoration, not a completed animated 3D rig.
  The video has a grey rendered background; no editable 3D model was found.
  Updated preview: http://127.0.0.1:5174/test-living-mascot.html. Attempt to inspect
  the revised preview timed out and reset CUA; new video rendering remains unverified.
  Historical SVG preview verification below does not apply to this replacement.

Validation: 303/303 Node tests pass; production build and PWA pass. Main entry
907.09 kB minified /259.18 kB gzip; existing >800 kB warning remains. Diff whitespace
check passed. Next: R01 database privilege protection, remaining P1 reliability and
curriculum issues, complete browser coverage, matching 3D animation assets, then
reviewable release. Acquisition and funding outcomes require real parent validation.

## Commercial execution mandate — 2026-09-06

### First animated character implementation — local

**Rejected by founder:** the new SVG does not resemble Yaagvi sufficiently and
must be3D. Do not deploy or treat this2D direction as accepted. Preserve the
original3D character identity, face/pigtails/outfit/proportions. Sep6 asset check
found `public/yaagvi-3d-wave.webm`: eight seconds,640x360 VP9, alpha_mode metadata1.
Extracted frames show actual waving/pose changes matching the existing3D poster.
Standard ffmpeg decode shows grey background and a corner sparkle; browser alpha
rendering/quality still needs checking before integration. No .glb/.gltf/.fbx/
.blend/.obj authored model found in repository search. Existing asset is a rendered
clip, not an editable3D rig; do not promise free pose control or lip-sync from it.
The rejected SVG was replaced in the latest pass above; the following records its historical implementation.

Founder explicitly requested real character animation, authorized removal of weak
games, and asked to start building. Shared YaagviCharacter now renders an original
articulated SVG character via YaagviRig rather than swapping/bouncing PNG poses.
Independent head/arms/eyes/pigtails, blink/breathing, finite wave/clap/celebrate/dance
gestures, thinking/point/read poses, optional speaking mouth motion. Home speech
state is wired; this is not phoneme lip-sync or3D. Offscreen/document-hidden motion
pauses; CSS respects reduced motion. Home mascot no longer hidden on mobile.
Existing game reaction integration retained; shared number-only greeting corrected.
Other direct img usages (e.g. collectible companions/story assets) are unchanged.

Removed Magic Memory and Fruit Slice from ARCADE_GAMES child selection/rotation:
review showed unplayed-board credit and zero-input reward respectively. Their
internal components and saved arcadeLevels remain for repair/history; no records
deleted. Other games still have known review findings; this is not a quality
sign-off for the full catalogue.

Preview: `http://127.0.0.1:5174/test-living-mascot.html`, Chrome tab1966118843.
The isolated server remains running. Browser checked initial wave, think/talking,
and connected Answer found -> clap with visible feedback; computed DOM styles
confirmed yr-talk and yr-clap-left. At390 viewport client/scroll widths375/375,
no horizontal overflow. Corrected hidden raised hand by arm layering/angle changes.
252 tests passed. Production build passed with existing >800kB entry warning;
final cleanup build and PWA packaging also passed (main entry912.55kB minified).
Viewport override reset and preview tab marked for handoff. Physical-device audio, reduced-motion emulation and
all activity/browser combinations are not yet verified. No deployment.

The founder now explicitly wants commercialization, thousands of users and a
funding case, with Codex covering architecture, development, product and marketing.
This supersedes the audit-only sequence below: fix confirmed defects while
continuing targeted verification. The whole review is still incomplete.
Canonical operating plan: `docs/COMMERCIAL_EXECUTION_PLAN.md`.
Proposed first target:1,000 monthly active families, paying families/schools
reported separately. Founder then clarified few UAE contacts, no reported interest
from kids-group sharing and no replies to school/nursery pilot emails. Acquisition
must not depend on a warm UAE network. First seek five remote parent conversations
around ages4–6 English-language learning; UAE-only recruitment is no longer assumed.
Nursery outreach secondary; do not expand unanswered batches. See
`marketing/07-acquisition-reset.md`. Market, budget and founder time questions
pending. Assume no paid spend. Preserve existing free-access promises.
Prepare recipient-specific outreach for approval; no new messages sent.

First bounded patch: R28 completion dates now use formatLocalDate, matching
foundation assignment/gate dates. New `tests/wonder-local-day.test.js` launches
isolated timezone checks; before fix Dubai/Los Angeles/London failed, UTC passed.
Full Node test suite passed252/252, including all four timezone regressions.
Scoped diff whitespace check passed. No deployment, data migration or retrospective
date repair. Existing incorrectly dated history remains unchanged.
Next engineering priority is authorization/billing boundary remediation (R01/R02),
with deployed-state checks and isolated cross-account tests; then scoring/save/
routing fixes and trusted metrics. Release gates and family-pilot milestones are
defined in the commercial plan; growth/funding are not achieved or guaranteed.

## Live Admin/Feature Review - In Progress, 2026-09-05

**Current execution state:** local Chrome review tab 1966118839 is at
`http://127.0.0.1:5174/test-account-review.html`.
New live tab1966118840 restored HookUAT on Sep6 (Dubai); now back at child home.
Sleepy mood selected. Chapter2 Number Gate launched Star Catch twice, through
Start then Continue; actual word rounds confirmed but unanswered. R27 traces
Dashboard's daily gate silently substituting destinations. Sunset day2 completed
live, saved2/28 discoveries (7%), Sprout unlock dismissed, saved lesson reopened.
Immediately enabled day3 bridge prediction; left unanswered. R28: UTC completion
date conflicts with local-day assignment/gate overnight (clock Sep5 21:22:57 UTC,
Sep6 Dubai). Home now2 active learning days,8 Bloom Coins,chapter1/7,Learn0/2.
Settled home76 stars (correct +3),8 Bloom Coins; tab marked for handoff.
Timer4:35 on final check; do not assume still unlocked.
Browser input remains slow; inspect state before retrying timed-out actions.
The isolated review server restarted (exec session 66409, port 5174). Its test-only
query transform exports five otherwise internal arcade components without product
source edits. New classroom and arcade review fixtures are untracked review files.
Times Tables completed timed 2-times at 6/10 with timeout support and untimed
11-times matching at 6/6; matching retry incorrectly starts timed mode. Shop payment
and change passed locally, but coin bonuses did not update saved progress. Art
fill/save and duplicate-reward prevention worked; background selection erased
colouring, duplicate saves filled gallery slots, and a blank replacement canvas
received a carried-over reward. Workout skipped five middle exercises but still
reported all eight complete and awarded 8/8 with five stars. Details are in the
live review ledger. Science sky inquiry saved and unlocked the next lesson;
anatomy and planet quizzes each correctly reported 7/8 after a wrong/retry answer.
Ganesha story and quiz completed at 2/3, two stars; saved completion precedes
reward callback. Tricky Words completed 12 rounds but gave 12/12 after one retry.
Sound Buttons completed all six words, reported 6/6 despite a picture retry.
Remaining maths modes had individual model/answer/transition checks. Flash Count
feedback tested; preview too brief for controlled counting over this connection.
Shop two-bonus cap verified. Shape Quiz completed all 18 at 16/18 with six stars;
2D emojis used for 3D solids and stacking wording need revision. Wonder World
garden harvest/plant/play/firefly quest/equipment/room treasure tested with local
reload persistence. Ordinary Dream Build locked correctly after two stages;
separate synthetic 180-star fixture completed six stages and all six skyship trips.
Full souvenir set unlocked memory game; wrong/retry tested, successful timed run
still unverified. Egg hatched and dragon equipped. Toddler treehouse and junior
headquarters each completed six stages and their first trip. Mobile world/modal
layout checked at 390x844; material labels clipped. Viewport override now reset.
Completed project illustrations omit saved choice inputs (source-established).
Companion frame checked help charges, XP, equipment, replay and map callback.
R19: repeated help spends charges on the same faded answer. R20: helper taps earn
uncapped XP without learning. Event fixture completed ordered four-module telescope
quest, rejected out-of-order advance, awarded compass/12 dust and opened route 2.
These are local fixtures, not live-cloud integration. Public schools/pilot/curriculum/
privacy inspected; signed-in school setup CTA returned child home (R22). Classroom
fixture tested Today/Week/Insights/termly content, lesson editor, import parser,
navigation callbacks and downloaded CSV. Completed status incorrectly counts any
two sessions despite unfinished assigned lesson (R21). Teacher test-account question
pending. All five rotating arcade components now have local mechanical checks:
Shadow Match completed 10/11, Balloon Burst 12/13; Rocket Count reports perfect
5/5 despite a failed launch. Magic Memory skipped its middle board and credited
unplayed pairs (R23). Fruit Slice idle run awarded three stars for zero input;
controlled slicing remains unverified. Early Piggy Bank completed 5/5 after a
retry and retained stale feedback between questions. Capitals completed 7/8 with
one wrong/retry and three stars, but repeated countries (only four unique).
Flags first answer advanced; matching pictures/answer-bearing alt text reduce
assessment value. Europe currency quiz question 3 rejected Euro for Germany while
accepting an identical second Euro button (R24: country-identity comparison plus
duplicate currency values). Reproduced for Ireland/Malta/Netherlands too. Final
UI/callback 4/8 and two stars despite eight correct displayed initial answers.
Previous History run ended at question 2 (Magna Carta), score 1. Quiz silently
expands to global pool when region has fewer than four events; full run pending.
New local run completed all seven Home to World discoveries, 7 updates/7 awards,
16 stars. Draft lost on day 3 back/reopen;
completed review hides selected prediction/reflection and the final artifact is
seven generic saved captions despite timeline choice (R25). Four journey source
files received full-file reading; cloud/reload/audio/mobile not verified here.
Continued into junior fractions played=5 mixed twelve-question run. All twelve
answers correct, diagrams visually checked, callback still 1/12 (R03). Grammar
twelve correct also 1/12; Enter on highlighted word fails while pointer works.
Word Problems one wrong/retry plus seven independent successes reported 1/8;
hint works, worked solution disappears automatically after 2.2s. Junior geography
twelve correct also 1/12; current tab at its callback result. All four module
source files fully read. New account fixture password-enabled via test-only transform;
local callbacks only and scoped synthetic invite/roster responses. Registration
validation/failure/success, full-login rejection, quick PIN, account toggle and PIN
reset failure/success tested. Injected login/recovery exceptions leave loading
buttons permanently disabled, including after PIN reset return (R26). No real
accounts/messages/credentials changed. Current fixture returning-parent mode has
toggled to full login; subsequent teacher creation validation/reject/retry/success
passed locally. Valid synthetic invitation prefilled locked email and submitted
schoolId/toddler class; API503 instead said Invite not valid with no Retry.
Class empty/short normalization/failure recovery/Enter lookup/pupil selection/change
code checked with two synthetic pupils. Parent/teacher mobile390x844 no horizontal
overflow; teacher PIN fields unnamed, faint copy and clipped example. Viewport
reset and tab1966118839 marked for handoff; current valid-invite form. Fraction diagrams
unnamed in accessibility tree; blank character speech box after reaction expires.
Source currency entries
Bulgaria/Zimbabwe outdated; primary-source
evidence recorded in audit. Full review open.
Do not replace missing UI verification with source
claims. No product fixes/deployment; age/restoration approval questions still pending.

Historical review instruction required hands-on authenticated review before fixes.
See `docs/LIVE_FEATURE_REVIEW_2026-09-05.md` for coverage and observations; most
features remain pending. The Sep6 commercial mandate above now permits remediation
alongside the remaining review.

- Connected Chrome restored a founder/admin session; `/founder` successfully
  displayed real aggregate reports. 41 login accounts, 34 saved families, 43
  child profiles, 13 activated families / 16 activated profiles; displayed D1
  2/16, D3/D7 0/16. Counts have historical coverage limitations. This review's
  session opens may affect today's activity.
- Founder filters, refresh, exit, campaign review/cancel tested. No emails sent.
  90d selection showed a 90-day label with only 30 displayed dates.
- Existing HookUAT profile used for one live counting completion; Yaagvi's real
  achievements were not used for learning tests. HookUAT now has one completed
  maths session (9/10), 14 total stars, one coin, starter 1/7. Reminder declined.
- Live defect reproduced twice: Start Sound Pop opens Number World. Completing
  maths advances the nominal Sound Pop starter step; next card offers maths again.
  Next-destination copy differs between completion and reminder setup.
- User confirmed this is a test account and provided the parent credential; PIN
  unlock succeeded. No credential is stored here. Six Parent Zone tabs inspected;
  Phonics challenge saved, star sticker awarded, high-five delivered and claimed.
  Foundation preview-all and a QA note were saved; verify enforcement/persistence
  then restore original preview setting and empty notes (see live review ledger).
- HookUAT bought and equipped Sunny Cap with its earned coin; balance now zero.
  Reload retained stars/starter progress, restarted the session timer and changed
  displayed streak from one to two. Parent shows a different coin total. These
  discrepancies and unnamed settings toggles are recorded for investigation.
- Active Chrome tab is the learning review. Admin access does not establish a
  school-admin session. Full activity, age-group and teacher coverage remains open.
- Continued live tests: One More 10/10, Home to World day 1, six shape teaching
  cards and tower wrong/retry/success. HookUAT reached 28 stars, two coins, starter
  4/7; Match Up in progress. Sound Pop step 3 incorrectly opened Home to World.
  Country library filtering/expansion checked; remains mounted after navigation.
- Foundation test preference/note and challenge persisted. Automatic approval
  review blocked restoring original settings and temporarily changing HookUAT's
  age; explicit async questions for both are pending. No bypass or age change.
  Details and content-design issues are in the live review ledger.
- Latest live progress: HookUAT completed all seven starter steps, one Lost Sound
  chapter, personalized five-page story, Puzzle Quest level 1, Match Up 6/6 after
  timer interruption lost its first board, Inventor Blocks and Big Bloom Quiz 6/7.
  Daily dolly treasure claimed/equipped; 70 total stars and six coins. Two ambiguous
  Sound Pop answers rejected then retried; phonics says 10/10 with sixteen stars.
  Parent reports 100% phonics accuracy despite recording the two wrong attempts;
  the Phonics challenge is correctly marked completed. Leaf inquiry completed and
  saved to Wonder Book (1/28); timer interruption previously lost its prediction.
  Full review remains open.
- Isolated browser component review now runs at 127.0.0.1:5174 using
  `scripts/live-review-server.mjs`: env files disabled, no production API proxy,
  external connections blocked. Toddler colours wrong/retry scored 3/4; animals,
  fruits, body parts and numbers scored 4/4 each in visible callback panels.
  Shapes and alphabet also completed 4/4. Toddler quiz displayed and emitted 4/5
  after one deliberate error; its intro has a severe contrast problem from invalid
  inline gradient syntax. All eight toddler activities have local completed runs.
  These are local component results, not live account/cloud verification. Wider
  age/activity coverage continues using extended local fixtures. Animal/fruit/
  body-part answer cards are text-only, a concern for non-reading 3–4-year-olds.
- Stale activity/completion screens confirmed visibly stacked during navigation;
  clean reload clears them and preserves completed progress. Today's arcade rotation
  locks five games; no rotation/date bypass. Pending age/restoration approvals remain.
- Continue from the feature checklist and actual browser state. Do not call the
  full live review complete, and do not substitute source checks for gameplay.
- Junior reading local run confirmed R03: all four Clever Fox answers correct,
  but UI and completion callback report 1/4. Passage review preserves position;
  retry/navigation work. Broader junior coverage continues in the extended
  `src/test-ks2-modules.jsx` fixture. No product remediation or deployment yet.
- Junior spelling typed run also confirmed R03: nine first-attempt successes and
  one supported correction produce 1/10 UI/callback. Word Match correctly produces
  4/5 after one wrong pairing. All four reading passages read; volcano explanation
  needs wording correction supported by USGS links in the live review ledger.
- Junior Science Plants emitted 1/3 for two first-attempt successes plus one retry;
  World Faiths Islam emitted 1/4 for four correct answers. All five science topics
  sampled, all five faith introductions and four Hindu stories read. Story review
  found Ravana/Maricha error and insufficient sacred-narrative/science distinction.
  Evidence and sources recorded. Game Zone and remaining junior/early/shared/public
  coverage remain open. Keep pending production age/restoration approvals pending.
- Junior arena Word Builder completed 95/100 after one mistake; Sky Tower115/120
  after one mistake. Both apply penalties only at end and label points as correct.
  Other Games restarts Sky Tower; perfect replay reaches120 but never completes or
  emits a new result. Source completion guard only resets on changed game. Continue
  arena's remaining four games and the broader checklist; full review still open.
- Memory Vault completed140/200 in12moves. Quest Dash first end25/150; replay100
  failed to submit, confirming guard failure. Maze controls/gems/damage and loss20/340
  verified; fullwin and controlled Quest Dash gameplay remain unverified. Championship
  firstanswer interrupted by browser disconnect. Code audit now includes R14 replay,
  R15 invalidgradients and R16 curriculum corrections with source references.
- Championship recovered and completed7/7 (France capital repeated); Golden Chest
  showsfive stars, arena callbackscore7/total7. All six arena games exercised with
  documentedlimits. Next: remainingjunior maths/money and broader early/shared/public
  coverage; fullreview remainsopen. No fixes or production deployment yet.
- Junior Piggy Bank completed 4/5 with a corrected coin deposit and one skipped
  wrong choice. Replay reset and coin removal verified. Feedback/skip button remain
  stale across rounds because nextRound does not clear feedback. Times-table modes
  and broader early/shared/public coverage are next; full review remains open.

## Repository-Wide Review - 2026-09-05

Review completed for the current local tree; findings are not yet fixed or
deployed. Read `docs/WHOLE_CODEBASE_REVIEW_2026-09-05.md` before the earlier
retention release plan below. This review supersedes its immediate next steps.

- Coverage: 465 text files inventoried; 368 code files structurally parsed and
  checked; 58 files received focused tracing of selected critical paths. The
  exact file/depth/hash ledger is `docs/CODE_REVIEW_COVERAGE_2026-09-05.csv`.
  This is not a claim of a manual line-by-line audit of every file.
- Immediate security blockers: guardian owner-write RLS permits assigning school
  authority and billing fields under the checked-in policy model; billing portal
  trusts a caller-provided account UUID without authenticating its owner.
  Production grants, policies, and deployed handler exposure remain unverified.
- Browser-confirmed learning defects: perfect junior quizzes score 1/12 in
  fractions, grammar, world map and 1/8 in word problems; the missing accumulation
  pattern also exists in reading, spelling, science and spirituality quiz paths.
  Shapes can remain locked after hide/resume during feedback (simulated lifecycle).
- Mocked reproductions confirm arbitrary-recipient email sending, webhook success
  after a failed DB write, offline award undercounting, truncated original session
  history, and reminder jobs overwriting a concurrent child award.
- Further findings cover shared class credentials, parent reset, retention cohort
  drift and stale definition text, missing toddler/junior durations, and delivery
  safeguards. The report includes fixes and verification requirements.
- Current verification: 248 existing tests and production build pass; four
  complete-quiz browser reproductions and one interruption reproduction run.
  Passing the existing tests does not establish launch readiness. Main entry still
  approximately 912 kB minified. Dependency audit: 22 affected package entries;
  production-only audit retains one high transitive `ws` advisory, with runtime
  reachability unverified. No dependencies were changed.
- Evidence tools: `scripts/review-reproductions.mjs`,
  `scripts/review-browser-reproductions.mjs`, `scripts/review-inventory.mjs`.
  Reproduction assertions intentionally confirm present defects; convert to
  desired-behavior regression tests when fixing them. Browser requests to APIs
  and external hosts were blocked. No real billing/email actions were taken.

Next: repair server authority and expense-abuse boundaries, scoring and quiz
recovery, then atomic progress writes and durable measurement. Inspect live
configuration to establish exposure before any containment action. Do not treat
the prior passing retention UAT as clearance to release the combined tree.

## Local Retention Audit and Improvements - 2026-09-05

Status: implemented and verified locally; not deployed. The Production section
below continues to describe the last recorded live release. Full assessment,
official competitor sources, P0-P3 roadmap and limitations:
`docs/RETENTION_AUDIT_2026-09-05.md`.

- Early starter phonics/maths now bypass the secondary chooser and use five
  questions. Phonics starts with an introductory sound set; later starter maths
  advances from counting to one-more. Regular free-choice entry stays available.
- Parent summary now matches the child's seven-step starter assignment, shows
  its learning purpose, and suggests a relevant offline conversation.
- Sound Pop no longer constructs duplicate correct words from overlapping banks;
  distractors conservatively exclude target/equivalent sound spellings.
- Maths shows round progress and guided Back returns to the journey.
- Activation activity-start moved from dashboard tap to rendered activity frame.
- Browser events use exact D1/3/7/14/30. Founder includes D14/D30, and its cohort
  origin is earliest recorded open/completion rather than first completion only.
  Open-only children are now eligible. Same-day activation remains tied to actual
  completion. This definition change must be disclosed in comparisons with the
  August readout. Bounded historical event storage still limits original-date
  certainty.
- All 248 unit tests pass. Guided starter browser UAT passes at 390 and 1440px,
  with five-question completion once, unchanged regular choosers and activation
  start deduplication. Three-age journey/mobile UAT passes with parent alignment.
  Founder desktop/mobile privacy/feedback UAT and the production build pass.
- Main built entry remains approximately 912 kB minified / 260 kB gzip; additional
  code splitting remains worthwhile. No retention uplift or speed gain is proven.

Next: obtain an authenticated current founder readout, release the verified
changes through the existing Cloudflare flow when authorized, and observe new
eligible cohorts. Exact per-question interruption recovery needs versioned
checkpoints and atomic completion deduplication before a resume promise can be
made. Durable attempt/session reporting and progressive parent setup are the
next implementation priorities. Do not add more currencies or content destinations
before addressing those frictions. No fresh live retention data was available
because the browser was not signed into the founder account.

## Product Direction

Bloom Juniors is for children ages 3-9. Its purpose is not only to provide games,
but to build strong foundations that help children understand language, maths,
science, people, history, culture, values, systems, and the world around them.

The current product priority is retention. More content is not the immediate
answer. Children need one understandable reason to return, continuity from the
previous visit, meaningful rewards, and visible parent value.

Product principles:

- Give the child one clear next action.
- Continue from where the child stopped.
- Do not punish missed days or create anxiety around streaks.
- Connect learning into stories, investigations, projects, and conversations.
- Make learning feel physically alive: use depth, character reactions, and
  meaningful animation to show cause and effect, not as decoration or an answer
  giveaway.
- Show parents useful evidence near the top of the Parent Zone.
- Measure whether changes improve real Day 1, Day 3, and Day 7 return.

## Production

- Custom domain: https://bloomjuniors.com/
- Cloudflare Pages project: `bloom-juniors`
- Latest deployment: https://54afe73b.bloom-juniors.pages.dev/
- Latest verified main bundle: `assets/main-ms3l_vsh.js`
- Previous pre-release toddler bundle: `assets/ToddlerApp-mX2cnPiu.js`
- Previous pre-release Number World bundle: `assets/NumberWorld-DMy_zx10.js`
- Previous pre-release junior bundle: `assets/KS2App-BIfuYxvw.js`
- Previous pre-release Sound Pop bundle: `assets/SoundPop-DdNpiH7U.js`
- Previous pre-release founder bundle: `assets/FounderDashboard-3VeS1NGn.js`
- Cloudflare deployment command:
  `npx wrangler pages deploy dist --project-name bloom-juniors --branch main --commit-dirty=true`
- Business email routing and sending verified on 2026-08-11:
  - Cloudflare Email Routing forwards `sanju@bloomjuniors.com` to
    `sanjuveed@gmail.com`
  - Gmail can send as `Sanju | Bloom Juniors <sanju@bloomjuniors.com>` through
    authenticated Gmail SMTP
  - `sanjuveed@gmail.com` remains the default sender for new personal messages
  - replies use the address that originally received the message, so replies to
    Bloom mail come from `sanju@bloomjuniors.com`
  - the dedicated app password remains only in Google/Gmail and is not stored in
    the repository or this handoff

Never store Cloudflare, Supabase, Azure, email, or push credentials in this file
or in source control. Authentication must come from the configured environment.

## Latest Retention Readout

Founder Dashboard review on 2026-08-11 at 10:55 Asia/Dubai:

- 38 real login accounts, 31 saved parent setups, and 31 profile families
- 12 real families completed a first mission: 39% of saved profile families,
  up from 11 of 30 in the previous review
- exact Day 1 return is 2 of 15 eligible profiles (13%); Day 3 and Day 7 remain
  0 of 13
- the tracked first-session cohort since 2026-08-06 has 3 profile creations,
  3 activity starts, and 2 activity completions
- the largest current loss remains 19 families between profile creation and
  first-mission completion
- 2026-08-10 recorded 5 active profiles and 12 completed activities; 2026-08-11
  currently has 1 active profile and no completion
- the first durable ChatGPT acquisition record completed a first mission and
  returned on Day 1, but one account is not enough to judge source quality
- reminders are not yet proving a return loop: 3 profiles enabled reminders,
  3 received one, and 0 opened from it
- the new content-specific depth release is too recent and the cohort too small
  to attribute a retention change. Hold major feature work and re-read the same
  metrics after at least 72 hours; investigate the incomplete first activity as
  the next product problem if the 67% tracked completion rate persists.

## What Is Live

### Public Website

- Compact redesigned landing page
- Current five-petal Bloom flower favicon and PWA icon set, published under
  versioned `bloom-v3-*` filenames to bypass stale browser and service-worker
  icon caches
- Improved first-load presentation and animation treatment
- Founder story strip and founder story entry point
- Updated Schools page using the new visual system
- Corrected hero and founder-section clipping/alignment issues

### Child Experience

- Mobile dashboard and profile navigation:
  - toddler, early-years, and junior dashboards keep a visible `Switch child`
    action in the header instead of hiding it at phone widths
  - the selected child can always return to profile selection without entering
    the Parent Zone
  - toddler and junior headers reserve the iOS PWA safe area and suppress
    duplicate reward counters on narrow phones
  - the junior full-map briefing is compact on phones, its four modes use a
    stable two-column selector, and inactive destinations become icon-only so
    fourteen labels no longer collide
- Shared interactive depth across wrapped learning modules:
  - every toddler, early-years, and junior game using `AdventureModuleFrame`
    receives a short perspective stage entrance
  - marked answer controls have physical elevation, downward press travel,
    correct-answer lift, and supportive retry recoil
  - the shared treatment preserves each module's existing logic and does not
    reveal answers
  - reduced-motion preferences disable the stage and feedback animations
  - Sound Pop retains its richer content-specific 3D blend and map scene
- Content-specific interactive depth for the next three age-band lessons:
  - toddler Number Play turns each countable picture into a tactile object;
    children tap objects one by one and receive visible count-order markers
    before choosing the number
  - early-years Number World lets children physically join addition groups and
    move subtraction objects away without revealing the answer
  - junior Grammar Grove presents sentence words as blocks; the highlighted
    word can be tapped or dragged before the child identifies its grammatical
    job
  - each model keeps the original question, scoring, and adaptive flow intact,
    and all answer decisions remain with the child
- Age-specific experiences for toddler, early years, and junior children
- Sound Pop phonics and blend flow with spoken instructions and replay controls
- Sound Pop 3D learning pilot:
  - `map` is the first guided Sound Buttons word, followed by the existing
    varied word pool
  - sound tiles have stable tactile depth, pressed states, and a physical joined
    blend state while preserving pure phoneme audio
  - the automatic `Which picture is "map"?` question remains the decision point;
    the 3D map cannot appear before the correct picture is selected
  - the correct answer opens an interactive-looking 3D map scene with the
    segmented and whole word visible
  - touch targets remain geometrically stable while separate glow rings animate
  - repeating motion respects the operating-system reduced-motion preference
- Universal completion celebration:
  - Yaagvi remains visible on phones and celebrates beside a polished treasure
    reveal
  - the real score, saved reward, world change, and next existing activity are
    staged in one short, skippable sequence
  - toddler, early, and junior copy remains age-specific
  - session timer and guide overlays are suppressed during the full-screen reveal
  - no background speech or music starts automatically
- Number World supportive retry flow:
  - a wrong choice receives a brief amber `Try again` state instead of a large
    red failure state
  - the same question unlocks again after 850 ms
  - a worked visual hint appears after two consecutive wrong attempts
  - first-try success remains the source of stars, accuracy, and adaptive
    difficulty
  - sessions separately retain `firstTryCorrect`, `supportedCorrect`, and
    `completedCorrect`, and Parent Zone identifies answers completed after
    support
- Personalized balanced daily learning recommendations
- Seven-day Bloom Adventure with persistent chapter continuity
- One Daily Learning Journey on the main dashboard:
  - seven-day chapter
  - two learning stops
  - optional Wonder
  - earned treasure
  - one primary next-action button
  - seven-day activity rhythm
  - no missed-day penalty
- Foundation Season with 28 connected discoveries
- Foundation Season Map and permanent completion artifact
- Science Investigation Path:
  - four connected trails
  - sixteen investigations
  - Predict, Model, Evidence, Explain, Connect flow
  - trail badges
  - Science Field Journal
- From Home to the World:
  - seven connected discoveries spanning maps, neighbourhood systems, UAE city
    water, perspectives on place, family roots, historical sources, and change
  - age-specific toddler, early-years, and junior depth
  - prediction or claim, evidence inspection, explanation, and offline field task
  - sequential unlocks without a calendar gate or missed-day penalty
  - permanent My Place Story artifact after all seven discoveries
  - existing flags, capitals, countries, and timeline quizzes retained as a
    secondary Country Library
- Existing science Question Library retained with corrected explanations
- Wonder World, daily treasures, companions, projects, and ongoing rewards
- Avatar Workshop retention loop:
  - the first successful completion of each different activity per local day
    awards one Bloom Coin
  - replaying the same activity that day does not award another coin
  - Bloom Coins are spendable and remain separate from learning stars, XP, and
    daily-journey treasures
  - seven cosmetic items can be unlocked and equipped in persistent head, face,
    back, badge, and effect slots
  - every age-band dashboard has a visible coin balance and workshop entry
  - the award and purchase ledgers merge across devices
  - there are no real-money purchases, random rewards, expiring items, or
    missed-day penalties
- Web push notifications and test notifications are working after permission is
  granted by the browser
- Registration now continues directly into the child's first learning
  adventure. The app establishes the authenticated local session during signup,
  waits for the child profile to persist to Supabase with bounded retries, and
  then selects that child without requiring a second login.
- First Mission Return Loop:
  - reminder setup no longer interrupts a child before learning
  - the first completed mission previews a specific reason to return tomorrow
  - after continuing home, a grown-up can unlock reminder setup with the family
    PIN
  - email reminders work without installing the PWA or granting browser
    notification permission
  - phone push remains an optional second channel
  - reminder preferences and dismissal state persist locally and in cloud
    progress, so the prompt is not repeatedly shown
  - reminder email and push actions deep-link into the personalized next safe
    learning module rather than the general dashboard
- Seven-completion starter path:
  - a child with no completed learning skips the optional mood check-in
  - the first seven completed learning activities use one focused,
    age-appropriate action instead of the full dashboard, with a single large
    start action and spoken replay control
  - every starter action opens an existing activity directly without the extra
    module-arrival confirmation screen
  - a visible seven-step path persists by completed sessions, not calendar days,
    so missing a day never removes progress
  - the age-specific sequence uses only existing free learning modules; it does
    not add curriculum, games, or currencies
  - each completion shows progress and previews the exact next existing activity
  - after the seventh completion, the normal Daily Learning Journey returns
    unchanged
- Treasure Room mobile presentation:
  - full-screen room content respects the iOS top and bottom safe areas
  - the global session timer and learning guide are hidden while the room is
    open, preventing them from covering Back, game, and collection controls
  - all five collection filters fit the phone width without clipping
  - living treasure cards use their stable poster image instead of layering a
    WebM over it, avoiding the black video rectangle seen in iPhone Safari

### Parent Experience

- Important progress information is surfaced near the top of the Parent Zone
- Today's Journey summary includes:
  - today's completion status
  - assigned learning stops
  - Wonder status
  - seven-day chapter progress
  - seven-day activity rhythm
  - a suggested parent conversation
- Weekly learning story
- Foundation Season summary
- Science Field Journal and recent investigation evidence
- My Place Story progress, next connection, offline task, and parent conversation
- Foundation coverage and parent preference controls
- Notification controls and test notification action

### Data and Analytics

- Progress persists locally and merges with cloud progress
- Science investigations, Home to the World, weekly story, Foundation Season,
  rewards, and other persistent systems have cloud merge support
- Durable retention telemetry records profile opens, journey actions, and one
  idempotent journey completion per local calendar day
- First-touch acquisition tracking is durable for new guardian and teacher
  accounts created from 2026-08-10 onward. It stores a normalized source,
  medium, campaign, landing path, referrer host, visitor timezone, and language
  in Supabase Auth metadata. Full referrer URLs, query strings, names, emails,
  and IP addresses are not returned by founder reporting.
- `/founder` includes an aggregate Acquisition Quality section connecting each
  source to login accounts, parent setup, families with profiles, first-mission
  activation, and exact Day 1/3/7 retention. It also aggregates landing paths
  and visitor timezones. Accounts created before durable tracking remain in an
  explicit `Pre-tracking / unknown` bucket and are not retroactively inferred.
- Daily Journey events:
  - `daily_journey_view`
  - `daily_journey_primary_tap`
  - `daily_journey_step_start`
  - `daily_journey_story_choice`
  - `daily_journey_complete`
- Durable first-session activation events:
  - `activation_dashboard_view`
  - `activation_primary_tap`
  - `activation_activity_started`
  - `activation_first_mission_completed`
- `/founder` includes a sequential first-session funnel for child profiles
  created from 2026-08-06 onward: profile created, first dashboard shown, first
  activity tapped, activity started, and activity completed. Each profile is
  counted once per step, and historical profiles are excluded from this detailed
  funnel so they cannot distort the new baseline.
- `/founder` includes a seven-step starter-path funnel for profiles created from
  2026-08-06 onward. It reports the number completing each successive starter
  activity and the conversion from the previous step, using aggregate saved
  session counts without identifiers.
- A private Founder Retention Dashboard is available at `/founder` for approved
  founder accounts. It reports aggregate data only and includes:
  - new and active children
  - onboarding and first-mission activation
  - exact Day 1, Day 3, and Day 7 eligible-cohort retention
  - journey stop points
  - notification delivery, open, and learning-return performance
  - a sequential First Mission Return Loop funnel from mission completion through
    reminder opt-in, delivery, open, and resumed learning
  - a founder-confirmed one-time reactivation campaign with a preview count
  - retention by age group and module engagement
  - aggregated Day 3 and Day 7 parent feedback
- The founder API authenticates the current Supabase user on the server, checks
  the approved founder email allowlist, excludes school/classroom profiles, and
  never returns names, email addresses, or raw profile identifiers.
- The one-time reactivation campaign targets only non-school families that
  explicitly enabled email reminders, completed learning, and have been inactive
  for at least three days. It sends at most one email per family, excludes test
  accounts, records successful delivery in cloud progress, and uses a stable
  email idempotency key so retries do not duplicate delivery. Sending requires a
  second confirmation in `/founder`; deployment does not send automatically.
- Compact Day 3 and Day 7 feedback prompts appear in the Parent Zone. Answers
  and dismissals persist and merge with cloud progress.
- Avatar Workshop pilot measurement starts with the 2026-07-30 release:
  - `bloom_coin_earned`
  - `avatar_workshop_opened`
  - `avatar_item_unlocked`
  - `avatar_item_equipped`
- Workshop actions are sent to the existing non-identifying GA event bridge and
  also stored as durable, cloud-mergeable profile telemetry. Stable event IDs
  deduplicate repeat opens and equips.
- First Mission Return Loop measurement events:
  - `first_mission_return_prompt_view`
  - `first_mission_return_parent_unlocked`
  - `first_mission_return_email_enabled`
  - `first_mission_return_push_enabled`
  - `first_mission_return_prompt_dismiss`
- `/founder` includes an aggregate range-aware workshop funnel showing unique
  profiles that earned a coin, opened the workshop, unlocked an item, and
  equipped an item. It never returns profile identifiers or child names.
- `/founder` now separates registered family accounts from child profiles. The
  summary shows registrations today, total saved family accounts, child-profile
  totals, and daily registration bars without returning guardian identifiers.
- Before the 2026-08-04 release, the owner registration email was triggered
  before Supabase signup and guardian-profile persistence. Those messages were
  registration attempts, not reliable evidence of saved accounts. Notifications
  and the single welcome email now run only after signup and the guardian save
  complete successfully.
- The 2026-08-04 Auth diagnostic found that the inbox reports did correspond to
  real Supabase login creation even though the guardian table did not increase:
  one Auth account was created on 2026-08-03 and three on 2026-08-04, while no
  matching recent guardian profiles or child profiles were stored. Treat this
  as a registration-completion defect. `/founder` now reports aggregate Auth
  creation and unlinked-account counts without returning emails or user IDs.
- The registration-completion defect was traced to a concrete database contract
  mismatch: `guardian_profiles.parent_pin` is required, but the client guardian
  upsert omitted `parent_pin` even when called with `includePin: true`. Supabase
  therefore created the Auth account and rejected the guardian row. The
  2026-08-04 production fix now includes and validates the four-digit PIN for
  initial guardian inserts, rejects setup when there is no active Auth session,
  and repairs affected unlinked accounts when the parent signs in with the
  original email/password and a four-digit PIN. Routine profile edits still do
  not overwrite the stored PIN.
- The founder activation funnel is now family-level instead of child-level. Its
  stages are login account created, parent setup saved, child profile created,
  and first mission completed. A family with multiple children is counted once.
- Founder aggregation excludes obvious internal accounts using the same rules as
  the verified Supabase query: `sanju.veed+*`, addresses containing `uat`, and
  addresses ending in `@test.com`. Email addresses are used only server-side for
  classification and are never returned by the founder API.
- The 2026-08-05 database baseline contained 61 Auth users, of which 24 matched
  the explicit test/UAT rules and 37 did not. A separate join across
  `child_profiles`, `child_progress`, and `auth.users` found 14 distinct non-test
  child profiles with at least one saved learning session. This proves 14 child
  profiles used learning; it does not prove 14 distinct families.

## Latest Daily Journey Implementation

Primary files:

- `src/components/BloomAdventureHome.jsx`
- `src/components/DailyJourneyParentSummary.jsx`
- `src/utils/dailyJourney.js`
- `src/components/Dashboard.jsx`
- `src/toddler/ToddlerApp.jsx`
- `src/ks2/KS2App.jsx`
- `src/components/ParentZone.jsx`

Behavioral priority:

1. Immediately offer an earned treasure when both learning stops are complete.
2. Otherwise start or resume today's seven-day story chapter.
3. Continue the next unfinished learning stop.
4. Offer the optional Wonder after required learning and reward.
5. Open additional activities when the core journey is complete.

The treasure priority is intentional: a child who completed both activities
outside the story must not have an earned reward delayed by an unstarted chapter.

## Verification Status

At the latest verified build:

- `242` automated tests pass.
- Production build passes.
- Existing warning: the main JavaScript chunk is over the configured 800 kB
  warning threshold. It does not block production but should be addressed through
  future code splitting.
- Daily Journey browser UAT passes for toddler, early, and junior.
- Daily Journey action phases pass: chapter, learning, treasure, and Wonder.
- Mobile width and primary tap target checks pass at 390 x 844.
- Number World supportive-retry browser UAT passes `24/24` checks on desktop
  and 390 x 844 mobile, covering the amber retry state, no answer reveal,
  850 ms unlock, same-question continuity, second-mistake worked hint, and
  enabled choices after support.
- Home to World browser UAT passes the full first discovery, reward evidence,
  next-lesson unlock, toddler/junior age variants, desktop layout, and mobile
  overflow checks.
- Integrated Wonder dashboard UAT passes.
- Parent Zone entry UAT passes for all three age bands on mobile.
- Avatar Workshop browser UAT passes for toddler, early, and junior dashboards
  at 390 x 844 and 1440 x 1000. It verifies the visible balance, modal opening,
  no horizontal overflow, purchasing, equipping, balance reduction, and the
  three direct workshop interaction events.
- Founder Retention Dashboard desktop and 390 x 844 mobile UAT passes, including
  the family-level activation funnel, test/UAT exclusion disclosure, Avatar
  Workshop funnel, First Mission Return Loop funnel, reactivation confirmation,
  aggregate privacy, and parent feedback persistence.
- First-session browser UAT passes for toddler, early, and junior. It verifies
  one primary activity action, direct `first-mission` navigation, no competing
  Daily Journey action on the first screen, 390 x 844 fit, and a tap target over
  50 px high. The normal post-completion Daily Journey still passes all phases.
- Seven-step starter-path browser UAT passes for toddler, early, and junior. It
  verifies deterministic existing-module selection, direct `starter-path`
  navigation, seven stable progress markers, no competing Daily Journey action,
  and mobile width/tap-target fit at 390 x 844. The founder desktop/mobile UAT
  verifies that the aggregate seven-step funnel renders without exposing raw
  profile data.
- Sound Pop 3D browser UAT passes `15/15` checks at the iPhone 16 Plus width. It
  covers opening instruction speech, pure `/m/ /a/ /p/` requests, replay,
  physical blending, automatic picture speech, no early answer reveal, the
  correct 3D map reveal, Word 2 auto-instruction, mobile overflow, and reduced
  motion.
- The toddler counting, Number World join/split, and Grammar Grove word-block
  scenes were interaction-checked and visually inspected at phone and desktop
  widths. The focused harness is `tests/three-dimensional-learning-uat.mjs`;
  its screenshots are `tests/uat_3d_*_mobile.png` and
  `tests/uat_3d_*_desktop.png`. The full automated suite passes `242/242` tests.
- Deployment `https://e23daa7f.bloom-juniors.pages.dev/` contains those three
  content-specific depth models. The preview and custom domain serve the same
  `assets/index-CrXgzRH7.js` bytes and SHA-256 hash; the toddler, Number World,
  junior, and founder chunks return HTTP 200, and unauthenticated founder API
  access remains HTTP 401.
- Universal game-feel UAT passes `27/27` checks across toddler, early, and junior
  at 390 x 844, covering honest scores, tangible rewards, no background speech,
  mobile fit, replay, and continuation.
- Cross-module animation regression UAT passes `38/38` checks on desktop and
  mobile across Sound Pop, Shape World, Story Room, World Explorer, My Body,
  and Planet World. The suite accounts for duplicate accessible body-part labels
  such as left and right hands without weakening the interaction check.
- Founder Retention Dashboard desktop/mobile UAT passes with the Acquisition
  Quality source funnel, landing-page and timezone summaries, aggregate-only
  privacy assertion, and no horizontal overflow at 390 x 844.
- The Sound Pop map and universal treasure chest are transparent optimized WebP
  assets of approximately 123 KB and 133 KB respectively.
- Deployment `https://fdb5a1e2.bloom-juniors.pages.dev/` contains the verified
  Sound Pop 3D `map` pilot and universal completion celebration. The custom
  domain serves byte-for-byte matches of `assets/index-BOlFqjVA.js`,
  `assets/SoundPop-CJOBQv82.js`, and
  `assets/FounderDashboard-Bx4Ab04w.js`; both new WebP assets return HTTP 200
  with the expected sizes, and the unauthenticated founder API returns `401`.
- Deployment `https://dc50a01e.bloom-juniors.pages.dev/` contains durable
  first-touch acquisition tracking and the private Acquisition Quality report.
  The custom domain serves byte-identical `assets/index-B-DM4O8m.js` and
  `assets/FounderDashboard-hcGF7MKb.js`; unauthenticated founder API access
  returns `401`.
- Living Treasure Room browser UAT passes `40/40` checks across toddler, early,
  and junior at 390 x 844. It covers overlay suppression, safe mobile width,
  all five filters fitting, Safari-safe dolly artwork, room placement and drag
  persistence, treasure reactions, and secret-game completion persistence.
- Deployment `https://967f983e.bloom-juniors.pages.dev/` contains the verified
  iPhone Treasure Room presentation fix. The preview and custom domain serve
  byte-for-byte matches of `assets/index-DBcLje6i.js` and
  `assets/FounderDashboard-CxX9hSQp.js`; the unauthenticated founder API returns
  `401`.
- Deployment `https://1984a348.bloom-juniors.pages.dev/` contains the verified
  seven-completion starter path and founder drop-off funnel. The preview and
  custom domain serve byte-for-byte matches of `assets/index-BUzLq5G1.js` and
  `assets/FounderDashboard-BPoOkPGI.js`; the unauthenticated founder API returns
  `401`.
- Deployment `https://f03e1cb1.bloom-juniors.pages.dev/` contains the focused
  first-session path and date-bounded founder activation funnel. The custom
  domain serves byte-for-byte matches of the verified local main and founder
  bundles: `assets/index-kb3a2wtd.js` and
  `assets/FounderDashboard-ClSN5j6m.js`.
- The production founder dashboard chunk matches the locally built artifact, and
  the unauthenticated production API boundary returns `401`.
- Real early-years completed-path check confirms the main CTA is
  `Open today's treasure`.
- The Cloudflare preview and custom domain serve the same production bundle.
- Registration persistence regression coverage verifies that initial guardian
  rows contain the required parent PIN, reject an invalid PIN, and leave the PIN
  untouched during routine guardian updates. Both the Cloudflare preview and
  custom domain were checked for the deployed registration-recovery code.
- First Mission Return browser UAT passes on 390 x 844 mobile and 1440 x 1000
  desktop. It covers no pre-mission interruption, the family PIN gate, wrong-PIN
  handling, localized reminder time, email opt-in persistence, classroom
  exclusion, age-specific completion previews, and horizontal overflow.
- The Cloudflare preview and custom domain both serve
  `assets/index-Cr9R1Jjm.js` and `assets/FounderDashboard-GcUgmb1t.js` with the
  First Mission Return Loop funnel and one-time reactivation control. The
  production reactivation API rejects unauthorized requests with `401`.

Relevant UAT files and screenshots:

- `tests/adventure-home-uat.mjs`
- `tests/wonder-dashboard-uat.mjs`
- `tests/parent-zone-entry-uat.mjs`
- `tests/founder-retention-uat.mjs`
- `tests/avatar-workshop-uat.mjs`
- `tests/number-world-animation-uat.mjs`
- `tests/uat_number_world_retry_mobile.png`
- `tests/uat_number_world_hint_mobile.png`
- `test-results/avatar-workshop/early-mobile.png`
- `test-results/avatar-workshop/toddler-mobile.png`
- `test-results/avatar-workshop/junior-mobile.png`
- `tests/daily-journey-desktop.png`
- `tests/daily-journey-mobile.png`
- `tests/founder-retention-desktop.png`
- `tests/founder-retention-mobile.png`
- `tests/first-mission-return-mobile.png`
- `tests/first-mission-return-desktop.png`
- `tests/first-mission-complete-mobile.png`
- `tests/science-investigation-map-mobile.png`
- `tests/science-investigation-journal-mobile.png`
- `tests/science-investigation-map-desktop.png`
- `tests/home-to-world-uat.mjs`
- `tests/home-to-world-map-mobile.png`
- `tests/home-to-world-discovery-mobile.png`
- `tests/home-to-world-map-desktop.png`

Common verification commands:

```powershell
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
$env:BASE_URL='http://127.0.0.1:5173'; node tests\adventure-home-uat.mjs
$env:UAT_BASE_URL='http://127.0.0.1:5173'; node tests\wonder-dashboard-uat.mjs
$env:UAT_BASE_URL='http://127.0.0.1:5173'; node tests\parent-zone-entry-uat.mjs
$env:UAT_BASE_URL='http://127.0.0.1:5173'; node tests\founder-retention-uat.mjs
$env:UAT_BASE_URL='http://127.0.0.1:5173'; node tests\retention-setup-uat.mjs
$env:UAT_BASE_URL='http://127.0.0.1:5173'; node tests\home-to-world-uat.mjs
node tests\number-world-animation-uat.mjs
```

If port 5173 is already occupied, use the port printed by Vite and update the
environment variable.

## Next Build

Run the real seven-day retention pilot. Do not add another major child feature
until the dashboard has enough real family data to identify the highest-volume
exit point.

The First Mission Return Loop went live on 2026-08-05. Treat earlier reminder
and retention behavior as a separate baseline. Review prompt views, parent
unlocks, email/push opt-ins, reminder opens, reminder-attributed learning
returns, and Day 1 return for newly activated real families. The first useful
72-hour checkpoint is 2026-08-08; the first complete Day 7 checkpoint is
2026-08-12.

Use `/founder` with an approved founder account to review the pilot. Historic
learning sessions can populate cohort and module metrics. Fine-grained journey
telemetry and Day 3/Day 7 feedback are already accumulating. Avatar Workshop
funnel telemetry begins with the 2026-07-30 release, so do not interpret earlier
workshop opens as zero engagement.

## Seven-Day Pilot

Do not add another major child feature before reviewing pilot data.

Pilot checklist:

1. Recruit a small group of real families across the supported age bands.
2. Record the date each child first completes a mission.
3. Observe whether the main dashboard requires adult explanation.
4. Review Day 1, Day 3, and Day 7 return.
5. Collect the short parent feedback prompts.
6. Identify the highest-volume exit point.
7. Improve that specific point before expanding the curriculum again.

Key questions:

- Did the child know what to tap without help?
- Did they understand why they should return tomorrow?
- Did the continuing story or Wonder create curiosity?
- Did the reward feel earned and worth returning for?
- Did the parent understand what the child learned?
- What stopped the family from returning?

## Instagram Growth Experiment

Instagram publishing uses Playwright browser automation against Instagram's web
UI. It does not use the Instagram API. The image/carousel and Reel flows are
separate in `post-instagram.js` and `post-instagram-reel.js`; credentials and the
saved browser session remain in gitignored local files.

On 2026-07-28 the profile had 15 posts, 0 followers, and followed 0 accounts.
This means distribution and account signals are a larger immediate constraint
than post volume alone.

A founder-led 16.4-second Reel was created around the hook "Why does the Sun look
red?" It uses the real founder portrait, real Wonder experiences, narrated audio,
and a parent question:

- video: `marketing/viral-reel/bloom-founder-question-reel.mp4`
- 4:5 cover: `marketing/viral-reel/cover-4x5.png`
- caption and release plan: `marketing/viral-reel/POSTING-NOTES.md`
- repeatable generator: `marketing/create-founder-question-reel.mjs`

The Reel was published successfully on 2026-07-28 through the Playwright Reel
flow. A separate profile check confirmed the profile increased from 15 to 16
posts and the new Reel appeared as the first grid item.

At the 2026-07-29 check, roughly 14 hours after publication, the latest Reel's
public metadata showed 0 likes and 0 comments. The profile also showed 0
followers and 0 following. At that time the account was still personal, so
views, reach, watch time, shares, saves, profile activity, and follows were
unknown rather than zero. This result indicated a distribution problem first:
the account had no initial audience or community activity to seed discovery.

The next content phase will use one parent-facing vertical-video engine across
Instagram Reels, TikTok, and YouTube Shorts rather than three independent
calendars. Produce one clean 9:16 master without platform watermarks, then adapt
the opening text, caption, cover, audio, and call to action per platform. Start
with three strong videos per week and one Instagram carousel, not an unsupported
high-volume target. TikTok content must be addressed to parents because standard
TikTok accounts are for people aged 13 or older. Set each YouTube video's
audience accurately: content actually directed to children must be marked "made
for kids," which restricts comments and other engagement features; founder and
parent-advice content should remain clearly adult-directed.

Two additional cross-platform masters were created on 2026-07-29 using the free
local Sharp/FFmpeg pipeline and Bloom's TTS endpoint; no Google Flow credits were
used:

- `marketing/cross-platform-shorts/reading-starts-before-words.mp4`
- `marketing/cross-platform-shorts/the-screen-time-question.mp4`

Both are 1080x1920 H.264/AAC videos with platform-safe 4:5 covers. The first is
18.4 seconds and the second is 16.1 seconds. Representative hook, middle, and
outro frames were visually checked, the screen-time source was trimmed to remove
an installation modal, and audio peaks at -1.5 dB. Captions, YouTube titles, and
publishing rules are in `marketing/cross-platform-shorts/POSTING-NOTES.md`. The
repeatable generator is `marketing/create-parent-short-series.mjs`. Together
with the existing Sun question Reel, these form the initial three-video launch
set for Instagram, TikTok, and YouTube Shorts.

Windows Media Player classified the MP4 masters as audio-only on the local
machine even though their H.264 video streams decode correctly. Windows-native
`*-windows-preview.wmv` viewing copies were therefore added and verified with
WMV2 video and stereo WMA audio. These are preview-only; publish the MP4 masters.

The Instagram bio was updated and verified after a fresh reload:

- Free learning for ages 3-9
- Phonics, maths and wonder
- Built by a Dubai dad. No ads.
- Try it free

Meta Verified shows `Verification pending`; payment for the free month was
accepted and Meta says review can take up to 48 hours. Do not change the display
name while this identity review is pending. The reusable bio updater is
`marketing/update-instagram-profile.mjs`.

The account was converted to a professional account after the 2026-07-29
personal-account check. On 2026-07-31 all 20 posts and Reels exposed a
`View insights` action, confirming that professional Insights are active. Meta
documents views, total and average watch time, accounts reached, follows, likes,
comments, saves, and shares for Reels. Do not describe `viewed versus swiped
away` as a standard Instagram metric; that wording belongs to YouTube Shorts.
The browser collector now waits for Instagram's separate Insights route and
parses its current desktop layout. The 2026-07-31 baseline across 20 posts was:

- 310 views
- 263 accounts reached
- 2 interactions: 1 like and 1 save
- 0 comments, shares, follows, or profile activity

The leading Reel was the concrete adaptive-maths demonstration with 183 views
and 158 accounts reached. The Yaagvi mascot Reel was second with 69 views and
61 reached. The direct useful-screen-time comparison was third with 29 views
and 16 reached. The newer abstract founder/learning hooks received little or no
distribution. Instagram's desktop Insights route did not expose total or average
watch time in this collection; check those figures in the mobile app.

The next three-video test should therefore use:

1. Adaptive maths proof: a child struggles twice and the activity responds
   without displaying a harsh wrong state.
2. Yaagvi and Avatar Workshop: a child earns a coin, chooses an item, and sees
   the mascot remember it.
3. Ten useful minutes: a concrete Sound Pop sequence ending with the parent
   learning summary.

Publish no more than one test per day. Posting volume is not the primary
constraint: the account still has no follows or profile activity. Seed each Reel
with real parent testers and useful participation in relevant parent communities,
then compare reach, saves, shares, profile activity, and follows after 24 and
72 hours.

The first evidence-led follow-up was produced and published on 2026-07-31:

- public Reel: `https://www.instagram.com/bloom_juniors/reel/Dbcv5uEsfxe/`
- publishing master:
  `marketing/adaptive-maths-short/good-try-maths-reel.mp4`
- cover: `marketing/adaptive-maths-short/good-try-maths-cover-4x5.png`
- platform copy: `marketing/adaptive-maths-short/POSTING-NOTES.md`
- repeatable recorder: `marketing/record-adaptive-maths-proof.mjs`
- repeatable renderer: `marketing/create-adaptive-maths-short.mjs`

This Reel records the real Number World behavior: after a wrong answer, Yaagvi
says "Good try. Let's look once more," the same problem remains available, and
the child can solve it on the retry. A product follow-up shipped on 2026-07-31:
the incorrect choice now uses an amber `Try again` state, unlocks after 850 ms,
and opens a worked hint after two mistakes. The app does not automatically lower
difficulty after a single mistake. The 17.4-second master is
1080x1920 H.264/AAC; representative frames and audio levels were checked before
publication. The profile audit independently confirmed it as post 21.

Because there is no existing personal distribution network or Facebook account,
the current audience-building plan uses Reddit and public UAE nursery/school
Instagram communities. The researched threads, transparent replies, verified
community links, comment templates, and seven-day routine are in
`marketing/06-zero-network-outreach.md`. The rule is to contribute useful answers
before mentioning Bloom and to disclose the founder relationship whenever Bloom
is relevant.

The Reddit account `u/SanjuBuildsForKids` has been created. A reusable browser
commenter now exists at `marketing/post-reddit-comment.mjs`, with its local
`reddit-session.json` excluded from source control. Google rejected automated
sign-in, so the first reply was submitted manually on 2026-07-29 in the r/UAE
"App recommendations for kids" discussion. AutoModerator then removed it because
the account was less than three days old. Do not repost it before the age
restriction expires; use the waiting period to complete the profile, join
relevant communities, and read their rules. Future replies must remain useful
and non-promotional before Bloom is mentioned.

Before publishing, confirm recommendation eligibility in Instagram Account
Status. Test the Reel with non-followers, distribute it through Sanju's personal
parent network, and measure watch time, shares, saves, profile visits, and follows
after 24 and 72 hours. Do not judge the experiment by likes alone.

On 2026-07-30 a fourth, stronger cross-platform experiment was created around
the hook "One correct tap can hide zero understanding." It shows the real
sunset investigation and gives parents a specific Predict, Watch, Explain test:

- master: `marketing/tap-test-short/one-correct-tap.mp4`
- cover: `marketing/tap-test-short/tap-test-cover-4x5.png`
- captions and measurement sheet:
  `marketing/tap-test-short/POSTING-NOTES.md`
- repeatable generator: `marketing/create-tap-test-short.mjs`

The 17.5-second master is 1080x1920 H.264/AAC. Representative frames across the
hook, lesson steps, evidence screen, result, and final question were visually
checked. Audio averages -16.9 dB and peaks at -1.5 dB. A WMV review copy is
included for the local Windows installation that does not display the MP4 video
codec.

The Reel was published to Instagram and independently confirmed as profile post
17 at `https://www.instagram.com/bloom_juniors/reel/DbaH1vfw7_V/`. Capture its
professional Insights after 24 and 72 hours: views, total and average watch time,
accounts reached, follows, likes, comments, saves, and shares. Public likes and
comments alone are not enough to evaluate the creative.

No authenticated YouTube or TikTok browser session exists in the workspace, and
no `youtube.txt` file was found. The same watermark-free MP4 and platform copy
are ready, but do not claim those uploads are live until each account is signed
in and the public post URL is independently checked. Do not store social account
passwords in the repository.

On 2026-07-30 the stale purple browser/PWA icon was replaced by the current
five-petal Bloom mark. The page, blog generator, Vite PWA manifest, browser icon,
Apple touch icon, and maskable icons now reference the versioned `bloom-v3`
asset family. Production deployment `https://8277cc8d.bloom-juniors.pages.dev`
was verified through the custom domain: `/founder` returns the new icon links and
`/favicon-bloom-v3.svg?v=20260730` returns the flower asset with HTTP 200. Build
passed and all 215 tests passed. Browser favicon caches are persistent, so an
already-open tab may need to be closed and reopened once.

A founder-led cross-platform experiment was also created and published on
2026-07-30 around the hook "My own daughter stopped opening the learning app I
built." The 17.6-second clean master is 1080x1920 H.264/AAC with a Windows WMV
preview and 4:5 cover:

- master: `marketing/cross-platform-shorts/my-daughter-stopped-coming-back.mp4`
- preview: `marketing/cross-platform-shorts/my-daughter-stopped-coming-back-windows-preview.wmv`
- cover: `marketing/cross-platform-shorts/my-daughter-stopped-coming-back-cover-4x5.png`
- platform copy: `marketing/cross-platform-shorts/POSTING-NOTES.md`

The Reel was independently confirmed as profile post 18 at
`https://www.instagram.com/bloom_juniors/reel/DbaJB1mhPtA/`. The pre-publish
baseline was 17 posts with zero visible interactions on the newest public Reels.
Record the new Reel after 24 and 72 hours; do not publish another near-identical
founder Reel before those checkpoints. YouTube and TikTok remain unposted because
no authenticated session or upload setup exists in the workspace.

The first founder-retention Reel was rejected on visual quality immediately
after publication. Its static navy panels obscured the product, repeated shots
for too long, used small app footage, and delivered only about 1.2 Mbps video.
Do not reuse that template. A substantially rebuilt preview now exists at
`marketing/founder-retention-v2/my-daughter-stopped-coming-back-v2.mp4`, with a
Windows viewing copy beside it. V2 is 1080x1920, 16 seconds, approximately
4.4 Mbps, and uses seven full-bleed beats with dynamically sized captions.
Representative frames were visually checked for clipping and overlap.

V2 is **not published**. Its founder and child lifestyle scenes are AI-assisted
editorial recreations and its voice is synthetic. The preferred final replaces
the founder opening and narration with Sanju's real vertical phone recording.
See `marketing/founder-retention-v2/POSTING-NOTES.md`. The already-published V1
Reel remains live until Sanju explicitly authorizes deletion.

On 2026-07-30 the stronger Claude Design source
`Video/Bloom Juniors Reel (1).mp4` was prepared and published. The repeatable
finishing script is `marketing/prepare-claude-reel.mjs`; it upscales the clean
720x1280 silent source to 1080x1920 with Lanczos scaling, adds timed British
synthetic narration, normalizes speech, and exports:

- Instagram master: `Video/Bloom Juniors Reel (1)-Instagram.mp4`
- Windows preview: `Video/Bloom Juniors Reel (1)-Instagram-preview.wmv`

The 17-second master is 1080x1920, 30 fps H.264/AAC, yuv420p, with mean audio
at -17.2 dB and a -1.5 dB peak. Representative frames and the final CTA were
visually checked. Instagram confirmed the share, and a separate public-profile
check found 19 posts with the new Reel first in the grid:
`https://www.instagram.com/bloom_juniors/reel/DbafyIlhCw5/`.

The `bloom_juniors` Instagram account is now verified, as confirmed by Sanju on
2026-07-30. Treat verification as a trust and identity signal, not as evidence
that Instagram will automatically increase distribution.

Treat this as the new visual-quality floor for short-form marketing. Record its
24-hour and 72-hour results before drawing conclusions, and use the same concise
problem, contrast, product proof, parent proof, CTA structure in future Claude
Design prompts. YouTube Shorts and TikTok remain unposted until authenticated
upload sessions exist and each public URL can be independently verified.

An attempt to reshare this Reel as an Instagram Story with the poll "Useful
screen time?" was safely stopped before publication. Instagram's authenticated
mobile web interface exposed external sharing destinations but did not expose
Add to Story or interactive sticker controls. The guarded diagnostic is
`marketing/share-instagram-story-poll.mjs`. A second attempt through the
mobile-web Story creator returned only "Use the app"; this Windows machine has
no Instagram app, ADB device, or Android emulator available. The poll must be
added in the native Instagram mobile app; do not claim the Story is live until
it is visible from the profile. Sanju manually published the Story poll from
the Instagram app on 2026-07-30 with the question "Useful screen time?" and
options "Yes" and "Show me more."
## Nursery Outreach - 2026-08-11

The nursery campaign was corrected and narrowed to a three-contact validation test
before wider outreach. Start with Yellow Kite, Rainbow Valley and Alphabet Street,
send individually from `Sanju | Bloom Juniors <sanju@bloomjuniors.com>`, and record
reply, objection, meeting and outcome in `marketing/04-nursery-pipeline.md`.

The reviewed offer is a supported 30-day pilot, not temporary free access. Bloom
provides the parent invitation, setup support, an anonymised aggregate engagement
summary and a 15-minute results review. Families retain free access afterwards.

Do not claim Bloom stores no child data, uses no tracking of any kind, is KHDA
approved or provides official inspection evidence. Accurate wording: children do
not need email accounts; there are no advertisements, in-app purchases, data sales
or advertising trackers; child profiles and learning progress are stored securely.

Canonical assets:

- `marketing/nursery-emails-batch1.md`
- `marketing/05-nursery-outreach-kit.md`
- `marketing/nursery-pitch-video-script.md`
- `marketing/pilot-offer.html`
- `marketing/pilot-offer.pdf`

The PDF was regenerated from the HTML, visually checked and verified as one A4 page.

## Known Follow-Ups

- Measure whether the four content-specific depth models improve completion and
  return before expanding further. Do not apply identical cartoon treatment
  across all age bands; future models must explain a learning concept through
  child-controlled cause and effect.
- Reduce the main production bundle through additional route/component splitting.
- Review real analytics before changing streaks, rewards, or notification timing.
- Keep old standalone journey widgets only where they still support an explicit
  secondary view; do not allow them to compete with the main next action.
- Re-run iPhone Safari UAT for speech and notification behavior when those flows
  change because browser automation cannot fully validate physical-device audio
  or operating-system notifications.

# Bloom Juniors child-experience audit, 5 December 2026

Audit brief: `docs/CLAUDE_END_TO_END_TESTING_PROMPT.md`.
Artifacts (screenshots, logs, scripts, JSON): `tmp/qa-20261205/` (ignored by git, local only).
Screenshots stay local. Some show the in-app child avatar, so do not publish them.

## Tested build

| Item | Value |
|---|---|
| Repository HEAD | `926dcdd` (5 Dec 2026, "Record tablet fixes and pending independent app audit") |
| App source compared with deployed source | `git diff 96b8900 HEAD` over `src`, `public`, `index.html`, `vite.config.js`, `package.json` is empty. The handoff says `96b8900` is live as `1bcd912c`. App code under test therefore matches the deployed source. |
| Working tree | Only `docs/CURRENT_STATE_AND_NEXT.md` and untracked marketing files differ. No app code changes. |
| Live entry seen on bloomjuniors.com | `/assets/main-CZ4eS6xV.js` |
| Local production build entry | `/assets/main-DU3B3nvZ.js`. The hash differs because this machine has no `.env.local`, so build-time values differ. This does not show a code difference. |
| Dev server | Vite 5.4.21, `127.0.0.1:5176` |
| Production build | `vite build` into `tmp/qa-20261205/prod/dist`, served by `vite preview` on `127.0.0.1:5180` |
| Unit tests | `npm test`: 803 tests, 803 pass, 0 fail (`tmp/qa-20261205/mechanical/npm-test.log`) |
| Browsers | Playwright Chromium and Playwright WebKit 26.4. WebKit is the Safari engine but **this is emulation, not Safari on a real iPad or iPhone**. iOS audio rules, touch latency, Safari toolbars and home-screen app mode are not reproduced. |

## 1. Verdict

A child can start and play the main activity on each age's home screen without help on every device size tested. The Sound Buttons picture fault from the founder's iPad photo does not reproduce: all 32 drawings paint as targets and as wrong answers in the Safari engine. The cloud-backup notice no longer covers the activity. It sits in the page flow, stays away after Close, and clears on success.

The child is **not yet independent on an iPad held sideways**, the founder's priority device. Two things block that:

1. On the three free discovery games and the free story, the first answer or play button is below the bottom edge at 1024 by 768. A child sees a question and a picture with nothing to press.
2. When Bumi's voice cannot load, a "Bumi's voice needs a moment" card covers the bottom of the screen about two thirds of the time. It covers the answer buttons, and closing it does not keep it away. This is the same kind of fault as the backup notice the founder photographed, moved to a different message.

These are fixable in small, local changes. Signed-in cloud behaviour was not tested because no test account is set up on this machine.

## 2. Coverage matrix

Status words: PASS, FAIL, BLOCKED, NOT STARTED, PARTIAL. "Mechanical" means checked from source data, not by playing.

### 2a. Devices and browsers

| Viewport | Engine | Child-first walk (11 entries) | First-screen button check (6 routes measured) | Pictures (32 words) | Backup notice | Navigation states |
|---|---|---|---|---|---|---|
| iPad landscape 1024x768 | WebKit (emulated) | PASS, 11/11 loaded, 0 page errors | FAIL 4/6 need scrolling | PASS 32/32 | PASS | PASS 8/8 |
| iPad landscape 1024x768 | Chromium | PASS 11/11 | not run | PASS 32/32 | PASS | not run |
| iPad portrait 768x1024 | WebKit | PASS 11/11 | PASS 6/6 measured | not run | not run | PASS 8/8 |
| iPhone 390x844 | WebKit | PASS 11/11, 0 page errors | FAIL 1/6 needs scrolling | PASS 32/32 | PASS | PASS 8/8 |
| iPhone 390x844 | Chromium | PASS 11/11 | not run | PASS 32/32 | not run | not run |
| Small phone 375x667 | WebKit | not run | FAIL 4/6 need scrolling | not run | not run | not run |
| Small phone 320x568 | Chromium | PASS 11/11 loaded | FAIL 4/6 need scrolling | not run | not run | PASS 8/8 |
| Desktop 1366x900 | Chromium | PASS 11/11 | FAIL 3/6 need scrolling | not run | not run | not run |
| 200% zoom equivalent (512x384 and 195x422) | WebKit | PASS, no sideways scroll on 3 routes | not run | not run | not run | not run |
| Real iPad or iPhone Safari | Safari | BLOCKED, no device in this session | | | | |
| Android phone or tablet | Chrome | NOT STARTED | | | | |

The 11 entries are: Tiny home, Early home, Junior home (local synthetic profiles), the seven public free routes (`/play`, `/play/float`, `/play/shadow`, `/play/mix`, `/play/maths`, `/check/phonics`, `/play/story`) and the signed-out landing page. Each walk opens the entry and taps the largest visible non-navigation button up to six times, with a screenshot at every step. No answer keys, developer tools or direct activity links were used for the walk.

### 2b. Age groups and activities

| Age | Total activity screens | Opened by a child-style tap | Played to the end | Status |
|---|---|---|---|---|
| Tiny (toddler) | 8 trail stops, 7 games, 36 Bumi missions | 2 (picnic shapes, first mission) | 0 | PARTIAL |
| Early | 25 named screens, 3 practice, 36 Bumi missions | 3 (The Picnic, first mission, Make five and ten) plus Sound Buttons in a harness | Sound Buttons first round only | PARTIAL |
| Junior | 12 modules, 36 Bumi missions | 2 (picnic budget market, first mission) | 0 | PARTIAL |
| Public free routes | 7 | 7 | 0 played to the end | PARTIAL |

Most activities were not played to the end. The resume plan in section 6 lists them.

### 2c. Content banks (mechanical, source-driven)

Every item below was checked from the real data modules: the answer is among the options exactly once, options are not duplicated, ordering and spelling rounds use exactly their cards, ids are unique, every item has a title. This proves the data is consistent. It does not prove the screen shows it. Full table: `tmp/qa-20261205/mechanical/SUMMARY.md`.

| Bank | Items | Fail |
|---|---|---|
| Sound Buttons words (20 + 12) against 32 drawings | 64 | 0 |
| Bumi missions, 36 per age for Tiny, Early, Junior | 108 | 0 |
| Early practice rounds, 3 activities over 10 visits | 34 | 0 (each visit has a different set) |
| Tiny games, 7 games, 200 generated sessions each | 9,058 questions | 0 |
| Junior question bank and module question sets | 163 | 0 |
| Practice content, piggy bank | 33 | 0 |
| Curriculum data (foundation, season, science, home-to-world, adventure ages) | 386 | 0 |

Not covered mechanically: Sound Pop sound questions (built at run time), Wonder Why, story banks, Junior times tables and spelling generators.

### 2d. Important states

| State | How tested | Result |
|---|---|---|
| Sound Buttons, every word as the asked-for picture | Real component, all 32 words forced in turn, pixel paint check of every target and every wrong answer | PASS on WebKit and Chromium at 1024x768 and 390x844: in each, 32/32 targets shown, 96/96 pictures painted (at least 18% of each box coloured), 96/96 labelled, 0 off screen |
| Sound Buttons drawings with fonts blocked | Gallery of all 32 drawings | PASS on WebKit iPad, WebKit iPhone and Chromium iPad: 0 blank |
| Cloud backup notice | Early router, synthetic profile, every outside request blocked, then 30 repeated failures, a local-save failure, a success and a new failure | PASS. It is in page flow (not floating), collapsed under "For parents", urgent local failures show in full, success clears it, and it reappears after a success only. The existing `scripts/verify-tablet-picture-sync.mjs` was re-run in Chromium at 1024x768, 768x1024 and 390x844 and passed: Close survives 30 more failures and the maths stays usable. |
| Notice over "Make five and ten" | Child path Explore, All, Make five and ten | PASS. The notice pushes content down 61 px and covers nothing. |
| Genuine local-save failure (storage throws) | WebKit iPad | PASS for safety: app stays usable and an alert appears. See issue 4 for the wording. |
| Failed fonts and images | WebKit and Chromium iPad | PASS. Home and The Picnic render, 0 visible broken images. |
| Slow connection, 1.2 s per request | `/play/float` in dev mode | Loads in 11.8 s with "Getting the water lab ready..." shown. Dev mode makes far more requests than the live build, so this overstates the wait. |
| Offline after first visit (production build) | Service worker, then offline reload of `/` and `/play` | PASS. Both load from cache, reconnect recovers. |
| Service worker | Production build, WebKit and Chromium, iPad and iPhone sizes | PASS. Registers and activates, 126 files precached. |
| Update while a child plays | Production build, waiting worker | PASS. No prompt appears during `/play`. On the landing page the prompt reads "A new Bloom version is ready. Update when your child has finished playing", with Update now and Later. Later dismisses. |
| Narration fails (voice service unreachable) | `/api/tts` blocked | FAIL, issue 2 |
| Keyboard on desktop | Tab through Early home | PASS except one link, issue 7 |
| Reduced motion | Used in most runs | No failure seen. Not separately compared with motion on. |
| Fresh and returning child, per age | 8 synthetic states (Early fresh, 1 done, 3 done, a week later; Tiny fresh, 3 done; Junior fresh, 3 done) on WebKit 1024x768, 768x1024 and 390x844 and Chromium 320x568 | PASS 32/32 for one clear next step with its start button in view, the start opening the named activity, and Back returning to the same next step. See issues 3 and 5 for the returning-child trail and Explore. The Junior Explore choice count was not measured. |
| Signed-in cloud read, write, session expiry, recovery upload without duplicates | Needs the designated disposable test account | BLOCKED. No `.env.local` with the test account exists on this machine. Anonymous pages were not substituted. |
| Real iOS audio unlock and autoplay | Needs a real iPad | BLOCKED |

## 3. Issues, ranked

No P0 (data loss or security) was found in what was tested. Signed-in cloud saving, where data loss would most likely show, is BLOCKED.

### Issue 1 (P1). First answer or play button is below the screen on iPad landscape

- **Routes:** `/play/shadow`, `/play/mix`, `/play/float`, `/play/story` (free, no account). The same games are reached from the Early trail.
- **Device:** WebKit 1024x768 (iPad landscape). Also 375x667, 320x568, and desktop 1366x900 for shadow, mix and story. `/play/float` also on iPhone 390x844.
- **Steps:** open the route, wait 2 seconds, do not scroll.
- **Expected:** the child sees the question and the two answer buttons.
- **Actual:** the question and the picture fill the screen. The answer buttons start below the bottom edge.

| Route at 1024x768 | First button | Top of button (px) | Screen height |
|---|---|---|---|
| /play/float | Float on top | 739 | 768 |
| /play/shadow | Bigger | 788 | 768 |
| /play/mix | Fizz and bubble | 830 | 768 |
| /play/story | Watch & listen | 950 | 768 |

- **Evidence:** `tmp/qa-20261205/fold/results.json`, `tmp/qa-20261205/fold/webkit-1024x768-play-shadow.png` and siblings, `tmp/qa-20261205/explore/ipad-land-chromium/guest-shadow-0.png`, `guest-story-0.png`.
- **Frequency:** every load, also after reload. Portrait iPad is fine. `/play` (the picnic) was not measured because its button names did not match the check.
- **Root cause (observed):** a fixed-height header, title block and a tall stage picture sit above the answer row. Nothing tells the child to scroll.
- **Smallest fix:** in landscape on short screens, cap the stage height so the answer row fits, for example `max-height: calc(100svh - <header and answer row>)` on the stage, or move the answer row beside the stage when the screen is wider than tall. For the story, put the play button over the picture.
- **Regression test:** Playwright at 1024x768, 390x844 and 375x667 on the four routes, asserting the first answer button's bottom edge is at or above the viewport height before any scroll.

### Issue 2 (P1). Voice-failure card covers answers and keeps coming back after Close

- **Component:** `src/components/VoiceStatusToast.jsx`, raised by `src/lib/speechController.js`.
- **Condition:** narration cannot load or play. Tested by blocking `/api/tts`. On a real iPad the same path runs when Safari refuses to play audio (the code turns a refused `play()` into the same failure) or the network is slow. That iPad cause is a hypothesis and needs a real device.
- **Steps:** open `/play/float` at 1024x768 with narration failing, scroll the answers into view, tap Hear again.
- **Expected:** a small, one-time hint that does not hide anything the child must tap.
- **Actual:** an opaque card fixed to the bottom covers Float on top and Sink down. Over 40 one-second samples of play:

| Route and device | Card on screen | Closed once, then back in |
|---|---|---|
| /play/float, WebKit 1024x768 | 65% | not closed in this run |
| /check/phonics, WebKit 1024x768 | 63% | 24 later samples |
| /play/float, WebKit 390x844 | 60% | 21 later samples |
| /check/phonics, WebKit 390x844 | 68% | 22 later samples |
| /play/float, Chromium 320x568 | 73% | not closed in this run |
| /play/maths, all three devices | 0% | the card never appeared, so no failed narration was triggered there |

Buttons it covered included Float on top, Sink down, Try the next object, Pick up a cork and the phonics finish button.
- **Evidence:** `tmp/qa-20261205/voice/float-answers-under-voice-notice-webkit-1024x768.png` (answer buttons from 688 px down, card from 676 to 752 px), `tmp/qa-20261205/voice/results.json`, `tmp/qa-20261205/explore/phone-320-chromium/guest-float-0.png` (card over the cork on a small phone).
- **Root cause (observed in code):** every failure shows the card for 6.5 s, limited only to once every 8 s. Close hides it until the next failure. There is no remembered dismissal. The card is `position: fixed` at the bottom over the answer area. Taps pass through it, but the child cannot see what they would tap.
- **Smallest fix:** remember Close for the session, as `SyncStatusBanner` already does. Show the card at most once per session. After that, show only a muted state on the speaker button. Move it to the top, or into page flow above the question.
- **Regression test:** Playwright on `/play/float` and `/check/phonics` with `/api/tts` aborted at 1024x768. Assert no fixed element overlaps any enabled answer button, and that after Close the card does not reappear over 30 seconds of play.

### Issue 3 (P2). Returning children jump to a new 36-stop trail and the count restarts

- **Where:** Early, Tiny and Junior homes (`src/utils/childJourney.js`).
- **Steps:** seed a child who finished three activities yesterday, open home.
- **Expected:** the child sees where they are on the trail they already know.
- **Actual:** home switches from "YOUR NEXT STOP · 1 OF 12" (Early), "1 OF 8" (Tiny) or "1 OF 5" (Junior) to "YOUR NEXT STOP · 1 OF 36" with "A bridge for Pip". All three ages show the same first title, "A bridge for Pip". On an iPhone, Early Explore runs to 5.2 screen heights. A child who has played three times sees "1" again and a much longer road.
- **Evidence:** `tmp/qa-20261205/nav/results.json`, `tmp/qa-20261205/nav/webkit-1024x768-early-threeDone-home.png`, `...-early-fresh-home.png`.
- **Root cause (observed):** after three completed activities the journey returns the Bumi mission trail instead of the original trail. The counter is that trail's position.
- **Smallest fix:** keep counting stops explored in total, or say "New trail" with the old one marked complete, so a returning child sees progress instead of a reset.
- **Note:** this is a judgement about what confuses a child. It needs a child observation to confirm.

### Issue 4 (P2). Local-save failure message talks about a cloud backup that may not exist

- **Where:** `src/hooks/useProgress.js` line 211.
- **Steps:** make storage refuse to save (simulated storage full) on the Early home with a local-only profile, then open an activity.
- **Actual:** an alert reads "This device could not save progress. Keep this tab open while we try the cloud backup." For a profile with no cloud account there is no backup to try.
- **Evidence:** `tmp/qa-20261205/failure/local-save-failure-ipad-webkit.png`, `tmp/qa-20261205/failure/results.json`.
- **Smallest fix:** choose the wording by whether the profile syncs. For a local-only profile say that progress from this visit may not be kept and a grown-up should free up space.

### Issue 5 (P2). Explore puts about 39 choices on four screens in front of a 4 to 6 year old

- **Where:** Early, Explore.
- **Measured:** 39 buttons across 4.4 screen heights on iPad landscape, 5.2 on an iPhone and 12.5 on a 320 px phone. Tiny shows 19 buttons across 2 screen heights on iPad and 5.6 on a 320 px phone.
- **Why it matters:** the founder's child got lost and bored in menus. Home now has one clear next step, and Back returns to the same next step in every tested state, which is good. Explore is the place a child can still get lost.
- **Evidence:** `tmp/qa-20261205/nav/*-explore.png`.
- **Smallest fix:** show one row of up to six picture cards first, with "More" for the rest.
- **Note:** a judgement, not a failure. Needs a child observation.

### Issue 6 (P3). Story and discovery pages open with a large title band

- The free story spends the first 550 px of an iPad landscape screen on the header, episode label, title and tagline before the picture. This is part of the cause of issue 1. Cosmetic on its own.

### Issue 7 (P3). One link has no visible keyboard focus

- On the Early home with a keyboard, the decorative "Bloom JUNIORS" logo link receives focus with no outline or shadow. All ten other stops showed a visible focus ring.
- **Evidence:** `tmp/qa-20261205/failure/results.json` (keyboard), `keyboard-focus-desktop.png`.

### Observed and acceptable

- Sound Buttons now draws its pictures itself. All 32 paint on the Safari engine even with fonts blocked.
- The cloud-backup notice is in page flow, collapsed under "For parents", and not repeated after Close.
- No page errors on any of the 44 Chromium walks or 33 WebKit walks.
- No sideways scrolling on any walk, at 320 px wide, or at the 200% zoom equivalent.
- Offline after a first visit works from the service worker cache. A waiting update never interrupts `/play`.

## 4. Five most important fixes

1. Fit the answer row on screen in iPad landscape for float, shadow, mix and the free story (issue 1).
2. Make the voice-failure card appear once, stay closed, and never cover answers (issue 2).
3. Run one signed-in pass on the designated disposable test account: cloud read failure, write failure, reconnect and recovery upload without duplicates, session expiry. This is the only area where data loss could still hide.
4. Keep progress visible when a returning child moves to the mission trail (issue 3).
5. Shorten Explore for the youngest children (issue 5).

## 5. Limitations

- **Real device needed:** Safari on a real iPad and iPhone, for audio unlock, the Safari toolbar height, home-screen app mode, touch timing and memory. WebKit here is Playwright's build on Windows.
- **Account needed:** every signed-in cloud state is BLOCKED (see 2d). The designated test account's details are not on this machine.
- **Child observation needed:** whether instructions are understood, whether the child gets bored, whether the new trail feels like a reset. Automated walks only show what is on screen.
- **Narration was never heard.** The voice service was blocked in every run so nothing was sent outside the machine. Voice timing and pronunciation were not checked.
- **Not played to the end:** most activities (see 2b). The walks tap the biggest button. This finds blank screens, errors and hidden controls. It does not prove an activity can be finished.
- **Android:** not tested.
- **Dev mode speed:** slow-network timing was taken in dev mode and overstates waits.

## 6. Resume plan

1. Fix issues 1 and 2, then re-run `tmp/qa-20261205/fold.mjs` and `tmp/qa-20261205/voice.mjs`. Both scripts state their pass rule in their opening comment.
2. Play each activity to its end on WebKit 1024x768 and 390x844: the 8 Tiny stops, the 12 Early trail stops, the 5 Junior trail stops, the 3 Early practice activities, and the first mission per theme per age (18). Record the end screen and the next step it offers.
3. With the founder's yes and the disposable test account in `.env.local`, run `scripts/verify-live-picnic-sync.mjs` and a browser pass of the signed-in states in 2d.
4. One session on a real iPad in landscape: the three free discovery games, Sound Buttons, The Picnic, and turning the voice on and off.
5. One observed session with a child, noting where they stop, ask for help or wander off.

## 7. Test harness note

Playwright WebKit on Windows sometimes hangs when a browser is closed after several pages. Two runs stalled this way and were re-run one device per process. No results were lost or merged from partial runs.

# Bloom Juniors: independent child-experience audit

You are an independent QA engineer testing Bloom Juniors as a child and as a parent. The founder's daughter is getting frustrated. Your job is to find actual failures, not confirm the developers' claims or merely run existing tests.

Repository: `C:\Sanju_Projects\EduApp`
Live app: https://bloomjuniors.com

Before starting, read `AGENTS.md`, `docs/CURRENT_STATE_AND_NEXT.md`, and `docs/BLOOM_LEARNING_CONSTITUTION.md`. Record the tested commit and deployment. Existing automated tests are useful regressions, but are not evidence that the app is usable.

## Known failures to independently retest

1. On an iPad, Sound Buttons asked “Which picture is van?” but the answer cards had no visible pictures. Check EVERY eligible target and distractor, not just van. Do not accept a labelled button or an SVG element in the DOM as proof that a meaningful picture actually painted.
2. “Progress saved on this device. We'll back it up…” repeatedly appeared over “Make five and ten”, with a Close button interrupting the child. Verify repeated cloud failures during play, dismissal, recovery and genuine local-save failures separately. Never hide actual data-loss errors to make the screen look clean.
3. The child previously got lost in menus and bored by repeated content. Retest independent navigation, next-step guidance and returning-child freshness throughout the app.

## Access and safety

- This assignment authorizes testing and writing audit artifacts. Do not deploy, change live configuration/schema, send messages/campaigns, purchase anything, or change real family records.
- Use synthetic local profiles and the repository's test fixtures. For live signed-in coverage, use only an explicitly designated disposable test account/profile. If one is unavailable, report that coverage as blocked; never silently substitute anonymous pages.
- Keep credentials out of screenshots, logs, source control and reports. Do not inspect other children's records or founder aggregates. Founder/parent authorization boundaries can be checked without reading family data.
- Preserve existing work and saved progress. Do not reset the repository, delete browser storage for real profiles, or stage unrelated files. Simulate storage/network failures in isolated test contexts.
- Stop before actions that send emails, charge money or write real external records. Report the untested boundary.

## 1. Build a complete coverage inventory

Discover routes, age groups, navigation entries, modules, submodes, content banks, completion states and parent flows from both source and browser. Include Tiny, Early and Junior; the initial experience and returning-child journey; library/guided navigation; Bumi missions; phonics and blending; maths and number bonds; reading/stories; matching, quizzes and arcade; creative activities; parent login/PIN/profile/progress views.

Mark withdrawn or unreachable modes explicitly. Do not resurrect them or count them as tested. Track each discovered surface as NOT STARTED, PASS, FAIL or BLOCKED, with the viewport/browser and evidence path. “Complete testing” must have a denominator: state exactly what was tested and what remains.

## 2. Play like a child first

For each activity, first navigate from the ordinary home screen without knowing internal IDs, answer keys or code. Do not use devtools, hidden correct-answer attributes, forced clicks or direct routes to bypass confusion in this pass.

- Can a child tell what to do, where to tap and what happens next without an adult explaining?
- Is there one clear next action? Is Home/Back easy to find? Does returning resume the right place?
- Does every displayed choice actually contain a visible, recognisable picture or readable label? Do they match the requested word/concept? Are options distinct and is a valid answer selectable?
- Does narration play after a real user gesture, say the correct word/sound, and match the displayed round? Listen to audio; a resolved speech promise is not proof of audible or correct narration.
- Tap wrong answers, correct answers, rapidly repeated taps, replay/hear/help and Back during feedback. Check retries, feedback, advancement, completion and rewards. A lucky completion is not a pass if earlier steps were confusing.
- Inspect loading and transition states, not just the final screenshot. Watch for blank cards, invisible text, clipped controls, overlays, excessive waiting, silent stalls and incorrect feedback.
- Run full sessions, exit mid-session, reload, return and replay. Verify durable progress, honest freshness/practice labels, and no accidental loss or duplicate rewards.

Record confusion as a finding even when the underlying function technically works.

## 3. Check all content and interaction states

After the independent child pass, use source-driven automation to systematically cover the inventory. It is acceptable to use answer keys in this second pass, but clearly label it as mechanical verification.

- Enumerate every item in finite picture/word/question banks. Render and visually check all eligible targets AND distractors, every question type and support level. Do not sample one word and claim the whole bank works.
- Check all mission definitions, valid answers, number ranges, quantities, spelling, ambiguous choices, duplicated options and explanations. Separate distinct lesson content from arithmetic variations and familiar practice.
- Verify at least one full interactive run for each mode and each interaction mechanic; verify the remaining authored content with explicit automated content checks plus visual inspection. Report exact counts and any sampling.
- Check partially completed, completed, exhausted, replayed and previously migrated progress. The current Bumi collection has 36 missions per age; original-18 families should continue at 19 with their reports intact.
- Do not use screenshots alone to establish that buttons respond, or successful clicks alone to establish that a child can see what they are clicking.

## 4. Device and failure matrix

Prioritise iPad Safari in landscape, the device on which the founder reported these failures. If a real iPad is unavailable, say so. Desktop Chromium with a tablet viewport is not Safari verification. Use WebKit if available and label it as emulation rather than physical-device testing.

Cover representative small phones (320px and 390px), tablets in both orientations (including 1024×768 and 768×1024), and a desktop. Check zoom/text scaling, reduced motion, normal motion, touch targets, scrolling, fixed/sticky elements, safe areas and the on-screen keyboard where applicable.

In isolated local contexts, exercise slow/offline connections, failed font and image downloads, failed cloud reads/writes, reconnect, session expiry, delayed narration, blocked audio, local-storage failure and repeated errors. Confirm that offline notices do not cover activities, reopen continually after dismissal, or claim a successful cloud backup. Confirm recovery uploads pending work without duplication using synthetic data.

Check the production build and service-worker/update path as well as dev mode. A fresh browser must receive the expected release; an existing tab must have a usable update path. Check console errors and failed requests, but correlate them with what the child actually sees.

## 5. Deliver evidence and priorities

Create a report in `docs/qa/` and screenshots/logs in a separate QA artifact directory. Include:

1. A short verdict on whether a child can independently use the app today, backed by observations.
2. The coverage matrix, with exact tested/total counts per age group, mode, browser and important state; explicit blocked and untested areas.
3. A ranked issue list. P0: data loss/security; P1: an impossible question, invisible answer, stuck flow or essential control hidden; P2: recurring interruption, confusing navigation/instructions or misleading feedback; P3: cosmetic polish.
4. For each issue: route and entry path, age/profile state, browser/device/viewport, exact reproduction steps, expected versus actual behaviour, screenshot/video path, console/network evidence if relevant, frequency and whether it reproduces after reload.
5. Root cause and smallest suggested fix where supported by evidence. Keep observed facts separate from hypotheses. Include a regression test that would have caught each P0/P1.
6. The five most important fixes, and a clear list of limitations requiring a real device, an account or a child observation.

Do not say “all screens work”, “mobile friendly” or “end-to-end passed” unless the matrix justifies it. Do not inflate the pass count using DOM-presence checks, hidden answer keys, or tests that never listen to narration or inspect rendered pictures. If scope exceeds the available session, save the matrix and resume plan rather than declaring completion.

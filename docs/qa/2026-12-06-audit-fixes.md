# Child-experience audit fixes, 6 December 2026

Follow-up to `2026-12-05-child-experience-audit.md`. The original audit remains
unchanged. Screenshots and logs remain local in `tmp/qa-fixes-20261206/` and
`tmp/audit-*.log`; screenshots are not published or committed.

## Changes

1. **First actions off screen:** wide shadow/mixing layouts put answers beside
   the experiment. Short-screen layouts reduce stage/header space, keep the
   question and safety shelf visible, and avoid wrapped navigation controls.
   The story's start choices precede its poster. Mixing no longer repeats the
   answer choices and safety sentence in the visible question bubble; the full
   safety information remains on the shelf and in narration.
2. **Voice-failure overlay:** the notice is in normal page flow and is offered
   once per tab session. Close and subsequent reloads do not reopen it. If
   session storage is denied, the mounted component still suppresses repeats.
   Speaker retry remains available; no speech API/auth behaviour changed.
3. **Apparent progress reset:** the mission trail is labelled NEW MISSION TRAIL,
   its counter says missions explored, and earlier completed discoveries remain
   visible in its header. Earlier reports/progress and mission selection remain
   unchanged; an unfinished first trail is not falsely called complete.
4. **Local-save failure copy:** warns that this visit may not be retained and
   asks a grown-up to free storage. It makes no promise of a cloud backup.
   The alert remains urgent and local/cloud persistence logic is unchanged.
5. **Explore overload:** the Early chooser and all three age libraries show at
   most six activity cards per page, with Previous/More controls and heading
   focus. Duplicate story/invitation/path sections were removed from Early's
   All category; the activities remain reachable. Category filters remain.
6. **Keyboard focus:** home logo controls and links have visible focus outlines.

## Verification

- **805 unit tests pass**, including retained-discovery counts and a quota-error
  test that invokes the real local-save function and checks its urgent wording.
- `scripts/verify-audit-regressions.mjs`: both choices fit without scrolling on
  float, shadow, mix and story. Development checks pass on WebKit 1024x768,
  768x1024, 390x844 and 375x667, and Chromium 320x568 and 1366x900 (24 cases).
  Production preview passes WebKit 1024x768 and Chromium 320x568 (8 cases).
  No horizontal overflow or page errors. The float flow also tests predicting,
  dropping an object and reaching observation; the voice notice stays closed
  through 30 failure events and a reload, and has static positioning.
- `scripts/verify-discovery-completion.mjs`: the production build completes all
  rounds of float (4), shadow (3), mixing (5), and the interactive story (8
  scenes) in WebKit 1024x768, with visible endings and Finish actions.
- `scripts/verify-explore-progress.mjs`: all three ages at WebKit 1024x768 and
  Chromium 320x568 keep their three earlier discoveries visible and their next
  start in view. Every eligible library activity is reached through pages of
  six or fewer, with no duplicate cards or fabricated sessions. Heading focus
  follows page changes.
- Existing Early library, Tiny/Junior direct-explore (including parent PIN,
  classroom/premium/faith boundaries, keyboard and text scaling), and seven
  question-memory/router checks pass after adapting to pagination. The direct
  explore check also had an outdated readiness-string expectation, updated to
  the existing Bumi loading message; app readiness logic did not change.
- Production build and the seven guest routes/parent setup pass. Guest entry
  still avoids eager account SDK loading and test fixtures are excluded.

## Limits and next work

These are targeted regression checks, not a completed whole-app child audit.
WebKit is Safari-engine emulation on this PC, not a real iPad. Narration/provider
requests were blocked; real audio, Safari audio unlocking, signed-in cloud
read/write/recovery, Android and observed child use remain untested. No real
family records or live configuration were changed. The psychological effect of
the new progress labels and shorter chooser still needs child observation.

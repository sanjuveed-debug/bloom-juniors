# Tablet play stability, 9 December 2026

The founder reported that their daughter could not play because the tablet UI
kept moving. Earlier first-screen bounds and automated clicks missed movement
during play. This report supersedes the previous story layout recommendation.

## Reproduced causes and corrections

| Before | After | Why |
| --- | --- | --- |
| Starting the 1024x768 story moved its stage from y=512.9 to y=218.5; controls began below the viewport. Pause reordered the stage again. | The stage stays in the same region through start, pause, resume and scenes. Tablets have scene and controls alongside each other; phones retain a compact scene above controls. | A child should not have to rediscover the game after pressing Play. |
| A routine backup notice inserted above Sound Buttons displaced its targets by 61px. | The shared notice renders after the app through a portal. Dismissal, recovery, parent details and urgent local-save alerts remain. | Completion of a network request must not move a target under a finger. |
| Each Early screen owned an independent AnimatePresence, so outgoing and incoming full-height screens could coexist in flow. | The inactive screen unmounts immediately; the arriving screen retains a short opacity entry. | Prevent stacked screens and the subsequent jump as the old one exits. |
| Companion strip speech changed keys and briefly kept two bubbles in flow. | The strip updates one persistent bubble. Character reactions remain. | Feedback must not reflow the following controls. |
| Sound buttons changed height when SOUND ON wrapped; stars, the Blend button and wrong-answer marks changed surrounding space; answer targets enlarged on success. | Consistent sound-button dimensions and labels, reserved action/star/answer space, an absolute wrong-answer mark, steady answer targets and gentle press feedback. Removed competing layout animation and repeated vertical entrances. | Preserve touch targets through choosing, retrying and returning to the next word. |
| Voice failure automatically expanded a transcript before story controls; the final Next label changed the phone button width. | The transcript opens on request, failure details follow controls, and Next has a consistent phone width. Interaction space is reserved. | Failed audio and scene labels must not rearrange the next action. |

No progress migration, question selection, authentication, cloud write or voice
API was changed. The notices still announce errors to assistive technology.
Routine diagnostics are visually after play; parents may need to scroll to read
them. Urgent local failures are retained as alerts, never silently suppressed.

## Verification

`scripts/verify-play-stability.mjs` runs with **ordinary motion**, a touch-enabled
viewport and coordinate taps on unobstructed, in-viewport game controls. It does
not use automatic scrolling for play actions. The isolated phonics fixture uses
the real progress hook; account/provider requests are blocked. Narration is
stubbed, including an explicit failure callback; no audible output is claimed.

- Full eight-scene interactive story: Play, Pause, Continue, failed narration,
  prediction, torch actions, Next through the ending. Stage and Next bounds
  remain within 1px throughout the measured transitions. Enlarged-text overflow
  remains scrollable rather than being clipped into a fixed-height canvas.
- Full six-word phonics session: each sound, blend, picture choice, wrong
  answer/retry, next word, completion. Sound track and picture targets remain
  within 1px during the measured feedback and save-notice transitions.
- Ordinary backup error, dismissal, 30 further errors, urgent local error and
  recovery preserve target bounds. The urgent alert text is asserted.
- WebKit 1024x768, 768x1024 and 390x844; Chromium 320x568 and 1024x768.
- `scripts/verify-navigation-stability.mjs`: real Early router, normal motion,
  cold and warm activity entry/Back; animation-frame samples assert at most one
  Screen wrapper, anchored at the document top.
- Existing first-action audit on WebKit 1024x768: float, shadow, mix, story.
- All 805 unit tests pass. Production build and preview checks are recorded in
  the canonical handoff with the eventual deployment.

Evidence remains local in `tmp/play-stability/` and `tmp/stability-*.log`.
Screenshots are not committed or published.

## Limits

This is targeted stability verification, not a whole-app usability certificate.
WebKit on Windows is Safari-engine emulation, not an iPad. Real iPad touch,
Safari toolbars and sound, Android, actual child use, and signed-in cloud
save/recovery remain unverified. No disposable cloud account was available.
Other game modes still need full ordinary-motion play sessions; the earlier
audit inventory remains open. Engagement and retention gains are not established.

`DESIGN.md` records the design constraints and reviewed reference sites. No new
animation library, scrolling framework, paid template or icon dependency was added.

# Bloom Juniors enhancement release - 2026-12-02

The founder requested a substantial reassessment, implementation and push, then
specifically requested better application backgrounds. Competitor findings and
primary-source references are in `PRODUCT_REASSESSMENT_2026-12-02.md`.

## Delivered scope

- Original colourful sky/meadow and explorer backgrounds across the age homes,
  twilight stories, cooler public/parent surfaces and matching PWA launch colour.
- Bumi and the Giant Shadow: animated eight-scene story with listening and
  interactive modes, prediction/actions, natural ending and saved discoveries.
- Manipulable equal groups and fractions in existing maths entry points.
- Interactive Tiny Stars picnic illustration and calmer, accessible feedback.
- Listening-first story library; narration-ended autoplay and failure handling.
- Smaller entry bundle through lazy loading; shared reduced-motion celebrations,
  visible small-screen voice controls and nonblocking session timer UI.
- Guest story discovery import and strict TTS origin validation.
- Accumulated app work on age-appropriate replays, junior question content,
  Mixing Lab, phonics check and free sample continuity is included in the release.

Existing profiles and cloud merge paths are retained. No database migration,
new package or paid infrastructure was added. Marketing films, decks and local
browser artifacts are not part of the source commit.

## Verification

- `npm.cmd test`: 584 passed, zero failed.
- `npm.cmd run build`: passed; obsolete Browserslist-data notice remains.
- Browser scripts passed: `verify-app-enhancements.mjs`,
  `verify-story-adventure.mjs`, `verify-site-design.mjs`,
  `verify-other-ages.mjs`, `verify-early-replays.mjs`,
  `verify-mixing-lab.mjs`, `verify-guest-import.mjs`, and
  `verify-phonics-check.mjs`.
- Phonics ran against the built preview because route metadata is emitted at
  build time. Fixture-based checks ran against a fresh development server.
- Actual story TTS returned HTTP 200 audio; real Chromium playback advanced to
  scene two. Deterministic browser tests also cover voice failure and stale
  callback cancellation. These do not establish narration quality for children.

## Release status

Preparing source push on `feature/design-principles-20260911` and an explicit
Cloudflare Pages production deployment to project `bloom-juniors`.
Previous production: `234f636c-5c4a-4351-98e1-c3171a135685`.
Production URL: https://bloomjuniors.com/

## Remaining limits

Physical mobile audio, actual child enjoyment/return visits, analytics delivery
and live cross-device cloud sync were not verified. Browser profiles are
synthetic. This is a substantial product release, not proof of market demand.

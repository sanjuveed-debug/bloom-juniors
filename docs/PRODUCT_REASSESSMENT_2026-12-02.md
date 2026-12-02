# Bloom Juniors product reassessment — 2 December 2026

## Assessment

Bloom has substantial learning content. Its early-years entry experience does
not consistently make that content feel like a place a child wants to enter.
This is a product diagnosis from the code and local browser walkthrough, not
proof of why families leave: no fresh production retention cohort, parent
interviews or child observation was available for this assessment.

The most defensible substantial improvement is an original, character-led
animated story in which a child can change what happens. Keep an equally clear
watch-and-listen choice. Animation should carry a story, a reaction or a visible
consequence; moving every card would not address this gap.

The founder subsequently answered the preference question explicitly:
**animation** is what appears to bring his daughter back to Arya. Treat this as
a direct family observation that strengthens the animation priority, rather
than proof of broader demand or a causal retention result. A follow-up now gives
the existing Bumi adventure directed shadow/puppet shots, scene-specific acting,
a true pointing gesture and reactions to the child's torch actions. Prediction
and experiments stay in one wide shot for an honest size comparison. Camera and
character pause together; reduced motion keeps the final states. Verification
and publication are recorded in the canonical handoff. Reliability fixes remain
necessary but are not a substitute for this child-visible product work.

## What was inspected

- Canonical handoff and Bloom Learning Constitution.
- Public landing, Little Stars home, actual profile router, Story Room,
  Bumi's existing layered character, narration controller, shadow activity,
  profile hydration/cloud merge, discoveries and parent recap.
- Adjacent toddler/junior home routing and existing science/practice formats
  were inspected in source; they were not comprehensively played through.
- Local desktop and mobile screenshots, complete new story flow, old story
  library access, profile recap/PIN/reload and the free guest route.

| Before | After | Why |
| --- | --- | --- |
| Child home begins with activity cards and instructions | A large illustrated invitation to Bumi's shadow mystery, with existing work retained | Give the child a concrete character, question and destination |
| Story Room begins as a library; reading starts with a phonics-word hunt | Story Room opens into an animated, narrated adventure; the existing library remains one button away | Let children enjoy a story without immediately turning it into a test |
| Bumi mostly accompanies the interface | Bumi reacts inside the story while the child changes the light and shadow | Tie character animation to the child's experience |
| Story autoplay uses estimated reading time | New watch mode advances after the narration's completion callback | Avoid cutting off slower narration or racing through a failed voice request |
| Listening can be conflated with successful answers | New recap explicitly distinguishes watching from playing and never awards an accuracy score | Describe what actually happened |

## Comparison with leading children's apps

This is a representative comparison of seven relevant products, not a ranking
of every app worldwide. Evidence comes from official product/support pages and
developer storefront descriptions, checked on 2 December 2026. Paid/native
experiences were not installed or exhaustively audited. Public descriptions
cannot establish that a competitor lacks a feature.

| Product and source | Relevant observed strength | Implication for Bloom |
| --- | --- | --- |
| [Khan Academy Kids](https://khankids.zendesk.com/hc/en-us/articles/360049358751-Learn-more-about-the-characters-inside-Khan-Academy-Kids) | Recurring characters guide lessons, original stories, books and animated videos | Make Bumi a protagonist with a small problem to solve, rather than just an animated helper |
| [Duolingo ABC](https://abc.duolingo.com/) | Humorous stories built around a cast of characters support reading | Give the story its own appeal; keep phonics practice available without making every listening session a phonics hunt |
| [Sago Mini World](https://sagomini.com/world/) | Character worlds and open-ended play at the child's pace | Make actions visibly affect the scene; avoid a stream of assessment screens |
| [Pok Pok](https://playpokpok.com/faqs/) | Open-ended toys without winning, losing or prescribed answers | Allow exploration and replay; a prediction is an idea to test, not a scored mistake |
| [Toca Boca World](https://play.google.com/store/apps/details?id=com.tocaboca.tocalifeworld) | Creating stories and freely exploring a world | Give children agency within the story; do not assume watching a film alone provides the same experience |
| [PBS Kids](https://www.pbs.org/parents/about/) and [Video](https://pbskids.org/apps/pbs-kids-video) | Familiar characters appear across shows, videos and games | Connect one Bumi story to a related playable discovery |
| [Arya](https://apps.apple.com/us/app/arya-kids-bedtime-stories/id6805764841) | Narrated Indian stories and bedtime listening, with personalized story options | Support listening without mandatory taps; do not infer that the daughter's preference is caused by animation alone |

### What Bloom can add to that landscape

The opportunity is the combination: **a short original Bumi story → a visible
cause the child controls → one related real-life activity → an honest parent
recap**. This fits Bloom's existing learning principles and science content.
It is not a claim of an uncontested market gap or a unique invention; related
ideas exist in the products above.

## Implemented in this change

**Bumi and the Giant Shadow**, an eight-scene original animated theatre story
for Little Stars, ages 4–6:

- Bumi notices a giant rabbit shadow and discovers the small paper puppet.
- Play mode asks for a prediction, then lets the child move the torch closer,
  farther away and switch it off. The paper stays fixed. The torch, light and
  shadow geometry move together, including during the 650 ms content transition.
- Watch & listen mode narrates and performs the actions automatically. It
  waits for actual narration completion; it does not invent child predictions.
- Pause, repeat a scene, resume after reload, replay, optional story library,
  a natural ending and an optional link to the existing shadow lab.
- Text remains available when the voice fails. Automatic progression stops;
  the child can retry voice or continue with a grown-up.
- Reduced motion shows the same final physical states without interpolated
  movement. Touch and keyboard controls, focus styles and narrow layouts remain
  usable. Mobile keeps the stage visible while scrolling through the controls.
- A first-completion record survives replay and cloud merging. It records mode
  and prediction, not reading mastery. It does not increment books read, award
  stars, fabricate assessment scores or overwrite the existing story records.
- Entry points: Little Stars home, Story Room, public homepage activity card,
  and `/play/story`. The public route has its own search title and sitemap entry.
- Guest progress starts on this device only. After signup in the same browser,
  an explicit Keep choice can copy the story into the child's discoveries,
  preserving the first report without inventing scores or books read. Originals
  are cleared only after confirming a profile copy in device storage.
- Existing analytics receive non-identifying story start/completion events;
  the guest route also uses the existing sample funnel. No child name or story
  prediction is sent in these events.

No dependency, database schema, login requirement or new paid service was added.
Narration uses Bloom's existing Ava voice and TTS endpoint. Artwork reuses the
existing Bumi rig plus an original vector stage; no competitor assets were copied.

Motion decisions: occasional content demonstration and action feedback. Existing
Motion animates the distance over 650 ms with the shared strong ease-in-out curve
`[.77, 0, .175, 1]`; the SVG recomputes the light and shadow together. Interface
press feedback stays at 150 ms. Reduced motion removes the distance interpolation.
Real-device feel and a human listen to the narration remain to be checked.

## What deserves improvement after this

1. **Content and character continuity:** build a recognizable little cast,
   original problems and visual payoffs. The implemented episode is a complete
   first experience, not a large catalogue or a full animation series.
2. **More manipulation within existing activities:** carry the same cause and
   effect quality into selected maths and language moments where it explains
   something. Do not apply one cartoon format to every age and subject.
3. **Voice and mobile performance:** watch actual iPhone/iPad sessions before
   treating desktop Chromium audio or reduced motion as physical-device proof.
4. **Product evidence:** distinguish reaching an audience from children starting,
   finishing and returning. No new feature can responsibly be called a retention
   improvement until real usage supports that claim.

Starting another app is not supported by the evidence collected here. There is
enough useful infrastructure in Bloom to make this product improvement directly.

## Verification

- `npm.cmd test`: 580 passed, 0 failed (includes 8 new story tests).
- `npm.cmd run build`: passed. Existing main-bundle size and stale Browserslist
  warnings remain; no dependency update was bundled into this feature.
- `node scripts/verify-story-adventure.mjs`: guest/profile flow, prediction and
  manipulation gates, keyboard/touch controls, interpolation, reload/replay,
  narrated watch progression with controlled speech callbacks, stale callback
  cancellation, real voice-failure fallback without automatic advancement,
  old library, parent PIN recap and reload, narrow layout and
  reduced-motion checks. Speech is mocked for deterministic flow checks.
- Actual TTS POST: HTTP 200, `audio/mpeg`, 80,640 bytes for the opening scene.
- `node scripts/verify-site-design.mjs`: public homepage, signup/sign-in, all
  three age homes/libraries, parent PIN navigation, mobile/desktop/enlarged-text
  layout and keyboard entry passed. Public sample assertions now include the
  sixth sample; review screenshots use a new prefix to preserve earlier captures.
- Separate real Chromium playback: opening audio completed and watch mode
  advanced to scene 2; pausing then intentionally cancelled scene 2's request.
  This confirms delivery/playback events, not human judgment of narration quality.
- Local screenshots in `tmp/`: `story-adventure-desktop.png`,
  `story-adventure-mobile.png`, `story-play-mobile.png`,
  `story-ending-desktop.png`, `reassess-home-after.png`.

The follow-up whole-app release adds illustrated backgrounds, hands-on maths,
listening-first library playback, smaller entry bundles, guest story imports and
shared accessibility fixes. Updated verification and deployment status are in
`APP_ENHANCEMENT_RELEASE_2026-12-02.md` and the canonical handoff. Physical
iOS/Android audio, child enjoyment, production analytics receipt and live
cross-device account sync remain unverified.

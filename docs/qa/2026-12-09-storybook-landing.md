# Storybook landing implementation — 2026-12-09

The user chose an animated storybook world with Bumi after rejecting the
published scattered 3D-icon/card design. This implements that direction locally;
production is unchanged pending visual review of the completed page.

## What changed

- Existing illustrated forest/river landscape with HeroBumi in its foreground.
- One stable Play a free story action; opens the actual /play/story activity.
- Open editorial adventure links, cream/forest/yellow palette, parent section.
- Existing mobile navigation, sign-in/family callbacks, six samples, analytics
  and update notice retained. No shared game, auth or progress logic changed.
- No new dependency or artwork download; former 3dicons files are unused here.

| Before | After | Why |
| --- | --- | --- |
| Theatre frame, stickers and card grid | Continuous landscape and Bumi | Establish one visual world |
| Repeated panel treatment | Editorial adventure links | Keep the story as the main invitation |
| Mint/lavender panels | Cream, teal, warm yellow | Consistent storybook palette |

## Verification

805 unit tests pass; production build passes (existing Browserslist/DEP0190
warnings). Guest static SDK guard and seven production guest routes pass;
account SDK loads only on parent entry. External/API requests blocked in
browser checks; no account or family record created.

Production-preview Chromium sizes: 1440×1000, 1024×768, 768×1024, 844×390,
390×844 and 320×568. WebKit: 1024×768 and 390×844. Checks assert Play fits
without scrolling, is unobstructed and stays within 1px during ordinary motion,
landscape artwork loads, all six sample links remain, no horizontal overflow
or page errors, coordinate tap opens the real story. Mobile Menu opens, Escape
restores summary focus, link activation closes it. Sign in and Parent Setup
callbacks exercised without submitting credentials.

Desktop, mobile and short landscape screenshots inspected; evidence remains
local in tmp/landing-redesign/. Preview: http://127.0.0.1:5188/.

Not verified: real iPad/iPhone toolbars/touch/audio, Android hardware, child
engagement or signed-in cloud saving. Browser-engine checks are not real-device
validation. Direction selection is not evidence that a child likes the page.

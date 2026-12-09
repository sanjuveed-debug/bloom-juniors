# Public landing redesign — 9 December 2026

The founder asked us to implement the reviewed design references, beginning with
the website landing page. This change is scoped to the public homepage; child
game layouts, question selection, progress storage and authentication logic are
unchanged.

## Implemented

- Product-led hero: an existing real story scene, its age range, an explicit
  **Play a free story** action to `/play/story` and a no-account explanation.
- Immediate access: removed the homepage's full-screen BumiWelcome and the
  content entrance/reveal effects. Characters stay within reserved illustrations.
- Desktop navigation and a native labelled mobile Menu, with Escape and link
  dismissal. Sign in remains visible. Account creation sits with age/parent
  context rather than competing with free play in the hero.
- Mint canvas, ivory cards, deep-green controls, lavender story frame and yellow
  accent. Component tokens and responsive rules live in public-landing.css and
  are documented in DESIGN.md. Removed two obsolete public-page background
  overrides from world-backgrounds.css; other worlds are unchanged.
- Six existing free samples remain reachable. Three/two/one catalogue columns
  adapt to desktop/tablet/phone. No carousel, added scrolling framework or new
  dependency.
- Age cards use three local 3dicons V1 CC0 illustrations (Bulb, Cube, Color
  Palette), around 31KB total in WebP. Explicit image dimensions reserve space;
  lazy age-card images have surrounding labels and decorative empty alt text.
  Source and full license are in public/landing/3dicons/.
- Parent information, existing founder introduction and a grouped footer with
  adventure links, guides, sign-in, contact and privacy. No fabricated reviews,
  visitor counts or success claims.
- Landing-view analytics identify the new design; hero clicks retain the sample
  funnel event. The old guest-entry script now follows the actual hero route.

## Verification

- All 805 unit tests pass; production build passes; static guest SDK guard passes.
- `scripts/verify-public-landing.mjs`: Chromium 1440x1000, 1024x768, 768x1024,
  844x390, 390x844, 320x568; WebKit 1024x768, 390x844. Ordinary motion enabled.
  The primary action is in view and unobstructed, and remains within 1px through
  a measured preview-animation interval. No horizontal overflow or page errors.
  All six sample destinations are asserted, all local illustrations load, and
  coordinate taps/clicks open the actual guest story.
- Mobile Menu opens, Escape returns focus to its summary, and anchor selection
  closes it and reaches the catalogue. Sign-in and Parent Setup are reached
  through the actual callbacks; no account is submitted or created.
- Production preview runs the same landing matrix, plus all seven guest entries
  and lazy parent SDK loading. Provider/account API traffic is blocked in these
  checks. The full story mechanics were verified in the preceding stability
  release; this change verifies entry into that existing story.
- Desktop, phone and full-page screenshots were visually inspected. Evidence
  remains local in tmp/landing-redesign/; screenshots are not published.

References are mapped in DESIGN.md: Navbar Gallery, CTA Gallery, Refero Styles,
Supahero, Footer Design and 3dicons. Gallery site code was not copied.

## Limits

WebKit on this Windows PC emulates Safari's engine. Real iPad/iPhone touch,
browser toolbars, audio and observed family use are not verified here. This
release does not establish conversion, engagement or retention improvements.
The existing broader child-experience audit and cloud-save checks remain open.

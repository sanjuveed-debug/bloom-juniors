# Bloom Juniors: a steady place to play

The child should be able to find the next action, touch it, and trust that it
will stay where it was. Passing a viewport check is not enough.

- Keep scenes, questions, answer targets and navigation in consistent regions.
  Reserve space for feedback and controls instead of inserting it above a target.
- Never reorder the scene on Play, Pause, feedback or a narration failure.
  On tablets, put a scene beside its controls. On phones, use a compact scene
  above controls. Let enlarged text scroll; never clip it into a fixed game box.
- Animate the story characters and the idea being taught. Keep answer targets
  steady while the child chooses. Use colour and short press feedback for controls.
- One clear primary action per step. Back and voice controls remain familiar.
- Warm cream surfaces, dark green text, generous spacing, readable Nunito and
  illustrated objects. Every picture answer needs a locally available drawing
  and a readable label; decorative icons cannot substitute for learning content.
- Put routine parent diagnostics after play, with dismissal and screen-reader
  announcements. Preserve urgent saving errors and recovery details.
- Verify ordinary motion, wrong answers, retries, pauses, failed audio, delayed
  saving and whole sessions with coordinate taps. Automatic test scrolling can
  hide an unreachable button. Test both tablet orientations and narrow phones.

## Public landing page

Implemented 2026-12-09 in PublicLanding.jsx and public-landing.css. These tokens
are scoped to the landing page; game geometry stays with its activity.

| Role | Value |
| --- | --- |
| Canvas / cards | Mint `#f6f8f1` / ivory `#fffef8` |
| Text / supporting text | Deep green `#203f39` / `#51655e` |
| Story frame / accent | Lavender `#e4def0` / yellow `#eedb87` |
| Heading / body | Nunito 900 / Nunito 400–800 |
| Hero title | Responsive 38–72px, line height 1.03 |
| Body | 16px mobile, 18px hero desktop; line height 1.65–1.75 |
| Main action / navigation | At least 54–56px / 48px high; footer links at least 44px |
| Cards / actions | 24px corners / pill shape |

- Landing is usable immediately. Bumi and the illustrated theatre live inside
  their reserved areas; there is no full-screen greeting or moving text entrance.
- The first action is **Play a free story** (`/play/story`). Account creation is
  offered with age information and parent context. Existing sign-in stays visible.
- Mobile uses a labelled native Menu disclosure, with Escape and link dismissal.
  It floats over the page without pushing the hero. Desktop shows the links.
- Keep all six sample adventures visible in the catalogue. Three columns on wide
  screens, two on tablets, one on phones. No auto-advancing carousel.
- The footer groups playable adventures and parent help. Keep this website footer
  out of the games.
- Three local 3dicons V1 CC0 illustrations provide a consistent decorative style.
  They have explicit dimensions, descriptive surrounding text and empty alt text;
  they do not replace actual learning pictures. See public/landing/3dicons/README.md.

| Before | After | Why |
| --- | --- | --- |
| Full-screen greeting; mascot-only hero | Immediate action and actual story preview | Show what the child can do before asking for an account |
| Mobile navigation links disappear | Labelled Menu, retained Sign in | Keep information and existing-account entry reachable |
| Public styles overridden by world backgrounds | Landing owns its palette and component tokens | Keep the implemented design consistent with these rules |
| A single footer link row | Adventure and parent groups, illustrated identity | Make the next destination easy to scan |

Reference patterns: compact navigation from Navbar Gallery, a product-led hero
from Supahero, clear direct actions from CTA Gallery, explicit tokens from Refero,
grouped illustrative footers from Footer Design and locally hosted 3dicons V1.
This is an original Bloom composition; no gallery site's code was copied.

References reviewed on 2026-12-09: [Refero Styles](https://styles.refero.design/)
for explicit design rules, [Navbar Gallery](https://www.navbar.gallery/) and
[CTA Gallery](https://www.cta.gallery/) for clear navigation and actions,
[3dicons](https://3dicons.co/) for illustration direction. [Scrolltide](https://www.scrolltide.co/),
[Supahero](https://supahero.io/) and [Footer Design](https://www.footer.design/)
are website inspiration; scroll-driven presentation belongs outside active play.

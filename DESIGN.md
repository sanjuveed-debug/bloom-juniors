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

## Public landing page: Bumi’s storybook world

Direction selected by the user on 2026-12-09. Implemented in PublicLanding.jsx
and public-landing.css, scoped to the landing page.

| Role | Value |
| --- | --- |
| Canvas / scene | Cream `#fbf5e5` / deep teal `#173b36` |
| Text / light text | Forest `#183b35` / cream `#fff6de` |
| Primary action | Warm yellow `#f5cf72`, dark green label |
| Headings / body | Fredoka One / Nunito |
| Hero title | 45–80px, line height 1.07 |
| Controls | 52–62px Play; 48px navigation; 44px footer |

- One continuous illustrated landscape using the existing local
  yaagvi-secret-world.webp, with HeroBumi grounded in its foreground. No floating
  decorative 3D-icon stickers, scroll parallax or entrance effects on controls.
- Bumi waves, glances and responds to a tap using the existing HeroBumi behavior.
  Reserve his scene area; character motion never moves the Play button or text.
  Honor reduced motion and pause idle gestures off screen/in hidden tabs.
- First action: Play a free story at /play/story, without an account. Keep it
  visible without scrolling at narrow phone and short landscape sizes.
- Desktop places the invitation beside the scene; phone stacks the invitation
  above the character. A short landscape screen brings Play before body copy.
- Three editorial adventure doorways, with three additional free sample links.
  No auto-advancing carousel or card grid. All six destinations remain reachable.
- Keep visible Sign in, the labelled mobile Menu, Escape/link dismissal, family
  account setup, privacy and parent guides. Retain analytics and update notices.

| Before | After | Why |
| --- | --- | --- |
| Separate theatre card and decorative 3D icons | One landscape with Bumi inside it | Make the art direction feel like one world |
| Repeated boxed cards | Open editorial adventure links | Reduce visual clutter around the primary story |
| Mint/lavender panels | Cream, teal and warm yellow | Carry one storybook palette through the page |

References informed navigation, CTA clarity and explicit design tokens. The
composition uses Bloom’s own existing artwork and components; no gallery code
was copied. Scroll-driven effects stay outside active play.

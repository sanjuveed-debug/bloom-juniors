// Gives each distinct public page its own HTML at build time.
//
// Why: the site is one page app, so every address used to return the same
// index.html with the homepage's title, description and canonical link
// ("/"). Search engines then treat /play/shadow and the others as copies of
// the homepage and do not list them. Each page below gets a copy of the built
// index.html with its own title, description and canonical link, written to
// dist/<path>.html. Cloudflare Pages serves that file before the
// catch-all rewrite to /index.html, and the same app code runs on top.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://bloomjuniors.com'

export const LANDING_PAGES = [
  {
    path: '/families',
    title: 'Bloom Juniors for Families | A Story Tonight, a Discovery Tomorrow',
    description: 'Hear a bedtime story with Bumi and Nani, then explore space, shadows or floating with your child. Try three story and activity pairs without an account.',
  },
  {
    path: '/learning',
    title: 'Bloom Learning | Free EYFS & KS1 Learning Games | Bloom Juniors',
    description: 'Play with phonics, maths and science in Bloom Learning for children aged 3–9.',
  },
  {
    path: '/stories',
    title: 'Bloom Stories | Illustrated Bedtime Stories | Bloom Juniors',
    description: 'Listen to Bumi and Nani tell traditional tales, real-life stories, original adventures and fables.',
  },
  {
    path: '/curriculum-map',
    title: 'Curriculum Map for Ages 3-9 | Bloom Juniors',
    description: 'Explore Bloom Juniors learning modules for ages 3 to 9, with a curriculum map for families and teachers covering early language, maths and discovery.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | Bloom Juniors',
    description: 'Read the Bloom Juniors privacy policy, including information about parent accounts, child learning progress, storage and data deletion requests.',
  },
  {
    path: '/play/story',
    title: 'Bumi and the Giant Shadow: Animated Story | Bloom Juniors',
    description: 'Watch a narrated Bumi adventure or play along: move the torch and change a paper rabbit’s shadow. A free animated story for ages 4 to 6. No account needed.',
  },
  {
    path: '/play',
    title: 'Free Counting and Sharing Game for Kids, Ages 4-6 | Bloom Juniors',
    description: 'Share the picnic snacks fairly between friends: a free counting and sharing game for children aged 4 to 6. No account or download needed.',
  },
  {
    path: '/play/shadow',
    title: 'Free Shadow Experiment for Kids, Ages 4-6 | Bloom Juniors',
    description: 'Can a small toy make a giant shadow? Children predict, move the torch and see what changes, then try it at home with a torch and a wall. Free, no account needed.',
  },
  {
    path: '/play/maths',
    title: 'Free Mental Maths Game for Kids, Ages 4-6 | Bloom Juniors',
    description: 'Look at two groups of dots, hide them, and work out how many altogether in your head. Five short ideas for children aged 4 to 6. Free, no account needed.',
  },
  {
    path: '/play/mix',
    title: 'Kitchen Science for Kids: What Happens When We Mix? | Bloom Juniors',
    description: 'Vinegar and baking soda, red cabbage and lemon: children predict, watch the reaction and hear why it happens. Free science for ages 4 to 6, no account needed.',
  },
  {
    path: '/play/float',
    title: 'Sink or Float Experiment for Kids | Bloom Juniors',
    description: 'Will it float or sink? Children predict, test everyday objects in water and find out why. A free science activity for ages 4 to 6, no account needed.',
  },
  {
    path: '/check/phonics',
    title: 'Free Phonics Check for FS2 and Year 1 | Bloom Juniors',
    description: 'Which letter sounds does your child know? A free 5-minute phonics check: your child taps the sounds, you see what to practise this week. No sign-up.',
  },
  {
    path: '/schools',
    title: 'Bloom Juniors for Schools | EYFS, KS1 and Early KS2',
    description: 'Short discovery lessons for EYFS, KS1 and early KS2 classes, with class progress for teachers. Built in Dubai for British curriculum schools.',
  },
]

const escape = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Replaces the homepage's head tags with the page's own. Throws if a tag is
// missing, so a change to index.html cannot silently produce copies of the homepage.
export function pageHtml(baseHtml, page) {
  const url = `${SITE}${page.path}`
  const title = escape(page.title)
  const description = escape(page.description)
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`],
    [/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`],
    [/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`],
    [/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`],
    [/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`],
    [/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${title}" />`],
    [/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${description}" />`],
  ]
  let html = baseHtml
  for (const [pattern, replacement] of swaps) {
    if (!pattern.test(html)) throw new Error(`landing pages: index.html has no tag matching ${pattern}`)
    html = html.replace(pattern, replacement)
  }
  return html
}

export function landingPagesPlugin() {
  let outDir = 'dist'
  return {
    name: 'bloom-landing-pages',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir },
    closeBundle() {
      const base = readFileSync(join(outDir, 'index.html'), 'utf8')
      for (const page of LANDING_PAGES) {
        // play/shadow.html, not play/shadow/index.html: Cloudflare Pages serves
        // /play/shadow from the .html file without adding a trailing slash, so
        // the address stays the same as the canonical link.
        const parts = page.path.split('/').filter(Boolean)
        mkdirSync(join(outDir, ...parts.slice(0, -1)), { recursive: true })
        writeFileSync(join(outDir, ...parts.slice(0, -1), `${parts.at(-1)}.html`), pageHtml(base, page))
      }
    },
  }
}

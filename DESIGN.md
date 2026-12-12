# Design

pepi.codes looks like a terminal sitting on a quiet page. It is monochrome, it
is mono-spaced where the machine talks, and the ASCII is drawn live. The
personality is an engineer's: precise, a little playful, never decorative for
its own sake.

Use this file to judge every visual or motion change. If something doesn't fit
here, change it or change this file on purpose.

## Principles

1. **The machine is the ornament.** Delight comes from things a computer does:
   booting, decoding, printing, scanning. It never comes from soft UI tropes
   such as bounce, blur, glow or gradients.
2. **Grays only. Colour is the real thing underneath.** The palette has no hue.
   Colour appears only when you reach through an abstraction to the artifact
   below it: the photo under the ASCII thumbnail, or the company logo under the
   grayscale.
3. **Hard edges.** Reveals are clip-path wipes and glyph swaps with a crisp
   edge. Nothing fades through blur or scales up from nothing.
4. **Earn every frame.** Big moments play once per visit, on first sight.
   Anything people repeat (navigation, links, toggles) gets feedback at most,
   never a show.
5. **Readable content never waits.** Prose, links and controls are usable from
   the first frame. Motion decorates the arrival but never gates it.

## Colour

HSL tokens live in `app/globals.css` and are exposed to Tailwind in
`tailwind.config.ts`. Emphasis comes from value alone.

| Token              | Light     | Dark     | Use                                               |
| ------------------ | --------- | -------- | ------------------------------------------------- |
| `foreground`       | 0 0% 7%   | 0 0% 93% | Text, glyphs, cursor                              |
| `muted-foreground` | 0 0% 36%  | 0 0% 70% | Secondary text, descriptions                      |
| `faint`            | 0 0% 43%  | 0 0% 55% | Prompts (`$`, `~`, `#`), labels, metadata, glyphs |
| `border`           | 0 0% 87%  | 0 0% 18% | 1px rules, solid outside and dashed inside        |
| `muted`            | 0 0% 93%  | 0 0% 11% | Button fills, empty contribution dots             |
| `card`             | 0 0% 100% | 0 0% 6%  | Panels, usually at `/40`                          |
| `background`       | 0 0% 98%  | 0 0% 4%  | Page                                              |

Selection is inverted (foreground on background). The contribution levels run
from `muted` through `foreground/20`, `/40` and `/65` to `foreground`.

## Type

- **Inter Variable** (`font-sans`) is for the name, page titles and prose. Display
  sizes are semibold with tight tracking (`tracking-[-0.045em]`).
- **JetBrains Mono Variable** (`font-mono`) is for everything the machine says:
  section headings, labels, metadata, nav, buttons, numbers, code and all canvas glyphs (`MONO` in
  `lib/ascii.ts`). Mono numbers keep their width, so values can decode in place.
- UI copy is **lowercase**: names, labels, nav and section titles. Prose keeps
  normal case.
- Sizes are small and dense: mono UI sits at 10 to 13px, and prose is base with
  `leading-7`.

## Terminal idioms

Reuse these before inventing new ones.

- **Prompts:** `$ building verifiable systems`, `$ cat contact.txt`, `ls ./broader-experience`,
  `← cd ~`. The prompt character is `faint`.
- **Section headings** use a faint `#`, a 15px semibold mono label, a
  dashed rule and a two-digit index. The section label stays separate from its links.
- **Panels:** `rounded-sm` (4px), a 1px border, and a `bg-card/40` fill. A title
  bar (`~/me.jpeg`, `pepi@nyc: ~`) sits in an 11px faint
  mono strip with a bottom border.
- **Rules:** solid borders for outer edges, `border-dashed` and
  `divide-dashed` for separators inside.
- **Key and value:** a `dl` in a two-column mono grid, with keys in `faint`.
- **Glyphs:** `↗` external, `↓` in-page, `→` internal, `←` back, `+`/`−`
  expand, `↑` top. They are mono, faint and `aria-hidden`.
- **Cursor:** a solid block (`bg-foreground`, about 0.55em by 1.1em).
- **Tags:** a bordered mono chip at 12px, in `muted-foreground`.
- **About** comes first after the introduction. It pairs the personal story
  and expandable tool list with an ASCII portrait.
- **Projects** follow experience. Six compact cards show illustrated covers
  in a three-column grid on desktop, with a link to the full archive below.
- **New York** frames the page. The live globe sits behind the Brooklyn
  Bridge, and the contact terminal ends with a second view of the skyline.
  The bridge headlights stop when reduced motion is enabled.
- **Project thumbnails** use the same shaded ASCII covers on the homepage
  and in the archive. Set each scene on a 60 × 21 grid in JetBrains Mono
  with punctuation for outlines and hexadecimal digits for shadows. Export
  the 960 × 540 cover as lossless WebP. A transparent canvas lines up with
  the grid and draws a 700ms sweep of hex digits on first sight. Afterward,
  a few characters animate at 12fps, like falling rain or blinking eyes.
  `lib/cover-motion.ts` defines these details for each cover. Offscreen
  cards and reduced motion use the still WebP alone. The archive's optional
  live ASCII mode samples the original SVG. Hover, focus or hold to reveal it.

## ASCII rendering

The live ASCII pieces (hero field, hex globe, live thumbnails, portrait) are
drawn on `<canvas>` with the helpers in `lib/ascii.ts`.

- Glyphs are always the theme's `foreground`, and value is carried by
  `globalAlpha` and ramp position. When the theme changes, the canvas redraws.
  Colours are never animated.
- Each density ramp is chosen for its subject:
  - field: `" .·:-=+*"`, kept quiet because it's a background;
  - images: `" .:-=+*#%@"`, for full range;
  - globe: hex digits `0-9a-f`, because the planet is data.
- The field uses 10×18 cells at 11px and images use 6×10 cells at 9px.
  The globe uses 7×11 cells with 11px hex digits. Each cell samples the
  rotating sphere. Land, water and grid lines differ in brightness.
  `data/land.json` stores coastline crossings from Natural Earth at
  one-degree resolution.
- Ambient loops are capped at 30fps with `1000 / FPS - 4` slack, so a 60Hz
  screen draws every other frame. One-off entrances (the field sweep, the
  scramble, the globe boot) run at full frame rate so their edge moves
  smoothly. Loops pause offscreen through `animateWhileVisible` and size for
  DPR through `fitCanvas`.
- Pointer effects are for the mouse only, because a touch scroll would leave
  them stuck.

## Motion

Motion is the machine working. It uses eight verbs. A new animation should be
one of them with timings in the stated range. If it doesn't fit any of them,
it probably doesn't belong.

| Verb         | What it looks like                                                                                                     | Easing                                                         | Timing                                                                                                                   | Where                                                                                              |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| **boot**     | The first-load entrance: fade and a 6 to 14px rise, staggered. The field behind it sweeps in as a bright diagonal band | `--ease-out` (`easeOutCubic` on canvas)                        | 600ms, delays 80 to 200ms. Field sweep 1300ms                                                                            | Hero prompt, buttons and globe (`.boot-in`), hero field                                            |
| **decode**   | Random glyphs settle into the real content. The glyph set comes from the content                                       | `easeOutCubic` or per-cell random settle                       | 500 to 1100ms                                                                                                            | Globe boot (1100ms), thumbnail scramble (700ms), contribution digits (150ms roll + 70ms per digit) |
| **print**    | Output written at a steady rate: left to right, or a line at a time with a hard cut                                    | **linear** or `step-end`, because it stands for time or output | Lawn rows 700ms with an 80ms stagger. Typing 55ms per character plus up to 60ms of jitter. Terminal output 60ms per line | Contribution lawn (`.lawn-print`), typed prompt, contact card and 404 (`.tty-print`)               |
| **scan**     | A hard-edged clip-path wipe between two states                                                                         | `--ease-out`                                                   | 280ms in, 180ms out. 450ms full screen, mostly across by 250ms                                                           | Thumbnail hover, or press and hold on touch (`.scan`). Theme switch, top to bottom (`theme-scan`)  |
| **cursor**   | A block cursor that stays solid while busy and blinks while idle                                                       | `steps(1)`                                                     | 1.1s period                                                                                                              | Typed prompt, contact card, 404                                                                    |
| **ambient**  | Slow, continuous life in the canvases                                                                                  | n/a (simulation)                                               | Field drift, globe spin 0.12 rad/s, changing hex digits, ping every 2.6s, orbit 0.45 rad/s                               | Hero field, globe and shaded project covers                                                        |
| **expand**   | A disclosure opens in place: height grows, content fades                                                               | `--ease-out` for height, `ease` for opacity                    | Height 200 to 220ms, opacity 160 to 200ms                                                                                | `ls ./broader-experience`                                                                          |
| **feedback** | Acknowledges input                                                                                                     | `--ease-out` for movement, `ease` for colour                   | Press `scale(0.97)` over 160ms. Colour 150 to 200ms. Nudge 2px over 150ms                                                | `.press` buttons, links, `→`/`↗` nudges                                                            |

Tokens: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` is the default for
everything that responds or enters. `--ease-in-out: cubic-bezier(0.77, 0,
0.175, 1)` is reserved for an element moving between two on-screen positions,
and nothing uses it yet. Linear is only for print and for scroll-linked
indicators (the blog's read progress hairline). Never use `ease-in`.

### Rules

- **Once per visit.** Boot, decode and print play on first sight only. A
  module-level flag (`introPlayed`, `swept`, `booted`, `printed`,
  `contactPrinted`, and the `scrambled` and `decoded` sets of image sources) stops them replaying when you navigate back on the client.
  The 404 is the exception: it is rare, so it prints every time. The typed
  prompt is the one loop in the DOM: it keeps cycling phrases, the way the
  canvases keep their ambient motion.
- **Trigger on sight, not on load.** Anything below the fold waits until 20%
  of it is visible (`IntersectionObserver`, `threshold: 0.2`), so people see
  the moment rather than miss it. If it is already on screen when the page
  loads, it just shows.
- **Reserve the space.** Anything hidden until it is revealed keeps its box.
  Loading states keep the loaded height (see the contributions shell). Animate
  only `transform`, `opacity` and `clip-path` in the DOM. There are two
  exceptions: disclosures animate their height (`block-size`, or grid rows
  and the margin that opens with them),
  and the company logos and project screenshots animate `filter` from grayscale to colour.
- **Interaction is never blocked.** Links and controls inside an animating
  region work immediately.
- **Screen readers get the real thing.** Anything that decodes or scrambles
  hides the animated text (`aria-hidden`) and keeps the final text in an
  `sr-only` span.
- **Hover is a bonus.** Hover effects are gated with
  `future.hoverOnlyWhenSupported` or `(hover: hover) and (pointer: fine)`. On
  touch, the resting state has to stand on its own. The ASCII images are the
  one exception, because the photo is the payoff: on touch, pressing and
  holding for 120ms plays the scan and letting go reverses it. The wait keeps
  a scroll that starts on an image from flashing the photo, and a hold never
  opens the link or the long-press menu.
- **Physics only where you touch.** The globe's fling decays with momentum
  because you threw it. Nothing else overshoots, bounces or springs.
- **Reduced motion keeps meaning and drops movement:**
  - boot becomes a 200ms fade;
  - decode shows the final content immediately;
  - print becomes a 300ms fade of everything at once;
  - scan becomes a 200ms crossfade;
  - ambient canvases render one still frame, and the globe still drags;
  - the theme switch falls back to the browser's crossfade;
  - cursors stay solid;
  - press does nothing;
  - scroll-linked indicators stay, because they only move with the reader.

### Off-brand

Don't add these:

- springs, bounce or elastic easing;
- blur-in, bloom or shadow glows (the navbar's static frosted glass is the
  one blur);
- hue, tints or gradients (logos and project images reveal colour only to show the actual artifact, and the mask that fades
  the hero field behind the text is the one gradient);
- parallax or scroll-jacking;
- 3D flips or rotation;
- confetti;
- marquees;
- route transitions: pages appear at once, like a shell, with no entrance
  or exit, and start at the top without a scroll slide
  (`scrollRestorationBehavior: "instant"`). Smooth scrolling is only for
  in-page anchors (`↓` projects, `↑` top);
- staggered entrances on lists people scan to read;
- typewriter effects on prose;
- animating colour tokens;
- any motion on keyboard-driven or high-frequency actions.

### Checklist for new motion

1. Which verb is it? Use that verb's easing and timing range.
2. How often will a visitor see it? Anything repeated gets feedback at most.
3. Does it play once and on sight, without moving layout or blocking input?
4. What happens with reduced motion, on touch, and on a return visit through
   client navigation?
5. Is a canvas involved? Cap it at 30fps, pause it offscreen and redraw it on
   theme change.

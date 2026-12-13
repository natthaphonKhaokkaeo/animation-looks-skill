---
name: animation-looks
description: Video look settings per mode. Restyle a 2D animation (React, Remotion, SVG or plain CSS) into one of ten art looks with code only, no new drawings - Paper Cutout, Pixel Art, Flat Vector, Comic Book, Storybook, Hologram, Neon, Blueprint, Thermal, Retro Terminal. Use when the user asks for an animation style, "make it pixel art", "comic look", "hologram", "neon", "blueprint", "thermal camera", "retro terminal", a style showcase clip, or wants the same characters shown in several styles.
---

# Animation looks: ten art styles from code

From Tomorrow's Playbook (YouTube `@Tomorrow-Playbook`). One cast, one script, one set of moves: a **look** changes
only how the picture is painted. Nothing is redrawn and no image model is called.

A look is three groups of values and a few extras:

1. **Colours and ground**: the palette and what moves behind the scene.
2. **Edges and shadows**: corner radius, border width, the kind of shadow.
3. **Cast filter**: an SVG or CSS filter over the characters.
4. **Extras**: screen lines, bursts when something lands, a lower pose rate, a tilted headline.

## How to apply one

1. Put the values of the look in one object and hand it down (React context, CSS variables, a theme prop). Every
   component reads colours, radius, border and shadow from it. No component keeps its own literals.
2. Define the SVG filters once per frame (see `filters.md`) and set `filter: url(#id) <css tint>` on the element that
   wraps a character. The `url()` goes first, the tint after it.
3. Draw the ground the look names behind everything.
4. Leave layout, timing and words alone. If the look changes where things are, it is not a look any more.

## The ten looks

Every value of every look (all 21 colours, headline shadow, flags) is in `looks.json`, keyed by the id below.
Read it when you build the theme object; the table is the short version.

`round` multiplies every corner radius. `edge` is the border width in px on a 1080-wide frame.

| id | name | ground (top → bottom) | ink | accent | ground kind | round | edge | shadow | cast filter | CSS tint on the cast | poses/s | extras |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `paper` | Paper Cutout | #061226 → #0b2a4a | #ffffff | #ffb62e | grid | 1 | 4 | glow | - | - | - | - |
| `pixel` | Pixel Art | #1a1040 → #2b1a6b | #ffffff | #ffd23f | blocks | 0 | 6 | hard | pixel | - | 10 | sparks |
| `flat` | Flat Vector | #f4ead7 → #f4ead7 | #1f3a3d | #c2410c | shapes | 1 | 0 | none | - | - | - | bare cast |
| `comic` | Comic Book | #ffd60a → #ffb703 | #111111 | #d00000 | dots | 0.35 | 8 | hard | ink | - | - | bare cast, sparks, title tilt -3° |
| `storybook` | Storybook | #f6ecd2 → #ead9b0 | #4a3426 | #b5471b | paper | 1.2 | 5 | soft | wash | - | 8 | - |
| `hologram` | Hologram | #020d14 → #04202b | #d9fbff | #b6ff5c | grid | 0.5 | 3 | glow | - | `grayscale(1) sepia(1) hue-rotate(140deg) saturate(3.5) brightness(1.15) opacity(0.88) drop-shadow(0 0 10px #35e6ff)` | - | scanlines |
| `neon` | Cyberpunk Neon | #0d0221 → #240046 | #ffffff | #ff2bd6 | grid | 0.6 | 5 | glow | - | `saturate(1.5) contrast(1.08) drop-shadow(0 0 12px #00f0ff)` | - | sparks |
| `blueprint` | Blueprint | #0f4c81 → #0b3a66 | #ffffff | #ffe066 | grid | 0.2 | 3 | none | line | - | - | bare cast |
| `thermal` | Thermal Cam | #12002e → #3b0764 | #fff7d6 | #ffe14d | grid | 0.8 | 4 | glow | heat | - | - | - |
| `terminal` | Retro Terminal | #020a04 → #041508 | #b6ffb0 | #eaffb0 | grid | 0 | 3 | none | pixel | `grayscale(1) sepia(1) hue-rotate(65deg) saturate(5) brightness(0.95)` | 10 | scanlines, sparks |

Words in the table:

- **shadow**: `glow` is a soft coloured blur; `hard` is an offset block with no blur in the look's darkest colour (`6px 6px 0 #111111`); `soft` is the
  glow at a third of its strength; `none` is none.
- **bare cast**: if your characters carry their own sticker edge or drop shadow, switch it off in this look. A flat
  look with a baked shadow is not flat, and an ink edge around a sticker edge is two edges.
- **poses/s**: hold each pose for 1/n s by rounding the animation clock down:
  `t = Math.floor(seconds * n + 1e-6) / n`. Use the same held clock for the mouth, or the mouth runs smooth on a body
  that steps.
- **scanlines**: one overlay over the whole picture,
  `repeating-linear-gradient(180deg, #00000052 0 2px, transparent 2px 6px)`, rolled down about 24 px a second. Where the original is shown beside the look, keep the lines off the original.
- **sparks**: a short pixel burst when a number or a stamp lands. Any small particle burst will do; this project uses
  the MIT library `pixelfx` and replays the effect from its start on every frame so a frame never depends on the last.
- **grounds**: `grid` is thin lines that drift; `blocks` is a few big squares; `shapes` is two or three large flat
  circles; `dots` is a halftone dot pattern with rays; `paper` is a plain warm fill with a faint grain.

## Rules that save a render

- **Check contrast.** Body text on the ground needs a WCAG ratio of 4.5 or more in every look. Text that sits on the
  accent colour needs its own colour (dark on yellow, white on red): do not reuse the ink.
- **No `-webkit-text-stroke` on bold display type.** It eats the letters. For an outlined comic headline, stack eight
  `text-shadow`s (one per direction) and add one hard offset shadow.
- **No `mix-blend-mode` for the blueprint.** It stops working under a transformed ancestor. Use the `line` filter.
- **A mosaic has a smallest size.** The pixel filter samples one small square per block. Draw a character at a fifth of
  its size and that sample falls under one pixel of the video, so the character vanishes. Use larger blocks for small
  copies (see `filters.md`).
- **A change of look is a cut.** The whole picture changes in one frame. If your checks flag jumps between frames,
  tell them where the look changes.
- **Say only what the code does.** A showcase script that says "no shadow" or "all green" must be checked against the
  values above every time they change.

## Showing the looks

- One scene, one look: name it, show it, say in a short phrase what changed.
- Put the original and the look side by side (a "monitor" with two tiles) so the viewer can compare without
  remembering the last scene.
- Open with all ten at once, small, so the viewer knows what is coming. Close with all ten and a question.

## What this cannot do

Styles that need new drawings or depth are out of reach of a filter: claymation, toy bricks, isometric, low-poly,
cinematic realism, stained glass. Say so instead of faking them.

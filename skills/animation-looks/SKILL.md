---
name: animation-looks
description: Video look settings per mode, for any tool and any model. Restyle a 2D animation or a finished video into one of ten art looks with code only, no new drawings - Paper Cutout, Pixel Art, Flat Vector, Comic Book, Storybook, Hologram, Neon, Blueprint, Thermal, Retro Terminal. Covers React/Remotion, plain HTML/CSS/SVG, canvas or any language through plain pixel maths, and ffmpeg for a file that is already rendered. Use when the user asks for an animation or video style, "make it pixel art", "comic look", "hologram", "neon", "blueprint", "thermal camera", "retro terminal", a style showcase clip, or wants the same characters shown in several styles.
---

# Animation looks: ten video styles from code

From Tomorrow's Playbook (YouTube `@Tomorrow-Playbook`). One cast, one script, one set of moves: a **look** changes
only how the picture is painted. Nothing is redrawn and no image model is called.

This file is written for any assistant and any person. It names no tool of one vendor: where it says "run", use
whatever shell or code runner you have; where you have none, give the user the command or the code to run.

## Step 1: pick the route

Ask what the user has, not what they want. That decides everything else.

| The user has | Route | Read | Result |
|---|---|---|---|
| The source of the animation (components, SVG, canvas code, a game scene) | **A. Restyle at the source** | this file, then the platform file below | The full look: palette, ground, edges, shadows, cast filter, extras |
| Only a finished video or image | **B. Filter the file** | `platforms/ffmpeg.md` | The cast treatment over the whole picture. The palette and layout stay as they were |
| Nothing yet, and they will generate pictures with an image or video model | **C. Describe the look** | `platforms/other-tools.md` | A prompt. Not tested by us, and the characters will not stay identical between looks |

Route A by platform:

| Platform | File | Tested by us |
|---|---|---|
| React, Remotion, any JSX | `filters.md` | yes: the showcase clip is rendered with it |
| Plain HTML, CSS, SVG (no framework), and any tool that takes CSS such as a web view or an SVG export | `platforms/css-svg.md` | no: the same filters in plain SVG; a test keeps their numbers equal to the JSX form, but no browser render was checked |
| Canvas 2D, WebGL textures, Node, Python, Swift, Kotlin, C#, Godot, Unity: anything that can read and write pixels | `platforms/pixels.md` and `scripts/looks.js` | yes: `node --test scripts/looks.test.mjs` |
| After Effects, DaVinci Resolve, CapCut, Premiere, Blender compositor | `platforms/other-tools.md` | no: a mapping to each tool's own effects |

If the platform is not in the table, use route A with `platforms/pixels.md`: every look is defined there as arithmetic
on red, green, blue and alpha, which every platform has.

## Step 2: what a look is made of

A look is four groups of values. `looks.json` holds all of them for all ten looks, keyed by id.

1. **Colours and ground** (`colors`, `ground`): 21 named colours and the kind of backdrop.
2. **Edges and shadows** (`round`, `edge`, `drop`, `titleShadow`, `titleTilt`): corner radius multiplier, border
   width, the kind of shadow, how the headline is outlined.
3. **Cast filter** (`cast`, `castTint`, `isCastBare`): what is done to the pixels of the characters.
4. **Extras** (`castFps`, `hasScanlines`, `hasSparks`): a stepped pose rate, screen lines, bursts.

The 21 colours and where each goes:

| key | use |
|---|---|
| `ground`, `groundTo` | backdrop gradient, top and bottom |
| `grid` | the faint pattern on the backdrop (has its own alpha) |
| `ink`, `dim` | main text and secondary text on the backdrop |
| `accent`, `onAccent` | highlight colour, and text that sits on it |
| `cyan`, `blue`, `orange` | three supporting colours for charts, icons and second-level highlights |
| `panel`, `panelTo`, `panelEdge` | card fill gradient and card border |
| `terminal` (the colour, not the look) | fill of code blocks and screens |
| `good`, `warn` | success and warning marks |
| `plate`, `plateInk`, `plateDim` | small dark labels (chips, number plates) and their text |
| `captionFill` | the box behind subtitles (has its own alpha) |
| `shadow` | colour of every drop shadow |

## Step 3: apply it (route A)

Do these in order. Each step is checkable on one still frame before you go on.

1. **Tokens.** Load the look's entry from `looks.json` into one object and hand it to everything that draws (context,
   CSS variables, a theme argument, a uniform block). Search the project for colour literals, radii and shadows and
   replace each with a token. A literal left behind is the first thing that will look wrong.
2. **Ground.** Draw the backdrop the look names, in `ground` → `groundTo`, with the pattern in `grid`.
3. **Edges.** Multiply every corner radius by `round`. Set every border to `edge` px (on a 1080-wide frame; scale it
   with the frame). Build the shadow from `drop` (see the words below).
4. **Cast.** Put the cast filter and then the tint on the layer that holds the characters, and only on it. If
   `isCastBare` is true, switch off any sticker edge or baked shadow the characters carry.
5. **Extras.** Step the clock if `castFps` is set. Add screen lines if `hasScanlines`. Add a burst when a number or a
   stamp lands if `hasSparks`.
6. **Leave alone** layout, timing, words and motion paths. If the look moves things, it is not a look any more.

## Step 4: check it

Render one frame of the busiest scene and look at it. Then confirm, for the look you applied:

- Body text against the backdrop has a contrast ratio of 4.5 or more. Text on the accent uses `onAccent`.
- No colour in the frame is absent from `looks.json` (apart from what the cast filter makes).
- The characters are still readable at the smallest size they appear. A mosaic eats small characters: see the rules.
- Corners, borders and shadows agree with the table: `round` 0 has no rounded corner anywhere; `edge` 0 no border.
- Per look: `pixel` shows square blocks of one colour and steps at 10 poses a second; `flat` has no shadow and no
  border; `comic` has a black edge round the cast and a tilted headline; `storybook` edges wobble and change on each
  pose; `hologram` is one hue with lines rolling down; `neon` glows in pink and cyan; `blueprint` shows white lines
  with ghosted fills; `thermal` runs purple to yellow to white by brightness; `terminal` is green blocks with lines.

Tell the user what you checked and what you could not (for example, that you saw stills but not the motion).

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
  `text-shadow`s (one per direction) and add one hard offset shadow. `titleShadow` in `looks.json` is that stack.
- **No `mix-blend-mode` for the blueprint.** It stops working under a transformed ancestor. Use the `line` filter.
- **A mosaic has a smallest size.** The pixel filter samples one small square per block. Draw a character at a fifth of
  its size and that sample falls under one pixel of the video, so the character vanishes. Use larger blocks for small
  copies (see `filters.md`).
- **Filter in RGB.** Screen and multiply blends on YUV planes shift every colour. Convert to RGB before a glow.
- **A stepped look steps everything on the cast.** Use the held clock for the mouth and the eyes too.
- **A change of look is a cut.** The whole picture changes in one frame. If your checks flag jumps between frames,
  tell them where the look changes.
- **Say only what the code does.** A showcase script that says "no shadow" or "all green" must be checked against the
  values above every time they change.

## Showing the looks

- Start by saying where the idea comes from, then show examples.
- One scene, one look: name it, show it, say in a short phrase what changed.
- Put the original and the look side by side (a "monitor" with two tiles) so the viewer can compare without
  remembering the last scene.
- Show all ten at once, small, near the start and again at the end with a question.

## Adding a look of your own

Copy the entry nearest to what you want in `looks.json`, change the colours first, and render a still. Change the
cast filter last: most of a look is its palette, ground and edges. Keep the 21 keys; a missing key is a hole in a
component somewhere.

## What this cannot do

Styles that need new drawings or depth are out of reach of a filter: claymation, toy bricks, isometric, low-poly,
cinematic realism, stained glass. Say so instead of faking them.

# Editors, engines and image models

**None of this page has been tested by us.** It maps each look to effects those tools are known to have. Treat it as
a starting point, check one frame, and tell the user it is untested.

## Video editors and compositors

Put the effect on the layer with the characters where the project has layers; otherwise on an adjustment layer.

| look | the effect to look for |
|---|---|
| `pixel` | Mosaic / Pixelate, block 10 to 16 px; Posterize Time to 10 fps |
| `flat` | remove drop shadows and strokes; Posterize to 6 levels if you only have the flat file |
| `comic` | Posterize 5 levels; a black Stroke or Find Edges multiplied on top; halftone dots behind |
| `storybook` | Turbulent Displace (amount about 7, size about 30, evolve stepped); Posterize Time 8 fps; saturation 78 % |
| `hologram` | Tint to cyan `#35e6ff`; Glow; a scanline overlay (2 px in 6) moving down; opacity 88 % |
| `neon` | Saturation 150 %; Glow in `#00f0ff`; backdrop `#0d0221` |
| `blueprint` | Find Edges, inverted to white on `#0f4c81`; fills at low opacity |
| `thermal` | Black and white, then a gradient map: `#1a0073` → `#8c0080` → `#f2591a` → `#ffd900` → `#ffffb3` |
| `terminal` | Mosaic; Tint to green `#b6ffb0` on `#020a04`; scanline overlay; Posterize Time 10 fps |

Where the editor has no such effect, export the layer and use `platforms/ffmpeg.md`.

## Game engines and shaders

Use `platforms/pixels.md`: `heat`, `line` and the tints are single-pass fragment shaders; `pixel` is a snapped
texture lookup; `ink` is an outline pass; `wash` is a noise-driven UV offset.

## Image and video models (route C)

This gives up what the looks are for: the characters will drift between looks, and nothing is reproducible. Use it
only when there is no source to restyle. Describe the subject once, then add one line:

| look | add to the prompt |
|---|---|
| `paper` | paper cutout sticker style, thick white outline, soft drop shadow, dark navy grid background |
| `pixel` | 8-bit pixel art, large square pixels, limited palette, hard shadows, deep purple background |
| `flat` | flat vector illustration, no outlines, no shadows, cream background, muted teal and burnt orange |
| `comic` | comic book ink, bold black outlines, halftone dots, yellow background, red accents |
| `storybook` | hand-painted storybook, warm paper texture, soft uneven edges, muted warm colours |
| `hologram` | cyan hologram projection, single hue, scanlines, soft glow, near-black background |
| `neon` | cyberpunk neon, magenta and cyan glow, deep purple night background |
| `blueprint` | technical blueprint, white line drawing on blue, no fills, thin grid |
| `thermal` | thermal camera image, purple to red to yellow to white by heat |
| `terminal` | retro green phosphor terminal, blocky pixels, scanlines, black background |

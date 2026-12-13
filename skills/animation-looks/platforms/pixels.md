# Route A on any platform: the looks as pixel maths

Use this where there is no SVG filter: canvas 2D, WebGL or a shader, Node, Python, Swift, Kotlin, C#, a game
engine. `scripts/looks.js` is a working version with no dependency (plain JavaScript, ES module); port it line for
line, or call it as it is from a browser or Node. Its tests: `node --test scripts/looks.test.mjs`.

All of it works on **straight RGBA bytes** (0 to 255, alpha not premultiplied), on the layer that holds the
characters, over a transparent background. Composite that layer over the look's ground afterwards.

```js
import { applyCast, heldSeconds } from "./scripts/looks.js";
const look = looks.pixel;                                   // one entry of looks.json
const time = heldSeconds(seconds, look.castFps);             // step the clock first, then draw the cast at `time`
const image = context.getImageData(0, 0, width, height);     // the cast layer only
image.data.set(applyCast(image.data, width, height, look, { seed: 1 + Math.round(time * (look.castFps ?? 1)) % 3 }));
context.putImageData(image, 0, 0);
```

## Three things to settle before any filter

- **Straight alpha.** The formulas expect colour that is not multiplied by its alpha. WebGL, Unity and many image
  loaders hand over premultiplied pixels: divide colour by alpha first (skip pixels with alpha 0) and multiply back
  at the end.
- **sRGB values.** The numbers are for sRGB-encoded channels, the bytes in a PNG. An engine working in linear light
  (Unity and Godot by default) must convert to sRGB before the filter and back after, or every look shifts.
- **A glow in numbers.** `drop-shadow(0 0 Npx colour)` is a Gaussian blur with standard deviation N / 2 of the
  layer's alpha, filled with the colour and drawn under the layer.

## The five filters

| `cast` | per pixel | needs neighbours |
|---|---|---|
| `pixel` | every pixel of a `block` × `block` square takes the colour of the square's middle pixel; if that pixel's alpha is under half, the square is empty; alpha is 0 or 255 | yes (the block) |
| `ink` | fill: each channel cut into five bands at fifths of its range, giving 0, 64, 128, 191 or 255 (`min(4, floor(v × 5 / 256)) × 63.75`). Edge: grow the alpha by 7 px in every direction and paint the grown part in `colors.shadow` (`#111111` in the comic look) behind the fill | yes (7 px) |
| `wash` | take each pixel from up to 3.5 px away, the offset read from smooth noise (period about 30 px) that changes with `seed`; then saturation × 0.78. Any smooth noise will do: `looks.js` uses value noise, the SVG filter uses turbulence, and they look alike without matching pixel for pixel | yes (noise field) |
| `heat` | `v = (r + g + b) × 0.33 / 255`, then each channel reads a five-stop ramp at `v`: R `0.1 0.55 0.95 1 1`, G `0 0 0.35 0.85 1`, B `0.45 0.5 0.1 0 0.7` (linear between stops) | no |
| `line` | colour becomes white; `alpha = 1.6 × alpha − 0.63 × (r + g + b) / 255`, clamped to 0..1 | no |

`heat` and `line` are one-line fragment shaders. `pixel` in a shader: sample the texture at
`(floor(uv × size / block) + 0.5) × block / size`.

## The tints

`castTint` in `looks.json` is a CSS filter list. Apply it after the cast filter, left to right. Each function is a
3 × 3 colour matrix (W3C Filter Effects); `cssTint` in `looks.js` has them all. The two you need most:

- **hologram**: `grayscale(1) sepia(1) hue-rotate(140deg) saturate(3.5) brightness(1.15) opacity(0.88)`, then a
  10 px glow in `#35e6ff`.
- **terminal**: `grayscale(1) sepia(1) hue-rotate(65deg) saturate(5) brightness(0.95)`.

A shortcut that reads the same to the eye: take the luma, multiply by a tint colour (hologram about
`(0.25, 0.95, 1.05)`, terminal about `(0.35, 1.05, 0.35)`).

For the glow see the top of this page. Do any blend in RGB.

## The rest of a look

| part | how, on any platform |
|---|---|
| ground `grid` | lines 1 to 2 px in `colors.grid` every 60 to 90 px, drifting a few px a second |
| ground `blocks` | four to six large squares in `grid`, slow drift |
| ground `shapes` | two or three large flat circles a shade off the ground |
| ground `dots` | a dot every 20 to 30 px, plus rays from a point |
| ground `paper` | flat fill with faint noise |
| `round` | every corner radius × `round` |
| `edge` | every border `edge` px wide, scaled by frame width / 1080 |
| `drop: glow` | blurred shadow in `colors.shadow`, offset down |
| `drop: hard` | the same shape again, offset 6 px right and down, no blur |
| `drop: soft` | the glow at a third of its opacity |
| `hasScanlines` | a 2 px dark line (black at 32 %) every 6 px over the whole frame, moving down 24 px a second |
| `castFps` | `time = floor(seconds × castFps + 0.000001) / castFps` for everything on the cast (the small add keeps a frame that lands on a step from falling to the one before) |
| `hasSparks` | a short burst of 8 to 16 square particles when a number or stamp lands |

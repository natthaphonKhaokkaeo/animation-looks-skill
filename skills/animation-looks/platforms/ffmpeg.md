# Route B: a look on a finished video or image, with ffmpeg

For a file that is already rendered: a screen recording, an export from an editor, a clip from a phone. Needs only
`ffmpeg` (tested with 8.1). Works on macOS, Linux and Windows (run the script in Git Bash or WSL, or copy the filter
graph out of it into your own command).

```sh
sh scripts/apply-look.sh pixel in.mp4 out.mp4
```

```sh
sh scripts/apply-look.sh thermal frame.png frame-thermal.png
```

Looks: `pixel flat comic storybook hologram neon blueprint thermal terminal`. `paper` is the base, so there is
nothing to apply. Output is `.png`, `.jpg`, `.mp4`, `.mov` or `.mkv`. Audio is copied unchanged and the frame size stays as it came in. `BLOCK=16 sh scripts/apply-look.sh pixel ...` sets the mosaic block.

## What you get, and what you do not

A finished file has no layers, so the filter covers everything: characters, text and backdrop alike.

| look | what the graph does | differs from route A |
|---|---|---|
| `pixel` | area-average down by `BLOCK`, nearest-neighbour up, 10 frames a second | text is pixelated too; the palette is not swapped |
| `flat` | smooths, then six levels a channel | an approximation: gradients band, shadows in the source stay |
| `comic` | five levels a channel, multiplied by a black edge trace | the edge follows every contour, not only the cast; no halftone ground; a gradient backdrop breaks into flat bands |
| `storybook` | 8 frames a second, saturation 0.78, warmer mids, light grain | no wobbling edge |
| `hologram` | grey, tinted cyan, glow, screen lines | lines do not roll |
| `neon` | saturation 1.5, contrast 1.08, glow | the palette is not swapped to pink and cyan |
| `blueprint` | edge trace, thickened, mapped from blue to white | all fills go, not only ghosted |
| `thermal` | grey, then the heat curve | close to route A, not equal: the grey is weighted by luma and the curve is a spline |
| `terminal` | mosaic, 10 frames a second, grey, tinted green, screen lines | lines do not roll |

Tell the user this before you run it. If they need the look on the characters only, or the palette of the look, they
need route A, or a source with the characters on their own layer (then filter that layer and composite it back).

## Check the result

Pull one frame and look at it: `ffmpeg -ss 3 -i out.mp4 -frames:v 1 check.png`. Confirm text is still readable
(lower `BLOCK` if not) and that the duration and audio are unchanged: `ffprobe -show_entries format=duration out.mp4`.

## Notes for whoever edits the graphs

- Blend in RGB (`format=gbrp` first). A screen blend on YUV planes turns the picture purple.
- A frame-rate filter in front of a single image yields no frame; the script adds the pose rate for video only.
- `-c:a copy` keeps the audio as it is. Changing the frame rate does not change the duration.

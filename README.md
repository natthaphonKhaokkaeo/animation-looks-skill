# animation-looks

A skill for any AI assistant (and for people) with the settings of ten video looks (modes). It restyles a 2D
animation, or a finished video, using code only: the same characters, the same script, the same moves, another art style. No new
drawings and no image model.

Skill สำหรับ AI ทุกตัว (และคนอ่านเองได้) ที่รวมการตั้งค่าวิดีโอของแต่ละโหมด (look) 10 แบบ ใช้เปลี่ยนสไตล์ภาพของแอนิเมชัน 2D
ด้วยโค้ดล้วน ตัวละครเดิม บทเดิม ท่าเดิม ไม่ต้องวาดใหม่และไม่ใช้ AI สร้างภาพ

From the channel **Tomorrow's Playbook**: YouTube [@Tomorrow-Playbook](https://www.youtube.com/@Tomorrow-Playbook).

## The ten modes

| id | look | what it does |
|---|---|---|
| `paper` | Paper Cutout | the base look: sticker-edged puppets on a dark blue grid |
| `pixel` | Pixel Art | mosaic blocks, square corners, hard shadows, 10 poses a second |
| `flat` | Flat Vector | cream ground, flat shapes, no borders, no shadows |
| `comic` | Comic Book | black ink edge, five colour levels, halftone dots, tilted headline |
| `storybook` | Storybook | warm paper, an edge that wobbles like a hand-painted cel |
| `hologram` | Hologram | cyan tint, glow, rolling screen lines |
| `neon` | Cyberpunk Neon | deep purple, pink and cyan glow |
| `blueprint` | Blueprint | white lines on blue, fills fade to a ghost |
| `thermal` | Thermal Cam | brightness mapped to heat colours |
| `terminal` | Retro Terminal | green on black, in blocks, with screen lines |

## Three ways in

| You have | Use | You get |
|---|---|---|
| The source of the animation (React, Remotion, HTML/CSS/SVG, canvas, a game scene, any code that draws) | Route A: restyle at the source | The full look: palette, backdrop, edges, shadows, character filter, extras |
| Only a finished video or image | Route B: one ffmpeg command | The character treatment over the whole picture |
| Nothing yet, and an image or video model | Route C: a prompt line per look | Untested, and characters will drift between looks |

Route B in one line:

```bash
sh skills/animation-looks/scripts/apply-look.sh pixel in.mp4 out.mp4
```

## What is in the skill

| File | What it is |
|---|---|
| `SKILL.md` | Start here: pick the route, what a look is made of, how to apply and check it, the settings table, the rules |
| `looks.json` | Every setting of every look: 21 colours, backdrop, corners, border, shadow, character filter, tint, pose rate, extras |
| `filters.md` | The character filters for React and Remotion (JSX) |
| `platforms/css-svg.md` | The same for plain HTML, CSS and SVG |
| `platforms/pixels.md` | Every look as arithmetic on pixels, for canvas, shaders, Python, Swift, game engines, anything |
| `scripts/looks.js` | That arithmetic as working JavaScript with no dependency, and its tests |
| `platforms/ffmpeg.md`, `scripts/apply-look.sh` | A look on a finished file |
| `platforms/other-tools.md` | Video editors, engines and image models (not tested) |

What we tested: the JSX filters (our clip is rendered with them), `scripts/looks.js` (`node --test
skills/animation-looks/scripts/looks.test.mjs`), and every ffmpeg recipe on an image and on a short video with ffmpeg
8.1. The plain SVG page, the editor mapping and the prompts are not tested.

## Use it with any assistant

| Assistant | How |
|---|---|
| Claude Code | `cp -r animation-looks-skill/skills/animation-looks ~/.claude/skills/` (or into a project's `.claude/skills/`) |
| Assistants that read `AGENTS.md` (Codex, Cursor, Gemini CLI and others) | clone this repository into the project, or copy `skills/animation-looks/` in and add the paragraph from `AGENTS.md` to the project's own |
| A chat model with file upload (ChatGPT, Gemini, Claude and others) | attach `SKILL.md`, `looks.json` and the one platform file you need, then ask for a look by name |
| No assistant | read `SKILL.md`; it is written for people too |

```bash
git clone https://github.com/natthaphonKhaokkaeo/animation-looks-skill.git
```

Then ask for a look by name: "make this scene pixel art", "put the thermal look on this mp4", "show my character in
all ten looks".

## What it cannot do

Styles that need new drawings or depth (claymation, toy bricks, isometric, low-poly, cinematic realism, stained
glass) are out of reach of a filter. The skill says so instead of faking them.

## License

MIT. The burst effect the skill mentions is the separate MIT library
[pixelfx](https://github.com/patch-gg/pixelfx); it is not included here.

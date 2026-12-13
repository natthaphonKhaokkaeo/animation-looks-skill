# animation-looks

A Claude skill with the settings of ten video looks (modes). It restyles a 2D animation made with React, Remotion,
SVG or CSS using code only: the same characters, the same script, the same moves, another art style. No new
drawings and no image model.

Skill สำหรับ Claude ที่รวมการตั้งค่าวิดีโอของแต่ละโหมด (look) 10 แบบ ใช้เปลี่ยนสไตล์ภาพของแอนิเมชัน 2D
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

## What is in the skill

- `skills/animation-looks/SKILL.md`: how to apply a look, the settings table, and the rules that save a render.
- `skills/animation-looks/looks.json`: every setting of every mode (21 colours, ground, corners, border, shadow,
  cast filter, tint, pose rate, extras).
- `skills/animation-looks/filters.md`: the SVG filters for the characters (pixel, ink, wash, heat, line).

## Install

In Claude Code:

```bash
git clone https://github.com/natthaphonKhaokkaeo/animation-looks-skill.git
```

```bash
cp -r animation-looks-skill/skills/animation-looks ~/.claude/skills/
```

For one project only, copy the folder into that project's `.claude/skills/` instead. Without Claude Code, paste
`SKILL.md` at the top of a chat and attach the other two files.

Then ask for a look by name: "make this scene pixel art", "show my character in all ten looks".

## What it cannot do

Styles that need new drawings or depth (claymation, toy bricks, isometric, low-poly, cinematic realism, stained
glass) are out of reach of a filter. The skill says so instead of faking them.

## License

MIT. The burst effect the skill mentions is the separate MIT library
[pixelfx](https://github.com/patch-gg/pixelfx); it is not included here.

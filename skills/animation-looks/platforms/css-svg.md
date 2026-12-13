# Route A without a framework: plain HTML, CSS and SVG

The same filters as `filters.md`, with SVG attribute names instead of JSX. Works wherever CSS `filter: url(#id)` does:
browsers, web views, headless-browser renderers.

## 1. Tokens as CSS variables

Write one block per look from `looks.json` and switch looks by changing one attribute.

```css
[data-look="comic"] {
  --ground: #ffd60a; --ground-to: #ffb703; --ink: #111111; --accent: #d00000; --on-accent: #ffffff;
  --round: 0.35; --edge: 8px; --shadow-color: #111111;
}
.scene { background: linear-gradient(180deg, var(--ground), var(--ground-to)); color: var(--ink); }
.card  { border-radius: calc(24px * var(--round)); border: var(--edge) solid var(--panel-edge); }
.cast  { filter: url(#cast-ink); }               /* the url() first, any tint after it */
```

Take `--on-accent` and the other colours from `looks.json`; the values above show the shape only.

## 2. The filters, once per page

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <!-- pixel: block 10. For another block size change 10 → B, 4 → B/2 - B/10, 2 → B/5 -->
  <filter id="cast-pixel" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feFlood x="4" y="4" width="2" height="2"/>
    <feComposite width="10" height="10"/>
    <feTile result="samples"/>
    <feComposite in="SourceGraphic" in2="samples" operator="in"/>
    <feMorphology operator="dilate" radius="4"/>
    <feComponentTransfer><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  </filter>
  <filter id="cast-ink" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="fat"/>
    <feFlood flood-color="#111111"/>
    <feComposite in2="fat" operator="in" result="edge"/>
    <feComponentTransfer in="SourceGraphic" result="flat">
      <feFuncR type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
      <feFuncG type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
      <feFuncB type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
    </feComponentTransfer>
    <feMerge><feMergeNode in="edge"/><feMergeNode in="flat"/></feMerge>
  </filter>
  <filter id="cast-wash" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" result="wobble"/>
    <feColorMatrix in="wobble" type="saturate" values="0.78"/>
  </filter>
  <filter id="cast-heat" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.1 0.55 0.95 1 1"/>
      <feFuncG type="table" tableValues="0 0 0.35 0.85 1"/>
      <feFuncB type="table" tableValues="0.45 0.5 0.1 0 0.7"/>
    </feComponentTransfer>
  </filter>
  <filter id="cast-line" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.63 -0.63 -0.63 1.6 0"/>
  </filter>
</svg>
```

For the storybook wobble, change `seed` on the `feTurbulence` at each held pose (1, 2, 3, 1...) from script.

## 3. Extras in CSS

```css
.scanlines { position: absolute; inset: -24px 0 0; pointer-events: none;
  background: repeating-linear-gradient(180deg, #00000052 0 2px, transparent 2px 6px);
  animation: roll 1s linear infinite; }
@keyframes roll { to { transform: translateY(24px); } }
.stepped { animation-timing-function: steps(10, end); }   /* 10 poses a second on a 1 s loop */
```

If a renderer captures frames one by one, drive these from the frame time instead of CSS animations, so a frame
never depends on the wall clock.

Not tested by us in this plain form: the JSX form in `filters.md` is the one our clip renders with, and it produces
these same elements. Check one still in your target browser before a long render.

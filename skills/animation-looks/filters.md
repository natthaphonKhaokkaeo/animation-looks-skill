# The cast filters

**This is the React / Remotion (JSX) form.** For plain SVG see `platforms/css-svg.md`; for any other platform see `platforms/pixels.md`.

Define these once per frame inside a zero-size `<svg>` and point at them with `filter: url(#id)`.
They are written as JSX (React, Remotion). In plain SVG only two names change, to kebab-case:
`color-interpolation-filters` and `flood-color`. The rest stay camelCase in SVG too (`tableValues`, `baseFrequency`,
`numOctaves`, `xChannelSelector`, `yChannelSelector`); written any other way the filter does nothing and says nothing.

All sizes are in the character's own px, at the size it is drawn before any CSS `transform: scale()`.

## pixel (Pixel Art, Retro Terminal)

One sample in the middle of each block, spread over the block. `block` is 10 for a character about 550 px tall.
For a copy drawn much smaller (under about a third of that), use a second filter with `block` 40.

```jsx
const mosaic = (id, block) => <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
  <feFlood x={block / 2 - block / 10} y={block / 2 - block / 10} width={block / 5} height={block / 5} />
  <feComposite width={block} height={block} />
  <feTile result="samples" />
  <feComposite in="SourceGraphic" in2="samples" operator="in" />
  <feMorphology operator="dilate" radius={block / 2 - block / 10} />
  <feComponentTransfer><feFuncA type="discrete" tableValues="0 1" /></feComponentTransfer>
</filter>;
```

## ink (Comic Book)

A fat black edge behind the character and five levels per colour channel.

```jsx
<filter id="cast-ink" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="fat" />
  <feFlood floodColor="#111111" />
  <feComposite in2="fat" operator="in" result="edge" />
  <feComponentTransfer in="SourceGraphic" result="flat">
    <feFuncR type="discrete" tableValues="0 0.25 0.5 0.75 1" />
    <feFuncG type="discrete" tableValues="0 0.25 0.5 0.75 1" />
    <feFuncB type="discrete" tableValues="0 0.25 0.5 0.75 1" />
  </feComponentTransfer>
  <feMerge><feMergeNode in="edge" /><feMergeNode in="flat" /></feMerge>
</filter>
```

## wash (Storybook)

The edge wobbles and is redrawn from another noise field at each held pose, like a hand-painted cel.
`seed` cycles 1, 2, 3 with the pose: `1 + Math.round(heldSeconds * posesPerSecond) % 3`.

```jsx
<filter id="cast-wash" x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency={0.035} numOctaves={2} seed={seed} result="noise" />
  <feDisplacementMap in="SourceGraphic" in2="noise" scale={7} xChannelSelector="R" yChannelSelector="G" result="wobble" />
  <feColorMatrix in="wobble" type="saturate" values="0.78" />
</filter>
```

## heat (Thermal Cam)

Brightness becomes a heat colour: dark is purple, then red, orange, yellow, and the brightest is white.

```jsx
<filter id="cast-heat" colorInterpolationFilters="sRGB">
  <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
  <feComponentTransfer>
    <feFuncR type="table" tableValues="0.1 0.55 0.95 1 1" />
    <feFuncG type="table" tableValues="0 0 0.35 0.85 1" />
    <feFuncB type="table" tableValues="0.45 0.5 0.1 0 0.7" />
  </feComponentTransfer>
</filter>
```

## line (Blueprint)

Every pixel turns white and keeps only as much of itself as it was dark: ink lines stay, fills fade to a ghost.

```jsx
<filter id="cast-line" colorInterpolationFilters="sRGB">
  <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.63 -0.63 -0.63 1.6 0" />
</filter>
```

// The cast treatments of the ten looks as plain pixel maths, with no dependency.
// Every function takes straight (not premultiplied) RGBA bytes, the layout of a browser's ImageData and of most image
// libraries, and returns a new array. Run it on the layer that holds the characters, with a transparent background.
// Read this file as the reference when you port a look to another language: each function is one small loop.

const clamp = (value) => (value < 0 ? 0 : value > 255 ? 255 : value);
/** Five levels a channel, cut at fifths like SVG `feFuncX type="discrete"` with five values. */
const fiveLevels = (value) => Math.min(4, Math.floor(value / 255 * 5)) * 63.75;

/** Hold each pose for 1/n s: pass the returned time to the animation, and to the mouth as well. */
export const heldSeconds = (seconds, posesPerSecond) => (posesPerSecond ? Math.floor(seconds * posesPerSecond + 1e-6) / posesPerSecond : seconds);

/** One 3x3 colour matrix per CSS filter function (the W3C Filter Effects definitions). */
const MATRIX = {
  grayscale: (a) => { const k = 1 - Math.min(1, a); return [0.2126 + 0.7874 * k, 0.7152 - 0.7152 * k, 0.0722 - 0.0722 * k, 0.2126 - 0.2126 * k, 0.7152 + 0.2848 * k, 0.0722 - 0.0722 * k, 0.2126 - 0.2126 * k, 0.7152 - 0.7152 * k, 0.0722 + 0.9278 * k]; },
  sepia: (a) => { const k = 1 - Math.min(1, a); return [0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k, 0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k, 0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k]; },
  saturate: (a) => [0.213 + 0.787 * a, 0.715 - 0.715 * a, 0.072 - 0.072 * a, 0.213 - 0.213 * a, 0.715 + 0.285 * a, 0.072 - 0.072 * a, 0.213 - 0.213 * a, 0.715 - 0.715 * a, 0.072 + 0.928 * a],
  "hue-rotate": (degrees) => { const c = Math.cos(degrees * Math.PI / 180), s = Math.sin(degrees * Math.PI / 180); return [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072]; },
};

/**
 * Apply a CSS filter list such as "grayscale(1) sepia(1) hue-rotate(140deg) saturate(3.5)" to pixels.
 * Knows grayscale, sepia, saturate, hue-rotate, brightness, contrast and opacity. drop-shadow is skipped: it needs a
 * blur, so draw the glow as its own layer. An unknown function throws rather than being dropped in silence.
 */
export const cssTint = (rgba, tint) => {
  const out = Uint8ClampedArray.from(rgba);
  for (const [, name, raw] of (tint ?? "").matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
    if (name === "drop-shadow") continue;
    const amount = raw.trim().endsWith("%") ? parseFloat(raw) / 100 : parseFloat(raw);
    if (Number.isNaN(amount) || /(turn|rad|grad)\s*$/.test(raw)) throw new Error(`cssTint: cannot read "${name}(${raw})"; write a plain number, a percentage, or degrees`);
    for (let i = 0; i < out.length; i += 4) {
      const r = out[i], g = out[i + 1], b = out[i + 2];
      if (MATRIX[name]) { const m = MATRIX[name](amount); out[i] = clamp(m[0] * r + m[1] * g + m[2] * b); out[i + 1] = clamp(m[3] * r + m[4] * g + m[5] * b); out[i + 2] = clamp(m[6] * r + m[7] * g + m[8] * b); }
      else if (name === "brightness") { out[i] = clamp(r * amount); out[i + 1] = clamp(g * amount); out[i + 2] = clamp(b * amount); }
      else if (name === "contrast") { out[i] = clamp((r - 127.5) * amount + 127.5); out[i + 1] = clamp((g - 127.5) * amount + 127.5); out[i + 2] = clamp((b - 127.5) * amount + 127.5); }
      else if (name === "opacity") out[i + 3] = clamp(out[i + 3] * amount);
      else throw new Error(`cssTint: unknown filter function "${name}"`);
    }
  }
  return out;
};

/** pixel: one sample from the middle of each block, spread over the block. Alpha is all or nothing. */
export const mosaic = (rgba, width, height, block = 10) => {
  const out = new Uint8ClampedArray(rgba.length);
  for (let top = 0; top < height; top += block) for (let left = 0; left < width; left += block) {
    const sample = (Math.min(height - 1, top + (block >> 1)) * width + Math.min(width - 1, left + (block >> 1))) * 4;
    if (rgba[sample + 3] < 128) continue;
    for (let y = top; y < Math.min(height, top + block); y++) for (let x = left; x < Math.min(width, left + block); x++) {
      const i = (y * width + x) * 4; out[i] = rgba[sample]; out[i + 1] = rgba[sample + 1]; out[i + 2] = rgba[sample + 2]; out[i + 3] = 255;
    }
  }
  return out;
};

/** ink: a fat edge in one colour behind the shape, and five levels per colour channel. Leave `radius` px of room around the shape. */
export const ink = (rgba, width, height, radius = 7, edge = [17, 17, 17]) => {
  const out = new Uint8ClampedArray(rgba.length), reach = new Uint8Array(width * height);
  // Dilate the alpha with a square, in two passes (rows, then columns).
  const rows = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let best = 0; for (let k = Math.max(0, x - radius); k <= Math.min(width - 1, x + radius); k++) best = Math.max(best, rgba[(y * width + k) * 4 + 3]);
    rows[y * width + x] = best;
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let best = 0; for (let k = Math.max(0, y - radius); k <= Math.min(height - 1, y + radius); k++) best = Math.max(best, rows[k * width + x]);
    reach[y * width + x] = best;
  }
  for (let p = 0, i = 0; p < reach.length; p++, i += 4) {
    const alpha = rgba[i + 3] / 255, under = reach[p] / 255;
    if (reach[p] === 0) continue;
    // Fill over edge, composited premultiplied and turned back to straight colour.
    const cover = alpha + under * (1 - alpha);
    for (let c = 0; c < 3; c++) out[i + c] = clamp((fiveLevels(rgba[i + c]) * alpha + edge[c] * under * (1 - alpha)) / cover);
    out[i + 3] = clamp(cover * 255);
  }
  return out;
};

const noiseAt = (x, y, seed) => { const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
const smoothNoise = (x, y, seed) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const top = noiseAt(x0, y0, seed) * (1 - sx) + noiseAt(x0 + 1, y0, seed) * sx, bottom = noiseAt(x0, y0 + 1, seed) * (1 - sx) + noiseAt(x0 + 1, y0 + 1, seed) * sx;
  return top * (1 - sy) + bottom * sy;
};

/** wash: an approximation of the SVG filter (value noise in place of feTurbulence): the edge wobbles by a few px and the colour loses a fifth of its strength. Change `seed` (1, 2, 3...) at each held pose. */
export const wash = (rgba, width, height, seed = 1, reach = 7, frequency = 0.035) => {
  const out = new Uint8ClampedArray(rgba.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const fromX = Math.round(x + (smoothNoise(x * frequency, y * frequency, seed) - 0.5) * reach), fromY = Math.round(y + (smoothNoise(x * frequency, y * frequency, seed + 31) - 0.5) * reach);
    if (fromX < 0 || fromY < 0 || fromX >= width || fromY >= height) continue;
    const from = (fromY * width + fromX) * 4, to = (y * width + x) * 4; out.set(rgba.subarray(from, from + 4), to);
  }
  return cssTint(out, "saturate(0.78)");
};

const HEAT = [[0.1, 0.55, 0.95, 1, 1], [0, 0, 0.35, 0.85, 1], [0.45, 0.5, 0.1, 0, 0.7]];
const along = (stops, amount) => { const at = Math.min(0.9999, Math.max(0, amount)) * (stops.length - 1), low = Math.floor(at); return stops[low] + (stops[low + 1] - stops[low]) * (at - low); };

/** heat: brightness becomes a heat colour, from purple through red, orange and yellow to white. */
export const heat = (rgba) => {
  const out = Uint8ClampedArray.from(rgba);
  for (let i = 0; i < out.length; i += 4) { const level = (out[i] + out[i + 1] + out[i + 2]) * 0.33 / 255; for (let c = 0; c < 3; c++) out[i + c] = along(HEAT[c], level) * 255; }
  return out;
};

/** line: every pixel turns white and stays only as visible as it was dark, so ink lines stay and fills fade to a ghost. */
export const line = (rgba) => {
  const out = Uint8ClampedArray.from(rgba);
  for (let i = 0; i < out.length; i += 4) { const alpha = out[i + 3] / 255; out[i + 3] = clamp((-0.63 * (out[i] + out[i + 1] + out[i + 2]) / 255 + 1.6 * alpha) * 255); out[i] = out[i + 1] = out[i + 2] = 255; }
  return out;
};

/**
 * The whole cast treatment of one look: its filter, then its CSS tint.
 * `look` is one entry of looks.json. `seed` is for the wash (change it at each held pose), `block` for the mosaic.
 */
export const applyCast = (rgba, width, height, look, { seed = 1, block = 10 } = {}) => {
  const filtered = look.cast === "pixel" ? mosaic(rgba, width, height, block)
    : look.cast === "ink" ? ink(rgba, width, height, 7, [1, 3, 5].map((at) => parseInt((look.colors?.shadow ?? "#111111").slice(at, at + 2), 16)))
    : look.cast === "wash" ? wash(rgba, width, height, seed)
    : look.cast === "heat" ? heat(rgba)
    : look.cast === "line" ? line(rgba)
    : Uint8ClampedArray.from(rgba);
  return look.castTint ? cssTint(filtered, look.castTint) : filtered;
};

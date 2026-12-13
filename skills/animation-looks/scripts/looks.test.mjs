// node --test scripts/looks.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyCast, cssTint, heat, heldSeconds, ink, line, mosaic, wash } from "./looks.js";

const looks = JSON.parse(readFileSync(new URL("../looks.json", import.meta.url), "utf8"));
const SIZE = 40;
/** A red disc on a transparent square. */
const disc = () => { const out = new Uint8ClampedArray(SIZE * SIZE * 4); for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if ((x - 20) ** 2 + (y - 20) ** 2 < 100) out.set([200, 40, 40, 255], (y * SIZE + x) * 4); return out; };
const at = (pixels, x, y) => [...pixels.subarray((y * SIZE + x) * 4, (y * SIZE + x) * 4 + 4)];

test("no function changes the pixels it is given", () => {
  const source = disc(), copy = Uint8ClampedArray.from(source);
  for (const look of Object.values(looks)) applyCast(source, SIZE, SIZE, look);
  assert.deepEqual(source, copy);
});

test("every look in looks.json runs, and a look with no cast filter and no tint returns the same pixels", () => {
  for (const [id, look] of Object.entries(looks)) {
    const out = applyCast(disc(), SIZE, SIZE, look);
    assert.equal(out.length, SIZE * SIZE * 4, id);
    if (!look.cast && !look.castTint) assert.deepEqual(out, disc(), id);
  }
});

test("mosaic: every block is one colour, and alpha is all or nothing", () => {
  const out = mosaic(disc(), SIZE, SIZE, 10);
  for (let i = 3; i < out.length; i += 4) assert.ok(out[i] === 0 || out[i] === 255);
  assert.deepEqual(at(out, 20, 20), at(out, 29, 29));
  assert.deepEqual(at(out, 0, 0), [0, 0, 0, 0]);
});

test("ink: an edge in the edge colour appears outside the shape, and the fill has five levels a channel", () => {
  const out = ink(disc(), SIZE, SIZE, 4);
  assert.deepEqual(at(out, 20, 7), [17, 17, 17, 255], "3 px above the disc is edge");
  assert.deepEqual(at(out, 20, 20), [191, 0, 0, 255], "cut at fifths, as the SVG filter does");
  assert.deepEqual(at(out, 0, 0), [0, 0, 0, 0]);
});

test("wash: another seed gives another edge, the same seed the same edge", () => {
  assert.deepEqual(wash(disc(), SIZE, SIZE, 1), wash(disc(), SIZE, SIZE, 1));
  assert.notDeepEqual(wash(disc(), SIZE, SIZE, 1), wash(disc(), SIZE, SIZE, 2));
});

test("heat: black is purple, white is near white, alpha is kept", () => {
  const out = heat(Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 128]));
  assert.deepEqual([...out.subarray(0, 4)], [26, 0, 115, 255]);
  assert.ok(out[4] > 250 && out[5] > 240 && out[7] === 128);
});

test("line: a black pixel stays solid white, a white pixel all but disappears", () => {
  const out = line(Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 255]));
  assert.deepEqual([...out.subarray(0, 4)], [255, 255, 255, 255]);
  assert.ok(out[7] < 5);
});

test("cssTint: grayscale(1) makes the channels equal, opacity scales alpha, drop-shadow is skipped, an unknown function throws", () => {
  const gray = cssTint(Uint8ClampedArray.from([200, 40, 40, 255]), "grayscale(1) opacity(0.5) drop-shadow(0 0 10px #35e6ff)");
  assert.ok(Math.abs(gray[0] - gray[1]) <= 1 && Math.abs(gray[1] - gray[2]) <= 1); assert.equal(gray[3], 128);
  assert.throws(() => cssTint(Uint8ClampedArray.from([1, 2, 3, 255]), "blur(3px)"), /unknown filter function "blur"/);
  assert.deepEqual(cssTint(Uint8ClampedArray.from([100, 100, 100, 255]), "brightness(120%)"), cssTint(Uint8ClampedArray.from([100, 100, 100, 255]), "brightness(1.2)"));
  assert.throws(() => cssTint(Uint8ClampedArray.from([1, 2, 3, 255]), "hue-rotate(0.5turn)"), /cannot read/);
  assert.throws(() => cssTint(Uint8ClampedArray.from([1, 2, 3, 255]), "grayscale()"), /cannot read/);
  assert.deepEqual(cssTint(Uint8ClampedArray.from([1, 2, 3, 255]), undefined), Uint8ClampedArray.from([1, 2, 3, 255]));
});

test("the hologram tint turns a grey pixel cyan and the terminal tint turns it green", () => {
  const grey = Uint8ClampedArray.from([150, 150, 150, 255]);
  const cyan = cssTint(grey, looks.hologram.castTint), green = cssTint(grey, looks.terminal.castTint);
  assert.ok(cyan[2] > cyan[0] && cyan[1] > cyan[0], `cyan ${[...cyan]}`);
  assert.ok(green[1] > green[0] && green[1] > green[2], `green ${[...green]}`);
});

test("heldSeconds steps the clock at the pose rate and leaves it alone without one", () => {
  assert.equal(heldSeconds(0.37, 10), 0.3); assert.equal(heldSeconds(0.3, 10), 0.3); assert.equal(heldSeconds(0.37, undefined), 0.37);
});

test("ink: where the grown edge is half transparent, the colour is the edge colour and not a darkened one", () => {
  const soft = new Uint8ClampedArray(SIZE * SIZE * 4); soft.set([200, 40, 40, 128], (20 * SIZE + 20) * 4);
  assert.deepEqual(at(ink(soft, SIZE, SIZE, 2, [80, 80, 80]), 21, 20), [80, 80, 80, 128]);
});

test("applyCast: the ink edge takes the look's shadow colour", () => {
  const out = applyCast(disc(), SIZE, SIZE, { cast: "ink", colors: { shadow: "#204060" } });
  assert.deepEqual(at(out, 20, 7), [32, 64, 96, 255]);
});

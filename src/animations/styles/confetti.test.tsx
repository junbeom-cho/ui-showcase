import { fireEvent, screen } from "@testing-library/react";
import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./confetti";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

/** the calls of the latest frame, from its clearRect on */
const lastFrame = (calls: CanvasCall[]) =>
  calls.slice(calls.findLastIndex((c) => c.name === "clearRect"));

/** [x, y] of every piece in the latest frame (each piece sets its own transform; the last one resets it) */
const pieces = (calls: CanvasCall[]) =>
  named(lastFrame(calls), "setTransform")
    .slice(0, -1)
    .map((c) => [Number(c.args[4]), Number(c.args[5])]);

const meanY = (ps: number[][]) =>
  ps.reduce((sum, [, y = 0]) => sum + y, 0) / ps.length;

/** rings mark where a click landed */
const rings = (calls: CanvasCall[]) =>
  written(lastFrame(calls), "strokeStyle").filter((s) =>
    String(s).startsWith("rgba(60, 40, 110"),
  );

const celebrateButton = () =>
  screen.getByRole("button", { name: "한 번 더 축하하기" });

it("opens with a shower from both bottom corners, half as many pieces as a thumbnail", () => {
  const full = fake.mount(animation, { params: { count: 100 } });
  frames(1);
  const shower = pieces(full.main().calls);
  expect(shower.length).toBeGreaterThan(90);
  expect(shower.length).toBeLessThanOrEqual(100);
  // fired from both corners toward the middle: pieces on both halves of the stage
  expect(shower.some(([x = 0]) => x < 200)).toBe(true);
  expect(shower.some(([x = 0]) => x > 200)).toBe(true);
  full.view.unmount();

  const thumb = fake.mount(animation, { params: { count: 100 }, thumb: true });
  frames(1);
  expect(pieces(thumb.main().calls).length).toBeLessThanOrEqual(50);
});

it("paints the pieces in its paper colours and their shaded backs", () => {
  const scene = fake.mount(animation);
  frames(1);
  for (const colour of written(lastFrame(scene.main().calls), "fillStyle"))
    expect(String(colour)).toMatch(/^(#[0-9a-f]{6}|rgb\(\d+, \d+, \d+\))$/);
});

it("pulls pieces down harder with more gravity", () => {
  const light = fake.mount(animation, { params: { gravity: 0.2 } });
  const heavy = fake.mount(animation, { params: { gravity: 3 } });
  frames(40);
  expect(meanY(pieces(heavy.main().calls))).toBeGreaterThan(
    meanY(pieces(light.main().calls)) + 50,
  );
});

it("bursts where the stage is pressed and pops the card from its button", () => {
  const scene = fake.mount(animation, { params: { count: 60 } });
  frames(30);
  const stage = scene.view.container.firstElementChild;
  if (!stage) throw new Error("no stage");
  const before = pieces(scene.main().calls).length;

  pointer(stage, "pointerdown", { x: 120, y: 90 });
  frames(1);
  expect(rings(scene.main().calls)).toHaveLength(1);
  const [ring] = named(lastFrame(scene.main().calls), "arc");
  expect(ring?.args.slice(0, 2)).toEqual([120, 90]);
  expect(pieces(scene.main().calls).length).toBeGreaterThanOrEqual(before + 50);

  const card = celebrateButton().parentElement;
  expect(card?.style.transform).toBe("");
  fireEvent.click(celebrateButton());
  frames(10);
  expect(card?.style.transform).toMatch(/^scale\(1\.0\d+\)$/);
  frames(30); // the pop is over
  expect(card?.style.transform).toBe("");
});

it("leaves a press on its button to the button's own burst, with no ring where it landed", () => {
  const scene = fake.mount(animation);
  frames(1);
  pointer(celebrateButton(), "pointerdown", { x: 200, y: 150 });
  frames(1);
  expect(rings(scene.main().calls)).toEqual([]);
});

it("ignores presses while paused", () => {
  const scene = fake.mount(animation, { paused: true });
  frames(1);
  const stage = scene.view.container.firstElementChild;
  if (!stage) throw new Error("no stage");
  pointer(stage, "pointerdown", { x: 120, y: 90 });
  fireEvent.click(celebrateButton());
  scene.rerender({ paused: false });
  frames(1);
  expect(rings(scene.main().calls)).toEqual([]);
  expect(celebrateButton().parentElement?.style.transform).toBe("");
});

it("celebrates by itself when nobody clicks: the button at 2.6 s, a spot on the stage at 5.2 s", () => {
  const scene = fake.mount(animation);
  frames(165); // 2.64 s
  expect(celebrateButton().parentElement?.style.transform).toMatch(/^scale/);
  frames(160); // 5.2 s
  expect(rings(scene.main().calls)).toHaveLength(1);
});

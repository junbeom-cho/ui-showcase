import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./easing-curves";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 800, height: 480 });
});
afterEach(uninstallFakeCanvas);

const NAMES = [
  "linear",
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "back",
  "spring",
  "bounce",
];
const COLORS = [
  "#8a8f98",
  "#2f6fed",
  "#7b4dff",
  "#0f9d76",
  "#d97706",
  "#e0457b",
  "#e5484d",
  "#0891b2",
];

const texts = (calls: CanvasCall[]) =>
  named(calls, "fillText").map((c) => String(c.args[0]));

/** the latest time label under the clock hand, e.g. "0.60s" */
const clockLabel = (calls: CanvasCall[]) =>
  texts(calls).findLast((t) => /^\d+\.\d\ds$/.test(t));

/** x of each row's big ball: the last arc drawn in each easing colour (fill colour follows the arc) */
function ballXs(calls: CanvasCall[]) {
  const xs = new Map<string, number>();
  let lastArcX = 0;
  for (const c of calls) {
    if (c.name === "arc") lastArcX = Number(c.args[0]);
    if (c.name === "fillStyle=" && COLORS.includes(String(c.args[0])))
      xs.set(String(c.args[0]), lastArcX);
  }
  return COLORS.map((color) => xs.get(color) ?? NaN);
}

it("labels the eight easings and draws a strobe trail per row", () => {
  const scene = fake.mount(animation, { params: { strobe: 4 } });
  frames(20);
  const main = scene.main();
  main.clear();
  frames(1);
  for (const name of NAMES) expect(texts(main.calls)).toContain(name);
  // per row: the dot on the curve, `strobe` faint dots and the ball
  expect(named(main.calls, "arc")).toHaveLength(8 * (1 + 4 + 1));
  const faint = written(main.calls, "fillStyle").filter((f) =>
    String(f).endsWith("55"),
  );
  expect(faint).toHaveLength(8 * 4);
});

it("moves the clock hand with scene time and loops after the hold", () => {
  const scene = fake.mount(animation, { params: { duration: 1 } });
  frames(1);
  const main = scene.main();
  expect(clockLabel(main.calls)).toBe("0.02s");
  main.clear();
  frames(30); // 0.5 s in
  expect(clockLabel(main.calls)).toBe("0.50s");
  main.clear();
  frames(70); // past 1 s: resting at the end
  expect(clockLabel(main.calls)).toBe("1.00s");
  main.clear();
  frames(25); // past duration + hold: starts over
  expect(Number(clockLabel(main.calls)?.slice(0, -1))).toBeLessThan(0.2);
});

it("scrubs time with the pointer: every ball at the start on the left, at the finish on the right", () => {
  const scene = fake.mount(animation, { params: { duration: 2 } });
  frames(1);
  const main = scene.main();
  pointer(scene.canvas(), "pointermove", { x: 10, y: 100 });
  main.clear();
  frames(1);
  expect(clockLabel(main.calls)).toBe("0.00s");
  const start = ballXs(main.calls);
  expect(new Set(start).size).toBe(1); // all balls sit together at the start

  pointer(scene.canvas(), "pointermove", { x: 790, y: 100 });
  main.clear();
  frames(1);
  expect(clockLabel(main.calls)).toBe("2.00s");
  const end = ballXs(main.calls);
  // all arrive at the finish (spring is still a hair past it)
  for (const [i, x] of end.entries()) {
    expect(Math.abs(x - (end[0] ?? 0))).toBeLessThan(5);
    expect(x).toBeGreaterThan((start[i] ?? 0) + 400);
  }
});

it("halfway through, ease-in trails linear and ease-out leads it", () => {
  const scene = fake.mount(animation, { params: { duration: 2 } });
  frames(1);
  const main = scene.main();
  pointer(scene.canvas(), "pointermove", { x: 400, y: 100 }); // the middle of the scrub range
  main.clear();
  frames(1);
  const [linear = 0, , easeIn = 0, easeOut = 0] = ballXs(main.calls);
  expect(easeIn).toBeLessThan(linear);
  expect(easeOut).toBeGreaterThan(linear);
});

it("leaves out labels, curves and the clock hand as a thumbnail", () => {
  const scene = fake.mount(animation, { thumb: true, params: { strobe: 3 } });
  frames(1);
  const main = scene.main();
  expect(texts(main.calls)).toEqual([]);
  expect(named(main.calls, "arc")).toHaveLength(8 * (3 + 1));
  expect(named(main.calls, "setLineDash")).toEqual([]);
});

import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./flow-fields";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

/** each moveTo/lineTo pair is one particle's step: [x0, y0, x1, y1] */
function segments(calls: CanvasCall[]) {
  const out: number[][] = [];
  calls.forEach((c, i) => {
    const next = calls[i + 1];
    if (c.name === "moveTo" && next?.name === "lineTo")
      out.push([...c.args, ...next.args].map(Number));
  });
  return out;
}

/** how much the steps within `r` of (x, y) point away from it, 0 = all tangential, 1 = all radial */
function radialness(segs: number[][], x: number, y: number, r: number) {
  const near = segs.filter(
    ([x0 = 0, y0 = 0]) => Math.hypot(x0 - x, y0 - y) < r,
  );
  const sum = near.reduce((acc, [x0 = 0, y0 = 0, x1 = 0, y1 = 0]) => {
    const [dx, dy, rx, ry] = [x1 - x0, y1 - y0, x0 - x, y0 - y];
    return (
      acc +
      Math.abs(dx * rx + dy * ry) / (Math.hypot(dx, dy) * Math.hypot(rx, ry))
    );
  }, 0);
  return { count: near.length, mean: sum / near.length };
}

it("strokes one short step per particle each frame in its direction colours", () => {
  const scene = fake.mount(animation, { params: { count: 800 } });
  frames(1);
  const main = scene.main();
  main.clear();
  frames(1);
  // a few particles respawn instead of stepping, the rest leave a segment
  const steps = segments(main.calls);
  expect(steps.length).toBeGreaterThan(700);
  expect(steps.length).toBeLessThanOrEqual(800);
  for (const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] of steps)
    expect(Math.hypot(x1 - x0, y1 - y0)).toBeLessThan(3);
  expect(new Set(written(main.calls, "strokeStyle"))).toEqual(
    new Set(["#ffd27f", "#ff9a6b", "#ff5e7e", "#c36bff", "#6c8cff", "#4fd9d2"]),
  );
  expect(written(main.calls, "globalAlpha")).toContain(0.22);
});

it("draws a quarter of the particles as a thumbnail", () => {
  const thumb = fake.mount(animation, { params: { count: 800 }, thumb: true });
  frames(1);
  thumb.main().clear();
  frames(1);
  const steps = segments(thumb.main().calls).length;
  expect(steps).toBeGreaterThan(150);
  expect(steps).toBeLessThanOrEqual(200);
});

it("fades older strokes faster when the trail slider is short", () => {
  const short = fake.mount(animation, { params: { count: 200, trail: 0.1 } });
  const long = fake.mount(animation, { params: { count: 200, trail: 0.95 } });
  frames(1);
  short.main().clear();
  long.main().clear();
  frames(1);
  const fade = (calls: CanvasCall[]) =>
    Number(written(calls, "globalAlpha")[0]);
  expect(fade(short.main().calls)).toBeGreaterThan(fade(long.main().calls) * 3);
});

it("whirls the flow around the pointer", () => {
  const still = fake.mount(animation, { params: { count: 3000 } });
  const swirl = fake.mount(animation, { params: { count: 3000 } });
  frames(1);
  pointer(swirl.canvas(), "pointermove", { x: 200, y: 150 });
  frames(10);
  still.main().clear();
  swirl.main().clear();
  frames(1);
  const calm = radialness(segments(still.main().calls), 200, 150, 30);
  const whirl = radialness(segments(swirl.main().calls), 200, 150, 30);
  expect(whirl.count).toBeGreaterThan(20);
  expect(whirl.mean).toBeLessThan(0.45);
  expect(calm.mean).toBeGreaterThan(whirl.mean + 0.1);
});

it("regrows the whole field at once when a slider moves while paused", () => {
  const scene = fake.mount(animation, { params: { count: 300 }, paused: true });
  frames(1);
  const main = scene.main();
  main.clear();
  scene.rerender({ params: { flowSize: 2 } });
  frames(1);
  // a fresh background, then dozens of warm-up steps drawn in one go
  expect(named(main.calls, "fillRect")[0]?.args).toEqual([0, 0, 400, 300]);
  expect(named(main.calls, "stroke").length).toBeGreaterThanOrEqual(30 * 6);
});

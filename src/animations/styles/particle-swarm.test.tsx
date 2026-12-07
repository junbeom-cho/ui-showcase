import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./particle-swarm";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

/** the particles of the last frame: the small squares drawn after the full-stage wash */
function dots(calls: CanvasCall[]) {
  const rects = named(calls, "fillRect");
  const lastWash = rects.findLastIndex((c) => c.args[2] === 400);
  return rects.slice(lastWash + 1).map((c) => c.args.map(Number));
}

const meanDistance = (points: number[][], x: number, y: number) =>
  points.reduce(
    (sum, [px = 0, py = 0]) => sum + Math.hypot(px - x, py - y),
    0,
  ) / points.length;

it("draws one dot per particle, smaller and fewer as a thumbnail", () => {
  const full = fake.mount(animation, { params: { count: 500 } });
  const thumb = fake.mount(animation, { params: { count: 500 }, thumb: true });
  frames(1);
  const big = dots(full.main().calls);
  const small = dots(thumb.main().calls);
  expect(big).toHaveLength(500);
  expect(small).toHaveLength(150);
  expect(new Set(big.map((d) => d[2]))).toEqual(new Set([1.8]));
  expect(new Set(small.map((d) => d[2]))).toEqual(new Set([1.2]));
});

it("colours the dots from its six speed colours and washes the trail by the slider", () => {
  const scene = fake.mount(animation, { params: { count: 300, trail: 0.5 } });
  frames(2);
  const fills = written(scene.main().calls, "fillStyle");
  expect(fills).toContain("rgba(6, 7, 15, 0.5)");
  const colours = fills.filter((f) => String(f).startsWith("#"));
  expect(new Set(colours)).toEqual(
    new Set([
      "#06070f",
      "#3ab7ff",
      "#5f8bff",
      "#9a6bff",
      "#e15cff",
      "#ff6fa8",
      "#ffb86b",
    ]),
  );
});

it("gathers around the pointer and scatters while it is pressed", () => {
  const follow = fake.mount(animation, { params: { count: 400 } });
  const scatter = fake.mount(animation, { params: { count: 400 } });
  frames(1);
  pointer(follow.canvas(), "pointermove", { x: 100, y: 100 });
  pointer(scatter.canvas(), "pointerdown", { x: 100, y: 100 });
  follow.main().clear();
  scatter.main().clear();
  frames(90);
  const near = meanDistance(dots(follow.main().calls), 100, 100);
  const far = meanDistance(dots(scatter.main().calls), 100, 100);
  expect(near).toBeLessThan(60);
  expect(far).toBeGreaterThan(near * 2);
});

it("keeps every dot inside the stage while it wanders", () => {
  const scene = fake.mount(animation, { params: { count: 400 } });
  frames(120);
  for (const [x = 0, y = 0] of dots(scene.main().calls)) {
    expect(x).toBeGreaterThanOrEqual(-50);
    expect(x).toBeLessThanOrEqual(450);
    expect(y).toBeGreaterThanOrEqual(-50);
    expect(y).toBeLessThanOrEqual(350);
  }
});

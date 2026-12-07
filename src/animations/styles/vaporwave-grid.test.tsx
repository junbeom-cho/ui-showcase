import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./vaporwave-grid";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

type Scene = ReturnType<typeof fake.mount>;

/** runs one more frame of every scene, keeping only what that frame drew */
function nextFrame(...scenes: Scene[]) {
  for (const scene of scenes) scene.main().clear();
  frames(1);
}

/** the calls since the last clear (callers keep them to one frame) */
const lastFrame = (calls: CanvasCall[]) => calls;

const stars = (calls: CanvasCall[]) =>
  named(lastFrame(calls), "fillRect").filter(
    (c) => c.args[2] === c.args[3] && (c.args[2] === 1 || c.args[2] === 2),
  );

/** grid lines: horizontal rows span the whole width, columns run down to the bottom edge */
function grid(calls: CanvasCall[]) {
  const frame = lastFrame(calls);
  const lines = frame.flatMap((c, i) => {
    const to = frame[i + 1];
    return c.name === "moveTo" && to?.name === "lineTo"
      ? [[...c.args, ...to.args].map(Number)]
      : [];
  });
  return {
    rows: lines.filter(([x0, , x1]) => x0 === 0 && x1 === 400),
    columns: lines.filter(([, , , y1]) => y1 === 300),
  };
}

it("puts the horizon where the slider says, with the sky above it", () => {
  const low = fake.mount(animation, { params: { horizon: 0.7 } });
  const high = fake.mount(animation, { params: { horizon: 0.4 } });
  frames(1);
  const sky = (calls: CanvasCall[]) =>
    named(lastFrame(calls), "fillRect")[0]?.args;
  expect(sky(low.main().calls)).toEqual([0, 0, 400, 211]);
  expect(sky(high.main().calls)).toEqual([0, 0, 400, 121]);
  // the bright horizon line sits on it
  expect(low.main().calls).toContainEqual({
    name: "fillRect",
    args: [0, 209.25, 400, 1.5],
  });
  // every grid row lies on the floor below the horizon
  for (const [, y] of grid(low.main().calls).rows)
    expect(y).toBeGreaterThan(210);
});

it("twinkles 90 stars, 35 as a thumbnail, and skips the glow passes there", () => {
  const full = fake.mount(animation);
  const thumb = fake.mount(animation, { thumb: true });
  frames(1);
  expect(stars(full.main().calls)).toHaveLength(90);
  expect(stars(thumb.main().calls)).toHaveLength(35);
  expect(written(lastFrame(full.main().calls), "lineWidth")).toContain(4);
  expect(written(lastFrame(thumb.main().calls), "lineWidth")).not.toContain(4);
});

it("draws more floor lines for a denser grid, and they roll toward the viewer", () => {
  const sparse = fake.mount(animation, { params: { density: 0.5 } });
  const dense = fake.mount(animation, { params: { density: 2 } });
  frames(1);
  const a = grid(sparse.main().calls);
  const b = grid(dense.main().calls);
  expect(b.rows.length).toBeGreaterThan(a.rows.length * 2);
  expect(b.columns.length).toBeGreaterThan(a.columns.length * 2);

  // follow the row closest to y = 250: one frame later it sits a little lower (closer)
  const ys = (calls: CanvasCall[]) => grid(calls).rows.map(([, y = 0]) => y);
  const [row = 0] = ys(dense.main().calls).sort(
    (p, q) => Math.abs(p - 250) - Math.abs(q - 250),
  );
  nextFrame(dense);
  expect(ys(dense.main().calls).some((y) => y > row && y < row + 5)).toBe(true);
});

it("steers the camera toward the pointer, sliding the floor columns and the mountains", () => {
  const still = fake.mount(animation);
  const steered = fake.mount(animation);
  frames(1);
  pointer(steered.canvas(), "pointermove", { x: 400, y: 150 });
  frames(60);
  nextFrame(still, steered);
  const bottoms = (calls: CanvasCall[]) =>
    grid(calls)
      .columns.map(([, , x1 = 0]) => x1)
      .sort((p, q) => p - q);
  expect(bottoms(steered.main().calls)).not.toEqual(
    bottoms(still.main().calls),
  );
  // the camera moved right, so the mountains slide left
  const mountains = (calls: CanvasCall[]) =>
    Number(named(calls, "translate")[0]?.args[0]);
  expect(mountains(steered.main().calls)).toBeLessThan(
    mountains(still.main().calls) - 2,
  );
});

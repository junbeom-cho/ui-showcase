import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./paper-cutout";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

type Scene = ReturnType<typeof fake.mount>;
function nextFrame(...scenes: Scene[]) {
  for (const scene of scenes) scene.main().clear();
  frames(1);
}

/** the paper sheets: the drawImage calls after the sun, rays and three clouds */
const sheets = (calls: CanvasCall[]) => named(calls, "drawImage").slice(6);

it("stacks the sky, a sun, three clouds and the chosen number of paper sheets", () => {
  const three = fake.mount(animation, { params: { layers: 3 } });
  const seven = fake.mount(animation, { params: { layers: 7 } });
  frames(1);
  expect(named(three.main().calls, "drawImage")[0]?.args.slice(1)).toEqual([
    0, 0, 400, 300,
  ]);
  expect(sheets(three.main().calls)).toHaveLength(3);
  expect(sheets(seven.main().calls)).toHaveLength(7);
});

it("sails a boat on the sea sheet and flies two birds", () => {
  const scene = fake.mount(animation, { params: { layers: 3 } });
  frames(1);
  const main = scene.main().calls;
  // hull, sails and mast
  expect(written(main, "fillStyle")).toEqual(
    expect.arrayContaining(["#6e3b3f", "#f6dcbc", "#fff4e4", "#b9534b"]),
  );
  // each bird is two wings of two curves
  expect(named(main, "quadraticCurveTo")).toHaveLength(8);
});

it("casts soft shadows only when the shadow slider is above zero", () => {
  const flat = fake.mount(animation, { params: { shadow: 0 } });
  frames(1);
  const flatShadows = fake.all().flatMap((r) => written(r.calls, "shadowBlur"));
  expect(flatShadows.every((b) => b === 0)).toBe(true);
  flat.view.unmount();

  fake.mount(animation, { params: { shadow: 2 } });
  frames(1);
  const deep = fake.all().flatMap((r) => written(r.calls, "shadowBlur"));
  expect(Math.max(...deep.map(Number))).toBeGreaterThan(10);
});

it("moves the near sheets more than the far ones when the pointer moves (parallax)", () => {
  const still = fake.mount(animation, { params: { layers: 7 } });
  const moved = fake.mount(animation, { params: { layers: 7 } });
  frames(1);
  pointer(moved.canvas(), "pointermove", { x: 400, y: 300 });
  frames(90);
  nextFrame(still, moved);
  const shift = sheets(moved.main().calls).map(
    (c, i) =>
      Number(c.args[1]) - Number(sheets(still.main().calls)[i]?.args[1]),
  );
  // pointer to the right: every sheet slides left, the front one the furthest
  for (const dx of shift) expect(dx).toBeLessThan(0);
  const [far = 0] = shift;
  const near = shift.at(-1) ?? 0;
  expect(near).toBeLessThan(far * 3);
});

it("rebuilds its paper only when the size or a slider changes", () => {
  const scene = fake.mount(animation);
  frames(1);
  const built = fake.all().length;
  frames(30);
  expect(fake.all()).toHaveLength(built);
  scene.rerender({ params: { layers: 4 } });
  frames(1);
  expect(fake.all().length).toBeGreaterThan(built);
});

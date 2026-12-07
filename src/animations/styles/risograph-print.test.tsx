import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./risograph-print";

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

/** where each of the three plates lands: its translate on the stage, relative to the centre */
const offsets = (calls: CanvasCall[]) =>
  named(calls, "translate").map((c) => [
    Number(c.args[0]) - 200,
    Number(c.args[1]) - 150,
  ]);

const INKS = ["#ffe800", "#ff48b0", "#0078bf"];

/** the three plate canvases of the scene mounted last: stage-sized offscreen canvases painted in ink */
const plates = () =>
  fake
    .all()
    .filter(
      (r) =>
        r.canvas.width === 400 &&
        written(r.calls, "fillStyle").some((f) => INKS.includes(String(f))),
    )
    .slice(-3);

it("prints three ink plates multiplied over the paper", () => {
  const scene = fake.mount(animation);
  frames(1);
  const main = scene.main().calls;
  expect(named(main, "fillRect")[0]?.args).toEqual([0, 0, 400, 300]);
  expect(written(main, "fillStyle")[0]).toBe("#f4efe4");
  expect(named(main, "translate")).toHaveLength(3);
  expect(written(main, "globalCompositeOperation")).toContain("multiply");
  // one plate per ink, and the blue plate carries the big type
  const inks = plates().map((p) =>
    written(p.calls, "fillStyle").find((f) => String(f).startsWith("#")),
  );
  expect(inks).toEqual(["#ffe800", "#ff48b0", "#0078bf"]);
  const blueText = named(plates()[2]?.calls ?? [], "fillText").map(
    (c) => c.args[0],
  );
  expect(blueText).toEqual(["RISO", "RISOGRAPH · 3 SPOT COLORS · NO.03"]);
});

it("lines the plates up exactly without misregistration and spreads them with it", () => {
  const exact = fake.mount(animation, { params: { misregistration: 0 } });
  const loose = fake.mount(animation, { params: { misregistration: 12 } });
  frames(1);
  for (const [x, y] of offsets(exact.main().calls)) {
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
  }
  const spread = offsets(loose.main().calls).map(([x = 0, y = 0]) =>
    Math.hypot(x, y),
  );
  for (const d of spread) expect(d).toBeGreaterThan(2);
});

it("pulls the outer plates apart toward the pointer", () => {
  const still = fake.mount(animation, { params: { misregistration: 0 } });
  const pulled = fake.mount(animation, { params: { misregistration: 0 } });
  frames(1);
  pointer(pulled.canvas(), "pointermove", { x: 400, y: 150 });
  frames(60);
  nextFrame(still, pulled);
  const [yellow = [], pink = [], blue = []] = offsets(pulled.main().calls);
  // pointer on the right edge: the blue plate shifts right, yellow left, pink (the middle) stays
  expect(blue[0]).toBeGreaterThan(2);
  expect(yellow[0]).toBeLessThan(-2);
  expect(pink[0]).toBeCloseTo(0);
  for (const [x = 1, y = 1] of offsets(still.main().calls))
    expect(Math.hypot(x, y)).toBeCloseTo(0);
});

it("knocks more ink out and lays on more paper tooth with more grain", () => {
  const smooth = fake.mount(animation, { params: { grain: 0 } });
  frames(1);
  expect(written(smooth.main().calls, "globalAlpha")).toContain(0.15);
  smooth.view.unmount();
  const rough = fake.mount(animation, { params: { grain: 1 } });
  frames(1);
  expect(written(rough.main().calls, "globalAlpha")).toContain(0.75);
  const plate = plates()[0]?.calls ?? [];
  expect(written(plate, "globalAlpha")).toEqual(
    expect.arrayContaining([1, 0.55]),
  );
});

it("drops the small print and shrinks the misregistration as a thumbnail", () => {
  const full = fake.mount(animation, { params: { misregistration: 10 } });
  frames(1);
  const thumb = fake.mount(animation, {
    thumb: true,
    params: { misregistration: 10 },
  });
  frames(1);
  const blueText = named(plates()[2]?.calls ?? [], "fillText").map(
    (c) => c.args[0],
  );
  expect(blueText).toEqual(["RISO"]);
  // compare the very first frame of each: same scene time, 0.6 × the offsets
  const first = (s: Scene) => offsets(s.main().calls).slice(0, 3);
  for (const [i, [x = 0, y = 0]] of first(thumb).entries()) {
    const [fx = 0, fy = 0] = first(full)[i] ?? [];
    expect(x).toBeCloseTo(fx * 0.6);
    expect(y).toBeCloseTo(fy * 0.6);
  }
});

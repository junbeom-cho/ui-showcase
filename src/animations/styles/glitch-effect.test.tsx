import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./glitch-effect";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

type Scene = ReturnType<typeof fake.mount>;
function nextFrame(scene: Scene) {
  scene.main().clear();
  frames(1);
  return scene.main().calls;
}

const texts = (calls: CanvasCall[]) =>
  named(calls, "fillText").map((c) => String(c.args[0]));

/** a clean frame draws the picture and its REC overlay straight onto the stage; a glitched one tears copies */
const glitched = (calls: CanvasCall[]) => !texts(calls).includes("REC");

it("paints the test card once into a clean base picture", () => {
  fake.mount(animation);
  frames(1);
  const base = fake.all().find((r) => texts(r.calls).includes("GLITCH"));
  expect(texts(base?.calls ?? [])).toEqual([
    "GLITCH",
    "ERR_0x3F  //  SIGNAL INTERRUPTED",
    "CH 03  AUTO",
  ]);
  // seven colour bars over seven PLUGE bars
  expect(written(base?.calls ?? [], "fillStyle")).toEqual(
    expect.arrayContaining([
      "#c0c0c0",
      "#c0c000",
      "#00c0c0",
      "#00c000",
      "#c000c0",
      "#c00000",
      "#0000c0",
    ]),
  );
  frames(30);
  expect(named(base?.calls ?? [], "fillText")).toHaveLength(3);
});

it("opens with a burst: red and cyan copies added slightly apart, then torn slices", () => {
  const scene = fake.mount(animation);
  frames(1);
  const main = scene.main().calls;
  expect(glitched(main)).toBe(true);
  const [red, cyan] = named(main, "drawImage");
  expect(Number(red?.args[1])).toBeGreaterThan(0);
  expect(Number(cyan?.args[1])).toBeLessThan(0);
  expect(written(main, "globalCompositeOperation")).toContain("lighter");
  const tinted = fake
    .all()
    .filter((r) =>
      written(r.calls, "fillStyle").some(
        (f) => f === "#ff0000" || f === "#00ffff",
      ),
    );
  expect(tinted).toHaveLength(2);
});

it("shows the clean picture with a running timecode between bursts", () => {
  const scene = fake.mount(animation, { params: { frequency: 0 } });
  frames(64); // just past 1 s, after the opening burst
  const calls = nextFrame(scene);
  expect(glitched(calls)).toBe(false);
  expect(texts(calls)).toContain("00:00:01:01");
});

it("never splits the colours with zero intensity", () => {
  const scene = fake.mount(animation, { params: { intensity: 0 } });
  frames(1);
  expect(glitched(scene.main().calls)).toBe(false);
});

it("glitches more often with a higher frequency", () => {
  const share = (frequency: number) => {
    const scene = fake.mount(animation, { params: { frequency } });
    let hits = 0;
    frames(30);
    for (let i = 0; i < 300; i++) if (glitched(nextFrame(scene))) hits++;
    scene.view.unmount();
    return hits;
  };
  const rare = share(0);
  expect(rare).toBe(0);
  expect(share(1)).toBeGreaterThan(30);
});

it("stays glitched while the stage is pressed", () => {
  const scene = fake.mount(animation, { params: { frequency: 0 } });
  frames(60);
  pointer(scene.canvas(), "pointerdown", { x: 50, y: 50 });
  for (let i = 0; i < 20; i++) expect(glitched(nextFrame(scene))).toBe(true);
  pointer(scene.canvas(), "pointerup");
  expect(glitched(nextFrame(scene))).toBe(false);
});

it("skips the static as a thumbnail", () => {
  const full = fake.mount(animation);
  const thumb = fake.mount(animation, { thumb: true });
  frames(1);
  expect(written(full.main().calls, "globalCompositeOperation")).toContain(
    "screen",
  );
  expect(written(thumb.main().calls, "globalCompositeOperation")).not.toContain(
    "screen",
  );
});

import {
  fingerprint,
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./bauhaus-shapes";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

/** the calls of the latest frame: from its last full-stage paper fill on */
function lastFrame(calls: CanvasCall[]) {
  const start = calls.findLastIndex(
    (c) => c.name === "fillRect" && c.args[2] === 400 && c.args[3] === 300,
  );
  return calls.slice(start);
}

const tileCentres = (calls: CanvasCall[]) =>
  named(lastFrame(calls), "translate").map((c) => c.args.map(Number));

/** the calls drawing the tile at (x, y), up to the next tile */
function tile(calls: CanvasCall[], x: number, y: number) {
  const frame = lastFrame(calls);
  const at = frame.findIndex(
    (c) => c.name === "translate" && c.args[0] === x && c.args[1] === y,
  );
  const end = frame.findIndex((c, i) => i > at && c.name === "translate");
  return frame.slice(at, end === -1 ? undefined : end);
}

it("fills the short side with the chosen number of square tiles", () => {
  const five = fake.mount(animation, { params: { cells: 5 } });
  const three = fake.mount(animation, { params: { cells: 3 } });
  frames(1);
  // 60 px tiles: 7 × 5, centred so the overhang is split evenly
  const centres = tileCentres(five.main().calls);
  expect(centres).toHaveLength(35);
  expect(centres[0]).toEqual([20, 30]);
  expect(centres.at(-1)).toEqual([380, 270]);
  // 100 px tiles: 4 × 3
  expect(tileCentres(three.main().calls)).toHaveLength(12);
});

it("stays still until the first wave, then sets tiles in motion", () => {
  const scene = fake.mount(animation, { params: { interval: 2 } });
  frames(10);
  const main = scene.main();
  const early = fingerprint(lastFrame(main.calls));
  frames(20); // still before 0.8 s
  expect(fingerprint(lastFrame(main.calls))).toBe(early);
  main.clear();
  frames(70); // the first wave reaches some tiles
  const moving = lastFrame(main.calls);
  expect(fingerprint(moving)).not.toBe(early);
  const turnsFlipsOrIrises =
    named(moving, "clip").length +
    named(moving, "scale").filter((c) => c.args[0] !== 1 && c.args[0] !== -1)
      .length;
  expect(turnsFlipsOrIrises).toBeGreaterThan(0);
});

it("turns the tile the pointer passes over and swaps the one it presses", () => {
  const scene = fake.mount(animation, { params: { cells: 5 } });
  frames(1);
  const main = scene.main();
  // the tile in column 3, row 2 is centred on (200, 150)
  pointer(scene.canvas(), "pointermove", { x: 210, y: 150 });
  frames(10);
  const turning = tile(main.calls, 200, 150);
  // a moving tile is drawn last, lifted (shrunk) while it turns
  expect(tileCentres(main.calls).at(-1)).toEqual([200, 150]);
  const [lift] = named(turning, "scale");
  expect(Number(lift?.args[0])).toBeLessThan(1);
  expect(Number(lift?.args[0])).toBeGreaterThan(0.6);

  frames(30); // the turn has finished
  pointer(scene.canvas(), "pointerdown", { x: 210, y: 150 });
  frames(10);
  expect(named(tile(main.calls, 200, 150), "clip")).toHaveLength(2);
});

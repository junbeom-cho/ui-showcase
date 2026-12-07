import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
} from "@/test/fake-canvas";
import { animation } from "./pixel-art";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

const PALETTE = [
  "#0b0a1f",
  "#1f2150",
  "#3b3f86",
  "#7452a0",
  "#e0697c",
  "#f7a75c",
  "#ffe9a8",
  "#3f86dd",
  "#86c3f2",
  "#f6f7fb",
  "#6d7fb8",
  "#35597a",
  "#234a3b",
  "#4c9a3c",
  "#7a4a2e",
  "#e3473b",
];
const RED = "#e3473b"; // only the runner's cap and shirt use it

type Picture = {
  width: number;
  height: number;
  at: (x: number, y: number) => string;
};

const isPicture = (
  v: unknown,
): v is { width: number; height: number; data: Uint8ClampedArray } =>
  typeof v === "object" &&
  v !== null &&
  "data" in v &&
  v.data instanceof Uint8ClampedArray;

/** the latest low-resolution frame the scene put into its pixel buffer, as hex colours */
function picture(): Picture {
  const put = fake
    .all()
    .flatMap((r) => named(r.calls, "putImageData"))
    .at(-1);
  const image = put?.args[0];
  if (!isPicture(image)) throw new Error("no pixels were put");
  const hex = (n: number | undefined) => (n ?? 0).toString(16).padStart(2, "0");
  return {
    width: image.width,
    height: image.height,
    at: (x, y) => {
      const i = (y * image.width + x) * 4;
      return `#${hex(image.data[i])}${hex(image.data[i + 1])}${hex(image.data[i + 2])}`;
    },
  };
}

function count(p: Picture, colour: string) {
  let n = 0;
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) if (p.at(x, y) === colour) n++;
  return n;
}

/** the runner's highest red pixel row */
function runnerTop(p: Picture) {
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) if (p.at(x, y) === RED) return y;
  return p.height;
}

it("paints a small picture from the 16-colour palette and scales it up without smoothing", () => {
  const scene = fake.mount(animation, { params: { pixelSize: 6 } });
  frames(1);
  const p = picture();
  expect([p.width, p.height]).toEqual([67, 50]);
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) expect(PALETTE).toContain(p.at(x, y));
  const main = scene.main().calls;
  expect(named(main, "drawImage")[0]?.args.slice(1)).toEqual([0, 0, 402, 300]);
  expect(main).toContainEqual({
    name: "imageSmoothingEnabled=",
    args: [false],
  });
  expect(count(p, RED)).toBeGreaterThan(0);
});

it("uses fewer, bigger pixels for a bigger pixel size, and half-size pixels as a thumbnail", () => {
  fake.mount(animation, { params: { pixelSize: 12 } });
  frames(1);
  expect(picture().width).toBe(34);
  fake.mount(animation, { params: { pixelSize: 12 }, thumb: true });
  frames(1);
  expect(picture().width).toBe(67);
});

it("turns from day to night over the chosen day length", () => {
  fake.mount(animation, { params: { dayLength: 8 } });
  frames(1);
  expect(picture().at(0, 0)).toBe("#3f86dd"); // day sky
  frames(150); // 2.4 s of an 8 s day: phase 0.3 → 0.6, night
  expect(picture().at(0, 0)).toBe("#0b0a1f");
});

it("keeps day for longer with a long day", () => {
  fake.mount(animation, { params: { dayLength: 60 } });
  frames(151);
  expect(picture().at(0, 0)).toBe("#3f86dd");
});

it("draws more cloud pixels with the cloud slider up", () => {
  fake.mount(animation, { params: { clouds: 0 } });
  frames(1);
  const clear = count(picture(), "#f6f7fb");
  fake.mount(animation, { params: { clouds: 1 } });
  frames(1);
  expect(count(picture(), "#f6f7fb")).toBeGreaterThan(clear + 50);
});

it("jumps when the stage is pressed", () => {
  const scene = fake.mount(animation);
  frames(5);
  const standing = runnerTop(picture());
  pointer(scene.canvas(), "pointerdown", { x: 100, y: 100 });
  frames(20); // about half of the 0.7 s jump
  expect(runnerTop(picture())).toBeLessThan(standing - 5);
  pointer(scene.canvas(), "pointerup");
  frames(40); // landed again
  expect(Math.abs(runnerTop(picture()) - standing)).toBeLessThanOrEqual(1);
});

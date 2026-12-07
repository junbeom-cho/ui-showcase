import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./ascii-art";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
});
afterEach(uninstallFakeCanvas);

/** the text rows of the last frame, after the last background fill */
function rows(calls: CanvasCall[]) {
  const start = calls.findLastIndex(
    (c) => c.name === "fillStyle=" && c.args[0] === "#030704",
  );
  return named(calls.slice(start), "fillText").map((c) => String(c.args[0]));
}

const glyphs = (lines: string[]) => new Set(lines.join("").replaceAll(" ", ""));

it("prints the torus as rows of monospace glyphs spanning the stage", () => {
  const scene = fake.mount(animation, { params: { cellSize: 12 } });
  frames(1);
  const lines = rows(scene.main().calls);
  // the fake font is 0.6 em wide: 400 / 7.2 → 56 columns per row
  expect(lines.length).toBeGreaterThan(10);
  for (const line of lines) expect(line).toHaveLength(56);
  for (const g of glyphs(lines)) expect(".,-~:;=!*#$@").toContain(g);
  expect([...glyphs(lines)].some((g) => "#$@".includes(g))).toBe(true);
});

it("uses fewer columns for bigger cells and a smaller font as a thumbnail", () => {
  const big = fake.mount(animation, { params: { cellSize: 20 } });
  const thumb = fake.mount(animation, {
    params: { cellSize: 20 },
    thumb: true,
  });
  frames(1);
  // 20 px → 12 px wide glyphs; the thumbnail uses 12 px type → 7.2 px glyphs
  expect(rows(big.main().calls)[0]).toHaveLength(Math.ceil(400 / 12));
  expect(rows(thumb.main().calls)[0]).toHaveLength(Math.ceil(400 / 7.2));
});

it("posterises the shading to the chosen number of glyphs", () => {
  const three = fake.mount(animation, { params: { levels: 3 } });
  frames(1);
  // three levels keep the faintest, a middle and the densest glyph, plus the background's faint marks
  const used = glyphs(rows(three.main().calls));
  for (const g of used) expect(".,-~=@").toContain(g);
  expect(used).toContain("=");
});

it("adds the phosphor glow only when the slider is above zero", () => {
  const off = fake.mount(animation, { params: { glow: 0 } });
  const on = fake.mount(animation, { params: { glow: 0.8 } });
  frames(1);
  expect(named(off.main().calls, "drawImage")).toEqual([]);
  const [copy] = named(on.main().calls, "drawImage");
  expect(copy?.args.slice(1)).toEqual([0, 0, 400, 300]);
  expect(on.main().calls).toContainEqual({ name: "globalAlpha=", args: [0.8] });
});

it("tilts toward the pointer", () => {
  const still = fake.mount(animation);
  const tilted = fake.mount(animation);
  frames(1);
  pointer(tilted.canvas(), "pointermove", { x: 390, y: 290 });
  still.main().clear();
  tilted.main().clear();
  frames(20);
  expect(rows(tilted.main().calls)).not.toEqual(rows(still.main().calls));
  // with the pointer gone it eases back to the same view as the untouched one
  pointer(tilted.canvas(), "pointerleave");
  frames(300);
  still.main().clear();
  tilted.main().clear();
  frames(1);
  expect(rows(tilted.main().calls)).toEqual(rows(still.main().calls));
});

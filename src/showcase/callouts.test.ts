import { CHIP_GAP, layoutCallouts } from "./callouts";

/** Fails the test with a clear message when `value` is missing. */
function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`no ${what}`);
  return value;
}

const rect = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  width,
  height,
});

it("puts chips in the margin left of the specimen, level with each part", () => {
  const callouts = layoutCallouts(
    [rect(40, 0, 200, 100), rect(60, 20, 100, 20)],
    300,
  );
  const a = must(callouts[0], "specimen callout");
  const b = must(callouts[1], "part callout");
  expect(a.side).toBe("left");
  expect(a.chipX).toBeLessThan(40);
  expect(b.chipX).toBe(a.chipX);
  expect(b.chipY).toBe(30);
});

it("sends narrow parts on the right half to the right margin", () => {
  const action = must(
    layoutCallouts([rect(0, 0, 300, 100), rect(250, 10, 30, 30)], 300)[1],
    "action callout",
  );
  expect(action.side).toBe("right");
  expect(action.chipX).toBeGreaterThan(300);
});

it("pushes chips apart so they never overlap on the same side", () => {
  const callouts = layoutCallouts(
    [rect(0, 0, 100, 40), rect(0, 5, 100, 30), rect(0, 10, 100, 20)],
    300,
  ).filter((c) => c !== null);
  for (const side of ["left", "right"]) {
    const ys = callouts
      .filter((c) => c.side === side)
      .map((c) => c.chipY)
      .sort((x, y) => x - y);
    for (const [i, y] of ys.entries()) {
      const prev = ys[i - 1];
      if (prev !== undefined) expect(y - prev).toBeGreaterThanOrEqual(CHIP_GAP);
    }
  }
});

it("uses the other margin when one side has no room level with the part", () => {
  // header (0–44) holds a title (0–20) and a description (24–44) that fill the left margin
  const header = must(
    layoutCallouts(
      [rect(0, 0, 200, 44), rect(0, 0, 100, 20), rect(0, 24, 100, 20)],
      300,
    )[0],
    "header callout",
  );
  expect(header.side).toBe("right");
  expect(header.chipY).toBeGreaterThanOrEqual(0);
  expect(header.chipY).toBeLessThanOrEqual(44);
});

it("puts the chip columns outside the given bounds, not just outside the marked parts", () => {
  // a part in the middle of a wide page: chips still go to the page margins
  const mid = must(
    layoutCallouts([rect(200, 50, 100, 40)], 1000, { left: 40, right: 960 })[0],
    "mid callout",
  );
  expect(mid.chipX).toBeLessThan(40);
});

it("keeps missing parts as null", () => {
  expect(layoutCallouts([null, rect(0, 0, 10, 10)], 100)[0]).toBeNull();
});

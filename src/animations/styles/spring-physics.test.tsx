import { fireEvent, screen } from "@testing-library/react";
import {
  frames,
  installFakeCanvas,
  named,
  pointer,
  uninstallFakeCanvas,
  written,
  type CanvasCall,
} from "@/test/fake-canvas";
import { animation } from "./spring-physics";

let fake: ReturnType<typeof installFakeCanvas>;
beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
  // jsdom has no pointer capture; the ball's handle asks for it on every press
  Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
    configurable: true,
    value: () => {},
  });
});
afterEach(() => {
  uninstallFakeCanvas();
  Reflect.deleteProperty(HTMLElement.prototype, "setPointerCapture");
});

type Scene = ReturnType<typeof fake.mount>;
function nextFrame(scene: Scene) {
  scene.main().clear();
  frames(1);
  return scene.main().calls;
}

const texts = (calls: CanvasCall[]) =>
  named(calls, "fillText").map((c) => String(c.args[0]));
const handle = () => screen.getByRole("button", { name: /스프링 공/ });

/** the ball's offset from its rest position in track units, read from where its handle sits */
function ballOffset() {
  const match = /translate\(([-\d.]+)px/.exec(handle().style.transform);
  // 400 × 300 stage: rest at x = 203 with 114.8 px per unit, handle 45 px wide
  return (Number(match?.[1]) + 22.5 - 203) / ((203 - 20 - 13.5 * 2.5) / 1.3);
}

/** the ring around a held ball: the only stroke colour set right after an arc */
const holdRing = (calls: CanvasCall[]) =>
  calls.find(
    (c, i) => c.name === "strokeStyle=" && calls[i - 1]?.name === "arc",
  )?.args[0];

it.each([
  [{ stiffness: 125, damping: 10, mass: 1 }, "ζ = 0.45", "저감쇠"],
  [{ stiffness: 100, damping: 20, mass: 1 }, "ζ = 1.00", "임계 감쇠"],
  [{ stiffness: 100, damping: 60, mass: 1 }, "ζ = 3.00", "과감쇠"],
])(
  "works out the damping ratio and its regime from %o",
  (params, zeta, regime) => {
    const scene = fake.mount(animation, { params });
    frames(1);
    const shown = texts(scene.main().calls);
    expect(shown).toContain(zeta);
    expect(shown).toContain(regime);
    expect(shown).toContain(
      `c / (2√(k·m)) = ${params.damping} / (2√(${params.stiffness} × 1.0))`,
    );
  },
);

it("adds the regime note and the ζ scale on a wide stage", () => {
  fake.resize(800, 400);
  const scene = fake.mount(animation, {
    params: { stiffness: 100, damping: 60 },
  });
  frames(1);
  const shown = texts(scene.main().calls);
  expect(shown).toContain("과감쇠 · 넘치지 않고 느릿하게 다가감");
  expect(shown).toEqual(
    expect.arrayContaining(["감쇠비 ζ", "저감쇠", "임계", "과감쇠", "›"]),
  );
});

it("shows only a small regime pill and the two labels as a thumbnail", () => {
  const scene = fake.mount(animation, { thumb: true });
  frames(1);
  expect(texts(scene.main().calls)).toEqual([
    "저감쇠 ζ 0.45",
    "스프링",
    "ease-out",
  ]);
  expect(handle().tabIndex).toBe(-1);
});

it("pulls the ball by itself when nobody touches it, with a dashed virtual hand", () => {
  const scene = fake.mount(animation);
  frames(1);
  expect(ballOffset()).toBeCloseTo(0);
  frames(40); // past the 0.3 s wait, into the pull
  const calls = nextFrame(scene);
  expect(holdRing(calls)).toBe("rgba(30, 30, 40, 0.35)");
  expect(named(calls, "setLineDash").map((c) => c.args[0])).toContainEqual([
    3, 3,
  ]);
  expect(Math.abs(ballOffset())).toBeGreaterThan(0.3);
});

it("shows a paused page just after a release instead of a ball at rest", () => {
  fake.mount(animation, { paused: true });
  frames(1);
  expect(Math.abs(ballOffset())).toBeGreaterThan(0.05);
});

it("pulls with the arrow keys and springs back past rest on release", () => {
  const scene = fake.mount(animation);
  frames(1);
  for (let i = 0; i < 4; i++)
    fireEvent.keyDown(handle(), { key: "ArrowRight" });
  frames(10);
  expect(ballOffset()).toBeCloseTo(0.48, 1);
  expect(holdRing(nextFrame(scene))).toBe("rgba(229, 72, 77, 0.55)");

  fireEvent.keyUp(handle(), { key: "ArrowRight" });
  let lowest = Infinity;
  for (let i = 0; i < 30; i++) {
    nextFrame(scene);
    lowest = Math.min(lowest, ballOffset());
  }
  // underdamped: it overshoots to the other side of rest
  expect(lowest).toBeLessThan(-0.05);
  frames(240);
  expect(ballOffset()).toBeCloseTo(0, 1);
});

it("lets go when the handle loses focus", () => {
  const scene = fake.mount(animation);
  frames(1);
  fireEvent.keyDown(handle(), { key: "ArrowLeft" });
  frames(5);
  expect(holdRing(nextFrame(scene))).toBe("rgba(229, 72, 77, 0.55)");
  fireEvent.blur(handle());
  expect(holdRing(nextFrame(scene))).toBeUndefined();
});

it("follows a drag and keeps the throw's speed after release, unlike the ease-out ball", () => {
  const scene = fake.mount(animation);
  frames(1);
  pointer(handle(), "pointerdown", { x: 203 });
  frames(2);
  pointer(handle(), "pointermove", { x: 260 });
  frames(1);
  pointer(handle(), "pointermove", { x: 318 }); // a fast flick to the right
  frames(1);
  expect(ballOffset()).toBeCloseTo(1, 1);
  pointer(handle(), "pointerup");
  const calls = nextFrame(scene);
  // the velocity arrow shows the speed it carries on
  expect(written(calls, "fillStyle")).toContain("rgba(229, 72, 77, 0.6)");
  nextFrame(scene);
  expect(ballOffset()).toBeGreaterThan(1);
});

it("ignores drags as a thumbnail", () => {
  const scene = fake.mount(animation, { thumb: true });
  frames(1);
  pointer(handle(), "pointerdown", { x: 203 });
  pointer(handle(), "pointermove", { x: 318 });
  expect(holdRing(nextFrame(scene))).toBeUndefined();
  expect(ballOffset()).toBeCloseTo(0);
});

import {
  fingerprint,
  frames,
  installFakeCanvas,
  named,
} from "@/test/fake-canvas";
import { animation as asciiArt } from "../styles/ascii-art";
import { animation as bauhausShapes } from "../styles/bauhaus-shapes";
import { animation as confetti } from "../styles/confetti";
import { animation as easingCurves } from "../styles/easing-curves";
import { animation as flowFields } from "../styles/flow-fields";
import { animation as glitchEffect } from "../styles/glitch-effect";
import { animation as paperCutout } from "../styles/paper-cutout";
import { animation as particleSwarm } from "../styles/particle-swarm";
import { animation as pixelArt } from "../styles/pixel-art";
import { animation as risographPrint } from "../styles/risograph-print";
import { animation as springPhysics } from "../styles/spring-physics";
import { animation as vaporwaveGrid } from "../styles/vaporwave-grid";

const STYLES = [
  asciiArt,
  bauhausShapes,
  confetti,
  easingCurves,
  flowFields,
  glitchEffect,
  paperCutout,
  particleSwarm,
  pixelArt,
  risographPrint,
  springPhysics,
  vaporwaveGrid,
].map((style) => [style.id, style] as const);

let fake: ReturnType<typeof installFakeCanvas>;
let observers: (() => void)[];

beforeEach(() => {
  fake = installFakeCanvas({ width: 400, height: 300 });
  observers = [];
  vi.stubGlobal("devicePixelRatio", 2);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        observers.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe.each(STYLES)("%s on a canvas", (_id, style) => {
  it("draws on the first frame and keeps moving while playing", () => {
    const scene = fake.mount(style);
    frames(1);
    const main = scene.main();
    expect(main.calls.length).toBeGreaterThan(0);
    // the context is scaled to the device pixel ratio before each frame
    expect(named(main.calls, "setTransform")[0]?.args).toEqual([
      2, 0, 0, 2, 0, 0,
    ]);
    const first = fingerprint(main.calls);
    main.clear();
    frames(30);
    expect(main.calls.length).toBeGreaterThan(0);
    expect(fingerprint(main.calls)).not.toBe(first);
  });

  it("holds still while paused and redraws once when a slider moves", () => {
    const scene = fake.mount(style, { paused: true });
    frames(1);
    const main = scene.main();
    expect(main.calls.length).toBeGreaterThan(0);
    main.clear();
    frames(30);
    expect(main.calls).toEqual([]);

    const param = style.params[0];
    if (!param) throw new Error(`${style.id} has no slider`);
    scene.rerender({ params: { [param.key]: param.max } });
    frames(1);
    expect(main.calls.length).toBeGreaterThan(0);
    main.clear();
    frames(30);
    expect(main.calls).toEqual([]);
  });

  it("sizes the backing store by the device pixel ratio, and at 1× as a thumbnail", () => {
    const full = fake.mount(style);
    const thumb = fake.mount(style, { thumb: true });
    expect([full.canvas().width, full.canvas().height]).toEqual([800, 600]);
    expect([thumb.canvas().width, thumb.canvas().height]).toEqual([400, 300]);
  });

  it("rebuilds for a new size, even while paused", () => {
    const scene = fake.mount(style, { paused: true });
    frames(1);
    const main = scene.main();
    main.clear();
    fake.resize(200, 120);
    for (const observe of observers) observe();
    frames(1);
    expect([scene.canvas().width, scene.canvas().height]).toEqual([400, 240]);
    expect(named(main.calls, "setTransform")[0]?.args).toEqual([
      2, 0, 0, 2, 0, 0,
    ]);
    // nothing reaches past the new 200 × 120 stage at the origin
    for (const call of named(main.calls, "fillRect")) {
      const [x, y] = call.args.map(Number);
      expect(x).toBeLessThanOrEqual(200);
      expect(y).toBeLessThanOrEqual(120);
    }
  });
});

import { act, render } from "@testing-library/react";
import { createElement } from "react";
import { vi } from "vitest";
import { seeded } from "@/animations/engine/noise";
import {
  defaultParams,
  type AnimationStyle,
  type Params,
} from "@/animations/types";

/** One recorded canvas operation: a method call (`fillRect`) or a property write (`fillStyle=`). */
export type CanvasCall = { name: string; args: unknown[] };

/** What one canvas element was asked to draw, in order. */
export type CanvasRecord = {
  canvas: HTMLCanvasElement;
  calls: CanvasCall[];
  /** forget what was recorded so far, e.g. to compare one frame with the next */
  clear: () => void;
};

const DEFAULTS: Record<string, unknown> = {
  fillStyle: "#000000",
  strokeStyle: "#000000",
  globalAlpha: 1,
  globalCompositeOperation: "source-over",
  lineWidth: 1,
  font: "10px sans-serif",
  textAlign: "start",
  textBaseline: "alphabetic",
  imageSmoothingEnabled: true,
  shadowBlur: 0,
  filter: "none",
};

const imageData = (w: number, h: number) => ({
  width: w,
  height: h,
  data: new Uint8ClampedArray(Math.max(0, w * h * 4)),
  colorSpace: "srgb",
});

const fontPx = (font: unknown) =>
  Number(/(\d+(?:\.\d+)?)px/.exec(String(font))?.[1] ?? 10);

/** Return values that let draw code keep going (gradients, measured text, pixel buffers). */
function result(
  name: string,
  args: unknown[],
  state: Record<string, unknown>,
): unknown {
  switch (name) {
    case "createLinearGradient":
    case "createRadialGradient":
    case "createConicGradient":
      return { addColorStop: () => {} };
    case "createPattern":
      return { setTransform: () => {} };
    case "measureText": {
      const width = String(args[0]).length * fontPx(state.font) * 0.6;
      return {
        width,
        actualBoundingBoxAscent: fontPx(state.font) * 0.8,
        actualBoundingBoxDescent: fontPx(state.font) * 0.2,
        actualBoundingBoxLeft: 0,
        actualBoundingBoxRight: width,
      };
    }
    case "createImageData":
    case "getImageData": {
      const [a, b, c, d] = args;
      if (typeof a === "object" && a !== null && "width" in a && "height" in a)
        return imageData(Number(a.width), Number(a.height));
      return name === "getImageData"
        ? imageData(Number(c), Number(d))
        : imageData(Number(a), Number(b));
    }
    case "getLineDash":
      return [];
    case "isPointInPath":
    case "isPointInStroke":
      return false;
    case "getTransform":
      return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    default:
      return undefined;
  }
}

function recordingContext(canvas: HTMLCanvasElement, calls: CanvasCall[]) {
  const state: Record<string, unknown> = { ...DEFAULTS };
  const methods = new Map<string, (...args: unknown[]) => unknown>();
  // jsdom has no CanvasRenderingContext2D; a Proxy stands in for every member of it.
  return new Proxy(
    {},
    {
      get(_target, key) {
        if (typeof key !== "string") return undefined;
        if (key === "canvas") return canvas;
        if (key in state) return state[key];
        let method = methods.get(key);
        if (!method) {
          method = (...args: unknown[]) => {
            calls.push({ name: key, args });
            return result(key, args, state);
          };
          methods.set(key, method);
        }
        return method;
      },
      set(_target, key, value) {
        if (typeof key !== "string") return false;
        state[key] = value;
        calls.push({ name: `${key}=`, args: [value] });
        return true;
      },
    },
  );
}

/** A Path2D stand-in that only remembers how many segments were added. */
class FakePath2D {
  segments = 0;
  moveTo() {
    this.segments++;
  }
  lineTo() {
    this.segments++;
  }
  bezierCurveTo() {
    this.segments++;
  }
  quadraticCurveTo() {
    this.segments++;
  }
  arc() {
    this.segments++;
  }
  ellipse() {
    this.segments++;
  }
  rect() {
    this.segments++;
  }
  roundRect() {
    this.segments++;
  }
  closePath() {}
  addPath() {}
}

/**
 * Gives every canvas a recording 2D context and a `width`×`height` layout box,
 * fakes timers (requestAnimationFrame, performance.now), seeds Math.random and stubs Path2D.
 * Call in beforeEach; `vi.restoreAllMocks()`, `vi.unstubAllGlobals()` and
 * `vi.useRealTimers()` in afterEach undo it.
 */
export function installFakeCanvas({ width = 400, height = 300 } = {}) {
  vi.useFakeTimers();
  vi.stubGlobal("Path2D", FakePath2D);
  vi.spyOn(Math, "random").mockImplementation(seeded(1));
  const records = new Map<HTMLCanvasElement, CanvasRecord>();
  const box = { width, height };

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    function (this: HTMLCanvasElement, id: string) {
      if (id !== "2d") return null;
      let record = records.get(this);
      if (!record) {
        const calls: CanvasCall[] = [];
        record = {
          canvas: this,
          calls,
          clear: () => {
            calls.length = 0;
          },
        };
        records.set(this, record);
      }
      return contextFor(this, record);
    },
  );
  vi.spyOn(
    HTMLCanvasElement.prototype,
    "getBoundingClientRect",
  ).mockImplementation(() => ({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: box.width,
    height: box.height,
    right: box.width,
    bottom: box.height,
    toJSON: () => ({}),
  }));

  const of = (canvas: HTMLCanvasElement | null): CanvasRecord => {
    const record = canvas ? records.get(canvas) : undefined;
    if (!record) throw new Error("this canvas never asked for a 2D context");
    return record;
  };

  return {
    of,
    /** every canvas that drew something, offscreen buffers included */
    all: () => [...records.values()],
    /**
     * Renders a style's Scene with its default params plus `params`.
     * `main()` is the record of the canvas the scene shows (it exists after the first frame).
     */
    mount(
      style: AnimationStyle,
      {
        params = {},
        paused = false,
        thumb = false,
      }: { params?: Params; paused?: boolean; thumb?: boolean } = {},
    ) {
      const full = { ...defaultParams(style), ...params };
      const view = render(
        createElement(style.Scene, { params: full, paused, thumb }),
      );
      const canvas = () => {
        const el = view.container.querySelector("canvas");
        if (!el) throw new Error("the scene rendered no canvas");
        return el;
      };
      return {
        view,
        canvas,
        main: () => of(canvas()),
        rerender(next: { params?: Params; paused?: boolean; thumb?: boolean }) {
          view.rerender(
            createElement(style.Scene, {
              params: { ...full, ...next.params },
              paused: next.paused ?? paused,
              thumb: next.thumb ?? thumb,
            }),
          );
        },
      };
    },
    /** change the layout box; the next ResizeObserver callback or measure sees it */
    resize(w: number, h: number) {
      box.width = w;
      box.height = h;
    },
  };
}

const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();

function contextFor(
  canvas: HTMLCanvasElement,
  record: CanvasRecord,
): CanvasRenderingContext2D {
  let ctx = contexts.get(canvas);
  if (!ctx) {
    // jsdom has no 2D canvas context, so this test double implements only the part of
    // CanvasRenderingContext2D the scenes call (the full interface is ~100 members);
    // the assertion gives it the real type.
    ctx = recordingContext(canvas, record.calls) as CanvasRenderingContext2D;
    contexts.set(canvas, ctx);
  }
  return ctx;
}

/** Runs `n` animation frames (16 ms each) of every mounted scene. */
export function frames(n = 1) {
  act(() => {
    vi.advanceTimersByTime(16 * n);
  });
}

/**
 * Dispatches a pointer event. jsdom has no PointerEvent, so this is a MouseEvent
 * of the pointer type carrying the PointerEvent fields React and the scenes read.
 */
export function pointer(
  el: Element,
  type:
    | "pointermove"
    | "pointerdown"
    | "pointerup"
    | "pointerleave"
    | "pointercancel",
  { x = 0, y = 0, id = 1 }: { x?: number; y?: number; id?: number } = {},
) {
  const event = new MouseEvent(type, {
    clientX: x,
    clientY: y,
    button: 0,
    bubbles: type !== "pointerleave",
    cancelable: true,
  });
  Object.defineProperties(event, {
    pointerId: { value: id },
    pointerType: { value: "mouse" },
    isPrimary: { value: true },
  });
  act(() => {
    el.dispatchEvent(event);
  });
}

/** Calls named `name`, e.g. `named(calls, "fillRect")`. */
export const named = (calls: CanvasCall[], name: string) =>
  calls.filter((c) => c.name === name);

/** Every value written to a property, e.g. `written(calls, "fillStyle")`. */
export const written = (calls: CanvasCall[], prop: string) =>
  named(calls, `${prop}=`).map((c) => c.args[0]);

/** A comparable fingerprint of a list of calls (numbers rounded to 0.01). */
export const fingerprint = (calls: CanvasCall[]) =>
  JSON.stringify(calls, (_k, v: unknown) =>
    typeof v === "number" ? Math.round(v * 100) / 100 : v,
  );

/** Undoes installFakeCanvas; call in afterEach. */
export function uninstallFakeCanvas() {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
}

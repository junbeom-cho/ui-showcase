import { act, render } from "@testing-library/react";
import { vi } from "vitest";
import {
  defaultParams,
  type AnimationStyle,
  type Params,
} from "@/animations/types";

type SceneOptions = { params?: Params; paused?: boolean; thumb?: boolean };

/** Renders a style's scene with its default params, overridden by `params`. */
export function renderScene(style: AnimationStyle, options: SceneOptions = {}) {
  const { Scene } = style;
  const element = ({ params = {}, paused = false, thumb }: SceneOptions) => (
    <Scene
      params={{ ...defaultParams(style), ...params }}
      paused={paused}
      thumb={thumb}
    />
  );
  const utils = render(element(options));
  return {
    ...utils,
    /** Renders the same scene again with other props, as the page does when a slider moves. */
    update: (next: SceneOptions) => utils.rerender(element(next)),
  };
}

/**
 * Fakes the frame clock (requestAnimationFrame, performance.now, Date) but not setTimeout,
 * which Testing Library and user-event wait on. Undo with `vi.useRealTimers()`.
 */
export function useFakeFrames() {
  vi.useFakeTimers({
    toFake: [
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
      "Date",
    ],
  });
}

const FRAME_MS = 16; // how often fake requestAnimationFrame fires

/**
 * Lets scene time run for `seconds`. Needs `useFakeFrames()`: requestAnimationFrame then
 * fires every 16 ms of fake time, so the loop sees the same deltas on every run.
 * Each frame gets its own act(), so React renders between frames as in a browser.
 */
export function play(seconds: number) {
  const total = Math.round(seconds * 1000);
  for (let done = 0; done < total; done += FRAME_MS)
    act(() => {
      vi.advanceTimersByTime(Math.min(FRAME_MS, total - done));
    });
}

type Box = { x: number; y: number; width: number; height: number };

/** jsdom lays nothing out; give elements the boxes `boxOf` returns (others stay empty). */
export function stubRects(boxOf: (el: Element) => Box | undefined) {
  return vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      const b = boxOf(this);
      return b ? new DOMRect(b.x, b.y, b.width, b.height) : new DOMRect();
    });
}

/** Gives one element a layout size (jsdom reports 0 for all of these). */
export function setLayout(
  el: Element,
  sizes: Partial<
    Record<
      | "offsetTop"
      | "offsetHeight"
      | "offsetWidth"
      | "clientHeight"
      | "scrollHeight",
      number
    >
  >,
) {
  for (const [key, value] of Object.entries(sizes))
    Object.defineProperty(el, key, { configurable: true, value });
}

/** Adds a do-nothing method to a prototype that jsdom lacks; returns the undo. */
export function addMethod(proto: object, name: string, value: unknown) {
  Object.defineProperty(proto, name, {
    configurable: true,
    writable: true,
    value,
  });
  return () => {
    Reflect.deleteProperty(proto, name);
  };
}

/**
 * Replaces the missing IntersectionObserver with one the test drives:
 * `intersect(el, true)` tells every observer watching `el` that it came into view.
 * Undo with `vi.unstubAllGlobals()`.
 */
export function stubIntersectionObserver() {
  const observers: { callback: IntersectionObserverCallback; fake: Fake }[] =
    [];

  class Fake implements IntersectionObserver {
    readonly root: Element | Document | null;
    readonly rootMargin: string;
    readonly scrollMargin = "0px";
    readonly thresholds: readonly number[] = [0];
    readonly targets = new Set<Element>();
    constructor(
      callback: IntersectionObserverCallback,
      options: IntersectionObserverInit = {},
    ) {
      this.root = options.root ?? null;
      this.rootMargin = options.rootMargin ?? "0px";
      observers.push({ callback, fake: this });
    }
    observe(el: Element) {
      this.targets.add(el);
    }
    unobserve(el: Element) {
      this.targets.delete(el);
    }
    disconnect() {
      this.targets.clear();
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", Fake);

  /** `top` is where the element's box is, relative to the root's top at 0: above (< 0) or below (> 0). */
  const intersect = (target: Element, isIntersecting: boolean, top = 0) => {
    const entry: IntersectionObserverEntry = {
      boundingClientRect: new DOMRect(0, top, 100, 100),
      intersectionRatio: isIntersecting ? 1 : 0,
      intersectionRect: new DOMRect(),
      isIntersecting,
      rootBounds: new DOMRect(0, 0, 100, 100),
      target,
      time: 0,
    };
    act(() => {
      for (const { callback, fake } of observers)
        if (fake.targets.has(target)) callback([entry], fake);
    });
  };
  return { intersect };
}

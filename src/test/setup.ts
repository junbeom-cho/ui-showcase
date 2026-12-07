import "@testing-library/jest-dom/vitest";

// jsdom lacks matchMedia (used by the sidebar's useIsMobile hook).
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// jsdom lacks ResizeObserver (used by Radix primitives).
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub;

// jsdom lacks the pointer-capture and scrolling APIs that Radix primitives, cmdk, vaul and the gesture demos call.
const missing = {
  hasPointerCapture: () => false,
  setPointerCapture: () => {},
  releasePointerCapture: () => {},
  scrollIntoView: () => {},
};
for (const [name, value] of Object.entries(missing))
  if (!(name in Element.prototype))
    Object.defineProperty(Element.prototype, name, {
      configurable: true,
      writable: true,
      value,
    });

// jsdom draws nothing and logs "not implemented" for canvas; scenes treat null as "cannot draw".
HTMLCanvasElement.prototype.getContext = () => null;

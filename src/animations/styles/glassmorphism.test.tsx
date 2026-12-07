import { fireEvent, screen } from "@testing-library/react";
import {
  play,
  renderScene,
  stubRects,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./glassmorphism";

let stage = { width: 800, height: 500 };

beforeEach(() => {
  useFakeFrames();
  stage = { width: 800, height: 500 };
  stubRects(() => ({ x: 0, y: 0, ...stage }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function setup(options: Parameters<typeof renderScene>[1] = {}) {
  const view = renderScene(animation, options);
  const root = view.container.firstElementChild;
  if (!(root instanceof HTMLElement)) throw new Error("no stage");
  const cards = [...root.children]
    .slice(1, 4)
    .filter((el) => el instanceof HTMLElement);
  return { ...view, root, cards };
}
/** the card's own shift (after centring), in cqmin */
const shiftX = (el: HTMLElement) =>
  Number(/translate\(([-\d.]+)cqmin/.exec(el.style.transform)?.[1]);

describe("glassmorphism", () => {
  it("음악 카드는 재생 시간과 진행 막대가 흘러간다", () => {
    setup();
    const elapsed = screen.getByText("1:24");
    const bar =
      elapsed.parentElement?.previousElementSibling?.firstElementChild;
    if (!(bar instanceof HTMLElement)) throw new Error("no bar");
    play(2.05);
    expect(elapsed).toHaveTextContent("1:26");
    expect(Number(/scaleX\((.+)\)/.exec(bar.style.transform)?.[1])).toBeCloseTo(
      86 / 225,
      2,
    );
  });

  it("멈추면 재생 시간도 멈춘다", () => {
    setup({ paused: true });
    play(3);
    expect(screen.getByText("1:24")).toBeInTheDocument();
  });

  it("흐림과 투명도 슬라이더가 유리의 CSS 변수가 되고, 썸네일은 흐림을 절반으로 줄인다", () => {
    const full = setup({ params: { blur: 24, transparency: 1 } });
    expect(full.root.style.getPropertyValue("--blur")).toBe("24px");
    expect(full.root.style.getPropertyValue("--alpha")).toBe("0.040");
    full.unmount();
    const thumb = setup({ thumb: true });
    expect(thumb.root.style.getPropertyValue("--blur")).toBe("9px");
    expect(thumb.root.style.getPropertyValue("--alpha")).toBe("0.160");
  });

  it("카드는 포인터를 따라 움직이고, 앞에 있는 카드일수록 더 많이 움직인다", () => {
    const shifts = (clientX: number) => {
      const view = setup();
      expect(view.cards[0]).toHaveTextContent("새벽 드라이브");
      fireEvent.pointerMove(view.root, { clientX, clientY: 250 });
      play(2);
      const xs = view.cards.map(shiftX);
      view.unmount();
      return xs;
    };
    const right = shifts(800);
    const left = shifts(0);
    const moved = right.map((x, i) => x - (left[i] ?? 0));
    // depth 1, 1.7 and 2.4 times 2.4 cqmin for the pointer going edge to edge
    expect(moved[0]).toBeCloseTo(2.4, 1);
    expect(moved[1]).toBeCloseTo(1.7 * 2.4, 1);
    expect(moved[2]).toBeCloseTo(2.4 * 2.4, 1);
  });

  it("넓은 무대에서는 카드를 옆으로, 세로로 긴 무대에서는 위아래로 놓는다", () => {
    const wide = setup();
    expect(wide.cards.map((c) => c.style.left)).toEqual(["35%", "67%", "65%"]);
    wide.unmount();
    stage = { width: 400, height: 800 };
    const tall = setup();
    expect(tall.cards.map((c) => c.style.top)).toEqual(["29%", "66%", "89%"]);
  });
});

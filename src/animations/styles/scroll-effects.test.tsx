import { fireEvent, screen } from "@testing-library/react";
import {
  play,
  renderScene,
  setLayout,
  stubIntersectionObserver,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./scroll-effects";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const VH = 400;
const MAX = 2020; // 400 hero + 600 reveal + 1200 sticky + 220 ending - 400 viewport

/**
 * Renders the page in a 400 px tall scroller: hero 0–400, reveal cards 400–1000,
 * sticky section 1000–2200 (it moves through its steps over 800 px), ending to 2420.
 */
function setup(options: Parameters<typeof renderScene>[1] = {}) {
  const view = renderScene(animation, options);
  const scroller = screen.getByLabelText("스크롤해 볼 수 있는 예시 페이지");
  const [hero, reveal, sticky] = [...scroller.children];
  if (!hero || !reveal || !sticky) throw new Error("missing sections");
  setLayout(scroller, { clientHeight: VH, scrollHeight: 2420 });
  Object.defineProperty(scroller, "scrollTop", { writable: true, value: 0 });
  setLayout(hero, { offsetTop: 0, offsetHeight: 400 });
  setLayout(reveal, { offsetTop: 400, offsetHeight: 600 });
  setLayout(sticky, { offsetTop: 1000, offsetHeight: 1200 });
  const layer = (i: number) => {
    const el = hero.children[i];
    if (!(el instanceof HTMLElement || el instanceof SVGElement))
      throw new Error(`no layer ${i}`);
    return el;
  };
  return {
    ...view,
    scroller,
    sun: layer(0),
    title: layer(3),
    near: layer(4),
    cards: screen.getAllByRole("article"),
  };
}

/** The visitor scrolls to `y`: a wheel turn, then the scroll position changes. */
function scrollTo(scroller: HTMLElement, y: number) {
  fireEvent.wheel(scroller);
  scroller.scrollTop = y;
  fireEvent.scroll(scroller);
  play(0.02);
}

/** how far down a transform pushes an element, in px */
const pushed = (el: HTMLElement | SVGElement) =>
  Number(/translate3d\([^,]+, ([-\d.]+)px/.exec(el.style.transform)?.[1]);
const opacity = (el: HTMLElement | SVGElement) => Number(el.style.opacity);

describe("scroll-effects", () => {
  it("스크롤하면 먼 층일수록 덜 움직이고 제목은 흐려진다", () => {
    const { scroller, sun, near, title } = setup();
    scrollTo(scroller, 200);
    // pushed down by its share of the scroll: the sun 0.85 of it, the near hill 0.12
    expect(pushed(sun)).toBeCloseTo(170, 5);
    expect(pushed(near)).toBeCloseTo(24, 5);
    expect(opacity(title)).toBeCloseTo(1 - 200 / 280, 5);
  });

  it("패럴랙스 깊이가 0이면 모든 층이 페이지와 함께 움직인다", () => {
    const { scroller, sun, near } = setup({ params: { parallaxDepth: 0 } });
    scrollTo(scroller, 200);
    expect(pushed(sun)).toBe(0);
    expect(pushed(near)).toBe(0);
  });

  it("맨 위 진행률과 지금 보는 구역 이름이 스크롤을 따라 바뀐다", () => {
    const { scroller } = setup();
    scrollTo(scroller, 0);
    expect(screen.getByText("01 패럴랙스")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    scrollTo(scroller, 500);
    expect(screen.getByText("02 나타나기")).toBeInTheDocument();
    expect(screen.getByText(`${Math.round((500 / MAX) * 100)}%`)).toBeVisible();
    scrollTo(scroller, 1400);
    expect(screen.getByText("03 고정 섹션")).toBeInTheDocument();
    scrollTo(scroller, MAX);
    expect(screen.getByText("끝")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("고정 섹션은 얼마나 내려왔는지로 단계와 판을 고른다", () => {
    const { scroller } = setup();
    const steps = screen.getAllByRole("listitem");
    const panel = (n: number) => {
      const el = screen.getByText(`STEP ${n} / 3`).parentElement?.parentElement;
      if (!el) throw new Error(`no panel ${n}`);
      return el;
    };
    scrollTo(scroller, 1000 + 400); // halfway through the section
    expect(steps.map((li) => li.style.opacity)).toEqual(["0.38", "1", "0.38"]);
    expect(opacity(panel(1))).toBe(0);
    expect(opacity(panel(2))).toBe(1);
    expect(opacity(panel(3))).toBe(0);
    scrollTo(scroller, 1000 + 780);
    expect(steps.map((li) => li.style.opacity)).toEqual(["0.38", "0.38", "1"]);
    expect(opacity(panel(3))).toBe(1);
  });

  it("IntersectionObserver가 없으면 카드가 모두 보이는 것으로 보고 하나씩 떠오른다", () => {
    const { scroller, cards } = setup();
    fireEvent.wheel(scroller);
    play(0.2);
    const first = cards[0];
    const last = cards[5];
    if (!first || !last) throw new Error("six cards");
    expect(opacity(first)).toBeGreaterThan(opacity(last));
    play(2);
    expect(cards.map(opacity)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(pushed(first)).toBe(0);
  });

  describe("IntersectionObserver가 있을 때", () => {
    it("화면에 들어온 카드만 아래에서 떠오르고, 함께 들어온 카드는 시차를 둔다", () => {
      const { intersect } = stubIntersectionObserver();
      const { scroller, cards } = setup();
      const [a, b, c] = cards;
      if (!a || !b || !c) throw new Error("cards");
      fireEvent.wheel(scroller);
      play(0.1);
      expect(opacity(a)).toBe(0);
      expect(pushed(a)).toBe(48);

      intersect(a, true);
      intersect(b, true);
      play(0.15);
      expect(opacity(a)).toBeGreaterThan(opacity(b));
      expect(opacity(c)).toBe(0);
      play(1);
      expect(opacity(a)).toBe(1);
      expect(opacity(b)).toBe(1);
    });

    it("아래로 나간 카드는 처음 상태로 돌아가고, 위로 나간 카드는 그대로 남는다", () => {
      const { intersect } = stubIntersectionObserver();
      const { scroller, cards } = setup();
      const [a, b] = cards;
      if (!a || !b) throw new Error("cards");
      fireEvent.wheel(scroller);
      intersect(a, true);
      intersect(b, true);
      play(1.5);
      intersect(a, false, 500);
      intersect(b, false, -500);
      play(0.05);
      expect(opacity(a)).toBe(0);
      expect(opacity(b)).toBe(1);
    });

    it("나타나는 거리 0은 제자리에서 투명도만 바꾼다", () => {
      stubIntersectionObserver();
      const { cards } = setup({ params: { revealDistance: 0 } });
      play(0.05);
      const first = cards[0];
      if (!first) throw new Error("cards");
      expect(opacity(first)).toBe(0);
      expect(pushed(first)).toBe(0);
    });

    it("멈춘 화면에서는 들어온 카드를 다 떠오른 모습으로 바로 보여 준다", () => {
      const { intersect } = stubIntersectionObserver();
      const { cards } = setup({ paused: true });
      const first = cards[0];
      if (!first) throw new Error("cards");
      play(0.05);
      intersect(first, true);
      play(0.05);
      expect(opacity(first)).toBe(1);
    });
  });

  it("멈춘 화면에서도 스크롤하면 층이 따라 움직인다", () => {
    const { scroller, sun } = setup({ paused: true });
    play(0.05);
    scrollTo(scroller, 100);
    expect(pushed(sun)).toBeCloseTo(85, 5);
  });

  it("손대지 않으면 스스로 내려가고, 손대면 4초 동안 기다린다", () => {
    const { scroller } = setup();
    play(1);
    expect(scroller.scrollTop).toBe(0); // resting at the top first
    play(2.5);
    expect(scroller.scrollTop).toBeGreaterThan(50);

    scrollTo(scroller, 100);
    play(3.5);
    expect(scroller.scrollTop).toBe(100);
    play(1.5);
    expect(scroller.scrollTop).not.toBe(100);
  });

  it("썸네일은 구역 이름과 화살표 없이 처음부터 스스로 스크롤한다", () => {
    const { scroller } = setup({ thumb: true });
    expect(scroller).toHaveAttribute("tabindex", "-1");
    expect(screen.queryByText("01 · PARALLAX")).toBeNull();
    play(3.5);
    expect(scroller.scrollTop).toBeGreaterThan(50);
  });
});

import { act, fireEvent, screen } from "@testing-library/react";
import {
  play,
  renderScene,
  stubRects,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./cursor-effects";

type Box = { x: number; y: number; width: number; height: number };
const boxes = new Map<Element, Box>();

beforeEach(() => {
  useFakeFrames();
  stubRects((el) => boxes.get(el));
});
afterEach(() => {
  boxes.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const button = (name: string) => screen.getByRole("button", { name });
const card = (title: string) => {
  const el = screen.getByText(title).parentElement?.parentElement;
  if (!el) throw new Error(`no card ${title}`);
  return el;
};

/** Renders the scene on an 800×600 stage with the buttons and cards laid out. */
function setup(options: Parameters<typeof renderScene>[1] = {}) {
  const view = renderScene(animation, options);
  const stage = view.container.firstElementChild;
  const cursor = stage?.lastElementChild;
  if (!(stage instanceof HTMLElement) || !cursor) throw new Error("no stage");
  boxes.set(stage, { x: 0, y: 0, width: 800, height: 600 });
  boxes.set(button("무료로 시작하기"), {
    x: 300,
    y: 300,
    width: 120,
    height: 40,
  });
  boxes.set(button("둘러보기 →"), { x: 460, y: 300, width: 120, height: 40 });
  boxes.set(button("시작하기"), { x: 680, y: 20, width: 80, height: 30 });
  ["소개", "기능", "가격"].forEach((label, i) =>
    boxes.set(button(label), { x: 400 + i * 60, y: 20, width: 40, height: 20 }),
  );
  ["따라오는 링", "자석 버튼", "스포트라이트"].forEach((title, i) =>
    boxes.set(card(title), {
      x: 40 + i * 250,
      y: 440,
      width: 220,
      height: 140,
    }),
  );
  const spans = [...cursor.children].filter((el) => el instanceof HTMLElement);
  const dot = spans.at(-1);
  const ring = spans.at(-2);
  if (!dot || !ring) throw new Error("no cursor");
  return { ...view, stage, dot, ring, trail: spans.slice(0, -2) };
}

/** the first translate(x, y) of an element's transform */
const at = (el: HTMLElement) => {
  const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(el.style.transform);
  return { x: Number(m?.[1]), y: Number(m?.[2]) };
};
const scale = (el: HTMLElement) =>
  Number(/scale\(([-\d.]+)\)/.exec(el.style.transform)?.[1]);
const translate = (el: HTMLElement) =>
  el.style.translate.split(" ").map((v) => Number.parseFloat(v));
const still = (el: HTMLElement) => translate(el).every((v) => v === 0);
const mouse = { pointerType: "mouse", isPrimary: true, pointerId: 1 };

describe("cursor-effects", () => {
  it("작은 점은 마우스 위치에 바로 붙고, 재생 중 무대 위에서는 진짜 커서를 숨긴다", () => {
    const { stage, dot } = setup();
    fireEvent.pointerMove(stage, { ...mouse, clientX: 200, clientY: 150 });
    expect(stage).toHaveAttribute("data-hide-cursor");
    play(0.02);
    expect(at(dot)).toEqual({ x: 200, y: 150 });
    expect(scale(dot)).toBe(1);

    fireEvent.pointerDown(stage, { ...mouse, clientX: 210, clientY: 150 });
    play(0.02);
    expect(scale(dot)).toBe(0.6);
    fireEvent.pointerUp(stage, mouse);
    fireEvent.pointerLeave(stage, mouse);
    expect(stage).not.toHaveAttribute("data-hide-cursor");
  });

  it("링은 남은 거리의 일부만 따라가서 뒤처지고, 따라오는 정도가 1이면 바로 붙는다", () => {
    const lazy = setup();
    play(0.02);
    fireEvent.pointerMove(lazy.stage, { ...mouse, clientX: 600, clientY: 100 });
    play(0.05);
    const behind = at(lazy.ring);
    expect(behind.x).toBeGreaterThan(112);
    expect(behind.x).toBeLessThan(500);
    play(2);
    expect(at(lazy.ring).x).toBeCloseTo(600, 0);
    lazy.unmount();

    const tight = setup({ params: { follow: 1 } });
    play(0.02);
    fireEvent.pointerMove(tight.stage, {
      ...mouse,
      clientX: 600,
      clientY: 100,
    });
    play(0.02);
    expect(at(tight.ring)).toEqual({ x: 600, y: 100 });
  });

  it("꼬리 길이만큼 점이 켜진다", () => {
    const visible = (trail: HTMLElement[]) =>
      trail.filter((el) => Number(el.style.opacity) > 0).length;
    const long = setup();
    play(1);
    expect(visible(long.trail)).toBe(12);
    long.unmount();

    const short = setup({ params: { trailLength: 3 } });
    play(1);
    expect(visible(short.trail)).toBe(3);
    short.unmount();

    const none = setup({ params: { trailLength: 0 } });
    play(1);
    expect(visible(none.trail)).toBe(0);
  });

  it("버튼 가까이 가면 버튼이 커서 쪽으로 끌려오고 링이 커지며 채워진다", () => {
    const { stage, ring } = setup();
    play(0.02);
    // 30 px right of the primary button's centre (360, 320)
    fireEvent.pointerMove(stage, { ...mouse, clientX: 390, clientY: 320 });
    play(2);
    const [x = 0, y = 0] = translate(button("무료로 시작하기"));
    expect(x).toBeGreaterThan(5);
    expect(Math.abs(y)).toBeLessThan(0.5);
    // the label moves a little further than its button, a third of the way
    expect(translate(screen.getByText("무료로 시작하기"))[0]).toBeCloseTo(
      x * 0.35,
      1,
    );
    // the far button stays put
    expect(still(button("시작하기"))).toBe(true);
    expect(scale(ring)).toBeCloseTo(1.9, 2);
    expect(ring.style.backgroundColor).toBe("rgba(255, 255, 255, 0.95)");
  });

  it("자석 세기가 0이면 버튼은 움직이지 않는다", () => {
    const { stage } = setup({ params: { magnet: 0 } });
    play(0.02);
    fireEvent.pointerMove(stage, { ...mouse, clientX: 410, clientY: 320 });
    play(2);
    expect(still(button("무료로 시작하기"))).toBe(true);
  });

  it("커서에 가까운 카드일수록 밝아지고 빛의 중심이 커서를 따라간다", () => {
    const { stage, ring } = setup();
    play(0.02);
    fireEvent.pointerMove(stage, { ...mouse, clientX: 100, clientY: 500 });
    play(2);
    const near = card("따라오는 링");
    const far = card("스포트라이트");
    expect(near.style.getPropertyValue("--x")).toBe("60.0px");
    expect(near.style.getPropertyValue("--y")).toBe("60.0px");
    expect(Number(near.style.getPropertyValue("--o"))).toBeCloseTo(1, 2);
    expect(Number(far.style.getPropertyValue("--o"))).toBeLessThan(0.05);
    expect(scale(ring)).toBeCloseTo(1.3, 2);
  });

  it("손가락은 화면에 닿아 있을 때만 커서를 움직이고 진짜 커서를 숨기지 않는다", () => {
    const { stage, dot } = setup();
    const touch = { ...mouse, pointerType: "touch" };
    play(0.02);
    fireEvent.pointerMove(stage, { ...touch, clientX: 700, clientY: 50 });
    play(0.05);
    expect(at(dot).x).toBeLessThan(200);
    fireEvent.pointerDown(stage, { ...touch, clientX: 700, clientY: 50 });
    play(0.05);
    expect(at(dot)).toEqual({ x: 700, y: 50 });
    expect(stage).not.toHaveAttribute("data-hide-cursor");
    fireEvent.pointerUp(stage, touch);
    play(0.05);
    expect(scale(dot)).toBe(1);
  });

  it("마우스가 떠나면 가상 커서가 그 자리에서 잠시 기다렸다가 돌아다닌다", () => {
    const { stage, dot } = setup();
    fireEvent.pointerMove(stage, { ...mouse, clientX: 700, clientY: 200 });
    play(0.1);
    fireEvent.pointerLeave(stage, mouse);
    play(1);
    expect(at(dot).x).toBeCloseTo(700, 0);
    expect(at(dot).y).toBeCloseTo(200, 0);
    play(2);
    expect(at(dot)).not.toEqual({ x: 700, y: 200 });
  });

  it("마우스가 없으면 가상 커서가 첫 버튼부터 차례로 들른다", () => {
    const { dot } = setup();
    play(1.6);
    const { x, y } = at(dot);
    // the primary button spans 300–420 × 300–340
    expect(x).toBeGreaterThan(280);
    expect(x).toBeLessThan(440);
    expect(y).toBeGreaterThan(280);
    expect(y).toBeLessThan(360);
  });

  it("키보드로 버튼에 가면 가상 커서가 그 버튼으로 간다", () => {
    const { dot } = setup();
    play(0.02);
    act(() => button("가격").focus());
    play(3);
    expect(at(dot).x).toBeCloseTo(540, 0);
    expect(at(dot).y).toBeCloseTo(30, 0);
    act(() => button("가격").blur());
    play(3);
    expect(at(dot)).not.toEqual({ x: 540, y: 30 });
  });

  it("멈춘 화면은 진짜 커서를 숨기지 않고, 가상 커서가 첫 버튼에 닿은 장면을 그린다", () => {
    const { stage, dot } = setup({ paused: true });
    play(0.05);
    const poster = at(dot);
    expect(poster.x).toBeGreaterThan(250);
    fireEvent.pointerMove(stage, { ...mouse, clientX: 10, clientY: 10 });
    expect(stage).not.toHaveAttribute("data-hide-cursor");
    play(2);
    expect(at(dot)).toEqual(poster);
  });

  it("썸네일은 설명과 키보드 이동을 빼고 진짜 마우스를 따르지 않는다", () => {
    const { stage, dot } = setup({ thumb: true });
    expect(screen.queryByText(/누를 수 있는지/)).toBeNull();
    expect(button("무료로 시작하기")).toHaveAttribute("tabindex", "-1");
    play(0.02);
    fireEvent.pointerMove(stage, { ...mouse, clientX: 790, clientY: 10 });
    play(0.05);
    expect(at(dot).x).toBeLessThan(400);
    expect(stage).not.toHaveAttribute("data-hide-cursor");
  });

  it("버튼을 아직 재지 못했어도 가상 커서는 무대를 돌아다닌다", () => {
    const view = renderScene(animation);
    const stage = view.container.firstElementChild;
    const dot = stage?.lastElementChild?.lastElementChild;
    if (!stage || !(dot instanceof HTMLElement)) throw new Error("no dot");
    boxes.set(stage, { x: 0, y: 0, width: 800, height: 600 });
    play(0.02);
    const start = at(dot);
    play(2);
    expect(at(dot)).not.toEqual(start);
    expect(at(dot).x).toBeGreaterThan(0);
  });
});

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { play, renderScene, useFakeFrames } from "@/test/scene-test-utils";
import { animation } from "./stagger";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const lists = () => screen.getAllByRole("list").map((ul) => [...ul.children]);
const opacity = (el: Element | undefined) =>
  el instanceof HTMLElement ? Number(el.style.opacity) : Number.NaN;

describe("stagger", () => {
  it("항목 수만큼 같은 카드를 두 번 그리고 시차를 머리에 적는다", () => {
    renderScene(animation, { params: { count: 4, gap: 0.12 } });
    expect(lists().map((items) => items.length)).toEqual([4, 4]);
    expect(screen.getByText("+0.12s씩")).toBeInTheDocument();
    expect(screen.getByText("0s")).toBeInTheDocument();
  });

  it("왼쪽은 하나씩 차례로, 오른쪽은 한꺼번에 나타난다", () => {
    renderScene(animation);
    play(0.2);
    const [staggered = [], together = []] = lists();
    expect(opacity(staggered[0])).toBeGreaterThan(opacity(staggered[5]));
    expect(opacity(together[0])).toBe(opacity(together[5]));
    play(1);
    expect(staggered.map(opacity)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it("등장 거리만큼 아래에서 올라오고, 쉬었다가 모두 함께 사라진다", () => {
    renderScene(animation, { params: { distance: 40 } });
    play(0.02);
    const [, together = []] = lists();
    const first = together[0];
    const y = () =>
      first instanceof HTMLElement
        ? Number(/translateY\((.+)px\)/.exec(first.style.transform)?.[1])
        : Number.NaN;
    expect(y()).toBeGreaterThan(30);
    play(1.5);
    expect(y()).toBe(0);
    play(0.98); // 2.5 s: enter 0.85 + hold 1.4, then most of the 0.3 s leave
    expect(
      lists()
        .flat()
        .every((li) => opacity(li) < 0.2),
    ).toBe(true);
  });

  it("다시 등장을 누르면 처음부터 다시 나타난다", async () => {
    renderScene(animation);
    play(1.5);
    expect(opacity(lists()[0]?.[5])).toBe(1);
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "다시 등장" }));
    play(0.05);
    expect(opacity(lists()[0]?.[5])).toBe(0);
  });

  it("처음부터 멈춘 화면은 다 나타난 모습을 보여 준다", () => {
    renderScene(animation, { paused: true });
    play(0.05);
    expect(
      lists()
        .flat()
        .every((li) => opacity(li) === 1),
    ).toBe(true);
  });

  it("썸네일은 머리글과 격자 없이 네 개만 그린다", () => {
    renderScene(animation, { thumb: true });
    expect(lists().map((items) => items.length)).toEqual([4, 4]);
    expect(screen.queryByText("순차 등장")).toBeNull();
    expect(screen.queryByRole("button", { name: "다시 등장" })).toBeNull();
  });
});

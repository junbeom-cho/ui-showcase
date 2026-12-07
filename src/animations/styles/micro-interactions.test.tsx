import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { play, renderScene, useFakeFrames } from "@/test/scene-test-utils";
import { animation } from "./micro-interactions";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const user = userEvent.setup();
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const scaleOf = (el: Element | null | undefined) => {
  const style =
    el instanceof HTMLElement || el instanceof SVGElement
      ? el.style
      : undefined;
  return Number(/scale\(([-\d.e]+)\)/.exec(style?.transform ?? "")?.[1]);
};
const heart = () => button("좋아요").querySelector("svg");
const dots = () =>
  [...button("좋아요").querySelectorAll("span")].filter(
    (el) => el instanceof HTMLElement,
  );

describe("micro-interactions", () => {
  it("좋아요를 누르면 하트가 튀어 오르고 점이 퍼졌다 사라지며, 다시 누르면 취소된다", async () => {
    renderScene(animation);
    await user.click(button("좋아요"));
    expect(button("좋아요")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("좋아요 25")).toBeInTheDocument();
    play(0.2);
    expect(scaleOf(heart())).toBeGreaterThan(1.2);
    expect(dots().every((d) => Number(d.style.opacity) > 0)).toBe(true);
    play(1);
    expect(scaleOf(heart())).toBeCloseTo(1, 5);
    expect(dots().every((d) => d.style.opacity === "0")).toBe(true);

    await user.click(button("좋아요"));
    expect(screen.getByText("좋아요 24")).toBeInTheDocument();
    play(0.2);
    expect(dots().every((d) => d.style.opacity === "0")).toBe(true);
  });

  it("저장은 책갈피가 위에서 떨어지며 저장됨으로 바뀐다", async () => {
    renderScene(animation);
    await user.click(button("저장"));
    expect(screen.getByText("저장됨")).toBeInTheDocument();
    play(0.05);
    const bookmark = button("저장").querySelector("svg");
    expect(bookmark?.style.transform).toMatch(/^translateY\(-/);
    play(1);
    expect(bookmark?.style.transform).toMatch(
      /^translateY\(0px\) scaleY\(1\)$/,
    );
  });

  it("스위치를 켜면 손잡이가 늘어나며 건너가 제자리에서 둥글게 돌아온다", async () => {
    renderScene(animation);
    await user.click(screen.getByRole("switch", { name: "알림" }));
    expect(screen.getByRole("switch", { name: "알림" })).toBeChecked();
    expect(screen.getByText("켜짐")).toBeInTheDocument();
    const knob = screen.getByRole("switch").firstElementChild;
    if (!(knob instanceof HTMLElement)) throw new Error("no knob");
    play(0.15);
    expect(
      Number(/scaleX\((.+)\)/.exec(knob.style.transform)?.[1]),
    ).toBeGreaterThan(1.2);
    play(1);
    expect(knob.style.transform).toBe("translateX(20px) scaleX(1)");
  });

  it("복사는 복사됨으로 바뀌었다가 잠시 뒤 돌아온다", async () => {
    renderScene(animation);
    await user.click(button("링크 복사"));
    expect(button("복사됨")).toBeInTheDocument();
    play(1.7);
    expect(button("링크 복사")).toBeInTheDocument();
  });

  it("보내기는 보내는 중 → 보냄 → 보내기로 이어지고 그동안 다시 누를 수 없다", async () => {
    renderScene(animation);
    await user.click(button("보내기"));
    expect(button("보내는 중")).toBeDisabled();
    play(0.3);
    expect(
      button("보내는 중").firstElementChild?.getAttribute("style"),
    ).toMatch(/rotate\(/);
    play(0.7);
    expect(button("보냄")).toBeDisabled();
    play(1.4);
    expect(button("보내기")).toBeEnabled();
  });

  it("별점을 누를 때마다 한 칸씩 오르고 5점 다음은 1점이며, 별이 차례로 튄다", async () => {
    renderScene(animation);
    await user.click(button(/^별점 3점/));
    expect(button(/^별점 4점/)).toBeInTheDocument();
    expect(screen.getByText("별점 4점")).toBeInTheDocument();
    play(0.1);
    const stars = [...button(/^별점 4점/).querySelectorAll("svg")];
    expect(scaleOf(stars[0])).toBeGreaterThan(scaleOf(stars[3]));
    expect(scaleOf(stars[4])).toBe(1);
    await user.click(button(/^별점 4점/));
    await user.click(button(/^별점 5점/));
    expect(button(/^별점 1점/)).toBeInTheDocument();
  });

  it("과장 정도가 0이면 눌러도 크기가 변하지 않는다", async () => {
    renderScene(animation, { params: { exaggeration: 0 } });
    await user.click(button("좋아요"));
    await user.click(screen.getByRole("switch"));
    play(0.15);
    expect(scaleOf(heart())).toBe(1);
    const knob = screen.getByRole("switch").firstElementChild;
    expect(knob instanceof HTMLElement && knob.style.transform).toMatch(
      /scaleX\(1\)$/,
    );
  });

  it("4초 동안 누르지 않으면 부품을 하나씩 스스로 누른다", () => {
    renderScene(animation);
    play(0.1);
    expect(screen.getByText("좋아요 25")).toBeInTheDocument();
    play(1.3);
    expect(screen.getByText("저장됨")).toBeInTheDocument();
    play(1.3);
    expect(screen.getByText("켜짐")).toBeInTheDocument();
  });

  it("직접 누르면 4초 동안은 스스로 누르지 않는다", async () => {
    renderScene(animation);
    await user.click(button("저장"));
    play(3.9);
    expect(screen.getByText("좋아요 24")).toBeInTheDocument();
    expect(button("링크 복사")).toBeInTheDocument();
    play(0.3); // 4.2 s: the demo is back, at its fourth widget
    expect(button("복사됨")).toBeInTheDocument();
  });

  it("썸네일은 누른 직후에도 데모를 계속 돌린다", async () => {
    renderScene(animation, { thumb: true });
    await user.click(button("저장"));
    play(0.1);
    expect(screen.getByText("좋아요 25")).toBeInTheDocument();
  });
});

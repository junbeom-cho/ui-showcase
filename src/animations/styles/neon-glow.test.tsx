import { fireEvent, screen } from "@testing-library/react";
import { play, renderScene, useFakeFrames } from "@/test/scene-test-utils";
import { animation } from "./neon-glow";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const on = (el: Element | null | undefined) =>
  el instanceof HTMLElement || el instanceof SVGElement
    ? Number(el.style.getPropertyValue("--on"))
    : Number.NaN;
const letter = (ch: string) => screen.getByText(ch);
const stage = (container: HTMLElement) => {
  const root = container.firstElementChild;
  if (!(root instanceof HTMLElement)) throw new Error("no stage");
  return root;
};

describe("neon-glow", () => {
  it("OPEN과 열려 있어요를 글자마다 따로 켜진 관으로 그린다", () => {
    renderScene(animation);
    for (const ch of ["O", "P", "E", "N", "열", "려", "있", "어", "요"])
      expect(on(letter(ch))).toBe(1);
  });

  it("색 슬라이더가 관의 색과 짝을 이루는 테두리 색을 정한다", () => {
    const { container } = renderScene(animation, { params: { hue: 100 } });
    expect(stage(container).style.getPropertyValue("--hue")).toBe("100");
    expect(stage(container).style.getPropertyValue("--hue2")).toBe("330");
  });

  it("누르고 있으면 전원이 꺼지고, 놓으면 몇 번 깜빡이다 다시 켜진다", () => {
    const { container } = renderScene(animation, { params: { flicker: 0 } });
    const root = stage(container);
    play(0.1);
    fireEvent.pointerDown(root, { clientX: 10, clientY: 10 });
    play(0.2);
    expect(on(letter("O"))).toBe(0);
    expect(
      Number(
        root.children[2]
          ?.getAttribute("style")
          ?.match(/opacity: ([\d.]+)/)?.[1],
      ),
    ).toBe(0);

    fireEvent.pointerUp(root);
    const seen = new Set<number>();
    for (let i = 0; i < 30; i++) {
      play(0.016);
      seen.add(on(letter("O")));
    }
    expect([...seen].some((v) => v < 0.1)).toBe(true);
    expect(seen.has(1)).toBe(true);
    play(1);
    expect(on(letter("O"))).toBe(1);
  });

  it("깜빡임 0이면 글자는 꺼지지 않고, 안쪽 하트만 박자에 맞춰 켜졌다 꺼진다", () => {
    const { container } = renderScene(animation, { params: { flicker: 0 } });
    const inner = container.querySelectorAll("svg")[1];
    const letters = ["O", "P", "E", "N", "열", "려", "있", "어", "요"];
    let dimmest = 1;
    const heart = new Set<number>();
    for (let i = 0; i < 100; i++) {
      play(0.05);
      dimmest = Math.min(dimmest, ...letters.map((ch) => on(letter(ch))));
      heart.add(on(inner));
    }
    expect(dimmest).toBe(1);
    expect([...heart].sort((a, b) => a - b)).toEqual([0.04, 1]);
  });

  it("깜빡임을 올리면 고장 난 글자가 가끔 흐려진다", () => {
    renderScene(animation, { params: { flicker: 1 } });
    let dimmest = 1;
    for (let i = 0; i < 600; i++) {
      play(0.05);
      dimmest = Math.min(dimmest, on(letter("E")), on(letter("어")));
    }
    expect(dimmest).toBeLessThan(0.5);
  });
});

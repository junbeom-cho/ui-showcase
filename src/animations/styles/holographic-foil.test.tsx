import { fireEvent, screen } from "@testing-library/react";
import {
  play,
  renderScene,
  stubRects,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./holographic-foil";

beforeEach(() => {
  useFakeFrames();
  stubRects(() => ({ x: 0, y: 0, width: 400, height: 400 }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function setup(options: Parameters<typeof renderScene>[1] = {}) {
  const view = renderScene(animation, options);
  const root = view.container.firstElementChild;
  const card = screen.getByText("빛의 결정").closest('[style*="--rx"]');
  if (!(root instanceof HTMLElement) || !(card instanceof HTMLElement))
    throw new Error("no card");
  const prop = (name: string) => card.style.getPropertyValue(name);
  return { root, card, prop };
}

describe("holographic-foil", () => {
  it("포인터가 오른쪽 끝에 있으면 카드가 그쪽으로 기울고 빛이 오른쪽으로 옮겨 간다", () => {
    const { root, prop } = setup();
    fireEvent.pointerMove(root, { clientX: 400, clientY: 200 });
    play(2);
    expect(prop("--ry")).toBe("16.00deg");
    expect(Number.parseFloat(prop("--rx"))).toBeCloseTo(0, 1);
    expect(prop("--mx")).toBe("95.00%");
    expect(prop("--hyp")).toBe("1.000");
  });

  it("기울기 크기 0이면 빛만 움직이고 카드는 기울지 않는다", () => {
    const { root, prop } = setup({ params: { tilt: 0 } });
    fireEvent.pointerMove(root, { clientX: 0, clientY: 0 });
    play(2);
    expect(Number.parseFloat(prop("--ry"))).toBeCloseTo(0, 5);
    expect(prop("--mx")).toBe("5.00%");
  });

  it("포인터가 없으면 빛이 스스로 돌고, 멈추면 그 자리에 선다", () => {
    const playing = setup();
    play(0.5);
    const a = playing.prop("--ry");
    play(0.5);
    expect(playing.prop("--ry")).not.toBe(a);
    expect(playing.prop("--foil")).toBe("0.7");
  });

  it("멈춘 화면은 시간이 흘러도 같은 모습이다", () => {
    const { prop } = setup({ paused: true });
    play(0.1);
    const frozen = prop("--ry");
    play(2);
    expect(prop("--ry")).toBe(frozen);
  });
});

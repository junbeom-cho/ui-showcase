import { fireEvent, screen } from "@testing-library/react";
import {
  addMethod,
  play,
  renderScene,
  stubRects,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./svg-line-drawing";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const picture = () =>
  screen.getByRole("img", { name: "집과 나무, 해가 있는 선 그림" });
const paths = () => [...picture().querySelectorAll("path")];
const visible = () =>
  paths().filter((p) => p.style.visibility === "visible").length;
const readout = () => {
  const box = document.querySelector('[aria-live="off"]');
  return {
    state: box?.children[0]?.textContent ?? "",
    dash: box?.children[1]?.textContent ?? "",
  };
};
const stage = () => readout().state.split(" · ")[0];

describe("svg-line-drawing", () => {
  it("그리기 → 색 채우기 → 완성 → 색 빼기 → 지우기 → 빈 종이를 돌고 다시 그린다", () => {
    renderScene(animation);
    const seen: string[] = [];
    for (let t = 0; t < 10; t += 0.05) {
      play(0.05);
      const s = stage() ?? "";
      if (seen.at(-1) !== s) seen.push(s);
    }
    expect(seen).toEqual([
      "그리는 중",
      "색 채우기",
      "완성",
      "색 빼기",
      "지우는 중",
      "빈 종이",
      "그리는 중",
    ]);
  });

  it("땅부터 한 획씩 순서대로 그리고, 완성되면 모든 선과 색이 보이며, 다 지우면 비어 있다", () => {
    renderScene(animation);
    play(0.1);
    expect(readout().state).toBe("그리는 중 · 땅");
    expect(visible()).toBe(1);
    play(6.4); // 6.5 s: finished and filled
    expect(readout().state).toBe("완성");
    expect(visible()).toBe(paths().length);
    const walls = paths()[1];
    expect(walls?.style.fillOpacity).toBe("1");
    expect(walls?.style.strokeDashoffset).toBe("0");
    play(2.7); // 9.2 s: erased
    expect(readout().state).toBe("빈 종이");
    expect(visible()).toBe(0);
  });

  it("순서 간격 0이면 모든 선을 한꺼번에 그린다", () => {
    renderScene(animation, { params: { stagger: 0 } });
    play(0.3);
    expect(visible()).toBe(paths().length);
  });

  it("선 굵기를 모든 선에 적용한다", () => {
    renderScene(animation, { params: { strokeWidth: 5 } });
    play(0.05);
    expect(paths().every((p) => p.style.strokeWidth === "5")).toBe(true);
  });

  it("길이를 잴 수 없으면 400으로 어림하고, 잴 수 있으면 점선 한 칸을 선 길이에 맞추고 펜 끝을 보여 준다", () => {
    const { unmount } = renderScene(animation);
    play(0.1);
    expect(readout().dash).toMatch(/^dasharray 401 · dashoffset \d+$/);
    expect(picture().querySelector("circle")?.style.visibility).toBe("hidden");
    unmount();

    const undoLength = addMethod(
      SVGElement.prototype,
      "getTotalLength",
      () => 100,
    );
    const undoPoint = addMethod(
      SVGElement.prototype,
      "getPointAtLength",
      (at: number) => ({ x: at, y: 7 }),
    );
    try {
      renderScene(animation);
      play(0.45); // halfway through the first stroke
      expect(readout().dash).toMatch(/^dasharray 101 · dashoffset \d+$/);
      const tip = picture().querySelector("circle");
      expect(tip?.style.visibility).toBe("visible");
      expect(Number(tip?.getAttribute("cx"))).toBeGreaterThan(0);
      expect(Number(tip?.getAttribute("cx"))).toBeLessThan(100);
      expect(tip?.getAttribute("cy")).toBe("7");
    } finally {
      undoLength();
      undoPoint();
    }
  });

  it("멈춘 화면은 다 그린 그림을 보여 준다", () => {
    renderScene(animation, { paused: true });
    play(0.05);
    expect(readout().state).toBe("완성");
    expect(visible()).toBe(paths().length);
  });

  it("무대 위에서 마우스를 옮기면 시간 막대처럼 그리는 과정을 넘겨 보고, 떠나면 거기서 이어 간다", () => {
    stubRects(() => ({ x: 0, y: 0, width: 400, height: 300 }));
    const { container } = renderScene(animation);
    const box = container.firstElementChild;
    if (!box) throw new Error("no stage");
    const head =
      screen.getByText("그리기").parentElement?.previousElementSibling
        ?.lastElementChild;
    if (!(head instanceof HTMLElement)) throw new Error("no head");
    play(0.05);
    fireEvent.pointerMove(box, { clientX: 100, clientY: 100 });
    play(0.05);
    expect(stage()).toBe("그리는 중");
    expect(head.style.left).toBe("25%");
    fireEvent.pointerMove(box, { clientX: 260, clientY: 100 });
    play(0.05);
    expect(readout().state).toBe("완성");
    expect(head.style.left).toBe("65%");
    fireEvent.pointerLeave(box);
    play(0.5);
    expect(readout().state).toBe("완성");
  });

  it("썸네일은 설명과 시간 막대가 없고 마우스로 넘기지 않는다", () => {
    stubRects(() => ({ x: 0, y: 0, width: 400, height: 300 }));
    const { container } = renderScene(animation, { thumb: true });
    expect(screen.queryByText("그리기")).toBeNull();
    expect(document.querySelector('[aria-live="off"]')).toBeNull();
    const box = container.firstElementChild;
    if (!box) throw new Error("no stage");
    fireEvent.pointerMove(box, { clientX: 260, clientY: 100 });
    play(0.1);
    expect(visible()).toBe(1);
  });
});

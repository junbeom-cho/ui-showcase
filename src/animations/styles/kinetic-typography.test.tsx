import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { play, renderScene, useFakeFrames } from "@/test/scene-test-utils";
import { animation } from "./kinetic-typography";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const line = () => screen.getByLabelText("MOVE YOUR TYPE", { selector: "p" });
const letters = (p: HTMLElement) =>
  [...p.children].filter((el) => el instanceof HTMLElement);
const label = (container: HTMLElement) =>
  container.firstElementChild?.firstElementChild?.textContent;

describe("kinetic-typography", () => {
  it("글자마다 따로 움직이며 물결 → 늘이기 → 돌기를 4초씩 돌아가며 한다", () => {
    const { container } = renderScene(animation);
    play(0.5);
    expect(label(container)).toBe("물결");
    const [first, second] = letters(line());
    expect(first?.style.transform).not.toBe(second?.style.transform);
    expect(first?.style.color).toBe("rgb(255, 77, 46)");
    play(3.5);
    expect(label(container)).toBe("늘이기");
    play(4);
    expect(label(container)).toBe("돌기");
    expect(first?.style.transform).toMatch(/rotate\(/);
  });

  it("움직임 크기 0이면 글자가 제자리에 있다", () => {
    renderScene(animation, { params: { amplitude: 0 } });
    play(0.5);
    for (const el of letters(line())) {
      const t = el.style.transform;
      expect(Number(/translateY\(([-\d.e]+)em\)/.exec(t)?.[1])).toBeCloseTo(
        0,
        9,
      );
      expect(t).toMatch(/scale\(1(, 1)?\)/);
    }
  });

  it("시차 0이면 모든 글자가 똑같이 움직인다", () => {
    renderScene(animation, { params: { stagger: 0 } });
    play(0.5);
    const transforms = new Set(letters(line()).map((el) => el.style.transform));
    expect(transforms.size).toBe(1);
  });

  it("입력한 글자가 움직이는 글자가 된다", async () => {
    renderScene(animation);
    const input = screen.getByRole("textbox", { name: "움직일 글자" });
    const user = userEvent.setup();
    await user.tripleClick(input);
    await user.keyboard("안녕");
    const p = screen.getByLabelText("안녕", { selector: "p" });
    expect(letters(p).map((el) => el.textContent)).toEqual(["안", "녕"]);
  });

  it("썸네일은 입력 칸이 없다", () => {
    renderScene(animation, { thumb: true });
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

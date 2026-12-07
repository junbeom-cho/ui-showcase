import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  play,
  renderScene,
  setLayout,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./text-effects";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const SENTENCE = "안녕하세요, 반갑습니다";
const PHRASE = "비밀 메시지를 찾았습니다";
const ACCENT = "rgb(94, 234, 212)";

/** The element right after the screen-reader copy that starts with `text`. */
const after = (text: string) => {
  const el = screen.getByText((content) => content.startsWith(text), {
    selector: ".sr-only",
  }).nextElementSibling;
  if (!(el instanceof HTMLElement)) throw new Error(`nothing after ${text}`);
  return el;
};
const typed = () => after(SENTENCE).textContent;
const caret = () => after(SENTENCE).nextElementSibling;
/** the 24 scramble slots, after their screen-reader copy */
const cells = () => {
  const copy = screen.getByText((content) => content.startsWith(PHRASE), {
    selector: ".sr-only",
  });
  return [...(copy.parentElement?.children ?? [])].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el !== copy,
  );
};
const decoded = () =>
  cells()
    .map((c) => c.textContent)
    .join("");
const track = () => after("오늘만 무료 배송");
const slide = () =>
  -Number(/translate3d\(([-\d.]+)px/.exec(track().style.transform)?.[1]);

/** Every distinct value `read` gives, frame by frame, over `seconds`. */
function watch(seconds: number, read: () => string | null | undefined) {
  const seen: string[] = [];
  for (let t = 0; t < seconds; t += 0.016) {
    play(0.016);
    const v = read() ?? "";
    if (seen.at(-1) !== v) seen.push(v);
  }
  return seen;
}

describe("text-effects", () => {
  it("타자기는 한글을 자모부터 조합하며 한 타씩 친다", () => {
    renderScene(animation);
    expect(watch(0.6, typed).slice(0, 6)).toEqual([
      "ㅇ",
      "아",
      "안",
      "안ㄴ",
      "안녀",
      "안녕",
    ]);
  });

  it("다 친 문장은 잠시 머물며 커서가 깜빡이고, 빠르게 지운 뒤 다음 문장을 친다", () => {
    renderScene(animation);
    play(2.5);
    expect(typed()).toBe(SENTENCE);
    const blinks = watch(1.2, () => {
      const el = caret();
      return el instanceof HTMLElement ? el.style.opacity : "";
    });
    expect(blinks.length).toBeGreaterThanOrEqual(2);
    play(1.5);
    expect(typed()).toMatch(/^한/);
  });

  it("타자 속도를 올리면 같은 시간에 더 많이 친다", () => {
    renderScene(animation, { params: { typeSpeed: 30 } });
    play(1);
    expect(typed()).toBe(SENTENCE);
  });

  it("스크램블은 같은 종류의 무작위 글자로 시작해 왼쪽부터 진짜 글자로 굳는다", () => {
    renderScene(animation);
    play(0.1);
    const start = cells();
    expect(decoded()).not.toBe(PHRASE);
    // a Hangul slot shows a Hangul syllable, so the line keeps its width
    expect(start[0]?.textContent).toMatch(/^[가-힣]$/);
    expect(start[0]?.style.color).toBe(ACCENT);
    play(1.6);
    expect(decoded()).toBe(PHRASE);
    expect(cells()[0]?.style.color).toBe("rgb(228, 228, 231)");
  });

  it("스크램블 길이를 늘리면 더 오래 뒤섞인다", () => {
    renderScene(animation, { params: { scrambleLength: 3 } });
    play(1.7);
    expect(decoded()).not.toBe(PHRASE);
  });

  it("멈춘 화면은 다 친 문장과 다 풀린 문구를 보여 준다", () => {
    renderScene(animation, { paused: true });
    play(0.05);
    expect(typed()).toBe(SENTENCE);
    expect(decoded()).toBe(PHRASE);
    play(2);
    expect(typed()).toBe(SENTENCE);
  });

  it("띠는 띠 속도만큼 왼쪽으로 흐르고, 한 벌의 폭을 지나면 처음 자리로 돌아간다", () => {
    const { unmount } = renderScene(animation);
    play(1);
    expect(slide()).toBeCloseTo(90, -1);
    unmount();

    renderScene(animation, { params: { tickerSpeed: 300 } });
    const copy = track().firstElementChild;
    if (!copy) throw new Error("no copy");
    setLayout(copy, { offsetWidth: 250 });
    play(1);
    expect(slide()).toBeLessThan(250);
    expect(slide()).toBeCloseTo(50, -1);
  });

  it("띠에 마우스를 올리면 서서히 멈추고, 떠나면 다시 흐른다", () => {
    renderScene(animation);
    const band = track().parentElement;
    if (!band) throw new Error("no band");
    play(0.5);
    fireEvent.pointerEnter(band);
    play(1);
    const stopped = slide();
    play(1);
    expect(slide() - stopped).toBeLessThan(1);
    fireEvent.pointerLeave(band);
    play(1);
    expect(slide() - stopped).toBeGreaterThan(50);
  });

  it("내 문장을 쓰면 세 효과가 모두 그 문장을 쓴다", async () => {
    const user = userEvent.setup();
    renderScene(animation);
    await user.type(
      screen.getByRole("textbox", { name: "효과를 줄 문장" }),
      "고양이",
    );
    expect(
      screen.getAllByText("고양이", { selector: ".sr-only" }),
    ).toHaveLength(2);
    expect(
      screen.getByText((c) => c.startsWith("고양이, 오늘만")),
    ).toBeInTheDocument();
    play(2);
    const [typewriterCopy] = screen.getAllByText("고양이", {
      selector: ".sr-only",
    });
    expect(typewriterCopy?.nextElementSibling?.textContent).toBe("고양이");
  });

  it("썸네일은 구역 이름과 입력 칸을 뺀다", () => {
    renderScene(animation, { thumb: true });
    expect(screen.queryByText("01 · 타자기 typewriter")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

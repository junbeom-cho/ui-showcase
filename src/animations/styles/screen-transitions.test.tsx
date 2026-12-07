import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { play, renderScene, useFakeFrames } from "@/test/scene-test-utils";
import { animation } from "./screen-transitions";

beforeEach(() => {
  useFakeFrames();
});
afterEach(() => {
  vi.useRealTimers();
});

const user = userEvent.setup();
const button = (name: string) => screen.getByRole("button", { name });
const screens = () => {
  const list = button("책방 오후 연남").parentElement;
  const detail = button("목록으로").parentElement?.parentElement;
  const card = detail?.nextElementSibling;
  if (
    !list ||
    !(detail instanceof HTMLElement) ||
    !(card instanceof HTMLElement)
  )
    throw new Error("no screens");
  return { list, detail, card };
};
const opacity = (el: HTMLElement) => Number(el.style.opacity);
/** the transition kind chosen in the 전환 방식 group */
const chosen = () =>
  screen
    .getAllByRole("button", { pressed: true })
    .map((b) => b.textContent)
    .find((label) =>
      ["페이드", "밀어내기", "확대", "공유 요소"].includes(label ?? ""),
    );

describe("screen-transitions", () => {
  it("항목을 누르면 그 그림이 커지며 상세 화면이 되고, 뒤로 버튼은 목록으로 돌아간다", async () => {
    renderScene(animation);
    await user.click(button("모래시계 커피 성수"));
    play(0.2);
    const { list, detail, card } = screens();
    expect(card.style.display).toBe("block");
    expect(opacity(list)).toBeGreaterThan(0);
    expect(opacity(list)).toBeLessThan(1);
    expect(screen.getAllByText("모래시계 커피")).toHaveLength(2);
    play(1);
    expect(card.style.display).toBe("none");
    expect(opacity(list)).toBe(0);
    expect(opacity(detail)).toBe(1);

    await user.click(button("목록으로"));
    play(1);
    expect(opacity(list)).toBe(1);
    expect(opacity(detail)).toBe(0);
  });

  it("공유 요소 전환에서 글은 그림이 도착한 뒤에 올라온다", async () => {
    renderScene(animation);
    await user.click(button("물빛 정원 마포"));
    play(0.15);
    const body = screen.getAllByText("물빛 정원")[1]?.parentElement;
    expect(body?.style.opacity).toBe("0");
    play(1);
    expect(body?.style.opacity).toBe("1");
    const rise = /translateY\((.+)px\)/.exec(body?.style.transform ?? "");
    expect(Number(rise?.[1])).toBeCloseTo(0, 5);
  });

  it("페이드는 두 화면의 투명도만 바꾼다", async () => {
    renderScene(animation);
    await user.click(button("페이드"));
    expect(chosen()).toBe("페이드");
    play(0.2);
    const { list, detail } = screens();
    expect(opacity(list)).toBeGreaterThan(0);
    expect(opacity(list)).toBeLessThan(1);
    expect(opacity(list) + opacity(detail)).toBeCloseTo(1, 5);
    expect(list.style.transform).toBe("");
    play(1);
    expect(opacity(detail)).toBe(1);
  });

  it("밀어내기는 새 화면이 옆에서 들어오고 옛 화면은 왼쪽으로 비켜 어두워진다", async () => {
    renderScene(animation);
    await user.click(button("밀어내기"));
    play(1);
    const { list, detail } = screens();
    expect(list.style.transform).toBe("translateX(-30%)");
    expect(list.style.filter).toBe("brightness(0.75)");
    expect(detail.style.transform).toBe("translateX(0%)");
  });

  it("확대는 옛 화면이 커지며 사라지고 새 화면이 작은 데서 커진다", async () => {
    renderScene(animation);
    await user.click(button("확대"));
    play(0.2);
    const { list, detail } = screens();
    expect(detail.style.transform).toMatch(/^scale\(0\.9\d*\)$/);
    play(1);
    expect(list.style.transform).toBe("scale(1.06)");
    expect(opacity(list)).toBe(0);
    expect(detail.style.transform).toBe("scale(1)");
  });

  it("전환 길이를 늘리면 같은 순간에 아직 넘어가는 중이다", async () => {
    renderScene(animation, { params: { duration: 1.5 } });
    await user.click(button("페이드"));
    play(0.6);
    expect(opacity(screens().detail)).toBeLessThan(0.5);
    play(1.2);
    expect(opacity(screens().detail)).toBe(1);
  });

  it("누르지 않으면 스스로 열고 닫으며, 시간이 지나면 전환 방식도 바꿔 본다", () => {
    renderScene(animation);
    play(1);
    expect(opacity(screens().detail)).toBe(1);
    expect(screen.getAllByText("책방 오후")).toHaveLength(2);
    play(1.8);
    expect(opacity(screens().list)).toBe(1);
    expect(chosen()).toBe("공유 요소");
    play(6.3); // 9.1 s
    expect(chosen()).toBe("확대");
  });

  it("직접 누르면 5초 동안 스스로 넘기지 않는다", async () => {
    renderScene(animation);
    await user.click(button("아침 빵집 카페 을지로"));
    play(4.5);
    expect(opacity(screens().detail)).toBe(1);
    expect(screen.getAllByText("아침 빵집 카페")).toHaveLength(2);
  });

  it("멈춘 화면에서는 눌러도 전환이 시작 지점에 머문다", async () => {
    renderScene(animation, { paused: true });
    play(0.05);
    await user.click(button("책방 오후 연남"));
    play(1);
    expect(opacity(screens().list)).toBe(1);
    expect(opacity(screens().detail)).toBe(0);
  });

  it("썸네일은 전환 방식 버튼 없이 처음부터 방식을 바꿔 가며 돌린다", () => {
    renderScene(animation, { thumb: true });
    expect(screen.queryByRole("group", { name: "전환 방식" })).toBeNull();
    expect(button("책방 오후 연남")).toHaveAttribute("tabindex", "-1");
    play(1);
    // the first kind in thumbnails is fade: no travelling picture
    expect(screens().card.style.display).toBe("none");
    expect(opacity(screens().detail)).toBe(1);
  });
});

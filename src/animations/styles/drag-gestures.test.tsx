import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  addMethod,
  play,
  renderScene,
  setLayout,
  useFakeFrames,
} from "@/test/scene-test-utils";
import { animation } from "./drag-gestures";

const user = userEvent.setup();
let undoCapture = () => {};

beforeEach(() => {
  useFakeFrames();
  // jsdom has no pointer capture; the scene only asks for it
  undoCapture = addMethod(Element.prototype, "setPointerCapture", () => {});
});
afterEach(() => {
  undoCapture();
  vi.useRealTimers();
});

const handle = (title: string) =>
  screen.getByRole("button", { name: new RegExp(`^${title} 옮기기`) });
const row = (title: string) => {
  const li = handle(title).closest("li");
  if (!li) throw new Error(`no row for ${title}`);
  return li;
};
const position = (title: string) => row(title).getAttribute("aria-posinset");
const announced = () =>
  document.querySelector('[aria-live="assertive"]')?.textContent;
/** the sliding part of a mail row: the first div around its subject line */
const mailRow = (subject: string) => {
  const fg = screen.getByText(subject).closest("div");
  if (!fg) throw new Error(`no mail row for ${subject}`);
  return fg;
};
/** how far a mail row is slid, in percent of its width (negative = left) */
const slid = (subject: string) =>
  Number(/translateX\((.+)%\)/.exec(mailRow(subject).style.transform)?.[1]);
const MAIL = "회의 자료 공유드려요";
const mouse = {
  pointerId: 1,
  isPrimary: true,
  pointerType: "mouse",
  button: 0,
};

/** Presses on a mail row, moves it sideways by each offset in turn (ms apart) and lets go. */
function swipe(subject: string, moves: number[], gap = 20, restBefore = 0) {
  const fg = mailRow(subject);
  fireEvent.pointerDown(fg, { ...mouse, clientX: 400, clientY: 50 });
  for (const dx of moves) {
    play(gap / 1000);
    fireEvent.pointerMove(fg, { ...mouse, clientX: 400 + dx, clientY: 50 });
  }
  play(restBefore / 1000);
  fireEvent.pointerUp(fg, { ...mouse, clientX: 400 + (moves.at(-1) ?? 0) });
}

describe("drag-gestures", () => {
  it("재생목록 다섯 곡과 메일 다섯 통, 사용법을 보여 준다", () => {
    renderScene(animation);
    expect(screen.getByText("내 재생목록")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(position("밤산책")).toBe("1");
    expect(position("첫차")).toBe("5");
    expect(screen.getByText("5개")).toBeInTheDocument();
    expect(screen.getByText(/손잡이를 끌거나/)).toBeInTheDocument();
  });

  it("마우스로 끌어 내리면 반 줄을 넘을 때마다 순서가 바뀌고 놓으면 알린다", () => {
    renderScene(animation);
    const li = row("밤산책");
    fireEvent.pointerDown(li, { ...mouse, clientY: 0 });
    // jsdom rows are 0 px tall, so the scene counts one pixel as one row
    fireEvent.pointerMove(li, { ...mouse, clientY: 2.2 });
    play(0.05);
    expect(position("밤산책")).toBe("3");
    expect(position("창문 너머")).toBe("1");
    expect(li.style.zIndex).toBe("3");
    fireEvent.pointerUp(li, { ...mouse, clientY: 2.2 });
    expect(announced()).toBe("밤산책을 3번째로 옮겼습니다.");
    play(1);
    expect(li.style.zIndex).toBe("1");
  });

  it("터치는 손잡이를 잡았을 때만 끈다", () => {
    renderScene(animation);
    const touch = { ...mouse, pointerType: "touch" };
    fireEvent.pointerDown(screen.getByText("여름의 끝"), {
      ...touch,
      clientY: 0,
    });
    fireEvent.pointerMove(row("여름의 끝"), { ...touch, clientY: -2 });
    play(0.05);
    expect(position("여름의 끝")).toBe("3");

    fireEvent.pointerDown(handle("여름의 끝"), { ...touch, clientY: 0 });
    fireEvent.pointerMove(row("여름의 끝"), { ...touch, clientY: -2 });
    play(0.05);
    expect(position("여름의 끝")).toBe("1");
  });

  it("키보드로 Space를 눌러 들고 화살표로 옮긴 뒤 Space로 내려놓는다", async () => {
    renderScene(animation);
    act(() => handle("밤산책").focus());
    await user.keyboard(" ");
    expect(handle("밤산책")).toHaveAttribute("aria-pressed", "true");
    expect(announced()).toBe(
      "밤산책을 들었습니다. 지금 1번째, 전체 5개. 위아래 화살표로 옮기고 Space로 내려놓으세요.",
    );
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(handle("밤산책")).toHaveAccessibleName("밤산책 옮기기, 3번째");
    expect(announced()).toBe("3번째로 옮겼습니다.");
    await user.keyboard("{ArrowUp}");
    expect(position("밤산책")).toBe("2");
    await user.keyboard(" ");
    expect(handle("밤산책")).toHaveAttribute("aria-pressed", "false");
    expect(announced()).toBe("밤산책을 2번째에 내려놓았습니다.");
    // the visible line under the list repeats the last announcement
    expect(
      screen.getAllByText("밤산책을 2번째에 내려놓았습니다."),
    ).toHaveLength(2);
  });

  it("Esc는 옮기기를 취소하고, 손잡이를 떠나면 그 자리에 내려놓는다", async () => {
    renderScene(animation);
    act(() => handle("첫차").focus());
    await user.keyboard(" {ArrowUp}{ArrowUp}");
    expect(position("첫차")).toBe("3");
    await user.keyboard("{Escape}");
    expect(position("첫차")).toBe("5");
    expect(announced()).toBe(
      "취소했습니다. 첫차를 원래 자리로 돌려놓았습니다.",
    );

    await user.keyboard(" {ArrowUp}");
    act(() => handle("첫차").blur());
    expect(handle("첫차")).toHaveAttribute("aria-pressed", "false");
    expect(announced()).toBe("첫차를 4번째에 내려놓았습니다.");
  });

  it("메일을 기준선 너머로 밀면 지우고, 실행 취소로 되돌린다", async () => {
    renderScene(animation);
    swipe(MAIL, [-10]);
    expect(screen.getByText("메일 1개를 삭제했습니다")).toBeInTheDocument();
    expect(announced()).toBe(
      "김하늘의 메일을 삭제했습니다. 실행 취소할 수 있습니다.",
    );
    play(1);
    expect(screen.getByText("4개")).toBeInTheDocument();
    expect(mailRow(MAIL).closest("[aria-hidden]")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "실행 취소" }));
    expect(announced()).toBe("되돌렸습니다.");
    expect(screen.getByText("5개")).toBeInTheDocument();
    expect(screen.queryByText("메일 1개를 삭제했습니다")).toBeNull();
    play(1);
    expect(slid(MAIL)).toBeCloseTo(0, 1);
  });

  it("조금만 밀면 버튼 두 개가 보이게 열리고, 한 번 누르면 닫힌다", () => {
    renderScene(animation);
    setLayout(mailRow(MAIL), { offsetWidth: 300 });
    swipe(MAIL, [-30, -90], 20, 200);
    play(2);
    expect(slid(MAIL)).toBeCloseTo(-36, 1);
    expect(screen.queryByText("메일 1개를 삭제했습니다")).toBeNull();

    const fg = mailRow(MAIL);
    fireEvent.pointerDown(fg, { ...mouse, clientX: 10, clientY: 50 });
    fireEvent.pointerUp(fg, { ...mouse, clientX: 10, clientY: 50 });
    play(2);
    expect(slid(MAIL)).toBeCloseTo(0, 1);
  });

  it("짧아도 빠르게 튕기면 지우고, 같은 거리를 천천히 밀면 제자리로 돌아온다", () => {
    renderScene(animation);
    setLayout(mailRow(MAIL), { offsetWidth: 300 });
    swipe(MAIL, [-20, -45], 400, 200);
    play(2);
    expect(slid(MAIL)).toBeCloseTo(0, 1);

    swipe(MAIL, [-20, -45], 20);
    expect(screen.getByText("메일 1개를 삭제했습니다")).toBeInTheDocument();
  });

  it("위아래로 끄는 손가락은 스크롤에 맡기고 메일을 움직이지 않는다", () => {
    renderScene(animation);
    const fg = mailRow(MAIL);
    fireEvent.pointerDown(fg, { ...mouse, clientX: 100, clientY: 50 });
    fireEvent.pointerMove(fg, { ...mouse, clientX: 98, clientY: 80 });
    fireEvent.pointerMove(fg, { ...mouse, clientX: 60, clientY: 80 });
    play(0.5);
    expect(slid(MAIL)).toBeCloseTo(0, 1);
  });

  it("기준 거리(60%)를 넘겨 밀고 멈췄다 놓아도 지운다", () => {
    renderScene(animation);
    setLayout(mailRow(MAIL), { offsetWidth: 300 });
    swipe(MAIL, [-30, -210], 20, 200);
    expect(screen.getByText("메일 1개를 삭제했습니다")).toBeInTheDocument();
  });

  it("스와이프 기준 거리를 늘리면 같은 거리를 밀어도 지우지 않고 열어 둔다", () => {
    renderScene(animation, { params: { swipeThreshold: 90 } });
    const fg = mailRow(MAIL);
    setLayout(fg, { offsetWidth: 300 });
    fireEvent.pointerDown(fg, { ...mouse, clientX: 400, clientY: 50 });
    fireEvent.pointerMove(fg, { ...mouse, clientX: 370, clientY: 50 });
    fireEvent.pointerMove(fg, { ...mouse, clientX: 190, clientY: 50 });
    play(0.2);
    const marker = screen.getAllByText("기준")[0]?.parentElement;
    expect(marker?.style.left).toBe("10%");
    expect(Number(marker?.style.opacity)).toBeGreaterThan(0.9);
    fireEvent.pointerUp(fg, { ...mouse, clientX: 190, clientY: 50 });
    play(2);
    expect(slid(MAIL)).toBeCloseTo(-36, 1);
    expect(screen.queryByText("메일 1개를 삭제했습니다")).toBeNull();
  });

  it("Tab으로 보관·삭제 버튼에 가면 줄이 열리고, 보관 버튼은 메일을 보관한다", async () => {
    renderScene(animation);
    const archive = screen.getByRole("button", { name: "김하늘의 메일 보관" });
    act(() => archive.focus());
    play(2);
    expect(slid(MAIL)).toBeCloseTo(-36, 1);
    expect(archive.style.width).toBe("18%");
    act(() => archive.blur());
    play(2);
    expect(slid(MAIL)).toBeCloseTo(0, 1);

    await user.click(archive);
    expect(screen.getByText("메일 1개를 보관했습니다")).toBeInTheDocument();
    expect(announced()).toBe(
      "김하늘의 메일을 보관했습니다. 실행 취소할 수 있습니다.",
    );
  });

  it("모두 지우면 빈 편지함을 보여 주고 다시 채울 수 있다", async () => {
    renderScene(animation);
    for (const from of [
      "김하늘",
      "택배 알림",
      "이도윤",
      "디자인 소식",
      "박서연",
    ])
      await user.click(
        screen.getByRole("button", { name: `${from}의 메일 삭제` }),
      );
    play(1.5);
    expect(screen.getByText("0개")).toBeInTheDocument();
    expect(screen.getByText("편지함을 모두 정리했습니다")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "다시 채우기" }));
    play(1);
    expect(screen.getByText("5개")).toBeInTheDocument();
    expect(screen.queryByText("편지함을 모두 정리했습니다")).toBeNull();
  });

  it("실행 취소 알림은 4.5초 뒤 저절로 사라진다", () => {
    renderScene(animation);
    swipe(MAIL, [-10]);
    // keyboard focus inside the scene keeps the self-playing demo away
    act(() => handle("밤산책").focus());
    play(4);
    expect(screen.getByText("메일 1개를 삭제했습니다")).toBeInTheDocument();
    play(1);
    expect(screen.queryByText("메일 1개를 삭제했습니다")).toBeNull();
  });

  it("손대기 전에는 스스로 노래를 옮기고, 손댄 뒤에는 4초를 기다렸다가 처음부터 다시 한다", () => {
    renderScene(animation);
    play(2);
    expect(position("창문 너머")).toBe("4");
    // a tap on a mail: no gesture, but the demo steps aside
    const fg = mailRow(MAIL);
    fireEvent.pointerDown(fg, { ...mouse, clientX: 10, clientY: 50 });
    fireEvent.pointerUp(fg, { ...mouse, clientX: 10, clientY: 50 });
    play(3.5);
    expect(position("창문 너머")).toBe("4");
    play(1);
    expect(position("창문 너머")).toBe("2");
  });

  it("썸네일은 머리글 없이 데모를 돌리며 노래를 옮기고 메일을 지웠다 되돌린다", () => {
    renderScene(animation, { thumb: true });
    expect(screen.queryByText("내 재생목록")).toBeNull();
    expect(handle("밤산책")).toHaveAttribute("tabindex", "-1");
    fireEvent.pointerDown(row("밤산책"), { ...mouse, clientY: 0 });
    fireEvent.pointerMove(row("밤산책"), { ...mouse, clientY: 3 });
    play(2);
    expect(position("밤산책")).toBe("1");
    expect(position("창문 너머")).toBe("4");
    play(2.3);
    expect(screen.getByText("메일 1개를 삭제했습니다")).toBeInTheDocument();
    play(1.7);
    expect(screen.queryByText("메일 1개를 삭제했습니다")).toBeNull();
  });

  it("멈춘 화면은 데모의 한 장면을 그린 채 움직이지 않는다", () => {
    renderScene(animation, { paused: true });
    play(0.05);
    const lifted = screen
      .getAllByRole("listitem")
      .filter((li) => li.style.zIndex === "3");
    expect(lifted).toHaveLength(1);
    const swiped = mailRow(MAIL).style.transform;
    expect(swiped).not.toBe("translateX(0.00%)");
    play(5);
    expect(mailRow(MAIL).style.transform).toBe(swiped);
  });
});

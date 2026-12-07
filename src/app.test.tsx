import { act, render, screen } from "@testing-library/react";
import { App } from "./app";

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  window.location.hash = "";
  localStorage.clear();
  delete document.documentElement.dataset.designStyle;
});

it("dresses the whole screen in a style only while its page is open (D-018)", () => {
  render(<App />);
  expect(document.documentElement).not.toHaveAttribute("data-design-style");
  go("#/style/flat");
  expect(document.documentElement).toHaveAttribute("data-design-style", "flat");
  go("#/style/neumorphism");
  expect(document.documentElement).toHaveAttribute(
    "data-design-style",
    "neumorphism",
  );
  go("#/styles");
  expect(document.documentElement).not.toHaveAttribute("data-design-style");
  go("#/style/flat");
  go("#/card");
  expect(document.documentElement).not.toHaveAttribute("data-design-style");
});

it("has no app-wide theme picker", () => {
  render(<App />);
  // label and text queries cover how the button would be named, without a slow role query
  expect(screen.queryByLabelText("테마 선택")).toBeNull();
  expect(screen.queryByText("테마 선택")).toBeNull();
});

it("keeps the default look for an unknown style id", () => {
  window.location.hash = "#/style/vaporwave";
  render(<App />);
  expect(document.documentElement).not.toHaveAttribute("data-design-style");
});

it("opens on the overview", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "컴포넌트 이름과 생김새를 함께 봅니다",
    }),
  ).toBeInTheDocument();
  // a text query, not *ByRole: role queries over the whole overview took seconds per call
  const badgeLinks = screen
    .getAllByText("Badge", { selector: "a, a *" })
    .map((el) => el.closest("a")?.getAttribute("href"));
  expect(badgeLinks).toContain("#/badge");
});

it("shows a component page for #/<id> and follows hash changes", () => {
  render(<App />);
  go("#/badge");
  expect(
    screen.getByRole("heading", { level: 1, name: "Badge" }),
  ).toBeInTheDocument();
  go("#/tooltip");
  expect(
    screen.getByRole("heading", { level: 1, name: "Tooltip" }),
  ).toBeInTheDocument();
});

it("opens the style index and a style page from the hash", () => {
  render(<App />);
  go("#/styles");
  expect(
    screen.getByRole("heading", { level: 1, name: "디자인 스타일" }),
  ).toBeInTheDocument();
  go("#/style/flat");
  expect(
    screen.getByRole("heading", { level: 1, name: "플랫 디자인" }),
  ).toBeInTheDocument();
});

it("explains an unknown style id", () => {
  window.location.hash = "#/style/vaporwave";
  render(<App />);
  expect(
    screen.getByText("'vaporwave' 스타일을 찾을 수 없습니다."),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "디자인 스타일로 돌아가기" }),
  ).toHaveAttribute("href", "#/styles");
});

it("explains an unknown component id and links back to the overview", () => {
  window.location.hash = "#/carousel";
  render(<App />);
  expect(
    screen.getByText("'carousel' 컴포넌트를 찾을 수 없습니다."),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "개요로 돌아가기" })).toHaveAttribute(
    "href",
    "#/",
  );
});

import { render, screen } from "@testing-library/react";
import { designStyles } from "./registry";
import { StylesIndexPage } from "./styles-index-page";

/** Fails the test with a clear message when `value` is missing. */
function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`no ${what}`);
  return value;
}

it("shows a linked card for each of the 9 styles", () => {
  render(<StylesIndexPage styles={designStyles} />);
  expect(
    screen.getByRole("heading", { level: 1, name: "디자인 스타일" }),
  ).toBeInTheDocument();
  // text queries, not *ByRole: nine shrunken demos make role queries take seconds
  for (const s of designStyles) {
    const link = screen.getByText(s.name, { selector: "h2 > a" });
    expect(link, s.id).toHaveAttribute("href", `#/style/${s.id}`);
  }
});

it("draws each thumbnail with its own style and keeps it inert", () => {
  const { container } = render(<StylesIndexPage styles={designStyles} />);
  for (const s of designStyles) {
    const demo = must(
      container.querySelector(`[data-design-style="${s.id}"]`),
      `${s.id} demo`,
    );
    expect(demo.closest("[inert]"), s.id).not.toBeNull();
  }
});

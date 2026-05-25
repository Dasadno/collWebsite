// @vitest-environment jsdom
import { render, screen, act } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeProvider.jsx";

function Probe() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>theme:{theme}</button>;
}

test("переключает тему и пишет в localStorage", () => {
  localStorage.clear();
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>
  );
  const btn = screen.getByRole("button");
  const before = btn.textContent;
  act(() => btn.click());
  expect(btn.textContent).not.toBe(before);
  expect(["light", "dark"]).toContain(localStorage.getItem("theme"));
  expect(document.documentElement.getAttribute("data-theme")).toBe(
    localStorage.getItem("theme")
  );
});

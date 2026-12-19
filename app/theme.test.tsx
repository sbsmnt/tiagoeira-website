import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { themeKey, themeScript } from "./_components/theme";
import { ThemeToggle } from "./_components/theme-toggle";

const root = document.documentElement;

/** A system theme that can be changed, as from the system's settings. */
function mockSystem(dark: boolean) {
  const listeners = new Set<() => void>();
  const system = {
    matches: dark,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    addListener: () => {},
    removeListener: () => {},
  };
  vi.spyOn(window, "matchMedia").mockImplementation(
    (media) =>
      (media.includes("color-scheme")
        ? system
        : { ...system, matches: false }) as unknown as MediaQueryList,
  );
  return (next: boolean) => {
    system.matches = next;
    for (const listener of listeners) listener();
  };
}

const runScript = () => new Function(themeScript)();

beforeEach(() => {
  localStorage.clear();
  root.classList.remove("dark");
});

afterEach(() => {
  vi.restoreAllMocks();
  root.classList.remove("dark");
});

describe("theme script", () => {
  it("follows the system when nothing is saved", () => {
    mockSystem(true);
    runScript();
    expect(root).toHaveClass("dark");
  });

  it("prefers the visitor's choice over the system", () => {
    mockSystem(true);
    localStorage.setItem(themeKey, "light");
    runScript();
    expect(root).not.toHaveClass("dark");
  });
});

describe("ThemeToggle", () => {
  it("switches the theme, says what it does next and remembers the choice", async () => {
    mockSystem(false);
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(root).toHaveClass("dark");
    expect(localStorage.getItem(themeKey)).toBe("dark");

    fireEvent.click(await screen.findByRole("button", { name: "Switch to light theme" }));
    expect(root).not.toHaveClass("dark");
    expect(localStorage.getItem(themeKey)).toBe("light");
  });

  it("follows the system only until the visitor chooses", async () => {
    const setSystem = mockSystem(false);
    render(<ThemeToggle />);

    await act(async () => setSystem(true));
    expect(root).toHaveClass("dark");

    fireEvent.click(await screen.findByRole("button", { name: "Switch to light theme" }));
    await act(async () => setSystem(true));
    expect(root).not.toHaveClass("dark");
  });
});

/** Where the visitor's choice is kept. Nothing is there until they make one. */
export const themeKey = "theme";

/**
 * Runs before the first paint, so the page never flashes the wrong theme: the visitor's choice,
 * or their system's until they make one.
 */
export const themeScript = `(() => {
  let dark = false;
  try { dark = matchMedia("(prefers-color-scheme: dark)").matches; } catch {}
  try {
    const saved = localStorage.getItem("${themeKey}");
    if (saved) dark = saved === "dark";
  } catch {}
  document.documentElement.classList.toggle("dark", dark);
})();`;

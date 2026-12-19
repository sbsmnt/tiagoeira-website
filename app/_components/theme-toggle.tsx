"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { duration, ease, spring } from "@/lib/motion";
import { themeKey } from "./theme";

const isDark = () => document.documentElement.classList.contains("dark");
const setDark = (dark: boolean) => document.documentElement.classList.toggle("dark", dark);

/** The class on <html> is the only record of the theme, so watch that. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function saved() {
  try {
    return localStorage.getItem(themeKey);
  } catch {
    return null;
  }
}

function save(dark: boolean) {
  try {
    localStorage.setItem(themeKey, dark ? "dark" : "light");
  } catch {
    // Storage can be blocked. The theme then lasts until the page is reloaded.
  }
}

/** Switches between light and dark. The new theme opens out from the button in a circle. */
export function ThemeToggle({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  // Null on the server, which can't know the theme.
  const dark = useSyncExternalStore<boolean | null>(subscribe, isDark, () => null);

  // Follow the system until the visitor chooses.
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      if (!saved()) setDark(system.matches);
    };
    system.addEventListener("change", follow);
    return () => system.removeEventListener("change", follow);
  }, []);

  function toggle() {
    const next = !isDark();
    save(next);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ref.current || !document.startViewTransition || still) {
      setDark(next);
      return;
    }

    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    // Far enough to reach the furthest corner.
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    document
      .startViewTransition(() => setDark(next))
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: duration.slow * 2000,
            easing: `cubic-bezier(${ease.emphasized.join(",")})`,
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      // Skipped, as when the tab is hidden or it's pressed again. The theme still changes.
      .catch(() => {});
  }

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={className}
    >
      <span className="grid place-items-center overflow-hidden *:col-start-1 *:row-start-1 [&_svg]:size-5">
        <AnimatePresence initial={false}>
          {dark !== null && (
            <motion.span
              key={dark ? "moon" : "sun"}
              initial={{ y: 16, rotate: -90, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: -16, rotate: 90, opacity: 0 }}
              transition={spring.snappy}
            >
              {dark ? <Moon /> : <Sun />}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </Button>
  );
}

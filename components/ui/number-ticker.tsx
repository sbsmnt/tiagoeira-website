"use client";

import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A number whose digits roll to each new value, like an odometer.
 *
 *   <NumberTicker value={revenue} format={{ style: "currency", currency: "EUR" }} />
 *
 * Each digit is a reel of 0–9 that springs to its new place, so a change of one rolls one
 * reel and a big jump rolls them all. Digits that appear or go (9 → 10) slide in and out, and
 * separators stay put. It's formatted with Intl.NumberFormat, so locales, currencies, percents
 * and compact numbers ("1.2K") all work. Screen readers get the formatted number once, not the
 * reels; set `aria-live` on a parent if a change should be announced.
 */

type NumberTickerProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number;
  /** Options for Intl.NumberFormat, such as { style: "currency", currency: "USD" }. */
  format?: Intl.NumberFormatOptions;
  /** A BCP 47 locale, such as "de-DE". Defaults to the browser's. */
  locale?: string;
  /** Roll from this value on first render instead of starting still. */
  from?: number;
};

const digits = "0123456789";

/** One reel: a column of 0–9 that slides so `digit` shows. */
function Reel({ digit, reduced }: { digit: number; reduced: boolean }) {
  return (
    <span className="relative inline-block h-[1lh] overflow-hidden align-top">
      {/* Holds the width of the widest digit, so the reel doesn't jitter as it rolls. */}
      <span className="invisible">0</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={
          reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20, mass: 0.8 }
        }
      >
        {[...digits].map((d) => (
          <span key={d} className="h-[1lh] text-center">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function NumberTicker({ value, format, locale, from, className, ...props }: NumberTickerProps) {
  const reduced = Boolean(useReducedMotionConfig());
  const formatter = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  // Start at `from` and roll to the value once mounted.
  const [shown, setShown] = React.useState(from ?? value);
  React.useEffect(() => setShown(value), [value]);

  const text = formatter.format(shown);
  // Key each character by its place from the right, so units stay units as the number grows
  // and a new leading digit slides in rather than every reel shifting along.
  let digitPlace = 0;
  const keyed = [...text]
    .reverse()
    .map((char, place) => {
      const isDigit = digits.includes(char);
      return { char, isDigit, key: isDigit ? `d${digitPlace++}` : `s${place}-${char}` };
    })
    .reverse();

  return (
    <span
      data-slot="number-ticker"
      className={cn("inline-flex tabular-nums", className)}
      {...props}
    >
      <span className="sr-only">{formatter.format(value)}</span>
      <span aria-hidden="true" className="inline-flex">
        <AnimatePresence initial={false} mode="popLayout">
          {keyed.map(({ char, isDigit, key }) => (
            <motion.span
              key={key}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: "-40%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: "40%" }
              }
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="inline-block whitespace-pre"
            >
              {isDigit ? <Reel digit={Number(char)} reduced={reduced} /> : char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

export { NumberTicker, type NumberTickerProps };

"use client";

import { useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A fine grid behind a hero or a section, which lights up around the pointer.
 *
 *   <GridBackground fade="center" beams={4} className="rounded-2xl p-16">
 *     <h1>Built on solid ground</h1>
 *   </GridBackground>
 *
 * Draw it in "lines", "dots" or "crosses", and let it `fade` towards the edges so it melts
 * into the page. `beams` sends a few pulses of light along the lines. With reduced motion it's
 * only the grid: no glow and no beams. Screen readers skip it.
 */

type GridPattern = "lines" | "dots" | "crosses";
type GridFade = "none" | "center" | "top" | "bottom";

/** One tile, used as a mask so that the colour comes from the theme. */
function tile(pattern: GridPattern, size: number) {
  const middle = size / 2;
  const shape = {
    lines: `<path d="M.5 0V${size}M0 .5H${size}" stroke="#000"/>`,
    dots: `<circle cx="${middle}" cy="${middle}" r="1.25"/>`,
    crosses: `<path d="M${middle} ${middle - 4}v8M${middle - 4} ${middle}h8" stroke="#000"/>`,
  }[pattern];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${shape}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const fades: Record<GridFade, string | undefined> = {
  none: undefined,
  center: "radial-gradient(closest-side, #000 45%, transparent)",
  top: "linear-gradient(to bottom, #000, transparent 85%)",
  bottom: "linear-gradient(to top, #000, transparent 85%)",
};

// Spread out, but the same on the server as in the browser.
const beamPlaces = [0.22, 0.68, 0.41, 0.86, 0.09, 0.55, 0.77, 0.32];

// React puts this in the head once, however many there are on the page.
const keyframes = `
@keyframes eira-grid-beam {
  from { transform: translate3d(var(--from-x), var(--from-y), 0); }
  60%, to { transform: translate3d(var(--to-x), var(--to-y), 0); }
}`;

type GridBackgroundProps = React.ComponentProps<"div"> & {
  /** Default "lines". */
  pattern?: GridPattern;
  /** The size of a square, in pixels. Default 40. */
  size?: number;
  /** Where it stays visible: in the "center", or at the "top" or "bottom". Default "none", everywhere. */
  fade?: GridFade;
  /** Lights up around the pointer. Default true. */
  glow?: boolean;
  /** How far the glow reaches, in pixels. Default 160. */
  glowSize?: number;
  /** How many pulses of light run along the lines, up to 8. Only for "lines". Default 0. */
  beams?: number;
  /** The colour of the glow and the beams. Default: your theme's primary colour. */
  color?: string;
  /** Holds the beams still, for a pause button. */
  paused?: boolean;
  /** Classes for the grid, to change its own colour, such as "bg-primary/20". */
  gridClassName?: string;
};

function GridBackground({
  pattern = "lines",
  size = 40,
  fade = "none",
  glow = true,
  glowSize = 160,
  beams = 0,
  color = "var(--primary)",
  paused = false,
  gridClassName,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: GridBackgroundProps) {
  const reduced = useReducedMotionConfig();
  const light = React.useRef<HTMLDivElement>(null);
  const lit = glow && !reduced;
  const mask = { maskImage: tile(pattern, size), maskSize: `${size}px ${size}px` };

  return (
    <div
      data-slot="grid-background"
      data-pattern={pattern}
      className={cn("relative isolate overflow-hidden", className)}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const element = light.current;
        if (!element || event.pointerType === "touch") return;
        // Straight to the element, so moving the pointer doesn't render anything.
        const { left, top } = element.getBoundingClientRect();
        element.style.setProperty("--x", `${event.clientX - left}px`);
        element.style.setProperty("--y", `${event.clientY - top}px`);
        element.style.opacity = "1";
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (light.current) light.current.style.opacity = "0";
      }}
      {...props}
    >
      <style href="eira-grid-beam" precedence="default">
        {keyframes}
      </style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ maskImage: fades[fade] }}
      >
        <div className={cn("absolute inset-0 bg-foreground/15", gridClassName)} style={mask} />
        {lit && (
          <div
            ref={light}
            data-slot="grid-glow"
            className="absolute inset-0 opacity-0 transition-opacity duration-500"
            style={{
              maskImage: `radial-gradient(${glowSize}px circle at var(--x, 50%) var(--y, 50%), #000, transparent)`,
            }}
          >
            <div className="absolute inset-0" style={{ ...mask, backgroundColor: color }} />
          </div>
        )}
        {pattern === "lines" &&
          !reduced &&
          beamPlaces.slice(0, Math.max(0, beams)).map((place, index) => {
            const down = index % 2 === 0;
            const back = index % 4 > 1;
            // Nearer the middle when that's the only part that shows.
            const at = fade === "center" ? 50 + (place - 0.5) * 55 : place * 100;
            // On the nearest line, whatever the width.
            const line = `round(down, ${at.toFixed(1)}%, ${size}px)`;
            const start = back ? "100%" : "-100%";
            const end = back ? "-100%" : "100%";
            return (
              <div
                key={place}
                data-slot="grid-beam"
                className="absolute overflow-hidden motion-reduce:hidden"
                style={
                  down
                    ? { left: line, top: 0, bottom: 0, width: 1 }
                    : { top: line, left: 0, right: 0, height: 1 }
                }
              >
                <div
                  className="size-full"
                  style={
                    {
                      "--from-x": down ? "0" : start,
                      "--to-x": down ? "0" : end,
                      "--from-y": down ? start : "0",
                      "--to-y": down ? end : "0",
                      // Brightest at the front.
                      backgroundImage: `linear-gradient(to ${
                        down ? (back ? "top" : "bottom") : back ? "left" : "right"
                      }, transparent 50%, ${color} 92%, color-mix(in oklab, ${color} 50%, var(--foreground)) 99%, transparent)`,
                      animation: `eira-grid-beam ${7 + (index % 3) * 2}s linear ${-index * 2.3}s infinite ${paused ? "paused" : "running"}`,
                    } as React.CSSProperties
                  }
                />
              </div>
            );
          })}
      </div>
      {children}
    </div>
  );
}

export { GridBackground, type GridBackgroundProps, type GridFade, type GridPattern };

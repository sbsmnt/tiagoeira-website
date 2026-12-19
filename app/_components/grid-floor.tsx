"use client";

import { useEffect, useRef } from "react";
import { GridBackground } from "@/components/ui/grid-background";

/** How far the eye is from the front edge of the floor, in pixels. */
const distance = 600;
/** How far back the floor goes, in pixels. It has faded out by then. */
const depth = 1300;
/** Drawn small and scaled up, so that lines in the distance are thick enough not to flicker out. */
const zoom = 2.4;

/**
 * An eira, the stone threshing floor: Eira's grid laid flat and running to the horizon, which is
 * the top edge of this element. Beams travel along it, and the pointer casts a pool of light.
 */
export function GridFloor({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const floor = ref.current;
    if (!floor) return;

    // GridBackground follows the pointer on a flat surface. This one is in perspective, so find
    // the point on the floor that's under the pointer and put the glow there instead.
    const move = (event: PointerEvent) => {
      // Not there with reduced motion.
      const glow = floor.querySelector<HTMLElement>("[data-slot=grid-glow]");
      if (!glow || event.pointerType === "touch") return;
      const { left, top, width, height } = floor.getBoundingClientRect();
      const below = event.clientY - top;
      const onFloor = below > height * 0.12 && below <= height;
      glow.style.opacity = onFloor ? "1" : "0";
      if (!onFloor) return;
      const scale = height / below;
      const x = glow.offsetWidth / 2 + ((event.clientX - left - width / 2) * scale) / zoom;
      const y = (depth - distance * (scale - 1)) / zoom;
      glow.style.setProperty("--x", `${x}px`);
      glow.style.setProperty("--y", `${y}px`);
    };
    const leave = () => {
      const glow = floor.querySelector<HTMLElement>("[data-slot=grid-glow]");
      if (glow) glow.style.opacity = "0";
    };
    const page = document.documentElement;
    window.addEventListener("pointermove", move, { passive: true });
    page.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      page.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      // Seen from the height of the horizon, so a floor at exactly 90° looks right.
      style={{ perspective: distance, perspectiveOrigin: "50% 0%" }}
    >
      <GridBackground
        size={72 / zoom}
        fade="bottom"
        beams={8}
        glowSize={360 / zoom}
        gridClassName="bg-primary/25"
        className="absolute bottom-0 left-1/2 origin-bottom"
        style={{
          width: `${320 / zoom}%`,
          height: depth / zoom,
          transform: `translateX(-50%) rotateX(90deg) scale(${zoom})`,
        }}
      />
    </div>
  );
}

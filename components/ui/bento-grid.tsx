"use client";

import { motion, useMotionValue, useReducedMotionConfig, useSpring } from "motion/react";
import * as React from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Cards of different sizes that fit together, to show what something can do.
 *
 *   <BentoGrid>
 *     <BentoCard
 *       colSpan={2}
 *       title="Works offline"
 *       description="Changes wait on your phone until you're back."
 *       href="/offline"
 *     >
 *       <OfflinePicture />
 *     </BentoCard>
 *     <BentoCard title="Fast">{({ active }) => <Dial running={active} />}</BentoCard>
 *   </BentoGrid>
 *
 * It follows the space it's given, not the window: one column when narrow, then two, then
 * `columns`. Spans shrink to fit along the way. Cards always stay in the order you wrote them, so
 * pick spans that fill each row.
 *
 * A picture can be a function, which is told whether the card is `active`: pointed at, or with
 * the focus inside. Nothing points on a touchscreen, so it has to make sense without it.
 */

type BentoEffect = "glow" | "tilt" | "lift" | "none";

const BentoContext = React.createContext<{ effect: BentoEffect; reveal: boolean }>({
  effect: "glow",
  reveal: false,
});

type BentoGridProps = React.ComponentProps<"div"> & {
  /** How many columns there are when there's room. Default 3. */
  columns?: 2 | 3 | 4;
  /** The least a row can be, as a CSS length. Default "14rem". */
  rowHeight?: string;
  /**
   * What the pointer does. "glow" is a light that follows it, across the edges of the cards nearby
   * too. "tilt" leans a card towards it, and "lift" raises one. Default "glow".
   */
  effect?: BentoEffect;
  /** Brings each card in as it's scrolled to. */
  reveal?: boolean;
};

const columnClasses = {
  2: "",
  3: "@3xl/bento:grid-cols-3",
  4: "@3xl/bento:grid-cols-4",
} as const;

function BentoGrid({
  columns = 3,
  rowHeight = "14rem",
  effect = "glow",
  reveal = false,
  className,
  style,
  children,
  ...props
}: BentoGridProps) {
  const grid = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Every card hears where the pointer is, so the light reaches over to its neighbours.
  const follow = (event: React.PointerEvent) => {
    if (effect !== "glow" || event.pointerType === "touch") return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const cards = [
        ...(grid.current?.querySelectorAll<HTMLElement>("[data-slot=bento-card]") ?? []),
      ];
      // Measured together, then written together, so the page is laid out once.
      const boxes = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, index) => {
        const box = boxes[index];
        if (!box) return;
        card.style.setProperty("--x", `${clientX - box.left}px`);
        card.style.setProperty("--y", `${clientY - box.top}px`);
      });
    });
  };

  const context = React.useMemo(() => ({ effect, reveal }), [effect, reveal]);
  return (
    <BentoContext.Provider value={context}>
      <div data-slot="bento-grid" className={cn("@container/bento w-full", className)} {...props}>
        <div
          ref={grid}
          onPointerMove={follow}
          style={{ gridAutoRows: `minmax(${rowHeight}, auto)`, ...style }}
          className={cn(
            "group/bento grid grid-cols-[minmax(0,1fr)] gap-4 @lg/bento:grid-cols-2",
            columnClasses[columns],
          )}
        >
          {children}
        </div>
      </div>
    </BentoContext.Provider>
  );
}

const colSpans = {
  1: "",
  2: "@lg/bento:col-span-2",
  3: "@lg/bento:col-span-2 @3xl/bento:col-span-3",
  4: "@lg/bento:col-span-2 @3xl/bento:col-span-4",
} as const;

const rowSpans = {
  1: "",
  2: "@lg/bento:row-span-2",
  3: "@lg/bento:row-span-3",
} as const;

type BentoCardProps = Omit<
  React.ComponentProps<typeof motion.article>,
  "children" | "title" | "style"
> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Above the title. */
  icon?: React.ReactNode;
  /** Makes the whole card a link, named by its title. */
  href?: string;
  /** Under the text, such as a button. It stays clickable when the card is a link. */
  action?: React.ReactNode;
  /** Never more than the grid's columns. Default 1. */
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2 | 3;
  /** Where the picture goes. "behind" fills the card, under the text. Default "top". */
  picture?: "top" | "bottom" | "behind";
  /** The picture, or a function that draws it. */
  children?: React.ReactNode | ((state: { active: boolean }) => React.ReactNode);
};

function BentoCard({
  title,
  description,
  icon,
  href,
  action,
  colSpan = 1,
  rowSpan = 1,
  picture = "top",
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: BentoCardProps) {
  const { effect, reveal } = React.useContext(BentoContext);
  const reduced = useReducedMotionConfig();
  const [pointed, setPointed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const leanX = useMotionValue(0);
  const leanY = useMotionValue(0);
  const rotateX = useSpring(leanX, spring.smooth);
  const rotateY = useSpring(leanY, spring.smooth);

  const drawn =
    typeof children === "function" ? children({ active: pointed || focused }) : children;
  const view = drawn != null && (
    <div
      data-slot="bento-picture"
      className={cn(
        picture === "behind"
          ? "absolute inset-0 overflow-hidden rounded-[inherit]"
          : "relative flex min-h-0 flex-1 flex-col justify-center overflow-hidden",
        picture === "top" && "rounded-t-[inherit]",
        picture === "bottom" && "rounded-b-[inherit]",
      )}
    >
      {drawn}
    </div>
  );

  return (
    <motion.article
      data-slot="bento-card"
      initial={reveal ? { opacity: 0, y: reduced ? 0 : 24 } : false}
      whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
      viewport={reveal ? { once: true, amount: 0.2 } : undefined}
      whileHover={effect === "lift" && !reduced ? { y: -6 } : undefined}
      transition={spring.smooth}
      style={effect === "tilt" ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") setPointed(true);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (effect !== "tilt" || reduced || event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        leanX.set(-((event.clientY - box.top) / box.height - 0.5) * 8);
        leanY.set(((event.clientX - box.left) / box.width - 0.5) * 8);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setPointed(false);
        leanX.set(0);
        leanY.set(0);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={cn(
        "group/card relative isolate flex min-w-0 flex-col rounded-xl border bg-surface text-surface-foreground shadow-xs",
        "transition-[border-color,box-shadow] duration-(--duration-base)",
        effect === "lift" && "hover:border-ring/40 hover:shadow-lg",
        href &&
          "has-[[data-card-link]:focus-visible]:ring-2 has-[[data-card-link]:focus-visible]:ring-ring has-[[data-card-link]:focus-visible]:ring-offset-2 has-[[data-card-link]:focus-visible]:ring-offset-background",
        colSpans[colSpan],
        rowSpans[rowSpan],
        className,
      )}
      {...props}
    >
      {picture !== "bottom" && view}
      <div
        className={cn(
          "relative grid gap-1.5 p-5",
          // Nothing but words: they sit at the bottom.
          (picture === "behind" || !view) && "mt-auto",
        )}
      >
        {icon && (
          <span aria-hidden="true" className="mb-1 text-primary [&>svg]:size-5">
            {icon}
          </span>
        )}
        <h3 className="leading-snug font-semibold">
          {href ? (
            <a data-card-link="" href={href} className="outline-none after:absolute after:inset-0">
              {title}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ml-1.5 inline size-3.5 align-[-0.1em] text-muted-foreground transition-transform duration-(--duration-slow) ease-(--ease-spring) group-hover/card:translate-x-1 motion-reduce:transform-none rtl:-scale-x-100"
              >
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
          ) : (
            title
          )}
        </h3>
        {description && <p className="text-sm text-pretty text-muted-foreground">{description}</p>}
        {action && <div className="relative z-10 mt-2 justify-self-start">{action}</div>}
      </div>
      {picture === "bottom" && view}
      {effect === "glow" && <Glow />}
    </motion.article>
  );
}

/** Two lights at the pointer: a faint one over the card, and a bright one along its edge. */
function Glow() {
  const shared =
    "pointer-events-none absolute opacity-0 transition-opacity duration-(--duration-slow) group-hover/bento:opacity-100";
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          shared,
          "inset-0 rounded-[inherit] bg-[radial-gradient(22rem_circle_at_var(--x,-100%)_var(--y,-100%),color-mix(in_oklab,var(--primary)_10%,transparent),transparent_70%)]",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          shared,
          "-inset-px rounded-[inherit] p-px",
          "bg-[radial-gradient(16rem_circle_at_calc(var(--x,-100%)+1px)_calc(var(--y,-100%)+1px),var(--primary),transparent_70%)]",
          // Only the edge is left, once the middle is cut out.
          "[mask:linear-gradient(black_0_0)_content-box_exclude,linear-gradient(black_0_0)]",
        )}
      />
    </>
  );
}

export { BentoCard, type BentoCardProps, type BentoEffect, BentoGrid, type BentoGridProps };

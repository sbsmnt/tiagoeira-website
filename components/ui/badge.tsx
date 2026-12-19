"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border font-medium whitespace-nowrap",
    "transition-[background-color,color,border-color] duration-(--duration-fast) ease-(--ease-smooth)",
    "[&>svg]:pointer-events-none [&>svg]:size-3",
  ],
  {
    variants: {
      variant: {
        primary: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        soft: "border-transparent bg-primary/12 text-primary dark:bg-primary/20",
        outline: "border-border text-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
      },
      size: {
        sm: "h-5 px-1.5 text-[0.6875rem]",
        md: "h-6 px-2 text-xs",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** Render the child element (e.g. a link) with badge styles instead of a `<span>`. No dot. */
    asChild?: boolean;
    /**
     * A status dot before the label. `"pulse"` adds a ring that pulses outwards, for live
     * or attention-needed states.
     */
    dot?: boolean | "pulse";
  };

/**
 * A short label for status, categories or counts.
 *
 *   <Badge>New</Badge>
 *   <Badge variant="soft" dot="pulse">Live</Badge>
 *   <BadgeCount count={unread} max={99} label="unread messages" />
 *
 * Variants are primary, soft, secondary, outline and destructive. `dot` adds a status dot,
 * and "pulse" makes it pulse for live states.
 */
function Badge({
  className,
  variant,
  size,
  asChild = false,
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const classes = cn(badgeVariants({ variant, size }), className);
  if (asChild) {
    return (
      <Slot data-slot="badge" className={classes} {...props}>
        {children}
      </Slot>
    );
  }
  return (
    <span data-slot="badge" className={classes} {...props}>
      {dot && (
        <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
          {dot === "pulse" && (
            <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60 motion-reduce:hidden" />
          )}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

type BadgeCountProps = Omit<BadgeProps, "children" | "asChild" | "dot"> & {
  count: number;
  /** Counts above this show as `max+`, e.g. 99+. */
  max?: number;
  /** Hide the badge when the count is zero. */
  hideZero?: boolean;
  /** What the count is of, for screen readers, e.g. "unread messages". */
  label?: string;
};

/**
 * A count, e.g. unread messages. The number rolls up when it grows and down when it
 * shrinks, and the badge pops in and out when it appears or (with `hideZero`) disappears.
 */
function BadgeCount({
  count,
  max = 99,
  hideZero = false,
  label,
  className,
  ...props
}: BadgeCountProps) {
  const previous = React.useRef(count);
  const direction = count >= previous.current ? 1 : -1;
  React.useEffect(() => {
    previous.current = count;
  }, [count]);

  const text = count > max ? `${max}+` : String(count);
  const visible = !(hideZero && count === 0);

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.span
          key="badge"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={spring.bouncy}
          className="inline-flex"
        >
          <Badge
            role="status"
            aria-label={label ? `${text} ${label}` : undefined}
            className={cn("min-w-6 tabular-nums", className)}
            {...props}
          >
            <span className="relative inline-grid overflow-hidden">
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.span
                  key={text}
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ y: d > 0 ? "100%" : "-100%", opacity: 0 }),
                    center: { y: 0, opacity: 1 },
                    exit: (d: number) => ({ y: d > 0 ? "-100%" : "100%", opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={spring.snappy}
                  className="block"
                >
                  {text}
                </motion.span>
              </AnimatePresence>
            </span>
          </Badge>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export { Badge, BadgeCount, type BadgeCountProps, type BadgeProps, badgeVariants };

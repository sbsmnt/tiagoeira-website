"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotionConfig,
  useScroll,
  useSpring,
} from "motion/react";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ScrollReveal, ScrollRevealGroup } from "@/components/ui/scroll-reveal";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Experience } from "../content";

/** From the top of a role to the middle of its marker, in pixels. Matches `top-2 size-6`. */
const markerCentre = 20;

const isOngoing = (period: string) => period.endsWith("Present");

const never = () => () => {};

/** This year by the visitor's clock. The page may have been built last year, so not until it's up. */
function useCurrentYear() {
  return useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => undefined,
  );
}

function Marker({ reached, current }: { reached: boolean; current: boolean }) {
  return (
    <span aria-hidden="true" className="absolute top-2 left-0 grid size-6 place-items-center">
      <motion.span
        className="absolute inset-0 rounded-full bg-primary/20"
        initial={false}
        animate={{ scale: current ? 1.35 : 0 }}
        transition={spring.smooth}
      />
      <span className="absolute size-4 rounded-full border-2 bg-background" />
      <motion.span
        className="absolute size-4 rounded-full bg-primary"
        initial={false}
        animate={{ scale: reached ? 1 : 0 }}
        transition={spring.bouncy}
      />
    </span>
  );
}

/** The logo, or the version of it that suits the theme. Only the one on show is downloaded. */
function Logo({ company, logo, logoOnDark }: Experience) {
  if (!logo) return null;
  const other = logoOnDark !== "white" && logoOnDark;
  const image = (src: string, className?: string | false) => (
    <Image
      src={src}
      alt={`${company} logo`}
      width={160}
      height={56}
      className={cn("h-14 w-40 object-contain object-left sm:object-right", className)}
    />
  );
  return (
    <ScrollReveal effect="wipe" className="shrink-0">
      {image(logo, other ? "dark:hidden" : logoOnDark && "dark:brightness-0 dark:invert")}
      {other && image(other, "hidden dark:block")}
    </ScrollReveal>
  );
}

function Role({ experience }: { experience: Experience }) {
  const { company, period, technologies, highlights } = experience;
  return (
    <article>
      <ScrollRevealGroup stagger={0.05}>
        <div className="flex flex-col-reverse gap-x-8 gap-y-5 sm:flex-row sm:items-center sm:justify-between">
          <ScrollReveal>
            <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">{company}</h3>
            <Badge
              variant={isOngoing(period) ? "soft" : "secondary"}
              dot={isOngoing(period) ? "pulse" : false}
              className="mt-3 tabular-nums"
            >
              {period}
            </Badge>
          </ScrollReveal>
          <Logo {...experience} />
        </div>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
          {technologies.map((technology) => (
            <ScrollReveal as="li" effect="pop" key={technology}>
              <Badge variant="outline" className="bg-surface">
                {technology}
              </Badge>
            </ScrollReveal>
          ))}
        </ul>
        <ul className="mt-6 grid max-w-prose list-disc gap-3 pl-4 leading-relaxed text-muted-foreground marker:text-primary">
          {highlights.map((highlight) => (
            <ScrollReveal as="li" key={highlight}>
              {highlight}
            </ScrollReveal>
          ))}
        </ul>
      </ScrollRevealGroup>
    </article>
  );
}

/**
 * The roles on a line that draws itself as the page scrolls. Its tip stays halfway down the
 * screen: each marker it reaches pops in, and on wide screens the big year beside it rolls to
 * that role's first year, or to the current one for a role that's ongoing.
 */
export function ExperienceTimeline({ experiences }: { experiences: Experience[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotionConfig();
  // The last role the line has reached, or -1 before the first.
  const [reached, setReached] = useState(-1);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.5", "end 0.5"] });
  const eased = useSpring(scrollYProgress, spring.smooth);
  const progress = reduced ? scrollYProgress : eased;

  useMotionValueEvent(progress, "change", (latest) => {
    const list = listRef.current;
    if (!list) return;
    const tip = latest * list.offsetHeight;
    const roles = Array.from(list.children) as HTMLElement[];
    setReached(roles.findLastIndex((role) => role.offsetTop + markerCentre <= tip));
  });

  const currentYear = useCurrentYear();
  const period = experiences[Math.max(0, reached)]?.period ?? "";
  const year = (isOngoing(period) && currentYear) || Number(period.slice(0, 4));

  return (
    <div className="grid lg:grid-cols-[19rem_1fr]">
      {/* Each role already says its dates, so this is only for show. */}
      <div aria-hidden="true" className="hidden lg:block">
        <div className="sticky top-[calc(50vh-3rem)] -mt-7">
          <NumberTicker
            value={year}
            locale="en-GB"
            format={{ useGrouping: false }}
            className="text-8xl leading-none font-extrabold tracking-tight text-primary"
          />
        </div>
      </div>

      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute top-5 bottom-0 left-[11px] w-0.5 rounded-full bg-border"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: progress }}
          className="absolute top-5 bottom-0 left-[11px] w-0.5 origin-top rounded-full bg-linear-to-b from-brand-cyan via-primary to-brand-purple"
        />
        <ol ref={listRef}>
          {experiences.map((experience, index) => (
            <li
              key={`${experience.company}-${experience.period}`}
              className="relative pb-24 pl-12 last:pb-4 sm:pl-16"
            >
              <Marker reached={index <= reached} current={index === reached} />
              <Role experience={experience} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

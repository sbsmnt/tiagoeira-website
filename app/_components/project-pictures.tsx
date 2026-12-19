"use client";

import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { NumberTicker } from "@/components/ui/number-ticker";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { brandColors } from "./hero";

/*
 * A small drawing of each project. They're still until their card is pointed at or focused, and
 * then they do what the real thing does. They're only for show, so screen readers skip them.
 */

type PictureProps = { active: boolean };

const noHover = "(hover: none)";
function subscribeToHover(onChange: () => void) {
  const query = window.matchMedia(noHover);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether to move: when active or, as nothing points on a touchscreen, in the middle of it. */
function useAlive(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const centred = useInView(ref, { margin: "-40% 0px -40% 0px" });
  const touch = useSyncExternalStore(
    subscribeToHover,
    () => window.matchMedia(noHover).matches,
    () => false,
  );
  const reduced = useReducedMotionConfig();
  return { ref, alive: !reduced && (active || (touch && centred)) };
}

/** Counts up from 0 every `ms` while running, and goes back to 0 when it stops. */
function useCounter(running: boolean, ms: number) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setCount((current) => current + 1), ms);
    return () => {
      clearInterval(timer);
      setCount(0);
    };
  }, [running, ms]);
  return count;
}

// ——— Cobalt ———————————————————————————————————————————————————————————————————

/** Five of the presets that come with Cobalt. */
const cobaltThemes = [
  { accent: "#c71f72", background: "#1a1030", text: "#fff4fb", idle: "#3b2a5c", lit: "#6f2bb0" },
  { accent: "#1f87b5", background: "#101b26", text: "#edf6fc", idle: "#33485c", lit: "#247f9c" },
  { accent: "#c2365a", background: "#1e1216", text: "#fff3ea", idle: "#4a2c33", lit: "#b4471f" },
  { accent: "#2b7f62", background: "#1a1411", text: "#f4fff9", idle: "#4a3a30", lit: "#3e7a64" },
  { accent: "#1f7a3a", background: "#050a06", text: "#c8ffcf", idle: "#143a1f", lit: "#1f6b33" },
] as const;

/** How full each channel's meters are, left and right, and where they go while it plays. */
const channels = [
  { name: "1", level: 0.62, moves: [0.62, 0.9, 0.5, 0.78, 0.62], time: 1.1 },
  { name: "2", level: 0.44, moves: [0.44, 0.3, 0.66, 0.4, 0.44], time: 1.4 },
  { name: "3", level: 0.6, moves: [0.6, 0.72, 0.48, 0.84, 0.6], time: 0.9 },
  { name: "4", level: 0.3, moves: [0.3, 0.55, 0.22, 0.46, 0.3], time: 1.7 },
  { name: "5", level: 0.5, moves: [0.5, 0.36, 0.7, 0.42, 0.5], time: 1.2 },
  { name: "6", level: 0.2, moves: [0.2, 0.42, 0.28, 0.5, 0.2], time: 1.5 },
  { name: "M", level: 0.74, moves: [0.74, 0.86, 0.68, 0.9, 0.74], time: 1 },
];

/** The bluebox's mixer screen. While it plays, it tries on Cobalt's themes. */
export function CobaltPicture({ active }: PictureProps) {
  const { ref, alive } = useAlive(active);
  const turn = useCounter(alive, 1400);
  const theme = cobaltThemes[turn % cobaltThemes.length] ?? cobaltThemes[0];
  const fade = { transition: "fill var(--duration-slow) var(--ease-smooth)" };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="grid flex-1 content-center justify-items-center gap-6 bg-muted p-6 sm:p-8"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 340 260"
        className="w-full max-w-lg drop-shadow-xl"
        fontFamily="monospace"
      >
        <rect width="340" height="260" rx="14" fill="#2a3440" />
        <g transform="translate(10 10)" fontWeight="700" fontSize="14">
          <rect width="320" height="20" fill="#000" />
          <rect y="20" width="320" height="220" fill={theme.background} style={fade} />
          <text x="4" y="15" fill={theme.text}>
            1:{(turn % 4) + 1}
          </text>
          <text x="316" y="15" textAnchor="end" fill={theme.text}>
            Cobalt
          </text>
          {channels.map(({ name, level, moves, time }, index) => {
            const x = index * 46;
            return (
              <g key={name}>
                <rect x={x} y="20" width="44" height="16" fill={theme.accent} style={fade} />
                <text x={x + 22} y="33" textAnchor="middle" fill={theme.text}>
                  {name}
                </text>
                <rect x={x} y="36" width="44" height="162" fill="#0b0b0b" />
                {[0, 1].map((side) => (
                  <motion.rect
                    key={side}
                    x={x + 3 + side * 20}
                    y="39"
                    width="18"
                    height="156"
                    fill={theme.lit}
                    style={{ ...fade, originY: 1 }}
                    initial={false}
                    animate={{ scaleY: alive ? moves : level - side * 0.04 }}
                    transition={
                      alive
                        ? {
                            duration: time,
                            delay: side * 0.06,
                            ease: "easeInOut",
                            repeat: Number.POSITIVE_INFINITY,
                          }
                        : spring.smooth
                    }
                  />
                ))}
              </g>
            );
          })}
          {["Vol", "Gain", "Solo", "Mute", "Rec"].map((label, index) => (
            <g key={label}>
              <rect
                x={index * 64 + 0.5}
                y="200"
                width="63"
                height="40"
                fill={index === 0 ? theme.lit : theme.idle}
                style={fade}
              />
              <text x={index * 64 + 32} y="225" textAnchor="middle" fill={theme.text}>
                {label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <div className="flex gap-2.5">
        {cobaltThemes.map((each) => (
          <span
            key={each.accent}
            className={cn(
              "size-3 rounded-full transition-[scale,opacity] duration-(--duration-slow) ease-(--ease-spring)",
              each === theme ? "scale-140" : "opacity-50",
            )}
            style={{ backgroundColor: each.accent }}
          />
        ))}
      </div>
    </div>
  );
}

// ——— Rytvek ———————————————————————————————————————————————————————————————————

/** Part of the pattern Rytvek opens with. */
const voices = [
  { name: "kick", color: "#86ecff", on: [0, 4, 8, 10, 12] },
  { name: "high tom", color: "#c48cf5", on: [3, 9, 15] },
  { name: "snare", color: "#f57a93", on: [4, 12] },
  { name: "closed hat", color: "#c9ee6b", on: [0, 2, 4, 6, 8, 10, 12, 14] },
  { name: "open hat", color: "#7fe3a8", on: [7, 15] },
];
const steps = Array.from({ length: 16 }, (_, step) => step);
/** A sixteenth note at 124 BPM, Rytvek's starting tempo. */
const sixteenth = 60_000 / 124 / 4;

/** The step sequencer, playing without a sound. */
export function RytvekPicture({ active }: PictureProps) {
  const { ref, alive } = useAlive(active);
  const playhead = useCounter(alive, sixteenth) % steps.length;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="grid flex-1 content-center gap-1 bg-[#0f172a] p-5 sm:gap-1.5"
    >
      {voices.map(({ name, color, on }) => (
        <div key={name} className="grid grid-cols-16 gap-1 sm:gap-1.5">
          {steps.map((step) => {
            const lit = on.includes(step);
            const now = alive && step === playhead;
            return (
              <span
                key={step}
                className={cn(
                  "h-4 rounded-[3px] transition-[scale,filter,background-color] duration-(--duration-fast) ease-(--ease-smooth) sm:h-5",
                  !lit && (now ? "bg-white/25" : step % 4 ? "bg-white/8" : "bg-white/14"),
                  lit && now && "scale-115 brightness-125",
                )}
                style={lit ? { backgroundColor: color } : undefined}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ——— The pedals ———————————————————————————————————————————————————————————————

const knobs = [
  { x: 42, y: 34, turned: -70 },
  { x: 90, y: 34, turned: 45 },
  { x: 138, y: 34, turned: 110 },
  { x: 42, y: 82, turned: 60 },
  { x: 90, y: 82, turned: -110 },
  { x: 138, y: 82, turned: -35 },
];

/** A pedal standing up out of the card. Its knobs turn while it's active. */
function Pedal({
  active,
  bodyClassName,
  knobClassName,
  pointerClassName,
  children,
}: PictureProps & {
  bodyClassName: string;
  knobClassName: string;
  pointerClassName: string;
  /** What's printed on the pedal, under the knobs. */
  children: (alive: boolean) => React.ReactNode;
}) {
  const { ref, alive } = useAlive(active);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="flex h-48 flex-1 justify-center overflow-hidden bg-muted pt-6"
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 180 200"
        className="h-fit w-44 shrink-0 overflow-visible drop-shadow-lg"
        initial={false}
        animate={{ y: alive ? 0 : 10, rotate: alive ? -2 : 0 }}
        transition={spring.smooth}
      >
        {/* Runs on below, past the edge of the picture. */}
        <rect width="180" height="400" rx="14" className={bodyClassName} />
        {children(alive)}
        {knobs.map(({ x, y, turned }, index) => (
          // The knob is in here with its pointer, so that they turn around its middle.
          <motion.g
            key={`${x}-${y}`}
            initial={false}
            animate={{ rotate: alive ? turned : 0 }}
            transition={{ ...spring.smooth, delay: index * 0.04 }}
          >
            <circle cx={x} cy={y} r="17" className={knobClassName} />
            <path
              d={`M${x} ${y - 5}V${y - 14}`}
              strokeWidth="3"
              strokeLinecap="round"
              className={pointerClassName}
            />
          </motion.g>
        ))}
      </motion.svg>
    </div>
  );
}

const waves = [128, 138, 148, 158, 168, 178];

/** Pink with an orange sun, or grey in the dark: the pedal's two finishes. */
export function BadMoodPicture({ active }: PictureProps) {
  return (
    <Pedal
      active={active}
      bodyClassName="fill-[#f02d59] dark:fill-[#5b6166]"
      knobClassName="fill-[#17181a]"
      pointerClassName="stroke-white"
    >
      {(alive) => (
        <>
          <clipPath id="bad-mood-sun">
            <circle cx="90" cy="156" r="40" />
          </clipPath>
          <circle cx="90" cy="156" r="40" className="fill-[#ff8a1f] dark:fill-[#9ba2a7]" />
          <g clipPath="url(#bad-mood-sun)">
            <motion.g
              fill="none"
              strokeWidth="3"
              className="stroke-[#ffd23f] dark:stroke-[#d6dadd]"
              initial={false}
              animate={{ x: alive ? [0, -24] : 0 }}
              transition={
                alive
                  ? { duration: 1.6, ease: "linear", repeat: Number.POSITIVE_INFINITY }
                  : spring.smooth
              }
            >
              {waves.map((y) => (
                <path key={y} d={`M44 ${y}q6-6 12 0${"t12 0".repeat(10)}`} />
              ))}
            </motion.g>
          </g>
        </>
      )}
    </Pedal>
  );
}

/** Lilac, with two moons that pass across each other. */
export function MoodPicture({ active }: PictureProps) {
  return (
    <Pedal
      active={active}
      bodyClassName="fill-[#c490d1]"
      knobClassName="fill-[#f4cdf2] stroke-[#d99cdc] stroke-2"
      pointerClassName="stroke-white"
    >
      {(alive) => (
        <>
          <motion.circle
            cx="110"
            cy="160"
            r="36"
            fill="#f6c6dd"
            initial={false}
            animate={{ x: alive ? -38 : 0 }}
            transition={spring.smooth}
          />
          <motion.circle
            cx="72"
            cy="156"
            r="40"
            fill="#6a2e7e"
            fillOpacity="0.94"
            initial={false}
            animate={{ x: alive ? 38 : 0 }}
            transition={spring.smooth}
          />
        </>
      )}
    </Pedal>
  );
}

// ——— Eira —————————————————————————————————————————————————————————————————————

/** How long it plays by itself when it's first scrolled to, in milliseconds. */
const introduction = 4800;

const revenue = [48_210, 51_684, 49_937, 56_302];
const tabs = ["1D", "1W", "1M"];
/** How long each bar is, as a share of the widest, at each turn. The longest goes on top. */
const sizes = [
  { name: "S", share: [0.42, 0.9, 0.66] },
  { name: "M", share: [0.94, 0.56, 0.4] },
  { name: "L", share: [0.68, 0.34, 0.88] },
];

/** One stone of the floor. They're laid one after the other, the first time they're seen. */
function Stone({ place, className, children }: StoneProps) {
  return (
    <motion.div
      className={cn(
        "grid content-center rounded-lg border bg-surface px-4 text-surface-foreground shadow-md @5xl/bento:px-6",
        className,
      )}
      initial={{ opacity: 0, y: -28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ ...spring.smooth, delay: 0.2 + place * 0.1 }}
    >
      {children}
    </motion.div>
  );
}
type StoneProps = { place: number; className: string; children: React.ReactNode };

/**
 * A few of Eira's components at work, laid out like the stones in its mark. It fills the card,
 * behind the text, and unlike the others it plays for a moment without being pointed at.
 */
export function EiraPicture({ active }: PictureProps) {
  const seenRef = useRef<HTMLDivElement>(null);
  const seen = useInView(seenRef, { once: true, amount: 0.6 });
  const [introducing, setIntroducing] = useState(false);
  useEffect(() => {
    if (!seen) return;
    setIntroducing(true);
    const timer = setTimeout(() => setIntroducing(false), introduction);
    return () => clearTimeout(timer);
  }, [seen]);

  const { ref, alive } = useAlive(active || introducing);
  const turn = useCounter(alive, 1300);
  const on = turn % 2 === 1;

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0">
      <AuroraBackground colors={brandColors} className="absolute inset-0" />
      {/* Calms the light down where the text goes. */}
      <div className="absolute inset-0 bg-linear-to-t from-surface from-40% to-transparent @3xl/bento:bg-linear-to-r @3xl/bento:from-25% @3xl/bento:to-75%" />

      <div
        ref={seenRef}
        className="absolute inset-x-5 top-5 grid h-80 grid-cols-12 grid-rows-3 gap-3 @3xl/bento:inset-y-8 @3xl/bento:right-8 @3xl/bento:left-[46%] @3xl/bento:h-auto @5xl/bento:gap-4"
      >
        <Stone place={0} className="col-span-7 gap-1">
          <span className="text-xs text-muted-foreground">Revenue</span>
          <NumberTicker
            value={revenue[turn % revenue.length] ?? 0}
            locale="en-IE"
            format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
            className="text-xl font-semibold @5xl/bento:text-3xl"
          />
        </Stone>

        <Stone
          place={1}
          className="col-span-5 justify-items-center gap-1.5 border-transparent bg-primary text-xs font-medium text-primary-foreground"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-8 @5xl/bento:size-9"
          >
            <circle cx="12" cy="12" r="10" />
            {/* Draws itself again at each turn. */}
            <motion.path
              key={turn}
              d="m8 12.5 2.8 2.8L16 9.5"
              initial={turn > 0 && { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: duration.slow, ease: ease.smooth }}
            />
          </svg>
          Saved
        </Stone>

        <Stone place={2} className="col-span-9">
          <div className="relative h-16">
            {sizes.map(({ name, share }) => {
              const now = turn % share.length;
              const length = share[now] ?? 0;
              const place = sizes.filter((other) => (other.share[now] ?? 0) > length).length;
              return (
                <motion.div
                  key={name}
                  className="absolute inset-x-0 top-0 flex h-4 items-center gap-2 text-xs"
                  initial={false}
                  animate={{ y: place * 24 }}
                  transition={spring.smooth}
                >
                  <span className="w-3">{name}</span>
                  <span className="h-full flex-1">
                    <motion.span
                      className="block h-full rounded-sm bg-primary"
                      initial={false}
                      animate={{ width: `${length * 100}%` }}
                      transition={spring.smooth}
                    />
                  </span>
                </motion.div>
              );
            })}
          </div>
        </Stone>

        <Stone
          place={3}
          className="col-span-5 grid-flow-col items-center justify-between gap-2 text-xs"
        >
          Alerts
          <span
            className={cn(
              "h-5 w-9 rounded-full p-0.5 transition-colors duration-(--duration-base)",
              on ? "bg-primary" : "bg-muted-foreground/40",
            )}
          >
            <motion.span
              className="block size-4 rounded-full bg-white shadow-xs"
              initial={false}
              animate={{ x: on ? 16 : 0 }}
              transition={spring.snappy}
            />
          </span>
        </Stone>

        <Stone place={4} className="col-span-7">
          <div className="relative grid grid-cols-3 rounded-md bg-muted p-1 text-center text-xs">
            <motion.span
              className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-sm bg-surface shadow-xs dark:bg-foreground/15"
              initial={false}
              animate={{ x: `${(turn % tabs.length) * 100}%` }}
              transition={spring.snappy}
            />
            {tabs.map((tab) => (
              <span key={tab} className="relative py-1">
                {tab}
              </span>
            ))}
          </div>
        </Stone>
      </div>
    </div>
  );
}

import { AuroraBackground } from "@/components/ui/aurora-background";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { TextEffect } from "@/components/ui/text-effect";
import { GridFloor } from "./grid-floor";
import { ThemeToggle } from "./theme-toggle";

export const brandColors = ["var(--brand-cyan)", "var(--primary)", "var(--brand-purple)"];

type HeroProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Actions, and anything pinned inside the first screen. */
  children: React.ReactNode;
};

export function Hero({ eyebrow, title, subtitle, children }: HeroProps) {
  return (
    <section id="top">
      <AuroraBackground colors={brandColors} className="flex min-h-svh items-center py-24">
        <GridFloor className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] overflow-hidden" />
        <ThemeToggle className="absolute top-5 right-5" />
        <div className="shell">
          <ScrollReveal effect="fade">
            <p className="text-xl font-medium text-muted-foreground sm:text-2xl">{eyebrow}</p>
          </ScrollReveal>
          <TextEffect
            as="h1"
            by="letter"
            trigger="mount"
            delay={0.15}
            className="mt-3 -ml-[0.05em] text-[clamp(3.75rem,13vw,9.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em]"
          >
            {title}
          </TextEffect>
          <ScrollReveal delay={0.45}>
            <p className="mt-6 text-xl font-medium tracking-tight text-balance sm:text-3xl">
              {subtitle}
            </p>
          </ScrollReveal>
          {children}
        </div>
      </AuroraBackground>
    </section>
  );
}

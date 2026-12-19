import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Hero } from "./_components/hero";

export const metadata: Metadata = {
  title: "Page not found — Tiago Eira",
  description: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main>
      <Hero eyebrow="404" title="Page not found" subtitle="Sorry, this path does not exist.">
        <ScrollReveal delay={0.6} className="mt-10">
          <Button asChild size="lg">
            <Link href="/">Go back home</Link>
          </Button>
        </ScrollReveal>
      </Hero>
    </main>
  );
}

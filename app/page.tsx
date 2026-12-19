import { ArrowDown, ArrowUp, ChevronDown, Mail } from "lucide-react";
import Image from "next/image";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic-button";
import { ScrollReveal, ScrollRevealGroup } from "@/components/ui/scroll-reveal";
import { ExperienceTimeline } from "./_components/experience-timeline";
import { GitHubIcon } from "./_components/github-icon";
import { brandColors, Hero } from "./_components/hero";
import { ProjectGrid } from "./_components/project-grid";
import { experiences } from "./content";
import { getRepo } from "./github";
import { projects } from "./projects";

const sectionTitle =
  "text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance sm:text-6xl";

export default async function Home() {
  const repos = await Promise.all(projects.flatMap(({ repo }) => (repo ? getRepo(repo) : [])));

  return (
    <main>
      <Hero
        eyebrow="Hello, I'm"
        title="Tiago Eira"
        subtitle="Senior Software Developer & Tech Lead"
      >
        <ScrollReveal delay={0.6} className="mt-10">
          <Magnetic>
            <Button asChild size="lg">
              <a href="#about">
                Know more <ArrowDown />
              </a>
            </Button>
          </Magnetic>
        </ScrollReveal>
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 [&_svg]:size-6"
        >
          <a href="#about" aria-label="Scroll to About">
            <ChevronDown />
          </a>
        </Button>
      </Hero>

      <section id="about" className="border-y bg-surface py-24 sm:py-32">
        <div className="shell grid items-center gap-14 md:grid-cols-[1.2fr_0.8fr] lg:gap-24">
          <ScrollRevealGroup>
            <div>
              <ScrollReveal>
                <h2 className={sectionTitle}>About me</h2>
              </ScrollReveal>
              <ScrollReveal className="mt-8 grid max-w-prose gap-5 text-lg leading-relaxed text-pretty text-muted-foreground">
                <p>
                  I&apos;m a senior software developer & tech lead based in Lisbon, Portugal,
                  specialised in web applications. I bring a problem-solving mindset and a strong
                  focus on delivering the right product for each customer.
                </p>
                <p>I love challenges, thoughtful engineering, and learning new things.</p>
                <p className="font-semibold text-foreground">
                  We have to stay curious, don&apos;t we?
                </p>
              </ScrollReveal>
              <ScrollReveal className="mt-8">
                <Button asChild variant="outline" size="lg">
                  <a href="#experience">
                    See my career experience <ArrowDown />
                  </a>
                </Button>
              </ScrollReveal>
            </div>
            <ScrollReveal effect="curtain" className="max-w-md">
              <Image
                className="aspect-square w-full rounded-2xl object-cover"
                src="/images/profile.jpg"
                alt="Portrait of Tiago Eira"
                width={520}
                height={520}
              />
            </ScrollReveal>
          </ScrollRevealGroup>
        </div>
      </section>

      <section id="experience" className="pt-24 sm:pt-32">
        <div className="shell">
          <ScrollRevealGroup>
            <ScrollReveal>
              <h2 className={sectionTitle}>Experience</h2>
            </ScrollReveal>
            <ScrollReveal className="mt-6 mb-20 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:mb-28">
              <p>
                More than a decade building web products, leading teams, and turning complex
                requirements into maintainable software.
              </p>
            </ScrollReveal>
          </ScrollRevealGroup>
          <ExperienceTimeline experiences={experiences} />
        </div>
      </section>

      <section id="projects" className="py-24 sm:py-32">
        <div className="shell">
          <ScrollRevealGroup>
            <ScrollReveal>
              <h2 className={sectionTitle}>Projects</h2>
            </ScrollReveal>
            <ScrollReveal className="mt-6 mb-12 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:mb-16">
              <p>
                Things I&apos;ve built: a design system for making websites like this one and, for
                making music, a firmware mod, a drum machine and a pair of pedal editors.
              </p>
            </ScrollReveal>
          </ScrollRevealGroup>
          <ProjectGrid projects={projects} repos={repos} />
        </div>
      </section>

      <AuroraBackground
        variant="curtain"
        colors={brandColors}
        intensity={0.4}
        // Always dark. On a page that's dark too, `dark:` applies and the light fades in from it.
        className="dark bg-background text-foreground dark:mask-[linear-gradient(to_bottom,transparent,#000_7rem)]"
      >
        <section id="contact" className="py-28 sm:py-40">
          <div className="shell grid justify-items-center text-center">
            <ScrollRevealGroup>
              <ScrollReveal>
                <h2 className={sectionTitle}>Interested in working together?</h2>
              </ScrollReveal>
              <ScrollReveal className="mt-6 text-lg">
                <p>Let&apos;s talk about the product and how I can help.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10">
                <Magnetic>
                  <Button asChild size="lg">
                    <a href="mailto:tiago.eira@gmail.com">
                      <Mail /> Let&apos;s talk
                    </a>
                  </Button>
                </Magnetic>
              </ScrollReveal>
            </ScrollRevealGroup>
          </div>
        </section>

        <footer className="shell flex items-center justify-between border-t border-foreground/15 py-8">
          <p className="text-sm">© {new Date().getFullYear()} Tiago Eira</p>
          <div className="flex gap-1">
            <Button asChild variant="ghost" size="icon" className="[&_svg]:size-5">
              <a
                href="https://github.com/sbsmnt"
                target="_blank"
                rel="noreferrer"
                aria-label="Tiago Eira on GitHub"
              >
                <GitHubIcon />
              </a>
            </Button>
            <Button asChild variant="ghost" size="icon" className="[&_svg]:size-5">
              <a href="#top" aria-label="Back to top">
                <ArrowUp />
              </a>
            </Button>
          </div>
        </footer>
      </AuroraBackground>
    </main>
  );
}

"use client";

import { GitFork, Scale, Star, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { Button } from "@/components/ui/button";
import type { Repo } from "../github";
import type { Project } from "../projects";
import { GitHubIcon } from "./github-icon";
import {
  BadMoodPicture,
  CobaltPicture,
  EiraPicture,
  MoodPicture,
  RytvekPicture,
} from "./project-pictures";

const pictures = {
  cobalt: CobaltPicture,
  rytvek: RytvekPicture,
  "bad-mood": BadMoodPicture,
  "mood-mk2": MoodPicture,
  eira: EiraPicture,
} satisfies Record<Project["picture"], React.ComponentType<{ active: boolean }>>;

const count = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? "" : "s"}`;

/** Made of spans, as a card's description is a paragraph. */
function RepoDetails({ name, stars, forks, release, license }: Repo) {
  const details = [
    { icon: Star, text: stars !== undefined && count(stars, "star") },
    { icon: GitFork, text: forks !== undefined && count(forks, "fork") },
    { icon: Tag, text: release },
    { icon: Scale, text: license },
  ].filter(({ text }) => text);

  return (
    <span className="mt-4 grid gap-2 border-t pt-4 [&_svg]:size-4 [&_svg]:shrink-0">
      <span className="flex items-center gap-2 font-medium text-foreground">
        <GitHubIcon /> {name}
      </span>
      {details.length > 0 && (
        <span className="flex flex-wrap gap-x-5 gap-y-1.5 tabular-nums">
          {details.map(({ icon: Icon, text }) => (
            <span key={text || undefined} className="inline-flex items-center gap-1.5">
              <Icon aria-hidden="true" /> {text}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/** Eira's mark: the stones of a threshing floor. */
function EiraMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-9">
      <path className="fill-foreground" d="M2 1h6v4H2zM2 6h9v4H2zM2 11h4v4H2zM7 11h7v4H7z" />
      <path fill="currentColor" d="M9 1h5v4H9z" />
    </svg>
  );
}

/** The project to look at first: across the grid, with the text beside its picture. */
function FeaturedCard({ title, description, href, picture, colSpan, featured }: FeaturedProps) {
  const Picture = pictures[picture];
  return (
    <BentoCard
      picture="behind"
      // The space at the top is for the picture, until there's room for it on the right.
      className="border-primary/40 pt-88 shadow-xl shadow-primary/15 @3xl/bento:min-h-112 @3xl/bento:p-3 [&_h3_svg]:size-5"
      // In a span, as the card makes an icon of its own small.
      icon={
        <span className="block">
          <EiraMark />
        </span>
      }
      title={<span className="text-4xl font-bold tracking-[-0.03em] sm:text-5xl">{title}</span>}
      description={
        <span className="mt-2 grid gap-5 text-base @3xl/bento:max-w-[42%]">
          {description}
          <span className="flex gap-8">
            {featured.facts.map(({ amount, of }) => (
              <span key={of} className="grid text-sm">
                <span className="text-2xl font-semibold text-foreground">{amount}</span> {of}
              </span>
            ))}
          </span>
          <span className="flex flex-wrap gap-1.5">
            {featured.technologies.map((technology) => (
              <Badge key={technology} variant="outline" className="bg-surface">
                {technology}
              </Badge>
            ))}
          </span>
        </span>
      }
      action={
        <div className="mt-3 flex flex-wrap gap-2 @3xl/bento:max-w-72 @4xl/bento:max-w-none">
          {featured.links.map(({ label, href }, index) => (
            <Button key={href} asChild variant={index === 0 ? "primary" : "outline"}>
              <a href={href}>{label}</a>
            </Button>
          ))}
        </div>
      }
      href={href}
      colSpan={colSpan}
    >
      {({ active }) => <Picture active={active} />}
    </BentoCard>
  );
}
type FeaturedProps = Project & Required<Pick<Project, "featured">>;

export function ProjectGrid({ projects, repos }: { projects: Project[]; repos: Repo[] }) {
  return (
    <BentoGrid columns={4} reveal>
      {projects.map((project) => {
        const { title, description, href, repo: repoName, picture, colSpan, rowSpan } = project;
        const { featured } = project;
        if (featured) return <FeaturedCard key={href} {...project} featured={featured} />;

        const Picture = pictures[picture];
        const repo = repos.find(({ name }) => name === repoName);
        return (
          <BentoCard
            key={href}
            title={title}
            description={
              <>
                {description}
                {repo && <RepoDetails {...repo} />}
              </>
            }
            href={href}
            colSpan={colSpan}
            rowSpan={rowSpan}
          >
            {({ active }) => <Picture active={active} />}
          </BentoCard>
        );
      })}
    </BentoGrid>
  );
}

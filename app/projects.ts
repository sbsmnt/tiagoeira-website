export type Project = {
  title: string;
  description: string;
  href: string;
  /** Its GitHub repository, "owner/name", to show the details of on its card. */
  repo?: string;
  /** Which drawing in `_components/project-pictures.tsx` goes with it. */
  picture: "cobalt" | "rytvek" | "bad-mood" | "mood-mk2" | "eira";
  /** How much of the grid it takes, out of four columns. Together they should fill each row. */
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2;
  /** Gives it the big card, with room for the rest. Its picture then goes behind the text. */
  featured?: {
    facts: { amount: string; of: string }[];
    technologies: string[];
    /** Places to start. The first is the main one. */
    links: { label: string; href: string }[];
  };
};

export const projects: Project[] = [
  {
    title: "Eira",
    description:
      "My own React design system, with motion, accessibility and theming built in. It installs with the shadcn CLI as source you own, and this site is built with it.",
    href: "https://eira-ui.tiagoeira.com/",
    picture: "eira",
    colSpan: 4,
    featured: {
      facts: [
        { amount: "150+", of: "components" },
        { amount: "450+", of: "animated icons" },
      ],
      technologies: ["React", "TypeScript", "Tailwind CSS", "Motion", "Radix UI"],
      links: [
        { label: "See example pages", href: "https://eira-ui.tiagoeira.com/examples/" },
        { label: "Theme playground", href: "https://eira-ui.tiagoeira.com/themes/" },
      ],
    },
  },
  {
    title: "Cobalt",
    description:
      "A free, unofficial firmware mod for the 1010music bluebox. It adds a synth on every track, spectral effects, a DJ EQ, scenes and colour themes, and patches your own firmware file in the browser.",
    href: "https://github.com/sbsmnt/bluebox-cobalt-mod",
    repo: "sbsmnt/bluebox-cobalt-mod",
    picture: "cobalt",
    colSpan: 2,
    rowSpan: 2,
  },
  {
    title: "Rytvek",
    description:
      "A drum machine and break slicer that runs in the browser, with seven synthesized voices.",
    href: "https://rytvek.tiagoeira.com/",
    picture: "rytvek",
    colSpan: 2,
  },
  {
    title: "BAD MOOD editor",
    description: "Web MIDI control for the Chase Bliss pedal.",
    href: "https://badmood.tiagoeira.com/",
    picture: "bad-mood",
  },
  {
    title: "MOOD MKII editor",
    description: "Web MIDI control for the Chase Bliss pedal.",
    href: "https://mood-mk2.tiagoeira.com/",
    picture: "mood-mk2",
  },
];

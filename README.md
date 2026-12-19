# Tiago Eira portfolio

This is the Next.js App Router migration of the original Gatsby portfolio. It is configured as a static export and does not require a Node.js server in production.

## Requirements

- Node.js 22.13 or newer
- npm

## Develop locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Lint and format

The project uses [Biome](https://biomejs.dev) for linting and formatting, with its Next.js and React rule sets enabled (`biome.json`).

```bash
pnpm lint       # check lint + formatting + import order
pnpm lint:fix   # apply safe fixes and formatting
pnpm format     # format only
pnpm typecheck  # TypeScript
```

## Build the static site

```bash
pnpm build
```

The deployable static files are generated in `out/`. Upload that directory to any static host.

## Content map

- `app/content.ts` — work experience, with a `logoOnDark` for logos that need another version in the dark theme
- `app/page.tsx` — page structure, biography, contact, and links
- `app/_components/` — hero, animated experience timeline, theme switch, and the reduced-motion provider
- `components/ui/`, `lib/` — Eira components, installed as source (see below)
- `app/layout.tsx` — title, description, canonical URL, social metadata, font, and manifest
- `app/not-found.tsx` — 404 page
- `app/globals.css` — the Eira theme, with its colours generated from `#635dd6`
- `app/site.css` — this site's own brand colours, font and page-wide styles
- `app/projects.ts` — the projects, in order; each names the picture that goes with it, and its GitHub repository if its card should show the details. `featured` gives one the big card
- `app/github.ts` — reads those details from GitHub when the site is built, so they're as old as the last deploy
- `public/` — profile photo, company logos, hero background, favicons, and social card (`images/og-image.jpg`, 1200×630)

## Eira components

The UI uses [Eira](https://eira-ui.tiagoeira.com/) on Tailwind CSS v4. `components.json` points the `@eira` registry at the published site, so to add a component:

```bash
pnpm dlx shadcn add @eira/card --overwrite
```

Without `--overwrite` the CLI stops to ask about files that already exist; with it, local edits to them are lost, so check `git diff` afterwards. The CLI may also replace `lib/utils.ts` and add the `cn` package; keep the `clsx` + `tailwind-merge` version, which is what Eira is tested with.

## Deploying elsewhere

Before deploying under another domain, update `metadataBase`, the canonical URL, `robots.ts`, and `sitemap.ts`.


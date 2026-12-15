# VocaKeep Web

Static website built with Astro, strict TypeScript and Tailwind CSS.

## Requirements

- Node.js 26 LTS (project initialized with 26.15.0)
- npm

## Development

```sh
npm ci
npm run dev
```

## Validation and production build

```sh
npm run format:check
npm run build
npm run preview
```

The build checks types before generating the static website in `dist/`.
Use `npm run check` to check types independently.

## Formatting

```sh
npm run format
```

Prettier formats Astro files and sorts Tailwind classes. VS Code is configured
for formatting on save; install the workspace's recommended extensions.

## Pages and shared layout

- `/`, `/pricing/`, `/features/`, `/ios-waitlist/` — centered placeholders.
- `/privacy-policy/`, `/terms-of-service/` — documents with lorem ipsum.

The site currently uses English only. Header and footer are shared through
`BaseLayout.astro`; document pages use `DocumentLayout.astro`.

`src/site.ts` defines the shared product navigation, document links and site
identity. All external destinations, including Google Play and email links,
are defined in its `externalLinks` object. The download action currently links
to the Google Play homepage.

Astro's ClientRouter handles internal navigation without full document reloads.
Transition animations are disabled. Direct URLs and navigation without
JavaScript still serve complete static HTML. A consistently reserved vertical scrollbar keeps
the header aligned between short pages and longer documents; the footer
background spans the entire viewport.

The current placeholder pages use `noindex, follow`. Replace the document copy
and review indexing settings before publication.

## Branding

Brand assets are copied without modification from the Android application's
`design/brand/logo_horizontal.svg` and `design/brand/logo_mark.svg`. Website
colors follow `LightAppColors` in the application's `ui/theme/Color.kt`.
Inter (400, 500, 600, 700) is served locally.

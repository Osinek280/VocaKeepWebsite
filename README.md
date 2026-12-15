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
npm test
npm run preview
```

The build checks types before generating the static website in `dist/`.
Use `npm run check` to check types independently. `npm test` builds the site
and checks all six generated pages, local links, assets, anchors and active navigation.

## Formatting

```sh
npm run format
```

Prettier formats Astro files and sorts Tailwind classes. VS Code is configured
for formatting on save; install the workspace's recommended extensions.

## Pages and shared layout

- `/` — personal dictionary, a selector with three exercise previews, everyday and focused practice, import options and pricing links.
- `/pricing/` — monthly, yearly and lifetime plans, a 7-day subscription trial and Google Play billing FAQ.
- `/features/`, `/ios-waitlist/` — centered placeholders.
- `/privacy-policy/`, `/terms-of-service/` — draft website and Android documents.

The `legal` object in `src/site.ts` holds sample operator details, proposed
retention periods and the draft flag. Verify these and the purchase terms
before publication. GA4 is described as planned and is disabled.
See the [Home and Features proposal](docs/home-and-features.md) for copy,
screen references and the launch checklist (in Polish).

The site currently uses English only. Header and footer are shared through
`BaseLayout.astro`; document pages use `DocumentLayout.astro`.

`src/site.ts` defines the shared product navigation, document links and site
identity. All external destinations, including Google Play and email links,
are defined in its `externalLinks` object. The download action currently links
to the Google Play homepage.

Astro's ClientRouter handles internal navigation without full document reloads.
Transition animations are disabled. Direct URLs and navigation without
JavaScript still serve complete static HTML. The browser displays its vertical scrollbar only when the page content
requires scrolling. The footer background spans the entire available width.

All pages default to `noindex, follow`. For launch set `SITE_URL` to the
production origin, `BASE_PATH` to `/` for a root deployment and `INDEX_HOME`
to `true` in the build environment. Only Home will be indexable. GitHub's
`*.github.io` test host always keeps noindex. Check the real Google Play URL
before launch.

## Branding

Brand assets are copied without modification from the Android application's
`design/brand/logo_horizontal.svg` and `design/brand/logo_mark.svg`. Website
colors follow `LightAppColors` in the application's `ui/theme/Color.kt`.
Inter (400, 500, 600, 700) is served locally. Pricing additionally loads weights
800 and 900 for its headings.

Full app screenshots in `src/assets/screens/` are lossless 1560 × 3376 PNGs from
the Pixel 8a API 36 emulator at 640 dpi. The English Compose screens show
sample data and a minimal Android status bar with the time, Wi-Fi and
battery icons. Notifications are hidden. The `exercises/` subfolder contains
1560 px wide crops from the emulator for the three exercise previews.
Astro generates responsive WebP images
at quality 100. Only the hero loads eagerly.

## GitHub Pages and CI

`.github/workflows/ci-pages.yml` checks formatting, types, the production build
and static page tests on every push (all branches) and pull request. GitHub
runs these checks after a commit is pushed, not after a local-only commit.
You can also run the workflow manually from the Actions tab.

After checks pass on `main`, the workflow publishes the exact tested `dist/`
artifact to GitHub Pages. Other branches and pull requests only run checks.

Enable **Settings > Pages > Build and deployment > Source > GitHub Actions**
in the repository before the first deployment. No deployment secret is needed.

The repository is public and GitHub Pages is enabled with the Actions source.
The default address is https://osinek280.github.io/VocaKeepWebsite/.

Production builds use `/VocaKeepWebsite` as the base path. To change the domain
or publish at the domain root, set repository Actions variables `SITE_URL`
(the origin, for example `https://vocakeep.com`) and `BASE_PATH` (`/` for the
root, or `/another-path` for a subdirectory). Use the same environment variables
for local builds. Internal navigation, logo and favicon follow the base path.

To require passing checks before merging, add `Format, types and tests` as a
required status check in the branch rules for `main`.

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
npm run test:server
npm run preview
```

The build checks types before generating the static website in `dist/`.
The form service tests require PHP 8.1+ with mbstring. See
[form deployment and Brevo configuration](docs/forms.md) for private server
files, API key maintenance and confirmation template IDs.
See [mobile package publication](docs/mobile-packages.md) for versioned vocabulary
packages distributed with the website.
Use `npm run check` to check types independently. `npm test` builds the site
and checks all 157 generated pages, local links, assets, anchors, language selection
and active navigation.

## Formatting

```sh
npm run format
```

Prettier formats Astro files and sorts Tailwind classes. VS Code is configured
for formatting on save; install the workspace's recommended extensions.

## Pages and shared layout

- `/` — personal dictionary, five exercise previews in three groups, everyday and focused practice, import options and pricing links.
- `/pricing/` — monthly, yearly and lifetime plans, a 7-day subscription trial and Google Play billing FAQ.
- `/features/` — searchable guide with 20 articles per language.
- `/ios-waitlist/` — iOS launch waitlist, with email confirmation through Brevo.
- `/contact/` — bug reports, feature suggestions and feedback, with a contact form.
- `/privacy-policy/`, `/terms-of-service/` — draft website and Android documents.

Unknown URLs redirect to Home through the generated `404.html`, locally and on
GitHub Pages. The redirect preserves a supported language prefix and the deployment
base path. Without JavaScript, a meta refresh redirects to the default Home page.

The `legal` object in `src/site.ts` holds sample operator details, proposed
retention periods and the draft flag. Verify these and the purchase terms
before publication. GA4 is described as planned and is disabled.
See the [Home and Features proposal](docs/home-and-features.md) for copy,
screen references and the launch checklist (in Polish).

The site supports English, Polish, German, Spanish, French and Ukrainian.
Header and footer are shared through
`BaseLayout.astro`; document pages use `DocumentLayout.astro`.

## Languages

`src/i18n/locales.ts` is the shared language catalog for the website and
Starlight guide. English retains the existing unprefixed URLs. Other languages
use `/pl/`, `/de/`, `/es/`, `/fr/` and `/uk/` after the deployment base path.
The localized page route renders the same page components; it adds no new
product pages. Contact and iOS signup forms are available in all six languages.

UI, marketing and legal strings live in `src/i18n/messages/{locale}.json`.
`getI18n(Astro.url)` supplies the current `locale`, translation function `t`
and localized link helper `href`. Message keys are the original English copy.
Guide articles live in `src/content/docs/{locale}/features/`; the English
originals remain in `src/content/docs/features/`.

Translations were prepared from automatic drafts, with corrections to shared
navigation, marketing copy and app terminology. The longer guide and legal
translations still need editorial review; translation completeness tests do
not establish linguistic or legal accuracy. Legal documents retain their
existing draft status and sample operator information.

The language switcher uses native links and works without JavaScript. It
preserves the current page; translated guide headings can have different
anchors, so it does not carry a fragment into another language. With JavaScript,
it also remembers explicit choices in `vocakeep-language` in localStorage.
Every page automatically opens in the saved language, or otherwise the first
supported language in the browser preferences, with English as the fallback.
There is no confirmation banner. A small inline head script runs before the
content and after Astro navigations, preserving the current page and query.
Manual switching updates both storage copies with a timestamp. The newest
valid choice wins, even when one storage is readable but not writable; existing
plain language codes remain supported. If localStorage is unavailable,
sessionStorage is used; when both are blocked, a temporary `vk-language` query
parameter lets the manual selection take precedence on the destination page.
It is then removed from the address. Without storage, that choice cannot persist
across future visits. Translated guide heading fragments are not carried over.

All translated HTML is produced at build time. There is no runtime translation
service, backend or client-side message-catalog download. Marketing and legal
pages have localized canonical URLs and `hreflang` alternatives; Starlight
handles the guide metadata and localized search. Existing indexing rules apply
to all languages.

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
1560 px wide crops from the emulator for the five exercise previews.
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

Local development and builds use `/` as the default base path. The GitHub Actions
workflow sets `BASE_PATH` to `/VocaKeepWebsite` for GitHub Pages. To change the domain
or publish at the domain root, set repository Actions variables `SITE_URL`
(the origin, for example `https://vocakeep.com`) and `BASE_PATH` (`/` for the
root, or `/another-path` for a subdirectory). Use the same environment variables
for local builds. Internal navigation, logo and favicon follow the base path.

To require passing checks before merging, add `Format, types and tests` as a
required status check in the branch rules for `main`.

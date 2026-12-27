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

Use Tailwind utilities in Astro markup for layouts, typography, states and
responsive styling. Repeated control styles live in `src/styles/ui.ts`.
`src/styles/utilities.css` defines the shared theme, inclusive `at-most-*`
breakpoints and the `squircle` utility. It also supplies utilities to the guide
without Preflight, so Starlight keeps its own defaults. Keep handwritten CSS
for global defaults and integration overrides of Starlight's generated markup
(`guide.css` and the search control in `GuideHeader.astro`).

## Pages and shared layout

- `/` — personal dictionary, five exercise previews in three groups, everyday and focused practice, import options and pricing links.
- `/pricing/` — monthly, yearly and lifetime plans, a 14-day subscription trial and Google Play billing FAQ.
- `/features/` — searchable guide with 20 articles per language.
- `/ios-waitlist/` — iOS launch waitlist, with email confirmation through Brevo.
- `/contact/` — bug reports, feature suggestions and feedback, with a contact form.
- `/privacy-policy/`, `/terms-of-service/` — privacy policy and terms for the Android app and website.

Unknown URLs redirect to Home through the generated `404.html`, locally and on
GitHub Pages. The redirect preserves a supported language prefix and the deployment
base path. Without JavaScript, a meta refresh redirects to the default Home page.

The `legal` object in `src/site.ts` holds the operator's identity, contact phone
and retention periods. The legal documents cover the Android app and website;
see [legal review](docs/legal-review.md) for verified facts, sources and the
hosting log retention limitation. GA4 is consent-gated on production; see the Analytics section below.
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
navigation, marketing copy and app terminology. Legal documents were updated
in all six languages on 2026-12-22, including corrections to the Polish legal
text. Translation completeness tests do not establish linguistic or legal
accuracy. Longer guide translations still need editorial review.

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

Local and staging builds default to `noindex, follow`. Production builds use
`SITE_URL=https://vocakeep.com`, `BASE_PATH=/` and `INDEX_SITE=true`. This enables
indexing for Home, the guide, Pricing, Contact and the iOS waitlist in all six
languages. Legal documents and error pages remain `noindex` and are excluded
from the sitemap. The shared policy is in `src/seo.ts`; add new ready routes there.
Only the exact production origin can opt in, even if a preview sets `INDEX_SITE=true`.

`@astrojs/sitemap` generates `sitemap-index.xml` and `sitemap-0.xml` with language
alternates for indexable pages. Preview builds do not generate a sitemap.
The generated `robots.txt` allows crawling so crawlers can read `noindex` tags;
only production advertises its sitemap. Submit `https://vocakeep.com/sitemap-index.xml`
in Search Console once, then future builds update the map automatically.

## Analytics and cookie consent

Production uses GA4 stream `G-RV156TVVHL`. The Google tag loads only after an
explicit acceptance of analytics cookies, and only when both the build's
`SITE_URL` and the browser origin are `https://vocakeep.com`. Development and
GitHub Pages previews display the banner for review but never load Analytics.
Marketing pages and the Starlight guide share the banner and Cookie settings.

Accept and Reject have equal prominence. The versioned choice lasts 180 days in
localStorage, with sessionStorage and document memory as fallbacks. Cookie settings
in the footer reopens the banner. Rejection or withdrawal stops collection and
clears `_ga` cookies; after withdrawal a reload removes the Google tag's listeners.
Storage changes synchronize consent across tabs. JavaScript disabled means no
Analytics and no banner or settings button.

Only `page_view`, `play_store_click` (button position) and `form_success`
(`contact` or `waitlist`) are sent by the site. Astro navigation records one page
view per path change. A successful waitlist request is not a confirmed signup.
URLs omit queries and fragments; external referrers retain only their origin.
Form values and guide search terms are never passed to Analytics. Advertising
storage, advertising user data, Google signals and ad personalisation are disabled.

In GA4, enhanced measurement is off to prevent duplicate history page views and
automatic form/search/link collection. Keep it off when changing stream settings.
Google upgraded this stream's tag to container `GTM-NWJX4JGG`. Its published
version 2 also disables every automatic event detector and user-provided data
capabilities. The GA4 destination has `send_page_view=false`, and **Ignore duplicate
instances of on-page configuration** is unchecked so website settings are applied.
Keep these container settings when publishing future versions. The website also
sets `send_page_view=false` globally before `gtag('js', ...)` to suppress the
initial automatic view even with an older cached container.
User and event retention are both 2 months; reset on new activity is off. Google
changes to retention take effect after 24 hours. Aggregated reports can remain
longer. The `_ga` cookies have a maximum lifetime of 2 years from their last update.

Validate with `npm test`. After production deployment, verify a fresh browser
sends no Google requests before consent or after rejection, receives one page view
after acceptance and each navigation, and stops after withdrawal. Check GA4 Realtime
using an accepted production visit. A blocked tag or lack of consent means that
visit is absent from reports.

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

## Deployment: dev preview and main production

`.github/workflows/ci-pages.yml` checks formatting, types, the build, static page
checks, the FTPS publisher tests and PHP form tests on every push and pull request.
A local commit runs on GitHub Actions only after it is pushed to GitHub.

| Branch                         | Deployment after passing checks              | Build configuration                                                  |
| ------------------------------ | -------------------------------------------- | -------------------------------------------------------------------- |
| `dev`                          | https://osinek280.github.io/VocaKeepWebsite/ | `SITE_URL=https://osinek280.github.io`, `BASE_PATH=/VocaKeepWebsite` |
| `main`                         | https://vocakeep.com/                        | `SITE_URL=https://vocakeep.com`, `BASE_PATH=/`                       |
| Other branches / pull requests | Checks only                                  | Production URLs for PRs targeting `main`; preview URLs otherwise     |

Work on `dev`, push changes, test the GitHub Pages preview, then merge `dev` into
`main` and push. The merge triggers production publication. A failing check prevents
deployment. Manual workflow dispatch follows the same branch rules.

The deployment jobs publish the exact `dist/` produced by the check job, including
`packages/`; they do not rebuild. Production artifacts include hidden `.htaccess`
files. Separate deployment queues prevent overlapping uploads to either target.

GitHub Pages must use **Settings > Pages > Build and deployment > Source > GitHub
Actions**. Its `github-pages` environment allows the `dev` branch. The `production`
environment allows only `main` and holds three environment secrets:

- `FTP_HOST`: the FTPS hostname from the hosting configuration.
- `FTP_USERNAME`: the FTP account restricted to the domain directory.
- `FTP_PASSWORD`: its password.

The production publisher uses explicit FTPS on port 21, validates the TLS certificate,
and encrypts data transfers. Up to three connections upload each phase in parallel.
It uploads `dist/` into `/public_html/`, replacing each
file only after its transfer completes. Assets and package content are uploaded
before HTML, and the package catalog is published last. It never deletes remote
files, so the existing `api/`, private hosting configuration and older package
versions remain intact. Removed static pages/assets also remain on the host until
explicitly cleaned up. A deployment is atomic per file, not for the whole site.

The workflow enables `INDEX_SITE` for `main` and pull requests targeting `main`.
The `dev` preview always stays `noindex`. The old `PRODUCTION_INDEX_HOME` repository
variable is no longer used. The preview's forms still use the existing production API;
submitting them has the same effects as submitting on `vocakeep.com`.

Production PHP files and the private Brevo configuration are managed separately;
this static deployment does not overwrite them. See [form deployment](docs/forms.md).
The Android app currently fetches packages from `vocakeep.com`; packages published
on GitHub Pages are preview copies and do not change the app's production catalog.

Local builds continue to default to the domain root. To reproduce either environment,
set the matching `SITE_URL` and `BASE_PATH` before running `npm test`.
To validate the publisher locally, run
`python -m unittest discover -s tests -p "test_*.py"` (no network access or secrets).

To require passing checks before merging, add `Format, types and tests` as a required
status check in the branch rules for `main`.

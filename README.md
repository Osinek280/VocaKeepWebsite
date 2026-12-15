# VocaKeep Web

Static website built with Astro and TypeScript in strict mode.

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
npm run check
npm run build
npm run preview
```

The build checks types before generating the static website in `dist/`.

## Formatting

```sh
npm run format
npm run format:check
```

Prettier formats Astro files and sorts Tailwind classes. VS Code is configured
for formatting on save; install the workspace's recommended extensions.

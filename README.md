# Cecilia Web

The Cecilia product website and public product documentation, built with
Next.js.

## Local development

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

The site is available at [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/cecilia-experience.tsx` contains the marketing page and its small
  interactive examples.
- `src/data/pricing.ts` is the canonical source for plan prices and limits.
- `src/app/docs/` contains the public integration, architecture, deployment,
  usage, monitoring, and security guides.
- `src/app/styles.css` contains the shared website and documentation styles.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```

The public documentation describes product behavior and deployment
considerations. It does not publish internal incident-response procedures.
